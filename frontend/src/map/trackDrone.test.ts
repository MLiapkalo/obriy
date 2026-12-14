import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { StoreApi } from 'zustand/vanilla';
import { createTelemetryStore, type LinkStatus, type TelemetryState } from '../telemetry/store';
import { sampleTelemetry } from '../test/telemetry';
import type { DroneLayer } from './droneLayer';
import { trackDrone } from './trackDrone';

const drone = {
  moveTo: vi.fn<DroneLayer['moveTo']>(),
  drawTrail: vi.fn<DroneLayer['drawTrail']>(),
  setGreyed: vi.fn<DroneLayer['setGreyed']>(),
};

let store: StoreApi<TelemetryState>;
let stopTracking: () => void;

function receive(lon: number, lat: number, headingDeg = 0): void {
  store.setState({ status: 'live', telemetry: { ...sampleTelemetry, lon, lat, heading_deg: headingDeg } });
}

function changeStatus(...statuses: LinkStatus[]): void {
  for (const status of statuses) store.setState({ status });
}

describe('trackDrone', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    store = createTelemetryStore();
    stopTracking = trackDrone(store, drone);
    changeStatus('live');
  });

  it('moves the drone and extends the trail with each sample', () => {
    receive(30.1, 50.1, 90);
    receive(30.2, 50.2, 95);

    expect(drone.moveTo).toHaveBeenLastCalledWith([30.2, 50.2], 95);
    expect(drone.drawTrail).toHaveBeenLastCalledWith([
      [30.1, 50.1],
      [30.2, 50.2],
    ]);
  });

  it('does not add a position when only the status changes', () => {
    receive(30.1, 50.1);
    changeStatus('stale');
    receive(30.2, 50.2);

    expect(drone.moveTo).toHaveBeenCalledTimes(2);
    expect(drone.drawTrail).toHaveBeenLastCalledWith([
      [30.1, 50.1],
      [30.2, 50.2],
    ]);
  });

  it('stays greyed from the lost link until the reconnect', () => {
    changeStatus('lost');
    expect(drone.setGreyed).toHaveBeenLastCalledWith(true);

    changeStatus('connecting');
    expect(drone.setGreyed).toHaveBeenLastCalledWith(true);

    changeStatus('live');
    expect(drone.setGreyed).toHaveBeenLastCalledWith(false);
  });

  it('keeps the old trail while the link is down and starts a new one after the reconnect', () => {
    receive(30.1, 50.1);
    changeStatus('lost', 'connecting', 'lost', 'connecting');
    expect(drone.drawTrail).toHaveBeenLastCalledWith([[30.1, 50.1]]);

    changeStatus('live');
    receive(30.9, 50.9);
    expect(drone.drawTrail).toHaveBeenLastCalledWith([[30.9, 50.9]]);
  });

  it('stops updating once stopped', () => {
    stopTracking();
    receive(30.1, 50.1);

    expect(drone.moveTo).not.toHaveBeenCalled();
  });
});
