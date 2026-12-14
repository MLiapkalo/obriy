import type { StoreApi } from 'zustand/vanilla';
import type { TelemetryState } from '@/telemetry/store';
import type { HomeLayer } from './homeLayer';
import type { LngLat } from '../lngLat';

export function trackHome(store: StoreApi<TelemetryState>, home: HomeLayer): () => void {
  let centered = false;

  return store.subscribe(({ telemetry }) => {
    if (!telemetry?.home) {
      home.hide();
      return;
    }

    const position: LngLat = [telemetry.home.lon, telemetry.home.lat];
    home.show(position);
    if (!centered) {
      home.centerMap(position);
      centered = true;
    }
  });
}
