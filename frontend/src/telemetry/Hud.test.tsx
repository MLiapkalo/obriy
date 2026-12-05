import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { sampleTelemetry } from '../test/telemetry';
import { NO_VALUE } from './format';
import { Hud } from './Hud';
import { telemetryStore, type LinkStatus } from './store';

describe('Hud', () => {
  beforeEach(() => {
    telemetryStore.setState(telemetryStore.getInitialState());
  });

  it('shows placeholders before the first sample', () => {
    render(<Hud />);
    ['Altitude', 'Speed', 'Heading', 'Battery', 'Voltage'].forEach((labelText) => {
      const label = screen.getByText(labelText, { selector: 'dt' });
      expect(label.nextElementSibling).toHaveTextContent(NO_VALUE);
    });
  });

  it.each<[string, string]>([
    ['Altitude', '30.0 m'],
    ['Speed', '10.0 m/s'],
    ['Heading', '90°'],
    ['Battery', '80 %'],
    ['Voltage', '12.4 V'],
  ])('shows %s', (labelText, formattedValue) => {
    telemetryStore.setState({ telemetry: sampleTelemetry });
    render(<Hud />);
    const label = screen.getByText(labelText, { selector: 'dt' });
    expect(label.nextElementSibling).toHaveTextContent(formattedValue);
  });

  it.each<[LinkStatus, boolean]>([
    ['connecting', true],
    ['live', false],
    ['stale', false],
    ['lost', true],
  ])('greyed while %s: %s', (status, greyed) => {
    telemetryStore.setState({ status });
    render(<Hud />);
    expect(screen.getByRole('region', { name: 'Telemetry' })).toHaveAttribute('data-greyed', greyed.toString());
  });
});
