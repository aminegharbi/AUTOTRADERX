'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Boxes, CheckCircle2, Clock4, DollarSign, Users, BarChart3,
  TrendingUp, Plus, Sparkles,
} from 'lucide-react';
import { PageHeader, Breadcrumbs } from '@/components/dealer/page-header';
import { StatCard } from '@/components/analytics/stat-card';
import { SalesAreaChart, InventoryByMakeChart } from '@/components/analytics/charts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge, StatusBadge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { analyticsApi, vehiclesApi, leadsApi } from '@/lib/api';
import { formatAED, formatNumber, formatRelative } from '@/lib/format';
import type { DashboardStats, SalesPoint, InventoryByMakePoint, Vehicle, Lead } from '@/types';

export default function DealerDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [sales, setSales] = useState<SalesPoint[]>([]);
  const [byMake, setByMake] = useState<InventoryByMakePoint[]>([]);
  const [recent, setRecent] = useState<Vehicle[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);

  useEffect(() => {
    analyticsApi.stats().then(setStats);
    analyticsApi.sales('30d').then(setSales);
    analyticsApi.inventoryByMake().then(setByMake);
    vehiclesApi.list({ page_size: 5, sort: 'newest' }).then(r => setRecent(r.items));
    leadsApi.list().then(l => setLeads(l.slice(0, 5)));
  }, []);

  return (
    <div className="max-w-[1400px] mx-auto">
      <Breadcrumbs items={[{ label: 'Dashboard' }]} />
      <PageHeader
        title={`Hi 👋 — here's what's happening`}
        description="Snapshot of your inventory, pipeline and revenue."
        actions={
          <>
            <Link href="/dealer/inventory/new">
              <Button leftIcon={<Plus className="h-4 w-4" />}>
                <span>AI add vehicle</span>
                <Sparkles className="h-3.5 w-3.5 ml-1" />
              </Button>
            </Link>
            <Link href="/dealer/analytics">
              <Button variant="outline" leftIcon={<BarChart3 className="h-4 w-4" />}>
                Reports
              </Button>
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total stock"      value={formatNumber(stats?.total_stock)}                 delta={6}  icon={<Boxes className="h-4 w-4" />} />
        <StatCard label="Available"        value={formatNumber(stats?.available)}                   delta={3}  icon={<CheckCircle2 className="h-4 w-4" />} />
        <StatCard label="Sold this month"  value={formatNumber(stats?.sold_this_month)}             delta={12} icon={<TrendingUp className="h-4 w-4" />} />
        <StatCard label="Revenue (MTD)"    value={formatAED(stats?.revenue_this_month, { compact: true })} delta={18} icon={<DollarSign className="h-4 w-4" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
        <Card className="lg:col-span-2">
          <CardHeader className="flex items-center justify-between">
            <div>
              <CardTitle>Revenue — last 30 days</CardTitle>
              <p className="text-xs text-muted mt-1">Daily revenue (AED)</p>
            </div>
            <Badge tone="brand">+18%</Badge>
          </CardHeader>
          <CardContent className="pt-0">
            <SalesAreaChart data={sales} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Inventory by brand</CardTitle>
            <p className="text-xs text-muted mt-1">Current available stock</p>
          </CardHeader>
          <CardContent className="pt-0">
            <InventoryByMakeChart data={byMake} />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
        <Card className="lg:col-span-2">
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Recent listings</CardTitle>
            <Link href="/dealer/inventory" className="text-xs text-brand-300 hover:underline">View all</Link>
          </CardHeader>
          <CardContent className="pt-0 divide-y divide-border">
            {recent.length === 0 && <p className="text-sm text-muted py-6 text-center">No listings yet.</p>}
            {recent.map(v => (
              <div key={v.id} className="flex items-center gap-3 py-3">
                <div className="h-12 w-16 rounded-md bg-surface-3 overflow-hidden shrink-0"
                     style={{
                       backgroundImage: v.primary_image_url ? `url(${v.primary_image_url})` : undefined,
                       backgroundSize: 'cover', backgroundPosition: 'center',
                     }} />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{v.year} {v.make} {v.model}</div>
                  <div className="text-xs text-muted truncate">{v.trim || v.body_type} · {formatRelative(v.listed_at)}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-semibold">{formatAED(v.price_aed)}</div>
                  <div className="mt-0.5"><StatusBadge status={v.status} /></div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Hot leads</CardTitle>
            <Link href="/dealer/leads" className="text-xs text-brand-300 hover:underline">All leads</Link>
          </CardHeader>
          <CardContent className="pt-0 divide-y divide-border">
            {leads.length === 0 && <p className="text-sm text-muted py-6 text-center">No leads yet.</p>}
            {leads.map(l => (
              <div key={l.id} className="flex items-center gap-3 py-3">
                <Avatar name={l.name} size="sm" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{l.name}</div>
                  <div className="text-xs text-muted truncate">
                    {l.vehicle ? `${l.vehicle.year} ${l.vehicle.make} ${l.vehicle.model}` : l.country}
                  </div>
                </div>
                <StatusBadge status={l.stage} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
        <MiniMetric icon={<Users className="h-4 w-4" />} label="Open leads"
                    value={formatNumber(stats?.leads_open)} />
        <MiniMetric icon={<Clock4 className="h-4 w-4" />} label="Avg. days in stock"
                    value={formatNumber(stats?.avg_days_in_stock)} />
        <MiniMetric icon={<TrendingUp className="h-4 w-4" />} label="Marketplace views (7d)"
                    value={formatNumber(stats?.views_this_week)} />
      </div>
    </div>
  );
}

function MiniMetric({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="card p-4 flex items-center gap-3">
      <div className="h-9 w-9 rounded-xl bg-surface-3 grid place-items-center text-brand-300">{icon}</div>
      <div>
        <div className="text-xs uppercase tracking-wider text-muted">{label}</div>
        <div className="text-lg font-semibold mt-0.5">{value}</div>
      </div>
    </div>
  );
}

