'use client';
import * as React from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';

const MAKES = ['Toyota', 'BMW', 'Mercedes-Benz', 'Porsche', 'Range Rover', 'Audi', 'Lexus', 'Tesla'];
const BODY  = ['SUV', 'Sedan', 'Coupe', 'Wagon', 'Pickup', 'Hatchback'];
const FUEL  = ['Petrol', 'Diesel', 'Hybrid', 'Electric'];
const TRANS = ['Automatic', 'Manual', 'PDK', 'Tiptronic', 'Single-speed'];

export interface FilterValues {
  make: string[];
  body_type: string[];
  fuel_type: string[];
  transmission: string[];
  min_price?: number;
  max_price?: number;
  min_year?: number;
  max_year?: number;
  max_mileage?: number;
}

export const emptyFilters: FilterValues = {
  make: [], body_type: [], fuel_type: [], transmission: [],
};

export function FiltersSidebar({
  values,
  onChange,
  className,
}: {
  values: FilterValues;
  onChange: (v: FilterValues) => void;
  className?: string;
}) {
  function toggle<K extends 'make' | 'body_type' | 'fuel_type' | 'transmission'>(
    key: K,
    val: string,
  ) {
    const list = values[key];
    const next = list.includes(val) ? list.filter(x => x !== val) : [...list, val];
    onChange({ ...values, [key]: next });
  }

  return (
    <aside className={cn('card p-4 space-y-5 sticky top-20', className)}>
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Filters</h3>
        <button
          type="button"
          onClick={() => onChange(emptyFilters)}
          className="text-xs text-muted hover:text-fg"
        >
          Reset
        </button>
      </div>

      <Section title="Make">
        <CheckGroup options={MAKES} values={values.make} onToggle={v => toggle('make', v)} />
      </Section>

      <Section title="Body type">
        <CheckGroup options={BODY} values={values.body_type} onToggle={v => toggle('body_type', v)} />
      </Section>

      <Section title="Fuel">
        <CheckGroup options={FUEL} values={values.fuel_type} onToggle={v => toggle('fuel_type', v)} />
      </Section>

      <Section title="Transmission">
        <CheckGroup options={TRANS} values={values.transmission} onToggle={v => toggle('transmission', v)} />
      </Section>

      <Section title="Price (AED)">
        <div className="grid grid-cols-2 gap-2">
          <NumberInput placeholder="Min"
            value={values.min_price}
            onChange={n => onChange({ ...values, min_price: n })} />
          <NumberInput placeholder="Max"
            value={values.max_price}
            onChange={n => onChange({ ...values, max_price: n })} />
        </div>
      </Section>

      <Section title="Year">
        <div className="grid grid-cols-2 gap-2">
          <NumberInput placeholder="From"
            value={values.min_year}
            onChange={n => onChange({ ...values, min_year: n })} />
          <NumberInput placeholder="To"
            value={values.max_year}
            onChange={n => onChange({ ...values, max_year: n })} />
        </div>
      </Section>

      <Section title="Max mileage (km)">
        <NumberInput placeholder="Any"
          value={values.max_mileage}
          onChange={n => onChange({ ...values, max_mileage: n })} />
      </Section>
    </aside>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = React.useState(true);
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between text-xs uppercase tracking-wider text-muted hover:text-fg"
      >
        <span>{title}</span>
        <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', open ? 'rotate-180' : '')} />
      </button>
      {open && <div className="mt-2">{children}</div>}
    </div>
  );
}

function CheckGroup({
  options, values, onToggle,
}: { options: string[]; values: string[]; onToggle: (v: string) => void }) {
  return (
    <ul className="space-y-1">
      {options.map(o => {
        const checked = values.includes(o);
        return (
          <li key={o}>
            <label className="flex items-center gap-2 px-2 py-2 rounded-lg hover:bg-surface-3 cursor-pointer text-sm tap">
              <span className={cn(
                'h-4 w-4 rounded border flex items-center justify-center transition-colors',
                checked ? 'bg-brand-500 border-brand-500' : 'border-border-strong bg-surface-2',
              )}>
                {checked && (
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-white">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                )}
              </span>
              <input
                type="checkbox"
                className="sr-only"
                checked={checked}
                onChange={() => onToggle(o)}
              />
              <span className="flex-1">{o}</span>
            </label>
          </li>
        );
      })}
    </ul>
  );
}

function NumberInput({
  value, onChange, placeholder,
}: { value?: number; onChange: (n?: number) => void; placeholder?: string }) {
  return (
    <input
      type="number"
      inputMode="numeric"
      placeholder={placeholder}
      value={value ?? ''}
      onChange={e => onChange(e.target.value === '' ? undefined : Number(e.target.value))}
      className="input-base text-sm"
    />
  );
}
