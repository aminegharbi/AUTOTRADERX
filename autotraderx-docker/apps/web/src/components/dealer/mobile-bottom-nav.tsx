'use client';
import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Car, Plus, Users, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Sticky bottom navigation for mobile / tablet (< lg).
 * Honours iOS safe-area inset.
 */
const NAV = [
  { href: '/dealer/dashboard',     label: 'Home',    icon: LayoutDashboard },
  { href: '/dealer/inventory',     label: 'Stock',   icon: Car },
  { href: '/dealer/inventory/new', label: 'Add',     icon: Plus,        accent: true },
  { href: '/dealer/leads',         label: 'Leads',   icon: Users },
  { href: '/dealer/analytics',     label: 'Stats',   icon: BarChart3 },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border bg-surface/95 backdrop-blur safe-bottom shadow-[0_-4px_16px_-8px_rgba(0,0,0,0.4)]"
      aria-label="Primary navigation"
    >
      <ul className="grid grid-cols-5 h-[64px] px-1">
        {NAV.map(item => {
          const active = pathname === item.href || (item.href !== '/dealer/dashboard' && pathname?.startsWith(item.href));
          return (
            <li key={item.href} className="contents">
              <Link
                href={item.href}
                className={cn(
                  'group relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium tap rounded-lg mx-0.5 my-1 transition-colors',
                  active ? 'text-brand-300' : 'text-muted hover:text-fg',
                )}
                aria-current={active ? 'page' : undefined}
              >
                <span
                  className={cn(
                    'relative flex items-center justify-center transition-all',
                    item.accent && 'h-9 w-9 rounded-full bg-brand-gradient shadow-glow -mt-3 mb-0.5',
                  )}
                >
                  <item.icon className={cn('h-5 w-5', item.accent && 'text-white', !item.accent && active && 'scale-110')} />
                  {active && !item.accent && (
                    <span className="absolute -top-2 h-1 w-6 rounded-full bg-brand-500" />
                  )}
                </span>
                <span className={cn('truncate max-w-full', item.accent && 'text-fg')}>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
