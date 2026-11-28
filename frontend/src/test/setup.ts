import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { FakeWebSocket } from './fakeWebSocket';

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.reject(new Error('fetch not mocked'))),
  );
  vi.stubGlobal('WebSocket', FakeWebSocket);
  FakeWebSocket.instances = [];
});

afterEach(() => {
  // Testing Library only auto-unmounts when test globals are enabled; we import them explicitly instead.
  // Unmount first, while the stubs are still in place: unmounting runs effect cleanups (e.g. client.stop()).
  cleanup();
  vi.unstubAllGlobals();
});
