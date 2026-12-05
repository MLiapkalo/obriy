import { HealthStatus } from './health/HealthStatus';
import { Hud } from './telemetry/Hud';
import { LinkStatus } from './telemetry/LinkStatus';
import { useTelemetryConnection } from './telemetry/useTelemetryConnection';

function App() {
  useTelemetryConnection();

  return (
    <main className="flex flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">Obriy</h1>
      <HealthStatus />
      <LinkStatus />
      <Hud />
    </main>
  );
}

export default App;
