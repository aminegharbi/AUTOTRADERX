'use client';
import { useEffect, useMemo, useState } from 'react';
import { MarketingHeader } from '@/components/marketing/header';
import { MarketingFooter } from '@/components/marketing/footer';
import { SearchBar } from '@/components/marketplace/search-bar';
import { FiltersSidebar, emptyFilters, type FilterValues } from '@/components/marketplace/filters-sidebar';
import { SortBar } from '@/components/marketplace/sort-bar';
import { VehicleCard, VehicleCardSkeleton } from '@/components/marketplace/vehicle-card';
import { EmptyState } from '@/components/ui/empty-state';
import { Search } from 'lucide-react';
import { vehiclesApi } from '@/lib/api';
import type { Vehicle } from '@/types';

export default function MarketplacePage() {
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('newest');
  const [filters, setFilters] = useState<FilterValues>(emptyFilters);
  const [items, setItems] = useState<Vehicle[] | null>(null);
  const [total, setTotal] = useState(0);

  const params = useMemo(
    () => ({ q, sort: sort as any, ...filters }),
    [q, sort, filters],
  );

  useEffect(() => {
    let cancelled = false;
    setItems(null);
    const t = setTimeout(async () => {
      const res = await vehiclesApi.list(params);
      if (cancelled) return;
      setItems(res.items);
      setTotal(res.total);
    }, 200);
    return () => { cancelled = true; clearTimeout(t); };
  }, [params]);

  return (
    <>
      <MarketingHeader />
      <main className="container py-8 md:py-12">
        <div className="flex flex-col gap-1 mb-6">
          <h1 className="text-3xl font-semibold tracking-tight">Dubai marketplace</h1>
          <p className="text-muted text-sm">Verified Free Zone listings, GCC-spec, AI-priced.</p>
        </div>

        <div className="mb-6">
          <SearchBar value={q} onChange={setQ} />
        </div>

        <div className="grid lg:grid-cols-[280px_1fr] gap-6">
          <FiltersSidebar values={filters} onChange={setFilters} />

          <div className="min-w-0">
            <SortBar value={sort} onChange={setSort} total={total} />

            {items === null && (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, i) => <VehicleCardSkeleton key={i} />)}
              </div>
            )}

            {items && items.length === 0 && (
              <EmptyState
                icon={<Search className="h-5 w-5" />}
                title="No vehicles match your filters"
                description="Try removing a filter or broadening your search."
              />
            )}

            {items && items.length > 0 && (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {items.map(v => <VehicleCard key={v.id} v={v} />)}
              </div>
            )}
          </div>
        </div>
      </main>
      <MarketingFooter />
    </>
  );
}

