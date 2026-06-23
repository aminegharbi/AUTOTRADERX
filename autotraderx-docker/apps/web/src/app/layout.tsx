import type { Metadata, Viewport } from 'next';
import { ToasterProvider } from '@/components/ui/toaster';
import './globals.css';

// NOTE: We intentionally do NOT use `next/font/google` here because some
// corporate networks block fonts.googleapis.com with TLS interception.
// Inter is loaded via globals.css with a safe system-font fallback stack.

export const metadata: Metadata = {
  title: {
    default: 'AutoTradeX Dubai — AI Automotive Trading Platform',
    template: '%s · AutoTradeX Dubai',
  },
  description:
    'The fastest vehicle inventory, pricing & CRM platform for Dubai Free Zone dealers. AI scanner, dynamic pricing, global export.',
  metadataBase: new URL('https://autotraderx.ae'),
  openGraph: {
    title: 'AutoTradeX Dubai',
    description: 'AI-powered automotive trading platform for Dubai.',
    type: 'website',
  },
  icons: { icon: '/favicon.ico' },
};

export const viewport: Viewport = {
  themeColor: '#070710',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body data-theme="light" className="bg-canvas text-fg antialiased font-sans">
        {children}
        <ToasterProvider />
      </body>
    </html>
  );
}

