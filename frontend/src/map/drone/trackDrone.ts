import type { StoreApi } from 'zustand/vanilla';
import { isLinkDown, type TelemetryState } from '@/telemetry/store';
import type { DroneLayer } from './droneLayer';
import type { LngLat } from '../lngLat';
import { appendToTrail } from './trail';

export function trackDrone(store: StoreApi<TelemetryState>, drone: DroneLayer): () => void {
  let trail: LngLat[] = [];

  return store.subscribe((state, previous) => {
    if (state.status !== previous.status) {
      drone.setGreyed(isLinkDown(state.status));
      if (previous.status === 'connecting' && state.status === 'live') trail = [];
    }

    if (state.telemetry === null || state.telemetry === previous.telemetry) return;

    const position: LngLat = [state.telemetry.lon, state.telemetry.lat];
    trail = appendToTrail(trail, position);
    drone.moveTo(position, state.telemetry.heading_deg);
    drone.drawTrail(trail);
  });
}
