import { useStore } from 'zustand';
import { Card, CardContent } from '@/components/ui/card';
import { formatAltitude, formatBatteryPercent, formatHeading, formatSpeed, formatVoltage, NO_VALUE } from './format';
import { telemetryStore, type Telemetry } from './store';

type HudItemProps = {
  label: string;
  format: (telemetry: Telemetry) => string;
};

const ITEMS: HudItemProps[] = [
  { label: 'Altitude', format: (t) => formatAltitude(t.alt_rel_m) },
  { label: 'Speed', format: (t) => formatSpeed(t.groundspeed_mps) },
  { label: 'Heading', format: (t) => formatHeading(t.heading_deg) },
  { label: 'Battery', format: (t) => formatBatteryPercent(t.battery_remaining_pct) },
  { label: 'Voltage', format: (t) => formatVoltage(t.battery_voltage_v) },
];

export function Hud() {
  const greyed = useStore(telemetryStore, (state) => state.status === 'lost' || state.status === 'connecting');

  return (
    <section aria-label="Telemetry" data-greyed={greyed} className="transition-opacity data-[greyed=true]:opacity-40">
      <Card size="sm" className="w-fit">
        <CardContent>
          <dl className="flex gap-6 tabular-nums">
            {ITEMS.map((item) => (
              <HudItem key={item.label} {...item} />
            ))}
          </dl>
        </CardContent>
      </Card>
    </section>
  );
}

function HudItem({ label, format }: HudItemProps) {
  const text = useStore(telemetryStore, (state) => (state.telemetry === null ? NO_VALUE : format(state.telemetry)));

  return (
    <div>
      <dt className="text-xs text-muted-foreground uppercase">{label}</dt>
      <dd className="text-2xl font-semibold">{text}</dd>
    </div>
  );
}
