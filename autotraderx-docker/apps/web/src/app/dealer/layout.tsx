'use client';
import * as React from 'react';
import { Sidebar } from '@/components/dealer/sidebar';
import { Topbar } from '@/components/dealer/topbar';
import { MobileDrawer } from '@/components/dealer/mobile-drawer';
import { MobileBottomNav } from '@/components/dealer/mobile-bottom-nav';

export default function DealerLayout({ children }: { children: React.ReactNode }) {
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  return (
    <div data-theme="dark" className="min-h-screen bg-canvas text-fg">
      <div className="flex min-h-screen">
        {/* Desktop sidebar */}
        <Sidebar />

        {/* Mobile slide-over drawer */}
        <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

        <div className="flex-1 min-w-0 flex flex-col">
          <Topbar onMenuClick={() => setDrawerOpen(true)} />
          <main className="flex-1 p-4 md:p-6 lg:p-8 pb-[calc(env(safe-area-inset-bottom)+72px)] lg:pb-8 animate-fade-in">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile bottom nav */}
      <MobileBottomNav />
    </div>
  );
}
