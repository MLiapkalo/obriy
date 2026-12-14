import type { Map as MapLibreMap } from 'maplibre-gl';
import type { StoreApi } from 'zustand/vanilla';
import type { TelemetryState } from '../telemetry/store';

const HOME_ZOOM = 15;

export function centerOnHome(store: StoreApi<TelemetryState>, map: Pick<MapLibreMap, 'jumpTo'>): () => void {
  const unsubscribe = store.subscribe(({ telemetry }) => {
    if (!telemetry?.home) return;
    map.jumpTo({ center: [telemetry.home.lon, telemetry.home.lat], zoom: HOME_ZOOM });
    unsubscribe();
  });

  return unsubscribe;
}
