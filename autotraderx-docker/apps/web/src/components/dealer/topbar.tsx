'use client';
import * as React from 'react';
import { Bell, Search, Plus, Menu } from 'lucide-react';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { Dropdown, DropdownItem, DropdownSeparator } from '@/components/ui/dropdown';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/lib/store';
import { authApi } from '@/lib/api';

export function Topbar({ title, onMenuClick }: { title?: string; onMenuClick?: () => void }) {
  const user = useAuthStore(s => s.user);
  const clear = useAuthStore(s => s.clear);
  const setAuth = useAuthStore(s => s.setAuth);

  React.useEffect(() => {
    if (!user) {
      authApi.me().then(u => {
        if (u) setAuth(u, localStorage.getItem('access_token') || 'demo');
      }).catch(() => undefined);
    }
  }, [user, setAuth]);

  return (
    <header className="h-16 border-b border-border bg-surface/80 backdrop-blur sticky top-0 z-30 flex items-center justify-between gap-3 px-3 md:px-6 safe-top">
      <div className="min-w-0 flex items-center gap-2">
        {/* Mobile hamburger */}
        <button
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="lg:hidden h-10 w-10 grid place-items-center rounded-xl hover:bg-surface-2 tap"
        >
          <Menu className="h-5 w-5" />
        </button>
        {/* Mobile mini-logo */}
        <Link href="/dealer/dashboard" className="lg:hidden flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-brand-gradient grid place-items-center">
            <svg viewBox="0 0 24 24" className="h-4 w-4 text-white" fill="none" stroke="currentColor" strokeWidth={2.2}><path d="M5 11l2-5h10l2 5"/><circle cx="7" cy="15" r="2"/><circle cx="17" cy="15" r="2"/></svg>
          </div>
          <span className="text-sm font-semibold text-fg">AutoTradeX</span>
        </Link>
        {title && <h1 className="hidden lg:block text-sm md:text-base font-semibold truncate">{title}</h1>}
      </div>

      <div className="hidden md:block flex-1 max-w-md">
        <Input
          placeholder="Search vehicles, leads, dealers…"
          leftIcon={<Search className="h-4 w-4" />}
        />
      </div>

      <div className="flex items-center gap-2">
        <Link href="/dealer/inventory/new" className="hidden sm:inline-flex">
          <Button size="sm" leftIcon={<Plus className="h-4 w-4" />}>AI add</Button>
        </Link>

        <Dropdown
          trigger={
            <button className="relative h-9 w-9 grid place-items-center rounded-xl bg-surface-2 border border-border hover:bg-surface-3">
              <Bell className="h-4 w-4" />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-danger" />
            </button>
          }
        >
          <div className="px-3 py-2 text-xs uppercase tracking-wider text-muted">Notifications</div>
          <DropdownSeparator />
          <DropdownItem>
            <div className="text-sm">New lead on <b>BMW X7</b></div>
            <div className="text-[11px] text-muted mt-0.5">2 min ago</div>
          </DropdownItem>
          <DropdownItem>
            <div className="text-sm">Payment received <Badge tone="success">AED 415k</Badge></div>
            <div className="text-[11px] text-muted mt-0.5">1 h ago</div>
          </DropdownItem>
          <DropdownItem>
            <div className="text-sm">AI re-priced <b>3 vehicles</b></div>
            <div className="text-[11px] text-muted mt-0.5">Today</div>
          </DropdownItem>
        </Dropdown>

        <Dropdown
          trigger={
            <button className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-white/5">
              <Avatar name={user?.name} size="sm" />
              <div className="hidden sm:block text-left leading-tight">
                <div className="text-xs font-medium truncate max-w-[120px]">{user?.name || 'Dealer'}</div>
                <div className="text-[10px] text-muted truncate max-w-[120px]">
                  {user?.dealer?.company_name || 'Account'}
                </div>
              </div>
            </button>
          }
        >
          <DropdownItem>Profile</DropdownItem>
          <DropdownItem>Billing</DropdownItem>
          <DropdownItem>Team</DropdownItem>
          <DropdownSeparator />
          <DropdownItem
            danger
            onClick={() => { clear(); window.location.href = '/login'; }}
          >
            Sign out
          </DropdownItem>
        </Dropdown>
      </div>
    </header>
  );
}
