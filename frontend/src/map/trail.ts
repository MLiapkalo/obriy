export type LngLat = [lng: number, lat: number];

// 30 s at 10 Hz
export const TRAIL_MAX_POINTS = 300;

export function appendToTrail(trail: LngLat[], position: LngLat): LngLat[] {
  return [...trail, position].slice(-TRAIL_MAX_POINTS);
}
