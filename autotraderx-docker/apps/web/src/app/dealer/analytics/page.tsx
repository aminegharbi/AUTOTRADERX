'use client';
import { useEffect, useState } from 'react';
import { Calendar } from 'lucide-react';
import { PageHeader, Breadcrumbs } from '@/components/dealer/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Select } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatCard } from '@/components/analytics/stat-card';
import { SalesAreaChart, InventoryByMakeChart } from '@/components/analytics/charts';
import { formatAED, formatNumber } from '@/lib/format';
import { analyticsApi } from '@/lib/api';
import type { DashboardStats, SalesPoint, InventoryByMakePoint } from '@/types';

export default function AnalyticsPage() {
  const [range, setRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [sales, setSales] = useState<SalesPoint[]>([]);
  const [byMake, setByMake] = useState<InventoryByMakePoint[]>([]);

  useEffect(() => {
    analyticsApi.stats().then(setStats);
    analyticsApi.inventoryByMake().then(setByMake);
  }, []);
  useEffect(() => { analyticsApi.sales(range).then(setSales); }, [range]);

  return (
    <div className="max-w-[1400px] mx-auto">
      <Breadcrumbs items={[{ label: 'Dashboard', href: '/dealer/dashboard' }, { label: 'Analytics' }]} />
      <PageHeader
        title="Analytics"
        description="Track inventory turnover, lead conversion and revenue trends."
        actions={
          <div className="flex items-center gap-2">
            <Tabs defaultValue={range} onValueChange={(v) => setRange(v as any)}>
              <TabsList>
                <TabsTrigger value="7d">7d</TabsTrigger>
                <TabsTrigger value="30d">30d</TabsTrigger>
                <TabsTrigger value="90d">90d</TabsTrigger>
              </TabsList>
            </Tabs>
            <Select className="w-44">
              <option>All vehicles</option>
              <option>Available only</option>
              <option>Sold only</option>
            </Select>
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Revenue"           value={formatAED(stats?.revenue_this_month, { compact: true })} delta={18} />
        <StatCard label="Vehicles sold"     value={formatNumber(stats?.sold_this_month)} delta={12} />
        <StatCard label="Avg. days in stock" value={formatNumber(stats?.avg_days_in_stock)} delta={-8} hint="Lower is better" />
        <StatCard label="Conversion rate"   value={`${Math.round((stats?.leads_won_rate ?? 0) * 100)}%`} delta={4} />
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mt-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Revenue trend</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <SalesAreaChart data={sales} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Inventory by brand</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <InventoryByMakeChart data={byMake} />
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Top performing listings</CardTitle>
        </CardHeader>
        <CardContent className="pt-0 divide-y divide-border">
          {[
            { name: '2024 BMW X7 M60i',                views: 1820, leads: 38, roi: '+22%' },
            { name: '2023 Toyota Land Cruiser GR',     views: 1620, leads: 41, roi: '+17%' },
            { name: '2024 Range Rover Autobiography',  views: 1240, leads: 27, roi: '+14%' },
            { name: '2022 Mercedes-AMG G 63',          views: 1080, leads: 19, roi: '+9%'  },
          ].map(row => (
            <div key={row.name} className="flex items-center justify-between py-3">
              <div className="text-sm font-medium truncate">{row.name}</div>
              <div className="flex items-center gap-6 text-xs text-muted">
                <span>{row.views} views</span>
                <span>{row.leads} leads</span>
                <span className="text-success font-medium">{row.roi}</span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="mt-6 text-xs text-muted flex items-center gap-2">
        <Calendar className="h-3.5 w-3.5" /> Updated in real time
      </div>
    </div>
  );
}
