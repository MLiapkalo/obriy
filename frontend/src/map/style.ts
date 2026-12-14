import type { StyleSpecification } from 'maplibre-gl';
import { themeColor } from './themeColor';

// Theme tokens from index.css.
export const MARKER_COLOR = '--marker';
export const GREYED_COLOR = '--muted-foreground';

// OpenStreetMap-based tile servers have no tiles beyond this zoom; MapLibre scales the last ones up.
const BASEMAP_MAX_ZOOM = 19;
// 0 = original colours, -1 = greyscale.
const BASEMAP_SATURATION = -0.8;

export function createMapStyle(basemapUrl: string | undefined): StyleSpecification {
  const style: StyleSpecification = {
    version: 8,
    sources: {},
    layers: [],
  };

  if (basemapUrl) {
    style.sources.basemap = {
      type: 'raster',
      tiles: [basemapUrl],
      tileSize: 256,
      maxzoom: BASEMAP_MAX_ZOOM,
      attribution: '© OpenStreetMap contributors',
    };
    style.layers.push({
      id: 'basemap',
      type: 'raster',
      source: 'basemap',
      paint: { 'raster-saturation': BASEMAP_SATURATION },
    });
  }

  style.sources.trail = {
    type: 'geojson',
    data: { type: 'FeatureCollection', features: [] },
  };
  style.layers.push({
    id: 'trail',
    type: 'line',
    source: 'trail',
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': themeColor(MARKER_COLOR), 'line-width': 2 },
  });

  return style;
}
