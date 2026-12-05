export const NO_VALUE = '—';

export function formatAltitude(metres: number): string {
  return `${metres.toFixed(1)} m`;
}

export function formatSpeed(metresPerSecond: number): string {
  return `${metresPerSecond.toFixed(1)} m/s`;
}

export function formatHeading(degrees: number): string {
  // heading is gte 0 AND lt 360, clamp to 0-359 range
  return `${Math.round(degrees) % 360}°`;
}

export function formatBatteryPercent(percent: number | null): string {
  return percent === null ? NO_VALUE : `${percent} %`;
}

export function formatVoltage(volts: number): string {
  return `${volts.toFixed(1)} V`;
}
