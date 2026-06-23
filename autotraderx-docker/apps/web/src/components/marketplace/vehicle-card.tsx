'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { Gauge, Fuel, Calendar, MapPin, Heart, ShieldCheck } from 'lucide-react';
import { StatusBadge, Badge } from '@/components/ui/badge';
import { formatAED, formatMileage } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Vehicle } from '@/types';

export function VehicleCard({ v, href }: { v: Vehicle; href?: string }) {
  const link = href || `/marketplace/${v.id}`;
  const [saved, setSaved] = useState(false);

  return (
    <Link
      href={link}
      className="card card-hover group block overflow-hidden focus-visible:ring-2 focus-visible:ring-brand-400/60"
    >
      <div className="relative aspect-[4/3] bg-surface-3 overflow-hidden">
        {v.primary_image_url ? (
          <Image
            src={v.primary_image_url}
            alt={`${v.year} ${v.make} ${v.model}`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 33vw, 25vw"
            className="object-cover group-hover:scale-[1.04] transition-transform duration-500"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-5xl opacity-60">🚗</div>
        )}

        {/* Top badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 max-w-[70%]">
          <StatusBadge status={v.status} />
          {v.gcc_spec && <Badge tone="gold">GCC</Badge>}
        </div>

        {/* Save button (44x44 touch target) */}
        <button
          type="button"
          onClick={e => { e.preventDefault(); setSaved(s => !s); }}
          aria-label={saved ? 'Remove from saved' : 'Save vehicle'}
          className="absolute top-2 right-2 h-10 w-10 rounded-full bg-surface/95 backdrop-blur grid place-items-center hover:scale-105 transition-transform shadow-soft"
        >
          <Heart
            className={cn('h-4 w-4 transition-colors', saved ? 'fill-rose-500 text-rose-500' : 'text-fg/70')}
          />
        </button>

        {v.ai_confidence != null && v.ai_confidence > 0.9 && (
          <div className="absolute bottom-3 left-3">
            <Badge tone="brand">
              <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse-soft" />
              AI verified
            </Badge>
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-semibold tracking-tight truncate text-fg">
              {v.year} {v.make} {v.model}
            </h3>
            <p className="text-xs text-muted truncate mt-0.5">
              {v.trim || v.body_type || '—'}
            </p>
          </div>
          <div className="text-right shrink-0">
            <div className="text-lg font-bold text-fg leading-none">
              {formatAED(v.price_aed, { compact: true })}
            </div>
            {v.price_negotiable && (
              <div className="text-[10px] text-muted mt-1">negotiable</div>
            )}
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-y-1.5 text-xs text-muted">
          <Spec icon={Gauge}    value={formatMileage(v.mileage_km)} />
          <Spec icon={Fuel}     value={v.fuel_type || '—'} />
          <Spec icon={Calendar} value={String(v.year)} />
          <Spec icon={MapPin}   value="Dubai" />
        </div>

        {v.ai_suggested_price && v.price_aed && (
          <PriceVsMarket price={v.price_aed} suggested={v.ai_suggested_price} />
        )}
      </div>
    </Link>
  );
}

function Spec({ icon: Icon, value }: { icon: any; value: string }) {
  return (
    <span className="flex items-center gap-1.5 truncate">
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span className="truncate">{value}</span>
    </span>
  );
}

function PriceVsMarket({ price, suggested }: { price: number; suggested: number }) {
  const diff = ((price - suggested) / suggested) * 100;
  const isGood = diff <= 0;        // priced at or below market = great deal
  const isFair = diff > 0 && diff <= 4;
  const tone: 'success' | 'warning' | 'default' = isGood ? 'success' : isFair ? 'warning' : 'default';
  const label =
    isGood ? `${Math.abs(diff).toFixed(0)}% below market`
    : isFair ? 'Fair price'
    : `${diff.toFixed(0)}% above market`;
  return (
    <div className="mt-2.5 pt-2.5 border-t border-border flex items-center gap-1.5">
      <ShieldCheck className="h-3 w-3 text-muted" />
      <span className="text-[11px] text-muted">vs. market</span>
      <Badge tone={tone} className="text-[10px] ml-auto py-0">{label}</Badge>
    </div>
  );
}

export function VehicleCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="aspect-[4/3] bg-surface-3 animate-pulse-soft" />
      <div className="p-4 space-y-2">
        <div className="h-4 bg-surface-3 rounded w-2/3 animate-pulse-soft" />
        <div className="h-3 bg-surface-3 rounded w-1/3 animate-pulse-soft" />
        <div className="h-4 bg-surface-3 rounded w-1/2 animate-pulse-soft mt-3" />
      </div>
    </div>
  );
}
