import { describe, expect, it } from 'vitest';
import { formatAltitude, formatBatteryPercent, formatHeading, formatSpeed, formatVoltage, NO_VALUE } from './format';

describe('formatAltitude', () => {
  it.each([
    [50, '50.0 m'],
    [12.34, '12.3 m'],
  ])('%s → %s', (metres, expected) => {
    expect(formatAltitude(metres)).toBe(expected);
  });
});

describe('formatSpeed', () => {
  it.each([
    [10, '10.0 m/s'],
    [0, '0.0 m/s'],
  ])('%s → %s', (metresPerSecond, expected) => {
    expect(formatSpeed(metresPerSecond)).toBe(expected);
  });
});

describe('formatHeading', () => {
  it.each([
    [0, '0°'],
    [118.6, '119°'],
    [359.4, '359°'],
    [359.6, '0°'],
  ])('%s → %s', (degrees, expected) => {
    expect(formatHeading(degrees)).toBe(expected);
  });
});

describe('formatBatteryPercent', () => {
  it.each([
    [97, '97 %'],
    [null, NO_VALUE],
  ])('%s → %s', (percent, expected) => {
    expect(formatBatteryPercent(percent)).toBe(expected);
  });
});

describe('formatVoltage', () => {
  it.each([
    [16.72, '16.7 V'],
    [14, '14.0 V'],
  ])('%s → %s', (volts, expected) => {
    expect(formatVoltage(volts)).toBe(expected);
  });
});
