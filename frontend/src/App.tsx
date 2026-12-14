import { Card, CardContent } from '@/components/ui/card';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HealthStatus } from './health/HealthStatus';
import { MapView } from './map/MapView';
import { Hud } from './telemetry/hud/Hud';
import { LinkStatus } from './telemetry/connection/LinkStatus';
import { useTelemetryConnection } from './telemetry/connection/useTelemetryConnection';

function App() {
  useTelemetryConnection();

  return (
    <main className="relative h-dvh">
      <div className="absolute inset-0 isolate">
        <ErrorBoundary
          fallback={
            <p role="alert" className="grid size-full place-items-center">
              Map unavailable
            </p>
          }
        >
          <MapView />
        </ErrorBoundary>
      </div>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-start justify-between p-4">
        <Card size="sm">
          <CardContent className="flex flex-col items-start gap-2">
            <h1 className="text-2xl font-semibold">Obriy</h1>
            <HealthStatus />
            <LinkStatus />
          </CardContent>
        </Card>
        <Hud />
      </div>
    </main>
  );
}

export default App;
