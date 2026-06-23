'use client';
import * as React from 'react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, ReferenceLine, Cell,
} from 'recharts';
import { Sparkles, TrendingUp, TrendingDown, Minus, Info, BarChart3, ListChecks } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { aiApi } from '@/lib/api';
import { formatAED, formatNumber } from '@/lib/format';
import type { MarketComparison, Vehicle } from '@/types';

interface Props {
  vehicle: Partial<Vehicle>;
  /** Use the form price instead of vehicle.price_aed (live form binding). */
  currentPrice?: number;
  /** Compact = vertical narrow card; full = wide with histogram + table */
  variant?: 'compact' | 'full';
}

export function MarketPriceComparison({ vehicle, currentPrice, variant = 'full' }: Props) {
  const [data, setData] = React.useState<MarketComparison | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [tab, setTab] = React.useState<'chart' | 'list'>('chart');

  const debounceKey = `${vehicle.make}|${vehicle.model}|${vehicle.year}|${currentPrice ?? vehicle.price_aed ?? ''}`;

  React.useEffect(() => {
    let cancelled = false;
    if (!vehicle.make || !vehicle.model || !vehicle.year) return;
    setLoading(true);
    const t = setTimeout(() => {
      aiApi
        .marketComparison({ ...vehicle, price_aed: currentPrice ?? vehicle.price_aed })
        .then(d => { if (!cancelled) { setData(d); setLoading(false); } })
        .catch(() => !cancelled && setLoading(false));
    }, 250);
    return () => { cancelled = true; clearTimeout(t); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounceKey]);

  if (!data && !loading) {
    return (
      <Card className="p-5">
        <div className="flex items-center gap-2 text-sm text-muted">
          <Info className="h-4 w-4" />
          Fill in make, model and year to see the market comparison.
        </div>
      </Card>
    );
  }

  if (loading || !data) {
    return (
      <Card className="p-5 space-y-3">
        <div className="h-4 bg-surface-3 rounded animate-pulse-soft w-1/3" />
        <div className="h-40 bg-surface-3 rounded animate-pulse-soft" />
      </Card>
    );
  }

  const price = currentPrice ?? vehicle.price_aed ?? data.median;
  const diff = price - data.median;
  const diffPct = (diff / data.median) * 100;

  // Position in [0..1] across [min, max]
  const range = Math.max(1, data.max - data.min);
  const position = Math.min(1, Math.max(0, (price - data.min) / range));

  const positionTone =
    Math.abs(diffPct) < 3 ? { label: 'At market price', tone: 'success' as const, Icon: Minus, color: 'text-success' }
    : diffPct < 0 ? { label: `${Math.abs(diffPct).toFixed(1)}% below market`, tone: 'success' as const, Icon: TrendingDown, color: 'text-success' }
    : diffPct < 8 ? { label: `${diffPct.toFixed(1)}% above market`, tone: 'warning' as const, Icon: TrendingUp, color: 'text-warning' }
    : { label: `${diffPct.toFixed(1)}% above market`, tone: 'danger' as const, Icon: TrendingUp, color: 'text-danger' };

  const histo = data.histogram?.map(b => ({
    label: formatAED(b.bucket_min, { compact: true }),
    count: b.count,
    bucket_min: b.bucket_min,
    bucket_max: b.bucket_max,
    containsCurrent: price >= b.bucket_min && price <= b.bucket_max,
  })) || [];

  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-fg">Market comparison</h3>
            <Badge tone="brand">
              <Sparkles className="h-3 w-3" /> AI
            </Badge>
          </div>
          <p className="text-xs text-muted mt-0.5">
            Based on {data.count} comparable listings in UAE
          </p>
        </div>
        <div className="text-right">
          <div className="text-xs text-muted">Your price</div>
          <div className="text-xl font-bold text-fg leading-none">{formatAED(price)}</div>
        </div>
      </div>

      {/* Position bar */}
      <div>
        <div className="flex items-center justify-between text-xs text-muted mb-2">
          <span>{formatAED(data.min, { compact: true })}</span>
          <span className="text-fg/70">
            Median <span className="font-semibold text-fg">{formatAED(data.median, { compact: true })}</span>
          </span>
          <span>{formatAED(data.max, { compact: true })}</span>
        </div>
        <div className="relative h-3 rounded-full overflow-hidden bg-gradient-to-r from-emerald-500/30 via-amber-400/30 to-rose-500/30">
          {/* AI band */}
          {data.ai_min && data.ai_max && (
            <div
              className="absolute top-0 bottom-0 bg-brand-500/25 border-x border-brand-500/60"
              style={{
                left:  `${((data.ai_min - data.min) / range) * 100}%`,
                right: `${100 - ((data.ai_max - data.min) / range) * 100}%`,
              }}
              title={`AI fair band: ${formatAED(data.ai_min)} – ${formatAED(data.ai_max)}`}
            />
          )}
          {/* Current price marker */}
          <div
            className="absolute -top-1.5 h-6 w-1 rounded-full bg-fg shadow-pop"
            style={{ left: `calc(${position * 100}% - 2px)` }}
            title={`Your price: ${formatAED(price)}`}
          />
        </div>
        <div className="mt-2 flex items-center gap-1.5">
          <positionTone.Icon className={cn('h-4 w-4', positionTone.color)} />
          <span className={cn('text-sm font-medium', positionTone.color)}>{positionTone.label}</span>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-2">
        <Stat label="Min"    value={formatAED(data.min,    { compact: true })} />
        <Stat label="Avg"    value={formatAED(data.avg,    { compact: true })} highlight />
        <Stat label="Max"    value={formatAED(data.max,    { compact: true })} />
      </div>

      {variant === 'full' && (
        <>
          {/* Tabs */}
          <div className="flex items-center gap-1 border-b border-border">
            <TabButton active={tab === 'chart'} onClick={() => setTab('chart')} icon={<BarChart3 className="h-3.5 w-3.5" />}>
              Distribution
            </TabButton>
            <TabButton active={tab === 'list'} onClick={() => setTab('list')} icon={<ListChecks className="h-3.5 w-3.5" />}>
              Similar listings ({data.similar?.length || 0})
            </TabButton>
          </div>

          {tab === 'chart' && (
            <div className="h-44 -mx-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={histo} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                  <XAxis
                    dataKey="label"
                    stroke="rgb(var(--fg-muted))"
                    tick={{ fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis hide />
                  <Tooltip
                    cursor={{ fill: 'rgb(var(--surface-3) / 0.6)' }}
                    contentStyle={{
                      background: 'rgb(var(--surface))',
                      border: '1px solid rgb(var(--border))',
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                    labelStyle={{ color: 'rgb(var(--fg))' }}
                    formatter={(v: number, _name: any, p: any) => [
                      `${v} listings`,
                      `${formatAED(p.payload.bucket_min, { compact: true })} – ${formatAED(p.payload.bucket_max, { compact: true })}`,
                    ]}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {histo.map((b, i) => (
                      <Cell key={i} fill={b.containsCurrent ? '#2f63f5' : 'rgb(var(--border-strong))'} />
                    ))}
                  </Bar>
                  <ReferenceLine x={histo.find(b => b.containsCurrent)?.label} stroke="#2f63f5" strokeWidth={2} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {tab === 'list' && (
            <div className="max-h-64 overflow-y-auto rounded-xl border border-border divide-y divide-border">
              {data.similar?.slice(0, 10).map(s => (
                <div key={s.id} className="flex items-center justify-between gap-3 p-3 text-sm hover:bg-surface-3 transition-colors">
                  <div className="min-w-0">
                    <div className="font-medium text-fg truncate">{s.year} {s.make} {s.model}</div>
                    <div className="text-[11px] text-muted truncate">
                      {s.mileage_km ? `${formatNumber(s.mileage_km)} km · ` : ''}
                      {s.source} · {s.age_days ?? 0}d ago
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={cn(
                      'text-sm font-semibold',
                      s.price_aed < price ? 'text-success' : 'text-fg',
                    )}>
                      {formatAED(s.price_aed, { compact: true })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {data.ai_suggested && (
        <div className="p-3 rounded-xl bg-brand-50 dark:bg-brand-500/15 border border-brand-200 dark:border-brand-500/30 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-brand-700 dark:text-brand-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span className="font-semibold">AI suggested fair price</span>
          </div>
          <div className="text-sm font-bold text-fg">{formatAED(data.ai_suggested)}</div>
        </div>
      )}
    </Card>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={cn(
      'p-2.5 rounded-xl border text-center',
      highlight ? 'bg-brand-50 dark:bg-brand-500/15 border-brand-200 dark:border-brand-500/30' : 'bg-surface-2 border-border',
    )}>
      <div className="text-[10px] uppercase tracking-wider text-muted">{label}</div>
      <div className={cn('text-sm font-semibold mt-0.5', highlight ? 'text-brand-700 dark:text-brand-300' : 'text-fg')}>{value}</div>
    </div>
  );
}

function TabButton({
  active, onClick, icon, children,
}: { active: boolean; onClick: () => void; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 -mb-px transition-colors',
        active
          ? 'border-brand-500 text-fg'
          : 'border-transparent text-muted hover:text-fg',
      )}
    >
      {icon}
      {children}
    </button>
  );
}
