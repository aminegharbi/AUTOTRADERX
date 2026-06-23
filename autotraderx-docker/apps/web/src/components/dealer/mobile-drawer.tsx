'use client';
import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Car, Plus, Users, BarChart3, Settings,
  Globe2, X, LogOut, Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/lib/store';
import { Avatar } from '@/components/ui/avatar';

const NAV = [
  { href: '/dealer/dashboard',     label: 'Overview',    icon: LayoutDashboard },
  { href: '/dealer/inventory',     label: 'Inventory',   icon: Car },
  { href: '/dealer/inventory/new', label: 'Add vehicle', icon: Plus, accent: true },
  { href: '/dealer/leads',         label: 'Leads / CRM', icon: Users },
  { href: '/dealer/analytics',     label: 'Analytics',   icon: BarChart3 },
  { href: '/marketplace',          label: 'Marketplace', icon: Globe2 },
  { href: '/dealer/settings',      label: 'Settings',    icon: Settings },
];

export function MobileDrawer({
  open,
  onClose,
}: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const user = useAuthStore(s => s.user);
  const clear = useAuthStore(s => s.clear);

  // Lock body scroll when open
  React.useEffect(() => {
    if (open) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = prev; };
    }
  }, [open]);

  // ESC closes
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <div
      className={cn(
        'lg:hidden fixed inset-0 z-50 transition-opacity duration-200',
        open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
      )}
      aria-hidden={!open}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />

      {/* Panel */}
      <aside
        className={cn(
          'absolute left-0 top-0 bottom-0 w-[82vw] max-w-[300px] bg-surface border-r border-border shadow-pop flex flex-col safe-top safe-bottom transition-transform duration-200',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
      >
        {/* Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-border shrink-0">
          <Link href="/dealer/dashboard" onClick={onClose} className="flex items-center gap-2 min-w-0">
            <div className="h-8 w-8 rounded-lg bg-brand-gradient flex items-center justify-center shrink-0">
              <Car className="h-4 w-4 text-white" />
            </div>
            <div className="leading-tight overflow-hidden">
              <div className="font-semibold text-sm truncate text-fg">AutoTradeX</div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-muted">Dubai</div>
            </div>
          </Link>
          <button
            onClick={onClose}
            aria-label="Close navigation"
            className="h-10 w-10 grid place-items-center rounded-xl hover:bg-surface-2 tap"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* User card */}
        {user && (
          <Link
            href="/dealer/settings"
            onClick={onClose}
            className="m-3 p-3 rounded-xl border border-border bg-surface-2 flex items-center gap-3 hover:bg-surface-3"
          >
            <Avatar name={user.name} />
            <div className="min-w-0 leading-tight">
              <div className="text-sm font-semibold truncate text-fg">{user.name || 'Dealer'}</div>
              <div className="text-[11px] text-muted truncate">
                {user.dealer?.company_name || 'My account'}
              </div>
            </div>
          </Link>
        )}

        {/* Nav */}
        <nav className="flex-1 px-3 pb-3 space-y-1 overflow-y-auto">
          {NAV.map(item => {
            const active = pathname === item.href || (item.href !== '/dealer/dashboard' && pathname?.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-3 h-12 px-3 rounded-xl text-sm tap transition-colors',
                  active
                    ? 'bg-brand-500/15 text-brand-300 border border-brand-500/30'
                    : 'text-fg/85 hover:bg-surface-2',
                  item.accent && !active && 'text-gold-400',
                )}
              >
                <item.icon className={cn('h-5 w-5 shrink-0', item.accent && !active && 'text-gold-400')} />
                <span className="truncate">{item.label}</span>
                {item.accent && (
                  <Sparkles className="h-3.5 w-3.5 text-gold-400 ml-auto" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-border shrink-0">
          <button
            onClick={() => { clear(); onClose(); window.location.href = '/login'; }}
            className="flex items-center gap-3 h-12 px-3 w-full text-sm rounded-xl text-fg/85 hover:bg-surface-2 tap"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
