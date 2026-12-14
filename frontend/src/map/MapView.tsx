import { Map as MapLibreMap, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { useEffect, useRef } from 'react';
import { telemetryStore } from '@/telemetry/store';
import { createDroneLayer } from './drone/droneLayer';
import { createHomeLayer } from './home/homeLayer';
import { createMapStyle } from './style';
import { trackDrone } from './drone/trackDrone';
import { trackHome } from './home/trackHome';

setWorkerUrl(workerUrl);

export function MapView() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const map = new MapLibreMap({
      container: containerRef.current!,
      style: createMapStyle(import.meta.env.VITE_BASEMAP_URL),
      center: [0, 0],
      zoom: 1,
    });

    const stopTrackingHome = trackHome(telemetryStore, createHomeLayer(map));
    let stopTrackingDrone: (() => void) | undefined;
    // Not 'load': that one also waits for basemap tiles, so a slow tile server would hide the drone.
    map.once('style.load', () => {
      stopTrackingDrone = trackDrone(telemetryStore, createDroneLayer(map));
    });

    return () => {
      stopTrackingHome();
      stopTrackingDrone?.();
      map.remove();
    };
  }, []);

  return <div ref={containerRef} className="size-full bg-muted" />;
}
