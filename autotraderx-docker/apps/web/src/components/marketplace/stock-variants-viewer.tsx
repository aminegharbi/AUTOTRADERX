'use client';
import * as React from 'react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { formatAED } from '@/lib/format';
import type { StockVariant } from '@/types';

const TONE = {
  in_stock: 'success' as const,
  reserved: 'warning' as const,
  incoming: 'info' as const,
  sold:     'muted'   as const,
};

/**
 * Client-facing viewer: shows color swatches, lets buyer pick one
 * and surfaces stock availability + price adjustment.
 */
export function StockVariantsViewer({
  variants,
  basePrice,
  value,
  onChange,
}: {
  variants: StockVariant[];
  basePrice?: number;
  value?: string;            // selected variant id
  onChange?: (id: string) => void;
}) {
  if (!variants || variants.length === 0) return null;
  const selected = variants.find(v => v.id === value) || variants[0];
  const effectivePrice = (basePrice || 0) + (selected.price_adjustment_aed || 0);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold text-fg">Available colors</div>
        <Badge tone={TONE[selected.status]}>
          {selected.status === 'in_stock' ? `${selected.qty} available` :
           selected.status === 'reserved' ? 'Reserved' :
           selected.status === 'incoming' ? `${selected.qty} incoming` : 'Sold'}
        </Badge>
      </div>

      <div className="flex flex-wrap gap-2">
        {variants.map(v => {
          const active = v.id === selected.id;
          const disabled = v.status === 'sold' || v.qty === 0;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => !disabled && onChange?.(v.id)}
              disabled={disabled}
              title={v.exterior_color}
              className={cn(
                'group relative h-12 w-12 rounded-xl border-2 transition-all shadow-soft',
                active ? 'border-brand-500 scale-110 shadow-glow' : 'border-border-strong hover:scale-105',
                disabled && 'opacity-40 cursor-not-allowed',
              )}
              style={{ background: v.exterior_color_hex || '#888' }}
              aria-label={`${v.exterior_color} (${v.status})`}
            >
              {disabled && (
                <span className="absolute inset-0 rounded-xl flex items-center justify-center">
                  <span className="block h-[2px] w-[140%] bg-fg/60 rotate-[-30deg]" />
                </span>
              )}
              {active && v.qty > 0 && (
                <span className="absolute -top-1 -right-1 h-5 min-w-[20px] px-1 rounded-full bg-brand-500 text-white text-[10px] font-semibold grid place-items-center shadow">
                  {v.qty}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="text-sm">
        <span className="text-muted">Selected: </span>
        <span className="font-semibold text-fg">{selected.exterior_color}</span>
        {selected.interior_color && (
          <span className="text-muted"> · {selected.interior_color} interior</span>
        )}
      </div>

      {selected.price_adjustment_aed !== 0 && basePrice != null && (
        <div className="p-3 rounded-xl bg-surface-2 border border-border flex items-center justify-between">
          <div className="text-xs text-muted">Price for this color</div>
          <div className="text-sm font-bold text-fg">{formatAED(effectivePrice)}</div>
        </div>
      )}
    </div>
  );
}
