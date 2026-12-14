import { useStore } from 'zustand';
import { Badge } from '@/components/ui/badge';
import { cn } from 'cn';
import { telemetryStore, type LinkStatus as LinkStatusType } from '../store';

const STYLES = {
  connecting: { variant: 'secondary', dot: 'bg-muted-foreground' },
  live: { variant: 'default', dot: 'bg-success' },
  stale: { variant: 'secondary', dot: 'bg-muted-foreground' },
  lost: { variant: 'destructive', dot: 'bg-destructive' },
} as const satisfies Record<LinkStatusType, { variant: 'default' | 'secondary' | 'destructive'; dot: string }>;

export function LinkStatus() {
  const status = useStore(telemetryStore, (state) => state.status);
  const { variant, dot } = STYLES[status];
  return (
    <Badge variant={variant}>
      <span aria-hidden="true" className={cn('size-2 rounded-full', dot)} />
      <output aria-label="Telemetry link" data-status={status}>
        Link: {status}
      </output>
    </Badge>
  );
}
