import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import * as React from 'react';

export function StatCard({
  label,
  value,
  delta,
  icon,
  hint,
}: {
  label: string;
  value: React.ReactNode;
  delta?: number;
  icon?: React.ReactNode;
  hint?: string;
}) {
  const positive = (delta ?? 0) >= 0;
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted">{label}</div>
          <div className="text-2xl font-semibold tracking-tight mt-2">{value}</div>
          {hint && <div className="text-[11px] text-muted mt-1">{hint}</div>}
        </div>
        {icon && (
          <div className="h-9 w-9 rounded-xl bg-surface-3 grid place-items-center text-brand-300">
            {icon}
          </div>
        )}
      </div>
      {delta !== undefined && (
        <div
          className={cn(
            'mt-3 inline-flex items-center gap-1 text-xs pill border',
            positive
              ? 'bg-success/15 text-success border-success/30'
              : 'bg-danger/15 text-danger border-danger/30',
          )}
        >
          {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
          {positive ? '+' : ''}
          {delta}% vs. last period
        </div>
      )}
    </div>
  );
}
