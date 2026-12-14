import { Map as MapLibreMap, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { useEffect, useRef } from 'react';
import { telemetryStore } from '../telemetry/store';
import { centerOnHome } from './centerOnHome';
import { createDroneLayer } from './droneLayer';
import { createMapStyle } from './style';
import { trackDrone } from './trackDrone';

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

    const stopCentering = centerOnHome(telemetryStore, map);
    let stopTracking: (() => void) | undefined;
    // Not 'load': that one also waits for basemap tiles, so a slow tile server would hide the drone.
    map.once('style.load', () => {
      stopTracking = trackDrone(telemetryStore, createDroneLayer(map));
    });

    return () => {
      stopCentering();
      stopTracking?.();
      map.remove();
    };
  }, []);

  return <div ref={containerRef} className="size-full" />;
}
