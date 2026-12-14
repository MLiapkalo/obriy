import { describe, expect, it } from 'vitest';
import { createMapStyle } from './style';

describe('createMapStyle', () => {
  it.each([undefined, ''])('uses no external source when the basemap URL is %j', (url) => {
    const style = createMapStyle(url);

    expect(style.sources).toEqual({});
    expect(style.layers.map((layer) => layer.id)).toEqual(['background']);
  });

  it('draws attributed raster tiles above the background when a basemap URL is set', () => {
    const url = 'https://tiles.example/{z}/{x}/{y}.png';
    const style = createMapStyle(url);

    expect(style.sources.basemap).toMatchObject({
      type: 'raster',
      tiles: [url],
      attribution: '© OpenStreetMap contributors',
    });
    expect(style.layers.map((layer) => layer.id)).toEqual(['background', 'basemap']);
  });
});
