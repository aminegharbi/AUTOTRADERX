'use client';
import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Search, Phone, Mail, MessageSquare, Filter } from 'lucide-react';
import { PageHeader, Breadcrumbs } from '@/components/dealer/page-header';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Avatar } from '@/components/ui/avatar';
import { Badge, StatusBadge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { Card } from '@/components/ui/card';
import { leadsApi } from '@/lib/api';
import { formatRelative } from '@/lib/format';
import type { Lead, LeadStage } from '@/types';

const STAGES: { value: 'all' | LeadStage; label: string }[] = [
  { value: 'all',          label: 'All' },
  { value: 'new',          label: 'New' },
  { value: 'contacted',    label: 'Contacted' },
  { value: 'qualified',    label: 'Qualified' },
  { value: 'negotiating',  label: 'Negotiating' },
  { value: 'won',          label: 'Won' },
  { value: 'lost',         label: 'Lost' },
];

export default function LeadsPage() {
  const [tab, setTab] = useState<string>('all');
  const [q, setQ] = useState('');
  const [items, setItems] = useState<Lead[] | null>(null);

  useEffect(() => {
    leadsApi.list().then(setItems);
  }, []);

  const filtered = useMemo(() => {
    if (!items) return [];
    let arr = [...items];
    if (tab !== 'all') arr = arr.filter(l => l.stage === tab);
    if (q) {
      const Q = q.toLowerCase();
      arr = arr.filter(l =>
        `${l.name ?? ''} ${l.email ?? ''} ${l.phone ?? ''}`.toLowerCase().includes(Q),
      );
    }
    return arr;
  }, [items, tab, q]);

  return (
    <div className="max-w-[1400px] mx-auto">
      <Breadcrumbs items={[{ label: 'Dashboard', href: '/dealer/dashboard' }, { label: 'Leads' }]} />
      <PageHeader
        title="Leads & CRM"
        description="All your inbound inquiries — WhatsApp, email, phone."
      />

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
        <Tabs defaultValue={tab} onValueChange={setTab}>
          <TabsList>
            {STAGES.map(s => <TabsTrigger key={s.value} value={s.value}>{s.label}</TabsTrigger>)}
          </TabsList>
        </Tabs>
        <div className="w-full md:w-72">
          <Input
            placeholder="Search name, email, phone…"
            leftIcon={<Search className="h-4 w-4" />}
            value={q}
            onChange={e => setQ(e.target.value)}
          />
        </div>
      </div>

      {items && filtered.length === 0 && (
        <EmptyState
          icon={<Filter className="h-5 w-5" />}
          title="No matching leads"
          description="Try a different filter or search."
        />
      )}

      <div className="grid gap-3">
        {filtered.map(l => (
          <Card key={l.id} className="p-4 flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <Avatar name={l.name} size="lg" />
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="font-medium truncate">{l.name || 'Anonymous'}</div>
                  <StatusBadge status={l.stage} />
                  {l.priority === 'high' && <Badge tone="danger">High priority</Badge>}
                  {l.source && <Badge tone="muted">{l.source}</Badge>}
                </div>
                <div className="text-xs text-muted mt-0.5 flex items-center gap-3 flex-wrap">
                  {l.email && <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {l.email}</span>}
                  {l.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {l.phone}</span>}
                  <span>Created {formatRelative(l.created_at)}</span>
                </div>
                {l.notes && <p className="text-xs text-muted mt-1.5 line-clamp-2">{l.notes}</p>}
              </div>
            </div>

            {l.vehicle && (
              <Link
                href={`/marketplace/${l.vehicle.id}`}
                className="flex items-center gap-2 p-2 rounded-xl bg-surface-2 border border-border hover:border-border-strong min-w-[200px]"
              >
                <div className="h-10 w-14 rounded-md bg-surface-3 relative overflow-hidden shrink-0">
                  {l.vehicle.primary_image_url && (
                    <Image src={l.vehicle.primary_image_url} alt="" fill sizes="56px" className="object-cover" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-muted">Interested in</div>
                  <div className="text-sm font-medium truncate">
                    {l.vehicle.year} {l.vehicle.make} {l.vehicle.model}
                  </div>
                </div>
              </Link>
            )}

            <div className="flex items-center gap-2">
              <a className="p-2 rounded-lg hover:bg-white/5 text-muted hover:text-white" title="Call" href={`tel:${l.phone}`}><Phone className="h-4 w-4" /></a>
              <a className="p-2 rounded-lg hover:bg-white/5 text-muted hover:text-white" title="Email" href={`mailto:${l.email}`}><Mail className="h-4 w-4" /></a>
              <a className="p-2 rounded-lg hover:bg-white/5 text-muted hover:text-white" title="WhatsApp" href={`https://wa.me/${(l.phone||'').replace(/\D/g,'')}`} target="_blank" rel="noreferrer"><MessageSquare className="h-4 w-4" /></a>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
