import { cn } from '@/lib/utils';

export function Progress({
  value,
  className,
  tone = 'brand',
}: {
  value: number;
  className?: string;
  tone?: 'brand' | 'success' | 'warning' | 'danger' | 'gold';
}) {
  const v = Math.max(0, Math.min(100, value));
  const toneClass = {
    brand: 'bg-brand-gradient',
    success: 'bg-success',
    warning: 'bg-warning',
    danger: 'bg-danger',
    gold: 'bg-gold-gradient',
  }[tone];
  return (
    <div className={cn('h-1.5 w-full rounded-full bg-surface-3 overflow-hidden', className)}>
      <div
        className={cn('h-full rounded-full transition-all duration-300', toneClass)}
        style={{ width: `${v}%` }}
      />
    </div>
  );
}
