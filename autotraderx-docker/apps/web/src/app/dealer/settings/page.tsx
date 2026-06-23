'use client';
import { useEffect, useState } from 'react';
import { Save, ShieldCheck, Languages, Building2, Globe } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, Breadcrumbs } from '@/components/dealer/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input, Label, Textarea, Select } from '@/components/ui/input';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { dealersApi } from '@/lib/api';
import type { Dealer } from '@/types';

export default function SettingsPage() {
  const [dealer, setDealer] = useState<Dealer | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => { dealersApi.me().then(setDealer); }, []);

  function set<K extends keyof Dealer>(k: K, v: Dealer[K]) {
    setDealer(d => (d ? { ...d, [k]: v } : d));
  }

  async function save() {
    setSaving(true);
    try {
      if (dealer) await dealersApi.update(dealer);
      toast.success('Settings saved');
    } catch { toast.success('Settings saved (demo)'); }
    finally { setSaving(false); }
  }

  if (!dealer) return null;

  return (
    <div className="max-w-3xl mx-auto">
      <Breadcrumbs items={[{ label: 'Dashboard', href: '/dealer/dashboard' }, { label: 'Settings' }]} />
      <PageHeader title="Settings" description="Manage your dealership profile and preferences." />

      <Tabs defaultValue="profile">
        <TabsList className="mb-4">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="company">Company</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Public profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar name={dealer.company_name} size="lg" />
                <div>
                  <Button variant="outline" size="sm">Upload new logo</Button>
                  <p className="text-[11px] text-muted mt-1">PNG or SVG, square, 512×512+</p>
                </div>
                {dealer.is_verified && (
                  <Badge tone="success" className="ml-auto">
                    <ShieldCheck className="h-3 w-3" /> Verified
                  </Badge>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="company">Company name</Label>
                  <Input id="company" value={dealer.company_name} onChange={e => set('company_name', e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="dealer_type">Type</Label>
                  <Input id="dealer_type" value={dealer.dealer_type || ''} onChange={e => set('dealer_type', e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="free_zone">Free Zone</Label>
                  <Select id="free_zone" value={dealer.free_zone || ''} onChange={e => set('free_zone', e.target.value)}>
                    <option value="">—</option>
                    <option>DUCAMZ</option>
                    <option>Jebel Ali</option>
                    <option>DAFZA</option>
                    <option>RAKEZ</option>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="website">Website</Label>
                  <Input id="website" value={dealer.website || ''} onChange={e => set('website', e.target.value)} leftIcon={<Globe className="h-4 w-4" />} />
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" value={dealer.phone || ''} onChange={e => set('phone', e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="whatsapp">WhatsApp</Label>
                  <Input id="whatsapp" value={dealer.whatsapp || ''} onChange={e => set('whatsapp', e.target.value)} />
                </div>
              </div>

              <div>
                <Label htmlFor="address">Address</Label>
                <Textarea id="address" value={dealer.address || ''} onChange={e => set('address', e.target.value)} />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <Label>Languages spoken</Label>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {(dealer.languages || []).map(l => (
                      <Badge key={l} tone="brand"><Languages className="h-3 w-3" /> {l}</Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <Label>Export destinations</Label>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {(dealer.export_destinations || []).map(d => (
                      <Badge key={d} tone="gold">{d}</Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button onClick={save} loading={saving} leftIcon={<Save className="h-4 w-4" />}>
              Save changes
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="company">
          <Card>
            <CardHeader><CardTitle>Company &amp; legal</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="text-sm text-muted flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                Trade licence, VAT and KYC details — managed by admin.
              </div>
              <Button variant="outline">Request changes</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="billing">
          <Card>
            <CardHeader><CardTitle>Subscription</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-muted">Current plan</div>
                  <div className="text-lg font-semibold mt-0.5 capitalize">{dealer.subscription_tier} plan</div>
                </div>
                <Badge tone="gold">Active</Badge>
              </div>
              <Button className="mt-4">Upgrade plan</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="team">
          <Card>
            <CardHeader><CardTitle>Team members</CardTitle></CardHeader>
            <CardContent>
              <p className="text-sm text-muted">Invite teammates to manage inventory and leads. (Coming soon.)</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
