import { Marker, type Map as MapLibreMap } from 'maplibre-gl';
import { MARKER_COLOR } from '../style';
import type { LngLat } from '../lngLat';

export type HomeLayer = {
  show: (position: LngLat) => void;
  hide: () => void;
  centerMap: (position: LngLat) => void;
};

const HOME_ZOOM = 15;

const ICON = `
  <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
    <circle cx="14" cy="14" r="11" fill="var(--background)" stroke="currentColor" stroke-width="2.5" />
    <path d="M10.5 9 V19 M17.5 9 V19 M10.5 14 H17.5" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
  </svg>`;

export function createHomeLayer(map: MapLibreMap): HomeLayer {
  const element = document.createElement('div');
  element.innerHTML = ICON;
  element.setAttribute('role', 'img');
  element.setAttribute('aria-label', 'Home');
  element.style.color = `var(${MARKER_COLOR})`;
  const marker = new Marker({ element });
  let onMap = false;

  return {
    show(position) {
      marker.setLngLat(position);
      if (!onMap) {
        marker.addTo(map);
        onMap = true;
      }
    },
    hide() {
      marker.remove();
      onMap = false;
    },
    centerMap(position) {
      map.jumpTo({ center: position, zoom: HOME_ZOOM });
    },
  };
}
