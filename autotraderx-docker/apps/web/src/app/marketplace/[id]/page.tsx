'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { MarketingHeader } from '@/components/marketing/header';
import { MarketingFooter } from '@/components/marketing/footer';
import { Gallery } from '@/components/marketplace/gallery';
import { StatusBadge, Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Gauge, Fuel, Calendar, Cog, Palette, Globe2, Star,
  Phone, MessageCircle, Mail, ShieldCheck, Cpu, MapPin, Heart, Share2,
} from 'lucide-react';
import { vehiclesApi, dealersApi } from '@/lib/api';
import { formatAED, formatMileage } from '@/lib/format';
import type { Vehicle, Dealer } from '@/types';
import Link from 'next/link';
import { StockVariantsViewer } from '@/components/marketplace/stock-variants-viewer';
import { MarketPriceComparison } from '@/components/analytics/market-price-comparison';

export default function VehicleDetailPage() {
  const params = useParams<{ id: string }>();
  const [v, setV] = useState<Vehicle | null>(null);
  const [dealer, setDealer] = useState<Dealer | null>(null);
  const [variantId, setVariantId] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!params?.id) return;
    vehiclesApi.get(params.id).then(setV);
    dealersApi.me().then(setDealer);
  }, [params?.id]);

  if (!v) return <DetailSkeleton />;

  const images = v.image_urls?.length ? v.image_urls : v.primary_image_url ? [v.primary_image_url] : [];
  const specs = [
    { icon: Calendar, label: 'Year',         value: v.year },
    { icon: Gauge,    label: 'Mileage',      value: formatMileage(v.mileage_km) },
    { icon: Fuel,     label: 'Fuel',         value: v.fuel_type },
    { icon: Cog,      label: 'Transmission', value: v.transmission },
    { icon: Cpu,      label: 'Engine',       value: v.engine_type },
    { icon: Palette,  label: 'Exterior',     value: v.exterior_color },
    { icon: Palette,  label: 'Interior',     value: v.interior_color },
    { icon: Globe2,   label: 'Origin',       value: v.country_of_origin },
  ].filter(s => s.value);

  return (
    <>
      <MarketingHeader />
      <main className="container py-8">
        <div className="text-xs text-muted mb-3">
          <Link href="/marketplace" className="hover:text-fg">Marketplace</Link>
          <span className="mx-1.5">/</span>
          <span className="text-fg">{v.year} {v.make} {v.model}</span>
        </div>

        <div className="grid lg:grid-cols-[1fr_380px] gap-6">
          <div>
            <Gallery images={images} alt={`${v.year} ${v.make} ${v.model}`} />

            <div className="mt-6 flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <StatusBadge status={v.status} />
                  {v.gcc_spec && <Badge tone="gold">GCC spec</Badge>}
                  {v.export_eligible && <Badge tone="brand">Export eligible</Badge>}
                </div>
                <h1 className="mt-2 text-2xl md:text-3xl font-semibold tracking-tight">
                  {v.year} {v.make} {v.model} {v.trim && <span className="text-muted font-normal">· {v.trim}</span>}
                </h1>
                <p className="text-muted text-sm mt-1 flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5" /> Dubai, UAE
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" leftIcon={<Heart className="h-4 w-4" />}>Save</Button>
                <Button variant="ghost"   size="sm" leftIcon={<Share2 className="h-4 w-4" />}>Share</Button>
              </div>
            </div>

            <Card className="mt-6 p-5">
              <h2 className="font-semibold mb-3">Specifications</h2>
              <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
                {specs.map(s => (
                  <div key={s.label} className="flex items-start gap-2.5 p-3 rounded-xl bg-surface-2 border border-border">
                    <div className="h-8 w-8 rounded-lg bg-surface-3 grid place-items-center text-brand-300 shrink-0">
                      <s.icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-muted">{s.label}</div>
                      <div className="text-sm font-medium mt-0.5">{s.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {v.description && (
              <Card className="mt-6 p-5">
                <h2 className="font-semibold mb-3">Description</h2>
                <p className="text-sm text-fg/80 leading-relaxed whitespace-pre-line">{v.description}</p>
              </Card>
            )}

            {v.features && v.features.length > 0 && (
              <Card className="mt-6 p-5">
                <h2 className="font-semibold mb-3">Features &amp; equipment</h2>
                <div className="flex flex-wrap gap-2">
                  {v.features.map(f => (
                    <span key={f} className="pill bg-surface-2 border border-border text-fg/80">
                      {f}
                    </span>
                  ))}
                </div>
              </Card>
            )}

            {/* Market price comparison */}
            <div className="mt-6">
              <MarketPriceComparison vehicle={v} currentPrice={v.price_aed} variant="full" />
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-20 self-start">
            <Card className="p-5">
              <div className="text-xs uppercase tracking-wider text-muted">Asking price</div>
              <div className="text-3xl font-semibold mt-1">{formatAED(v.price_aed)}</div>
              {v.price_negotiable && (
                <div className="text-xs text-muted mt-1">Negotiable</div>
              )}
              {v.ai_suggested_price && (
                <div className="mt-4 p-3 rounded-xl bg-brand-50 dark:bg-brand-500/10 border border-brand-200 dark:border-brand-500/25">
                  <div className="text-[11px] uppercase tracking-wider text-brand-700 dark:text-brand-300 mb-1">AI market estimate</div>
                  <div className="text-sm flex items-center gap-2 flex-wrap">
                    <span className="font-semibold">{formatAED(v.ai_suggested_price)}</span>
                    <span className="text-muted">({formatAED(v.ai_min_price)} – {formatAED(v.ai_max_price)})</span>
                  </div>
                </div>
              )}
              <div className="mt-5 grid grid-cols-1 gap-2">
                <Button leftIcon={<MessageCircle className="h-4 w-4" />}>Message dealer</Button>
                <Button variant="outline" leftIcon={<Phone className="h-4 w-4" />}>Call</Button>
                <Button variant="ghost"   leftIcon={<Mail  className="h-4 w-4" />}>Email</Button>
              </div>
            </Card>

            {/* Stock variants viewer */}
            {v.stock_variants && v.stock_variants.length > 0 && (
              <Card className="p-5">
                <StockVariantsViewer
                  variants={v.stock_variants}
                  basePrice={v.price_aed}
                  value={variantId}
                  onChange={setVariantId}
                />
              </Card>
            )}

            {dealer && (
              <Card className="p-5">
                <div className="flex items-start gap-3">
                  <Avatar name={dealer.company_name} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-semibold truncate">{dealer.company_name}</h3>
                      {dealer.is_verified && (
                        <ShieldCheck className="h-3.5 w-3.5 text-success" />
                      )}
                    </div>
                    <div className="flex items-center gap-1 mt-0.5 text-xs text-muted">
                      <Star className="h-3 w-3 text-gold-500" fill="currentColor" />
                      <span className="text-fg">{dealer.rating.toFixed(1)}</span>
                      <span>· {dealer.review_count} reviews</span>
                    </div>
                    {dealer.free_zone && (
                      <div className="text-[11px] mt-1 text-muted">{dealer.free_zone} · {dealer.dealer_type}</div>
                    )}
                  </div>
                </div>
                {dealer.specialties && dealer.specialties.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {dealer.specialties.slice(0, 4).map(s => (
                      <span key={s} className="pill bg-surface-2 border border-border text-fg/80 text-[11px]">
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </Card>
            )}
          </aside>
        </div>
      </main>
      <MarketingFooter />
    </>
  );
}

function DetailSkeleton() {
  return (
    <>
      <MarketingHeader />
      <main className="container py-8">
        <div className="grid lg:grid-cols-[1fr_380px] gap-6">
          <div>
            <Skeleton className="aspect-[16/10]" />
            <div className="mt-5 space-y-3">
              <Skeleton className="h-7 w-2/3" />
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-40" />
            </div>
          </div>
          <div className="space-y-3">
            <Skeleton className="h-44" />
            <Skeleton className="h-32" />
          </div>
        </div>
      </main>
      <MarketingFooter />
    </>
  );
}
