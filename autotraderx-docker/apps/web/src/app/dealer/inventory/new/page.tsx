'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { CheckCircle2, Sparkles, Save, Wand2 } from 'lucide-react';
import { PageHeader, Breadcrumbs } from '@/components/dealer/page-header';
import { AIDropzone } from '@/components/dealer/ai-dropzone';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { StockVariantsEditor } from '@/components/inventory/stock-variants-editor';
import { MarketPriceComparison } from '@/components/analytics/market-price-comparison';
import { MakeModelSelector } from '@/components/inventory/make-model-selector';
import { aiApi, vehiclesApi } from '@/lib/api';
import type { AIVehicleData, Vehicle, StockVariant } from '@/types';
import { formatAED } from '@/lib/format';

export default function NewVehiclePage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [ai, setAi] = useState<AIVehicleData | null>(null);
  const [variants, setVariants] = useState<StockVariant[]>([]);
  const [form, setForm] = useState<Partial<Vehicle>>({
    status: 'available',
    price_negotiable: true,
    gcc_spec: true,
    export_eligible: true,
  });

  function set<K extends keyof Vehicle>(k: K, v: Vehicle[K] | undefined) {
    setForm(f => ({ ...f, [k]: v }));
  }

  async function onFile(f: File) {
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setAnalyzing(true);
    try {
      const data = await aiApi.scanFromImage(f);
      setAi(data);
      setForm(prev => ({
        ...prev,
        make: data.make, model: data.model, year: data.year,
        trim: data.trim, body_type: data.body_type,
        engine_type: data.engine_type, fuel_type: data.fuel_type,
        transmission: data.transmission, drive_type: data.drive_type,
        horsepower: data.horsepower, vin: data.vin,
        exterior_color: data.exterior_color, interior_color: data.interior_color,
        title: data.title, description: data.description,
        features: data.features,
        price_aed: data.ai_suggested_price,
        ai_suggested_price: data.ai_suggested_price,
        ai_min_price: data.ai_min_price,
        ai_max_price: data.ai_max_price,
        ai_confidence: data.confidence,
      }));
      toast.success(`Detected with ${Math.round(data.confidence * 100)}% confidence`);
    } catch {
      toast.error('AI analysis failed');
    } finally {
      setAnalyzing(false);
    }
  }

  async function regenerateContent() {
    const data = await aiApi.generateContent(form);
    set('title', data.title);
    set('description', data.description);
    set('features', data.features);
    toast.success('Content regenerated');
  }

  async function suggestPrice() {
    const p = await aiApi.suggestPrice(form);
    set('price_aed', p.suggested);
    set('ai_suggested_price', p.suggested);
    set('ai_min_price', p.min);
    set('ai_max_price', p.max);
    toast.success('Price suggested');
  }

  async function handleSave() {
    setSaving(true);
    try {
      await vehiclesApi.create({ ...form, stock_variants: variants });
      toast.success('Vehicle published');
      router.push('/dealer/inventory');
    } catch {
      // demo mode
      toast.success('Vehicle published (demo)');
      router.push('/dealer/inventory');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-[1400px] mx-auto">
      <Breadcrumbs
        items={[
          { label: 'Dashboard', href: '/dealer/dashboard' },
          { label: 'Inventory', href: '/dealer/inventory' },
          { label: 'Add vehicle' },
        ]}
      />
      <PageHeader
        title="AI add vehicle"
        description="Drop a photo, let the AI fill the form, then review and publish."
      />

      <div className="grid lg:grid-cols-[1.1fr_1fr] gap-5">
        <div className="space-y-4">
          <AIDropzone onFile={onFile} loading={analyzing} preview={preview} />

          {ai && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-gold-400" /> AI detection
                  </CardTitle>
                  <Badge tone="brand">{Math.round(ai.confidence * 100)}% confidence</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <Progress value={ai.confidence * 100} />
                {ai.brand_hierarchy && ai.brand_hierarchy.length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap text-xs">
                    <span className="text-muted uppercase tracking-wider">Hierarchy:</span>
                    {ai.brand_hierarchy.map((h, i) => (
                      <span key={i} className="flex items-center gap-1.5">
                        <span className="font-medium text-fg">{h}</span>
                        {i < ai.brand_hierarchy!.length - 1 && <span className="text-muted">›</span>}
                      </span>
                    ))}
                    {ai.catalog_match && ai.catalog_match.matched_via !== 'none' && (
                      <Badge tone="success" className="ml-auto">
                        catalog · {ai.catalog_match.matched_via}
                      </Badge>
                    )}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <Info k="Make"        v={ai.make} />
                  <Info k="Model"       v={ai.model} />
                  <Info k="Year"        v={ai.year} />
                  <Info k="Trim"        v={ai.trim} />
                  <Info k="Body type"   v={ai.body_type} />
                  <Info k="Transmission" v={ai.transmission} />
                  <Info k="Fuel"        v={ai.fuel_type} />
                  <Info k="VIN"         v={ai.vin} />
                </div>
                {ai.ai_suggested_price && (
                  <div className="mt-2 p-3 rounded-xl bg-brand-500/10 border border-brand-500/25 flex items-center justify-between">
                    <div className="text-xs">
                      Suggested price · <span className="text-muted">{formatAED(ai.ai_min_price)} – {formatAED(ai.ai_max_price)}</span>
                    </div>
                    <div className="text-base font-semibold">{formatAED(ai.ai_suggested_price)}</div>
                  </div>
                )}
                <div className="flex flex-wrap gap-2 pt-2">
                  <Button size="sm" variant="outline" leftIcon={<Wand2 className="h-3.5 w-3.5" />} onClick={regenerateContent}>
                    Regenerate content
                  </Button>
                  <Button size="sm" variant="outline" leftIcon={<Wand2 className="h-3.5 w-3.5" />} onClick={suggestPrice}>
                    Re-suggest price
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Listing details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Cascading Make → Model selector (catalog-backed, walks parent_group hierarchy) */}
            <MakeModelSelector
              value={{
                make: form.make,
                model: form.model,
                brand_id: form.brand_id,
                model_id: form.model_id,
                parent_group: form.parent_group,
                body_type: form.body_type,
              }}
              onChange={sel => setForm(f => ({
                ...f,
                make:          sel.make ?? f.make,
                model:         sel.model ?? f.model,
                brand_id:      sel.brand_id,
                model_id:      sel.model_id,
                parent_group:  sel.parent_group,
                country_of_origin: f.country_of_origin || sel.country_origin,
                body_type:     sel.body_type     ?? f.body_type,
                fuel_type:     f.fuel_type       ?? sel.fuel_types?.[0],
                gcc_spec:      f.gcc_spec        ?? sel.gcc_spec_default,
              }))}
            />

            <div className="grid grid-cols-2 gap-3">
              <Field label="Year" required>
                <Input type="number" value={form.year || ''} onChange={e => set('year', Number(e.target.value))} />
              </Field>
              <Field label="Trim">
                <Input value={form.trim || ''} onChange={e => set('trim', e.target.value)} />
              </Field>
              <Field label="Body type">
                <Select value={form.body_type || ''} onChange={e => set('body_type', e.target.value)}>
                  <option value="">—</option>
                  {['SUV','Sedan','Coupe','Wagon','Pickup','Hatchback'].map(o => <option key={o}>{o}</option>)}
                </Select>
              </Field>
              <Field label="Transmission">
                <Select value={form.transmission || ''} onChange={e => set('transmission', e.target.value)}>
                  <option value="">—</option>
                  {['Automatic','Manual','PDK','Tiptronic','Single-speed'].map(o => <option key={o}>{o}</option>)}
                </Select>
              </Field>
              <Field label="Fuel">
                <Select value={form.fuel_type || ''} onChange={e => set('fuel_type', e.target.value)}>
                  <option value="">—</option>
                  {['Petrol','Diesel','Hybrid','Electric'].map(o => <option key={o}>{o}</option>)}
                </Select>
              </Field>
              <Field label="Drive">
                <Select value={form.drive_type || ''} onChange={e => set('drive_type', e.target.value)}>
                  <option value="">—</option>
                  {['AWD','RWD','FWD','4WD'].map(o => <option key={o}>{o}</option>)}
                </Select>
              </Field>
              <Field label="Mileage (km)">
                <Input type="number" value={form.mileage_km || ''} onChange={e => set('mileage_km', Number(e.target.value))} />
              </Field>
              <Field label="Horsepower">
                <Input type="number" value={form.horsepower || ''} onChange={e => set('horsepower', Number(e.target.value))} />
              </Field>
              <Field label="Exterior color">
                <Input value={form.exterior_color || ''} onChange={e => set('exterior_color', e.target.value)} />
              </Field>
              <Field label="Interior color">
                <Input value={form.interior_color || ''} onChange={e => set('interior_color', e.target.value)} />
              </Field>
              <Field label="VIN">
                <Input value={form.vin || ''} onChange={e => set('vin', e.target.value)} />
              </Field>
              <Field label="Status">
                <Select value={form.status || 'available'} onChange={e => set('status', e.target.value as any)}>
                  {['available','reserved','pending_payment','sold','exported','in_transit','archived'].map(o => <option key={o}>{o}</option>)}
                </Select>
              </Field>
              <Field label="Price (AED)" required>
                <Input type="number" value={form.price_aed || ''} onChange={e => set('price_aed', Number(e.target.value))} />
              </Field>
              <Field label="Negotiable">
                <Select value={String(form.price_negotiable)} onChange={e => set('price_negotiable', e.target.value === 'true')}>
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </Select>
              </Field>
            </div>

            <Field label="Title (SEO)">
              <Input value={form.title || ''} onChange={e => set('title', e.target.value)} />
            </Field>
            <Field label="Description">
              <Textarea
                rows={4}
                value={form.description || ''}
                onChange={e => set('description', e.target.value)}
              />
            </Field>

            {/* Stock by color */}
            <div className="pt-2 border-t border-border">
              <StockVariantsEditor
                variants={variants}
                onChange={setVariants}
                basePrice={form.price_aed}
              />
            </div>

            {/* Market comparison */}
            <div className="pt-2">
              <MarketPriceComparison vehicle={form} currentPrice={form.price_aed} />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Button
                onClick={handleSave}
                loading={saving}
                leftIcon={<Save className="h-4 w-4" />}
                className="flex-1"
              >
                Publish vehicle
              </Button>
              <Button variant="outline" onClick={() => history.back()}>Cancel</Button>
            </div>

            {ai && (
              <div className="flex items-center gap-2 text-xs text-success pt-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                AI-prepared listing ready to publish
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <Label required={required}>{label}</Label>
      {children}
    </div>
  );
}

function Info({ k, v }: { k: string; v?: string | number }) {
  return (
    <div className="p-2.5 rounded-lg bg-surface-2 border border-border">
      <div className="text-[10px] uppercase tracking-wider text-muted">{k}</div>
      <div className="text-sm font-medium mt-0.5 truncate">{v || '—'}</div>
    </div>
  );
}
