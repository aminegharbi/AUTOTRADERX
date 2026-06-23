'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Menu, X, Car, ChevronRight, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const NAV = [
  { href: '/marketplace', label: 'Marketplace' },
  { href: '/#features',   label: 'Features' },
  { href: '/#how',        label: 'How it works' },
  { href: '/#pricing',    label: 'Pricing' },
];

export function MarketingHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 transition-all duration-200',
        scrolled
          ? 'glass border-b border-border shadow-soft'
          : 'bg-transparent border-b border-transparent',
      )}
    >
      <div className="container flex items-center justify-between h-16">
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <div className="h-9 w-9 rounded-xl bg-brand-gradient flex items-center justify-center shadow-glow">
            <Car className="h-5 w-5 text-white" />
          </div>
          <div className="leading-tight">
            <div className="font-semibold tracking-tight text-fg">AutoTradeX</div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted">Dubai</div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {NAV.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className="px-3 py-2 text-sm text-fg/75 hover:text-fg rounded-lg hover:bg-surface-3 transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <Link
            href="/marketplace"
            className="px-3 py-2 text-sm text-muted hover:text-fg flex items-center gap-1.5 rounded-lg hover:bg-surface-3"
          >
            <Search className="h-4 w-4" /> Search
          </Link>
          <Link href="/login">
            <Button variant="ghost" size="sm">Sign in</Button>
          </Link>
          <Link href="/register">
            <Button size="sm" rightIcon={<ChevronRight className="h-4 w-4" />}>
              Start free
            </Button>
          </Link>
        </div>

        <button
          className="md:hidden p-2 rounded-lg hover:bg-surface-3 tap"
          onClick={() => setOpen(o => !o)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <div
        className={cn(
          'md:hidden border-t border-border overflow-hidden transition-all',
          open ? 'max-h-[420px]' : 'max-h-0',
        )}
      >
        <div className="container py-3 flex flex-col gap-1">
          {NAV.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className="px-3 py-3 text-sm rounded-lg hover:bg-surface-3"
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <div className="flex gap-2 pt-2">
            <Link href="/login" className="flex-1" onClick={() => setOpen(false)}>
              <Button variant="outline" size="md" className="w-full">Sign in</Button>
            </Link>
            <Link href="/register" className="flex-1" onClick={() => setOpen(false)}>
              <Button size="md" className="w-full">Start free</Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
