'use client';
import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Car, Plus, Users, BarChart3, Settings,
  ChevronLeft, ChevronRight, Globe2, LogOut, Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUIStore, useAuthStore } from '@/lib/store';

const NAV = [
  { href: '/dealer/dashboard',     label: 'Overview',    icon: LayoutDashboard },
  { href: '/dealer/inventory',     label: 'Inventory',   icon: Car },
  { href: '/dealer/inventory/new', label: 'Add vehicle', icon: Plus, accent: true },
  { href: '/dealer/leads',         label: 'Leads / CRM', icon: Users },
  { href: '/dealer/analytics',     label: 'Analytics',   icon: BarChart3 },
  { href: '/marketplace',          label: 'Marketplace', icon: Globe2 },
  { href: '/dealer/settings',      label: 'Settings',    icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useUIStore();
  const clear = useAuthStore(s => s.clear);

  return (
    <aside
      className={cn(
        'hidden lg:flex shrink-0 flex-col border-r border-border bg-surface/70 backdrop-blur transition-all duration-200',
        sidebarCollapsed ? 'w-[72px]' : 'w-[240px]',
      )}
    >
      <Link href="/dealer/dashboard" className="h-16 px-4 flex items-center gap-2 border-b border-border">
        <div className="h-8 w-8 rounded-lg bg-brand-gradient flex items-center justify-center shrink-0">
          <Car className="h-4 w-4 text-white" />
        </div>
        {!sidebarCollapsed && (
          <div className="leading-tight overflow-hidden">
            <div className="font-semibold text-sm truncate">AutoTradeX</div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted">Dubai</div>
          </div>
        )}
      </Link>

      <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
        {NAV.map(item => {
          const active = pathname === item.href || (item.href !== '/dealer/dashboard' && pathname?.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'group flex items-center gap-3 h-9 px-2.5 rounded-lg text-sm transition-colors',
                active
                  ? 'bg-brand-500/15 text-brand-200 border border-brand-500/25'
                  : 'text-white/80 hover:bg-white/5',
                item.accent && !active && 'text-gold-400 hover:text-gold-300',
              )}
              title={sidebarCollapsed ? item.label : undefined}
            >
              <item.icon className={cn('h-4 w-4 shrink-0', item.accent && !active && 'text-gold-400')} />
              {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              {!sidebarCollapsed && item.accent && (
                <Sparkles className="h-3 w-3 text-gold-400 ml-auto" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-2 border-t border-border">
        <button
          onClick={() => { clear(); window.location.href = '/login'; }}
          className="flex items-center gap-3 h-9 px-2.5 w-full text-sm rounded-lg text-white/80 hover:bg-white/5"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!sidebarCollapsed && <span>Sign out</span>}
        </button>
        <button
          onClick={toggleSidebar}
          className="mt-1 flex items-center gap-3 h-9 px-2.5 w-full text-sm rounded-lg text-muted hover:bg-white/5"
          aria-label="Collapse sidebar"
        >
          {sidebarCollapsed
            ? <ChevronRight className="h-4 w-4" />
            : <><ChevronLeft className="h-4 w-4" /><span>Collapse</span></>}
        </button>
      </div>
    </aside>
  );
}
