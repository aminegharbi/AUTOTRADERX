'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowRight, Sparkles, Zap, Search, ShieldCheck, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';

const QUICK_TAGS = ['Toyota Land Cruiser', 'BMW X7', 'Range Rover', 'Porsche 911', 'Tesla', 'G 63 AMG'];

export function MarketingHero() {
  const router = useRouter();
  const [q, setQ] = useState('');

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    router.push(`/marketplace${q ? `?q=${encodeURIComponent(q)}` : ''}`);
  }

  return (
    <section className="relative overflow-hidden">
      {/* Decorative gradients */}
      <div className="absolute inset-0 bg-radial-fade pointer-events-none" />
      <div
        className="absolute inset-0 bg-grid-pattern opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)] pointer-events-none"
        style={{ backgroundSize: '40px 40px' }}
      />
      {/* Soft gold accent ring */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 h-[420px] w-[420px] rounded-full bg-gold-400/10 blur-3xl pointer-events-none" />

      <div className="container relative pt-16 pb-20 md:pt-24 md:pb-28 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-surface text-xs text-muted mb-6 animate-fade-in shadow-soft">
          <Sparkles className="h-3.5 w-3.5 text-brand-500" />
          New: AI vehicle scanner from a single photo
        </div>

        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-[78px] font-bold tracking-tight max-w-4xl mx-auto leading-[1.05] text-fg">
          The fastest way to{' '}
          <span className="text-gradient-brand">find your next</span>{' '}
          car in Dubai
        </h1>

        <p className="mt-5 md:mt-6 text-base md:text-lg text-muted max-w-2xl mx-auto leading-relaxed">
          Browse <span className="font-semibold text-fg">12,000+</span> verified vehicles
          from <span className="font-semibold text-fg">850+</span> Dubai Free Zone dealers.
          AI-priced, GCC-spec aware, export-ready.
        </p>

        {/* Hero search bar */}
        <form
          onSubmit={onSubmit}
          className="mt-8 max-w-2xl mx-auto bg-surface border border-border rounded-2xl shadow-pop p-1.5 flex items-center gap-1 focus-within:border-brand-400/60 focus-within:ring-4 focus-within:ring-brand-400/15 transition-all"
        >
          <div className="pl-3 text-muted">
            <Search className="h-5 w-5" />
          </div>
          <input
            type="search"
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Try “Land Cruiser 2023”, “BMW X7 GCC”, “electric SUV”…"
            className="flex-1 bg-transparent px-2 py-3 text-fg placeholder:text-subtle text-sm md:text-base outline-none min-w-0"
          />
          <Button type="submit" size="md" rightIcon={<ArrowRight className="h-4 w-4" />}>
            Search
          </Button>
        </form>

        {/* Quick filters */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
          <span className="text-xs text-muted mr-1">Popular:</span>
          {QUICK_TAGS.map(t => (
            <Link
              key={t}
              href={`/marketplace?q=${encodeURIComponent(t)}`}
              className="text-xs px-3 py-1 rounded-full bg-surface border border-border text-fg/80 hover:text-fg hover:border-border-strong transition-colors"
            >
              {t}
            </Link>
          ))}
        </div>

        {/* CTAs */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/marketplace">
            <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Browse marketplace
            </Button>
          </Link>
          <Link href="/register">
            <Button size="lg" variant="outline">
              I'm a dealer — start free
            </Button>
          </Link>
        </div>

        {/* Trust indicators */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted">
          <span className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-success" /> Verified Free-Zone dealers</span>
          <span className="flex items-center gap-1.5"><Zap className="h-3.5 w-3.5 text-gold-500" /> AI-priced listings</span>
          <span className="flex items-center gap-1.5"><Star className="h-3.5 w-3.5 text-gold-500" fill="currentColor" /> 4.9/5 dealer satisfaction</span>
        </div>
      </div>
    </section>
  );
}
