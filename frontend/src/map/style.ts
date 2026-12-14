import type { StyleSpecification } from 'maplibre-gl';

export const LIVE_COLOR = '#c2410c';
export const GREYED_COLOR = '#8a8f85';

const BACKGROUND_COLOR = '#e7e9e4';
// OpenStreetMap-based tile servers have no tiles beyond this zoom; MapLibre scales the last ones up.
const BASEMAP_MAX_ZOOM = 19;

export function createMapStyle(basemapUrl: string | undefined): StyleSpecification {
  const style: StyleSpecification = {
    version: 8,
    sources: {},
    layers: [{ id: 'background', type: 'background', paint: { 'background-color': BACKGROUND_COLOR } }],
  };

  if (basemapUrl) {
    style.sources.basemap = {
      type: 'raster',
      tiles: [basemapUrl],
      tileSize: 256,
      maxzoom: BASEMAP_MAX_ZOOM,
      attribution: '© OpenStreetMap contributors',
    };
    style.layers.push({ id: 'basemap', type: 'raster', source: 'basemap' });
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
    paint: { 'line-color': LIVE_COLOR, 'line-width': 2 },
  });

  return style;
}
