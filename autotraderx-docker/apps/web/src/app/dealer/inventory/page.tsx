'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Search, Sparkles } from 'lucide-react';
import { PageHeader, Breadcrumbs } from '@/components/dealer/page-header';
import { InventoryTable } from '@/components/inventory/inventory-table';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/input';
import toast from 'react-hot-toast';
import { vehiclesApi } from '@/lib/api';
import type { Vehicle, VehicleStatus } from '@/types';

const TABS: { value: 'all' | VehicleStatus; label: string }[] = [
  { value: 'all',         label: 'All' },
  { value: 'available',   label: 'Available' },
  { value: 'reserved',    label: 'Reserved' },
  { value: 'in_transit',  label: 'In transit' },
  { value: 'sold',        label: 'Sold' },
  { value: 'archived',    label: 'Archived' },
];

export default function InventoryPage() {
  const [tab, setTab] = useState<string>('all');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('newest');
  const [items, setItems] = useState<Vehicle[] | null>(null);

  const params = useMemo(
    () => ({
      q,
      sort: sort as any,
      status: tab === 'all' ? undefined : ([tab] as VehicleStatus[]),
      page_size: 50,
    }),
    [q, sort, tab],
  );

  useEffect(() => {
    let cancelled = false;
    setItems(null);
    const t = setTimeout(async () => {
      const res = await vehiclesApi.list(params);
      if (!cancelled) setItems(res.items);
    }, 150);
    return () => { cancelled = true; clearTimeout(t); };
  }, [params]);

  function handleDelete(id: string) {
    setItems(prev => (prev || []).filter(x => x.id !== id));
    toast.success('Vehicle deleted');
  }

  return (
    <div className="max-w-[1400px] mx-auto">
      <Breadcrumbs items={[{ label: 'Dashboard', href: '/dealer/dashboard' }, { label: 'Inventory' }]} />
      <PageHeader
        title="Inventory"
        description="Manage all vehicles, update statuses and prices."
        actions={
          <Link href="/dealer/inventory/new">
            <Button leftIcon={<Plus className="h-4 w-4" />}>
              AI add vehicle <Sparkles className="h-3.5 w-3.5 ml-1" />
            </Button>
          </Link>
        }
      />

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
        <Tabs defaultValue={tab} onValueChange={setTab}>
          <TabsList>
            {TABS.map(t => (
              <TabsTrigger key={t.value} value={t.value}>{t.label}</TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-2">
          <div className="w-full md:w-72">
            <Input
              placeholder="Search make, model, VIN…"
              value={q}
              onChange={e => setQ(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <Select value={sort} onChange={e => setSort(e.target.value)} className="w-44">
            <option value="newest">Newest</option>
            <option value="price_desc">Price ↓</option>
            <option value="price_asc">Price ↑</option>
            <option value="mileage_asc">Mileage ↑</option>
            <option value="year_desc">Year ↓</option>
          </Select>
        </div>
      </div>

      {items === null ? (
        <div className="card overflow-hidden">
          <div className="h-12 bg-surface-2" />
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-16 border-t border-border animate-pulse-soft bg-surface/40" />
          ))}
        </div>
      ) : (
        <InventoryTable rows={items} onDelete={handleDelete} />
      )}
    </div>
  );
}
