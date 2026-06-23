'use client';
import * as React from 'react';
import { Plus, Trash2, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input, Label, Select } from '@/components/ui/input';
import { formatAED } from '@/lib/format';
import type { StockVariant, StockVariantStatus } from '@/types';

const STATUS_OPTIONS: { value: StockVariantStatus; label: string; tone: 'success' | 'warning' | 'info' | 'muted' }[] = [
  { value: 'in_stock', label: 'In stock',  tone: 'success' },
  { value: 'reserved', label: 'Reserved',  tone: 'warning' },
  { value: 'incoming', label: 'Incoming',  tone: 'info' },
  { value: 'sold',     label: 'Sold',      tone: 'muted' },
];

const SUGGESTED_COLORS: { name: string; hex: string }[] = [
  { name: 'Obsidian Black',  hex: '#0b0b0d' },
  { name: 'Pearl White',     hex: '#f4f3ee' },
  { name: 'Sonic Silver',    hex: '#c9cdd1' },
  { name: 'Storm Grey',      hex: '#4a4f57' },
  { name: 'Midnight Blue',   hex: '#15233f' },
  { name: 'Red Mica',        hex: '#9c1f2b' },
  { name: 'Forest Green',    hex: '#1e3a2b' },
  { name: 'Sand Beige',      hex: '#cdb89a' },
  { name: 'Champagne Gold',  hex: '#c9a878' },
];

let _id = 0;
const nid = () => `sv-${Date.now()}-${_id++}`;

export function StockVariantsEditor({
  variants,
  onChange,
  basePrice,
}: {
  variants: StockVariant[];
  onChange: (next: StockVariant[]) => void;
  basePrice?: number;
}) {
  function update(id: string, patch: Partial<StockVariant>) {
    onChange(variants.map(v => (v.id === id ? { ...v, ...patch } : v)));
  }
  function remove(id: string) {
    onChange(variants.filter(v => v.id !== id));
  }
  function add() {
    onChange([
      ...variants,
      {
        id: nid(),
        exterior_color: 'Obsidian Black',
        exterior_color_hex: '#0b0b0d',
        interior_color: 'Black',
        qty: 1,
        status: 'in_stock',
        price_adjustment_aed: 0,
      },
    ]);
  }

  const totalQty = variants.reduce((s, v) => s + (v.qty || 0), 0);
  const inStockQty = variants
    .filter(v => v.status === 'in_stock')
    .reduce((s, v) => s + v.qty, 0);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold text-fg">Stock by color</div>
          <div className="text-xs text-muted">
            {totalQty} unit{totalQty !== 1 ? 's' : ''} total · {inStockQty} immediately available
          </div>
        </div>
        <Button size="sm" variant="outline" leftIcon={<Plus className="h-4 w-4" />} onClick={add} type="button">
          Add color
        </Button>
      </div>

      {variants.length === 0 && (
        <div className="card p-6 text-center">
          <div className="text-sm text-muted">No color variants yet.</div>
          <div className="text-xs text-subtle mt-1">
            Add at least one to let buyers pick a color when contacting you.
          </div>
        </div>
      )}

      <div className="space-y-2">
        {variants.map(v => (
          <VariantRow
            key={v.id}
            v={v}
            onUpdate={patch => update(v.id, patch)}
            onRemove={() => remove(v.id)}
            basePrice={basePrice}
          />
        ))}
      </div>
    </div>
  );
}

function VariantRow({
  v, onUpdate, onRemove, basePrice,
}: {
  v: StockVariant;
  onUpdate: (patch: Partial<StockVariant>) => void;
  onRemove: () => void;
  basePrice?: number;
}) {
  const statusOpt = STATUS_OPTIONS.find(s => s.value === v.status) || STATUS_OPTIONS[0];
  const effectivePrice = (basePrice || 0) + (v.price_adjustment_aed || 0);

  return (
    <div className="card p-3 md:p-4 space-y-3">
      {/* Top row: swatch + color name + remove */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          title="Pick color"
          className="h-10 w-10 rounded-lg border border-border-strong shrink-0 shadow-inner relative overflow-hidden"
          style={{ background: v.exterior_color_hex || '#888' }}
        >
          <span className="sr-only">Pick color</span>
        </button>
        <div className="flex-1 min-w-0">
          <Input
            value={v.exterior_color}
            onChange={e => onUpdate({ exterior_color: e.target.value })}
            placeholder="Exterior color name"
            className="font-medium"
          />
        </div>
        <Badge tone={statusOpt.tone}>{statusOpt.label}</Badge>
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove variant"
          className="p-2 rounded-lg text-muted hover:text-danger hover:bg-danger/10 transition-colors tap"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {/* Color swatches quick-pick */}
      <div className="flex flex-wrap gap-1.5">
        {SUGGESTED_COLORS.map(c => (
          <button
            key={c.hex}
            type="button"
            onClick={() => onUpdate({ exterior_color: c.name, exterior_color_hex: c.hex })}
            title={c.name}
            className={cn(
              'h-7 w-7 rounded-full border-2 transition-all',
              v.exterior_color_hex === c.hex
                ? 'border-brand-500 scale-110 shadow-glow'
                : 'border-border hover:scale-105',
            )}
            style={{ background: c.hex }}
            aria-label={c.name}
          />
        ))}
      </div>

      {/* Bottom row: interior + qty + status + price adj */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <div>
          <Label>Interior</Label>
          <Input
            value={v.interior_color || ''}
            onChange={e => onUpdate({ interior_color: e.target.value })}
            placeholder="Black"
          />
        </div>
        <div>
          <Label>Quantity</Label>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onUpdate({ qty: Math.max(0, v.qty - 1) })}
              className="h-10 w-10 rounded-lg border border-border bg-surface-2 hover:bg-surface-3 grid place-items-center tap"
              aria-label="Decrease"
            >
              <Minus className="h-4 w-4" />
            </button>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={v.qty}
              onChange={e => onUpdate({ qty: Math.max(0, Number(e.target.value || 0)) })}
              className="input-base text-center w-full"
            />
            <button
              type="button"
              onClick={() => onUpdate({ qty: v.qty + 1 })}
              className="h-10 w-10 rounded-lg border border-border bg-surface-2 hover:bg-surface-3 grid place-items-center tap"
              aria-label="Increase"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div>
          <Label>Status</Label>
          <Select
            value={v.status}
            onChange={e => onUpdate({ status: e.target.value as StockVariantStatus })}
          >
            {STATUS_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label>Price ± (AED)</Label>
          <Input
            type="number"
            inputMode="numeric"
            value={v.price_adjustment_aed ?? 0}
            onChange={e => onUpdate({ price_adjustment_aed: Number(e.target.value || 0) })}
            placeholder="0"
          />
        </div>
      </div>

      {basePrice != null && (
        <div className="text-xs text-muted text-right">
          Effective price for this variant: <span className="font-semibold text-fg">{formatAED(effectivePrice)}</span>
        </div>
      )}
    </div>
  );
}
