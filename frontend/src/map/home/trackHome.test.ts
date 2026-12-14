import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { StoreApi } from 'zustand/vanilla';
import { createTelemetryStore, type Telemetry, type TelemetryState } from '@/telemetry/store';
import { sampleTelemetry } from '@/test/telemetry';
import type { HomeLayer } from './homeLayer';
import { trackHome } from './trackHome';

const layer = {
  show: vi.fn<HomeLayer['show']>(),
  hide: vi.fn<HomeLayer['hide']>(),
  centerMap: vi.fn<HomeLayer['centerMap']>(),
};

let store: StoreApi<TelemetryState>;

function receiveHome(home: Telemetry['home']): void {
  store.setState({ telemetry: { ...sampleTelemetry, home } });
}

describe('trackHome', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    store = createTelemetryStore();
    trackHome(store, layer);
  });

  it('moves the marker with home but centres the map only once', () => {
    receiveHome({ lat: 50.1, lon: 30.1 });
    receiveHome({ lat: 50.2, lon: 30.2 });

    expect(layer.show).toHaveBeenLastCalledWith([30.2, 50.2]);
    expect(layer.centerMap).toHaveBeenCalledExactlyOnceWith([30.1, 50.1]);
  });

  it('shows nothing until home is known', () => {
    receiveHome(null);
    expect(layer.show).not.toHaveBeenCalled();
    expect(layer.centerMap).not.toHaveBeenCalled();

    receiveHome({ lat: 50.1, lon: 30.1 });
    expect(layer.centerMap).toHaveBeenCalledOnce();
  });

  it('hides the marker when home becomes unknown', () => {
    receiveHome({ lat: 50.1, lon: 30.1 });
    receiveHome(null);

    expect(layer.hide).toHaveBeenCalledOnce();
  });
});
