import { cn } from '@/lib/utils';
import * as React from 'react';

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center py-16 px-6 border border-dashed border-border rounded-2xl',
        className,
      )}
    >
      {icon && (
        <div className="h-12 w-12 rounded-xl bg-surface-3 flex items-center justify-center mb-4 text-muted">
          {icon}
        </div>
      )}
      <h3 className="font-semibold text-white">{title}</h3>
      {description && (
        <p className="text-sm text-muted mt-1 max-w-sm">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
