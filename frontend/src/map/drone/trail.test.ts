import { describe, expect, it } from 'vitest';
import type { LngLat } from '../lngLat';
import { appendToTrail, TRAIL_MAX_POINTS } from './trail';

function trailOf(length: number): LngLat[] {
  return Array.from({ length }, (_, i) => [i, 0]);
}

describe('appendToTrail', () => {
  it('adds the newest position at the end', () => {
    expect(appendToTrail([[30.52, 50.45]], [30.53, 50.46])).toEqual([
      [30.52, 50.45],
      [30.53, 50.46],
    ]);
  });

  it('keeps every position until the limit is reached', () => {
    const trail = appendToTrail(trailOf(TRAIL_MAX_POINTS - 1), [-1, 0]);

    expect(trail).toHaveLength(TRAIL_MAX_POINTS);
    expect(trail[0]).toEqual([0, 0]);
  });

  it('drops the oldest position when full', () => {
    const trail = appendToTrail(trailOf(TRAIL_MAX_POINTS), [-1, 0]);

    expect(trail).toHaveLength(TRAIL_MAX_POINTS);
    expect(trail[0]).toEqual([1, 0]);
    expect(trail.at(-1)).toEqual([-1, 0]);
  });
});
