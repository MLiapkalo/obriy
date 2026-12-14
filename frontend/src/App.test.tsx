import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import type { ReactNode } from 'react';
import { screen } from '@testing-library/react';
import { renderWithQueryClient } from './test/render';
import App from './App';
import { MapView } from './map/MapView';

// jsdom has no WebGL, so a real map can't be created.
vi.mock('./map/MapView', () => ({ MapView: vi.fn<() => ReactNode>() }));

describe('App', () => {
  beforeEach(() => {
    vi.mocked(MapView).mockReturnValue(<div data-testid="map" />);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the heading and the map', () => {
    renderWithQueryClient(<App />);

    expect(screen.getByRole('heading', { name: /Obriy/i })).toBeInTheDocument();
    expect(screen.getByTestId('map')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('keeps the HUD when the map fails', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(MapView).mockImplementation(() => {
      throw new Error('no WebGL');
    });

    renderWithQueryClient(<App />);

    expect(screen.getByRole('alert')).toHaveTextContent('Map unavailable');
    expect(screen.getByRole('region', { name: 'Telemetry' })).toBeInTheDocument();
  });
});
