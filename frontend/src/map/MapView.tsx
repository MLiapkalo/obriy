import { Map as MapLibreMap, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { useEffect, useRef } from 'react';
import { createMapStyle } from './style';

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

    return () => map.remove();
  }, []);

  return <div ref={containerRef} className="size-full" />;
}
