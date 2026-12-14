import type { Map as MapLibreMap } from 'maplibre-gl';
import { expect, it, vi } from 'vitest';
import { createTelemetryStore } from '../telemetry/store';
import { sampleTelemetry } from '../test/telemetry';
import { centerOnHome } from './centerOnHome';

it('centres once, as soon as home is known', () => {
  const store = createTelemetryStore();
  const jumpTo = vi.fn<MapLibreMap['jumpTo']>();
  centerOnHome(store, { jumpTo });

  store.setState({ telemetry: { ...sampleTelemetry, home: null } });
  expect(jumpTo).not.toHaveBeenCalled();

  store.setState({ telemetry: { ...sampleTelemetry, home: { lat: 50.1, lon: 30.1 } } });
  store.setState({ telemetry: { ...sampleTelemetry, home: { lat: 50.2, lon: 30.2 } } });
  expect(jumpTo).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ center: [30.1, 50.1] }));
});
