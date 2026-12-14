import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { StoreApi } from 'zustand/vanilla';
import {
  BACKOFF_DELAY_BASE_MS,
  BACKOFF_DELAY_MAX_MS,
  backoffDelayMs,
  RECONNECT_AFTER_MS,
  STALE_AFTER_MS,
  TelemetryClient,
  type TelemetryMessage,
} from './client';
import { createTelemetryStore, type TelemetryState } from '../store';
import { currentSocket, FakeWebSocket } from '@/test/fakeWebSocket';
import { sampleTelemetry } from '@/test/telemetry';

const noJitter = () => 1;
const quarterJitter = () => 0.25;

describe('backoffDelayMs', () => {
  it.each<[attempt: number, expectedMs: number]>([
    [0, BACKOFF_DELAY_BASE_MS],
    [1, BACKOFF_DELAY_BASE_MS * 2],
    [2, BACKOFF_DELAY_BASE_MS * 4],
    [3, BACKOFF_DELAY_BASE_MS * 8],
    [4, BACKOFF_DELAY_BASE_MS * 16], // 500 * 16 == 8000ms, less than BACKOFF_DELAY_MAX_MS, unclamped
    [5, BACKOFF_DELAY_MAX_MS], // 2^5 == 32, clamped to BACKOFF_DELAY_MAX_MS
    [10, BACKOFF_DELAY_MAX_MS], // 2^10 == 1024, clamped to BACKOFF_DELAY_MAX_MS
  ])('attempt %i waits at most %i ms', (attempt, expectedMs) => {
    expect(backoffDelayMs(attempt, noJitter)).toBe(expectedMs);
  });

  it('scales the ceiling by the random factor', () => {
    const attempt = 2;
    const attempt2CeilingMs = BACKOFF_DELAY_BASE_MS * 2 ** attempt; // 500 * 4 == 2000ms
    expect(backoffDelayMs(2, quarterJitter)).toBe(attempt2CeilingMs * 0.25); // 500
  });
});

const TELEMETRY_URL = 'ws://test/api/ws/telemetry';

const telemetryMessage: TelemetryMessage = { type: 'telemetry', ts: 0, payload: sampleTelemetry };

function expectNextSocketAfter(delayMs: number): void {
  const socketsBefore = FakeWebSocket.instances.length;

  vi.advanceTimersByTime(delayMs - 1);
  expect(FakeWebSocket.instances).toHaveLength(socketsBefore);

  vi.advanceTimersByTime(1);
  expect(FakeWebSocket.instances).toHaveLength(socketsBefore + 1);
}

describe('TelemetryClient', () => {
  let store: StoreApi<TelemetryState>;
  let client: TelemetryClient;

  beforeEach(() => {
    vi.useFakeTimers();
    store = createTelemetryStore();
    client = new TelemetryClient(TELEMETRY_URL, store);
  });

  afterEach(() => {
    client.stop();
    vi.useRealTimers();
  });

  describe('connection', () => {
    beforeEach(() => {
      client.start();
    });

    it('opens one socket to the given URL and is connecting after start()', () => {
      expect(FakeWebSocket.instances).toHaveLength(1);
      expect(currentSocket().url).toBe(TELEMETRY_URL);
      expect(store.getState().status).toBe('connecting');
    });

    it('is live after the first sample, not when the socket opens', () => {
      currentSocket().open();
      expect(store.getState().status).toBe('connecting');

      currentSocket().receive(telemetryMessage);
      expect(store.getState().status).toBe('live');
    });

    it('stores the payload of a telemetry message', () => {
      currentSocket().open();

      currentSocket().receive(telemetryMessage);

      expect(store.getState().telemetry).toEqual(sampleTelemetry);
    });

    it('ignores messages that are not telemetry', () => {
      currentSocket().open();

      currentSocket().receive({ type: 'something-else', payload: sampleTelemetry });

      expect(store.getState().telemetry).toBeNull();
    });
  });

  describe('silence watchdog', () => {
    beforeEach(() => {
      client.start();
    });

    it('goes stale after 1s without messages', () => {
      currentSocket().open();
      currentSocket().receive(telemetryMessage);

      vi.advanceTimersByTime(STALE_AFTER_MS - 1); // 1ms before stale
      expect(store.getState().status).toBe('live');

      vi.advanceTimersByTime(1);
      expect(store.getState().status).toBe('stale');
    });

    it('restarts the 1s countdown on every telemetry message', () => {
      currentSocket().open();
      vi.advanceTimersByTime(900); // 100ms before stale

      currentSocket().receive(telemetryMessage); // resets the "stale" countdown

      vi.advanceTimersByTime(STALE_AFTER_MS - 1); // t = 1899, previous receive() moved "stale" threshold to t = 1900
      expect(store.getState().status).toBe('live');

      vi.advanceTimersByTime(1); // t = 1900
      expect(store.getState().status).toBe('stale');
    });

    it('closes the socket and reconnects after 5s without messages', () => {
      const firstSocket = currentSocket();
      firstSocket.open();
      firstSocket.receive(telemetryMessage);

      vi.advanceTimersByTime(RECONNECT_AFTER_MS - 1);
      expect(store.getState().status).toBe('stale');
      expect(firstSocket.readyState).toBe(FakeWebSocket.OPEN);

      vi.advanceTimersByTime(1);
      expect(store.getState().status).toBe('lost');
      expect(firstSocket.readyState).toBe(FakeWebSocket.CLOSED);

      // First retry waits backoffDelayMs(0) = BACKOFF_DELAY_BASE_MS * random(), always under BACKOFF_DELAY_BASE_MS.
      vi.advanceTimersByTime(BACKOFF_DELAY_BASE_MS);
      expect(FakeWebSocket.instances).toHaveLength(2);
      expect(store.getState().status).toBe('connecting');
    });

    it('is never live when the socket opens but sends nothing', () => {
      currentSocket().open();

      vi.advanceTimersByTime(RECONNECT_AFTER_MS - 1);
      expect(store.getState().status).toBe('connecting');

      vi.advanceTimersByTime(1);
      expect(store.getState().status).toBe('lost');
    });

    it('reconnects after 5s when the socket never opens', () => {
      // Handshake stuck: no 'open' event
      vi.advanceTimersByTime(STALE_AFTER_MS);
      expect(store.getState().status).toBe('connecting');

      vi.advanceTimersByTime(RECONNECT_AFTER_MS - STALE_AFTER_MS);
      expect(store.getState().status).toBe('lost');
      expect(FakeWebSocket.instances[0]?.readyState).toBe(FakeWebSocket.CLOSED);

      vi.advanceTimersByTime(BACKOFF_DELAY_BASE_MS);
      expect(FakeWebSocket.instances).toHaveLength(2);
    });
  });

  describe('reconnect backoff', () => {
    beforeEach(() => {
      vi.spyOn(Math, 'random').mockReturnValue(1);
      client.start();
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('schedules a retry after the socket closes', () => {
      currentSocket().open();

      currentSocket().serverClose();

      expect(store.getState().status).toBe('lost');
      expectNextSocketAfter(BACKOFF_DELAY_BASE_MS); // attempt 0 → 500 ms
      expect(store.getState().status).toBe('connecting');
    });

    it('grows the delay on repeated failures', () => {
      currentSocket().serverClose();
      expectNextSocketAfter(BACKOFF_DELAY_BASE_MS);

      currentSocket().serverClose();
      expectNextSocketAfter(BACKOFF_DELAY_BASE_MS * 2);

      currentSocket().serverClose();
      expectNextSocketAfter(BACKOFF_DELAY_BASE_MS * 4);
    });

    it('resets the delay after a successful open', () => {
      currentSocket().serverClose();
      expectNextSocketAfter(BACKOFF_DELAY_BASE_MS);

      currentSocket().serverClose();
      expectNextSocketAfter(BACKOFF_DELAY_BASE_MS * 2);

      currentSocket().open();
      currentSocket().serverClose();

      expectNextSocketAfter(BACKOFF_DELAY_BASE_MS); // back to initial delay after a successful open
    });
  });

  describe('stop()', () => {
    beforeEach(() => {
      client.start();
    });

    it('closes the socket and leaves no pending timers', () => {
      currentSocket().open();

      client.stop();

      expect(currentSocket().readyState).toBe(FakeWebSocket.CLOSED);
      expect(vi.getTimerCount()).toBe(0);
    });

    it('cancels a scheduled retry', () => {
      currentSocket().serverClose();
      expect(vi.getTimerCount()).toBe(1); // setTimeout from handleConnectionLost method

      client.stop();

      expect(vi.getTimerCount()).toBe(0);
    });

    it('connects again when started after stop()', () => {
      currentSocket().open();
      client.stop();

      client.start();

      expect(FakeWebSocket.instances).toHaveLength(2);
      expect(FakeWebSocket.instances[0]?.readyState).toBe(FakeWebSocket.CLOSED); // old socket not left open
      expect(store.getState().status).toBe('connecting');
    });
  });
});
