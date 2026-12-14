import { Marker, type GeoJSONSource, type Map as MapLibreMap } from 'maplibre-gl';
import { GREYED_COLOR, MARKER_COLOR } from '../style';
import { themeColor } from '../themeColor';
import type { LngLat } from '../lngLat';

export type DroneLayer = {
  moveTo: (position: LngLat, headingDeg: number) => void;
  drawTrail: (trail: LngLat[]) => void;
  setGreyed: (greyed: boolean) => void;
};

const ICON = `
  <svg width="56" height="56" viewBox="0 0 48 48" aria-hidden="true">
    <path
      d="M24 7 L26 10.5 V20.5 L46 22.5 V25.5 L26 27.5 V31 L33 35 V38 L25.5 37 L24 40 L22.5 37 L15 38 V35 L22 31 V27.5 L2 25.5 V22.5 L22 20.5 V10.5 Z"
      fill="currentColor" stroke="var(--background)" stroke-width="3" stroke-linejoin="round" paint-order="stroke"
    />
  </svg>`;

export function createDroneLayer(map: MapLibreMap): DroneLayer {
  const element = document.createElement('div');
  element.innerHTML = ICON;
  element.setAttribute('role', 'img');
  element.setAttribute('aria-label', 'Drone');
  element.style.color = `var(${MARKER_COLOR})`;
  const marker = new Marker({ element, rotationAlignment: 'map', subpixelPositioning: true });
  let onMap = false;

  return {
    moveTo(position, headingDeg) {
      marker.setLngLat(position).setRotation(headingDeg);
      if (!onMap) {
        marker.addTo(map);
        onMap = true;
      }
    },
    drawTrail(trail) {
      void map.getSource<GeoJSONSource>('trail')?.setData({
        type: 'Feature',
        properties: {},
        geometry: { type: 'LineString', coordinates: trail },
      });
    },
    setGreyed(greyed) {
      const color = greyed ? GREYED_COLOR : MARKER_COLOR;
      element.style.color = `var(${color})`;
      // The layer is missing while MapLibre recovers from a lost WebGL context.
      if (map.getLayer('trail')) map.setPaintProperty('trail', 'line-color', themeColor(color));
    },
  };
}
