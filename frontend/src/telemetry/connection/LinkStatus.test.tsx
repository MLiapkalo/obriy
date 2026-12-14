import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LinkStatus } from './LinkStatus';
import { telemetryStore, type LinkStatus as LinkStatusType } from '../store';

describe('LinkStatus', () => {
  beforeEach(() => {
    telemetryStore.setState(telemetryStore.getInitialState());
  });

  it.each<[LinkStatusType, string]>([
    ['connecting', 'Link: connecting'],
    ['live', 'Link: live'],
    ['stale', 'Link: stale'],
    ['lost', 'Link: lost'],
  ])('shows correct status for %s', (status, expectedText) => {
    telemetryStore.setState({ status });
    render(<LinkStatus />);
    expect(screen.getByRole('status', { name: 'Telemetry link' })).toHaveTextContent(expectedText);
  });
});
