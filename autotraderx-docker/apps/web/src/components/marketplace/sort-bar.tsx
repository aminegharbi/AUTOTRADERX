'use client';
import { Select } from '@/components/ui/input';

export function SortBar({
  value, onChange, total,
}: { value: string; onChange: (v: string) => void; total: number }) {
  return (
    <div className="flex items-center justify-between gap-3 mb-4">
      <p className="text-sm text-muted">
        <span className="font-semibold text-fg">{total.toLocaleString()}</span>{' '}
        results
      </p>
      <Select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="max-w-[200px]"
      >
        <option value="newest">Newest first</option>
        <option value="price_asc">Price: low to high</option>
        <option value="price_desc">Price: high to low</option>
        <option value="mileage_asc">Mileage: low to high</option>
        <option value="year_desc">Year: newest</option>
      </Select>
    </div>
  );
}
