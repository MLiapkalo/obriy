import type { ComponentProps } from 'react';
import { Badge } from '@/components/ui/badge';
import { useHealth } from './useHealth';

type Summary = { text: string; variant: ComponentProps<typeof Badge>['variant'] };

function summarize(health: ReturnType<typeof useHealth>): Summary {
  if (health.isPending) return { text: 'API: ...', variant: 'secondary' };
  if (health.isError) return { text: 'API: Error', variant: 'destructive' };

  const db = health.data.checks.db.status;
  return { text: `API: ok · DB: ${db}`, variant: db === 'ok' ? 'default' : 'destructive' };
}

export function HealthStatus() {
  const { text, variant } = summarize(useHealth());

  return (
    <Badge variant={variant}>
      <output aria-label="API health">{text}</output>
    </Badge>
  );
}
