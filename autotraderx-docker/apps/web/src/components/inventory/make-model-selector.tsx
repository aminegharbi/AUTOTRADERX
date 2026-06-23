'use client';
import * as React from 'react';
import { ChevronDown, Search, Sparkles, ShieldCheck, X, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { catalogApi } from '@/lib/api';
import type { CatalogBrand, VehicleModel } from '@/types';

interface Selection {
  make?: string;
  model?: string;
  brand_id?: string;
  model_id?: string;
  parent_group?: string;
  country_origin?: string;
  body_type?: string;
  segment?: string;
  fuel_types?: string[];
  gcc_spec_default?: boolean;
}

interface Props {
  value: Selection;
  onChange: (next: Selection) => void;
  className?: string;
}

/**
 * Cascading Make → Model selector backed by the canonical catalog.
 *  • Pop-down combobox with search
 *  • Surfaces the parent_group + country chip next to the make
 *  • Auto-fills body_type, segment, fuel_types defaults when a model is picked
 */
export function MakeModelSelector({ value, onChange, className }: Props) {
  const [catalog, setCatalog] = React.useState<CatalogBrand[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [makeOpen, setMakeOpen] = React.useState(false);
  const [modelOpen, setModelOpen] = React.useState(false);
  const [makeQuery, setMakeQuery] = React.useState('');
  const [modelQuery, setModelQuery] = React.useState('');

  React.useEffect(() => {
    catalogApi.full().then(c => { setCatalog(c); setLoading(false); });
  }, []);

  const currentBrand = catalog.find(b => b.name === value.make || b.id === value.brand_id);
  const currentModel = currentBrand?.models.find(m => m.name === value.model || m.id === value.model_id);

  // Group brands by parent_group for the dropdown
  const filteredBrands = React.useMemo(() => {
    const q = makeQuery.trim().toLowerCase();
    return catalog.filter(b =>
      !q ||
      b.name.toLowerCase().includes(q) ||
      b.parent_group?.toLowerCase().includes(q) ||
      b.country_origin?.toLowerCase().includes(q),
    );
  }, [catalog, makeQuery]);

  const grouped = React.useMemo(() => {
    const m = new Map<string, CatalogBrand[]>();
    for (const b of filteredBrands) {
      const k = b.parent_group || b.country_origin || 'Other';
      const arr = m.get(k) || [];
      arr.push(b);
      m.set(k, arr);
    }
    return Array.from(m.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [filteredBrands]);

  const filteredModels = React.useMemo(() => {
    if (!currentBrand) return [];
    const q = modelQuery.trim().toLowerCase();
    return currentBrand.models.filter(m =>
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.segment?.toLowerCase().includes(q) ||
      m.body_type?.toLowerCase().includes(q),
    );
  }, [currentBrand, modelQuery]);

  function pickBrand(b: CatalogBrand) {
    onChange({
      make: b.name,
      brand_id: b.id,
      parent_group: b.parent_group,
      country_origin: b.country_origin,
      // Reset dependent fields
      model: undefined,
      model_id: undefined,
      body_type: undefined,
      segment: undefined,
      fuel_types: undefined,
      gcc_spec_default: undefined,
    });
    setMakeOpen(false);
    setMakeQuery('');
    // auto-open model selector if there is exactly one make match
    setTimeout(() => setModelOpen(true), 60);
  }

  function pickModel(m: VehicleModel) {
    onChange({
      ...value,
      model: m.name,
      model_id: m.id,
      body_type: m.body_type,
      segment: m.segment,
      fuel_types: m.fuel_types,
      gcc_spec_default: m.gcc_spec_default,
    });
    setModelOpen(false);
    setModelQuery('');
  }

  // Close on outside-click
  const wrapRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) {
        setMakeOpen(false);
        setModelOpen(false);
      }
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <div ref={wrapRef} className={cn('grid grid-cols-1 md:grid-cols-2 gap-3', className)}>
      {/* ─── Make ─── */}
      <div className="relative">
        <Label>Make</Label>
        <button
          type="button"
          onClick={() => { setMakeOpen(o => !o); setModelOpen(false); }}
          className="input-base flex items-center justify-between gap-2 text-left"
        >
          <div className="min-w-0 flex items-center gap-2">
            {currentBrand ? (
              <>
                <span className="font-medium truncate">{currentBrand.name}</span>
                {currentBrand.parent_group && (
                  <Badge tone="muted" className="hidden sm:inline-flex">{currentBrand.parent_group}</Badge>
                )}
              </>
            ) : (
              <span className="text-muted">{loading ? 'Loading catalog…' : 'Select make'}</span>
            )}
          </div>
          <ChevronDown className={cn('h-4 w-4 text-muted shrink-0 transition-transform', makeOpen && 'rotate-180')} />
        </button>

        {makeOpen && (
          <Popover>
            <SearchBar
              value={makeQuery}
              onChange={setMakeQuery}
              placeholder={`Search ${catalog.length} brands…`}
            />
            <div className="max-h-72 overflow-y-auto py-1">
              {grouped.map(([groupName, brands]) => (
                <div key={groupName}>
                  <div className="px-3 py-1.5 text-[10px] uppercase tracking-wider text-muted bg-surface-2 sticky top-0">
                    {groupName}
                  </div>
                  {brands.map(b => {
                    const active = b.id === currentBrand?.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => pickBrand(b)}
                        className={cn(
                          'w-full flex items-center justify-between gap-2 px-3 py-2 text-sm tap text-left transition-colors',
                          active ? 'bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-200' : 'hover:bg-surface-2',
                        )}
                      >
                        <div className="min-w-0 flex items-center gap-2">
                          <span className="font-medium truncate">{b.name}</span>
                          {b.country_origin && (
                            <span className="text-[10px] text-muted truncate">· {b.country_origin}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-[10px] text-muted">{b.models?.length || 0} models</span>
                          {active && <Check className="h-3.5 w-3.5 text-success" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))}
              {filteredBrands.length === 0 && !loading && (
                <div className="px-3 py-6 text-center text-sm text-muted">No matching brand</div>
              )}
            </div>
          </Popover>
        )}
      </div>

      {/* ─── Model ─── */}
      <div className="relative">
        <Label>Model</Label>
        <button
          type="button"
          disabled={!currentBrand}
          onClick={() => currentBrand && (setModelOpen(o => !o), setMakeOpen(false))}
          className={cn(
            'input-base flex items-center justify-between gap-2 text-left',
            !currentBrand && 'opacity-50 cursor-not-allowed',
          )}
        >
          <div className="min-w-0 flex items-center gap-2">
            {currentModel ? (
              <>
                <span className="font-medium truncate">{currentModel.name}</span>
                {currentModel.body_type && (
                  <Badge tone="muted" className="hidden sm:inline-flex capitalize">{currentModel.body_type.replace('_', ' ')}</Badge>
                )}
              </>
            ) : (
              <span className="text-muted">{currentBrand ? 'Select model' : 'Pick a make first'}</span>
            )}
          </div>
          <ChevronDown className={cn('h-4 w-4 text-muted shrink-0 transition-transform', modelOpen && 'rotate-180')} />
        </button>

        {modelOpen && currentBrand && (
          <Popover>
            <SearchBar
              value={modelQuery}
              onChange={setModelQuery}
              placeholder={`Search ${currentBrand.models.length} ${currentBrand.name} models…`}
            />
            <div className="max-h-72 overflow-y-auto py-1">
              {filteredModels.map(m => {
                const active = m.id === currentModel?.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => pickModel(m)}
                    className={cn(
                      'w-full flex items-start justify-between gap-2 px-3 py-2 text-sm tap text-left transition-colors',
                      active ? 'bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-200' : 'hover:bg-surface-2',
                    )}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium truncate">{m.name}</span>
                        {m.export_popularity === 'very_high' && (
                          <Sparkles className="h-3 w-3 text-gold-500" />
                        )}
                        {m.gcc_spec_default && (
                          <ShieldCheck className="h-3 w-3 text-success" />
                        )}
                      </div>
                      <div className="text-[11px] text-muted truncate mt-0.5">
                        {m.segment}{m.years_available ? ` · ${m.years_available}` : ''}
                      </div>
                    </div>
                    {active && <Check className="h-3.5 w-3.5 text-success shrink-0 mt-1" />}
                  </button>
                );
              })}
              {filteredModels.length === 0 && (
                <div className="px-3 py-6 text-center text-sm text-muted">No matching model</div>
              )}
            </div>
          </Popover>
        )}
      </div>

      {/* ─── Hierarchy chip line ─── */}
      {currentBrand && (
        <div className="md:col-span-2 flex items-center gap-1.5 flex-wrap text-[11px] text-muted">
          <span className="uppercase tracking-wider">Hierarchy:</span>
          {currentBrand.parent_group && (
            <>
              <span className="font-medium text-fg">{currentBrand.parent_group}</span>
              <span>›</span>
            </>
          )}
          <span className="font-medium text-fg">{currentBrand.name}</span>
          {currentModel && (
            <>
              <span>›</span>
              <span className="font-medium text-fg">{currentModel.name}</span>
            </>
          )}
          {currentBrand.country_origin && (
            <Badge tone="muted" className="ml-auto">{currentBrand.country_origin}</Badge>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Local primitives (no extra deps) ─────────────────────────
function Label({ children }: { children: React.ReactNode }) {
  return <label className="block text-[11px] uppercase tracking-wider text-muted mb-1">{children}</label>;
}

function Popover({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute z-50 mt-1.5 left-0 right-0 rounded-xl border border-border bg-surface shadow-pop overflow-hidden animate-fade-in">
      {children}
    </div>
  );
}

function SearchBar({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="flex items-center gap-2 px-3 py-2 border-b border-border bg-surface-2">
      <Search className="h-4 w-4 text-muted shrink-0" />
      <input
        autoFocus
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear"
          className="p-1 rounded hover:bg-surface-3 text-muted"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
