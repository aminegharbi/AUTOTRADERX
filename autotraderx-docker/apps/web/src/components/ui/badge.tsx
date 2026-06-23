import * as React from 'react';
import { cn } from '@/lib/utils';

type Tone = 'default' | 'brand' | 'success' | 'warning' | 'danger' | 'info' | 'gold' | 'muted';

const tones: Record<Tone, string> = {
  default: 'bg-surface-3 text-fg/80 border-border',
  brand:   'bg-brand-50 text-brand-700 border-brand-200 dark:bg-brand-500/15 dark:text-brand-300 dark:border-brand-500/30',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  warning: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  danger:  'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  info:    'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
  gold:    'bg-gold-300/40 text-gold-600 border-gold-400 dark:bg-gold-500/15 dark:text-gold-400 dark:border-gold-500/30',
  muted:   'bg-surface-3 text-muted border-border',
};

export function Badge({
  tone = 'default',
  className,
  children,
  ...props
}: { tone?: Tone } & React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'pill border',
        tones[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

const STATUS_TONE: Record<string, Tone> = {
  available: 'success',
  reserved: 'warning',
  pending_payment: 'info',
  sold: 'muted',
  exported: 'brand',
  in_transit: 'info',
  archived: 'muted',
  new: 'info',
  contacted: 'brand',
  qualified: 'gold',
  negotiating: 'warning',
  won: 'success',
  lost: 'danger',
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge tone={STATUS_TONE[status] || 'default'}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {status.replace(/_/g, ' ')}
    </Badge>
  );
}
