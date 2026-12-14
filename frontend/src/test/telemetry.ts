import type { Telemetry } from '../telemetry/store';

export const sampleTelemetry: Telemetry = {
  vehicle_id: 'fake-1',
  lat: 50.45,
  lon: 30.52,
  alt_rel_m: 30,
  groundspeed_mps: 10,
  heading_deg: 90,
  battery_voltage_v: 12.4,
  battery_remaining_pct: 80,
  home: { lat: 50.45, lon: 30.52 },
};
