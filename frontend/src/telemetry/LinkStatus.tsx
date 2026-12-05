import { useStore } from 'zustand';
import { Badge } from '@/components/ui/badge';
import { telemetryStore, type LinkStatus as LinkStatusType } from './store';

const VARIANTS = {
  connecting: 'secondary',
  live: 'default',
  stale: 'destructive',
  lost: 'destructive',
} as const satisfies Record<LinkStatusType, 'default' | 'secondary' | 'destructive'>;

export function LinkStatus() {
  const status = useStore(telemetryStore, (state) => state.status);
  return (
    <Badge variant={VARIANTS[status]}>
      <output aria-label="Telemetry link" data-status={status}>
        Link: {status}
      </output>
    </Badge>
  );
}
