import Link from 'next/link';
import { Car, Github, Linkedin, Twitter } from 'lucide-react';

export function MarketingFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-border mt-24">
      <div className="container py-12 grid md:grid-cols-4 gap-8">
        <div>
          <Link href="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-brand-gradient flex items-center justify-center">
              <Car className="h-4 w-4 text-white" />
            </div>
            <div className="font-semibold">AutoTradeX Dubai</div>
          </Link>
          <p className="mt-3 text-sm text-muted leading-relaxed">
            AI-powered automotive trading platform for Dubai Free Zones —
            faster listings, smarter pricing, global reach.
          </p>
          <div className="flex gap-2 mt-4 text-muted">
            <a className="p-2 rounded-lg hover:bg-surface-3 tap" href="#"><Twitter className="h-4 w-4" /></a>
            <a className="p-2 rounded-lg hover:bg-surface-3 tap" href="#"><Linkedin className="h-4 w-4" /></a>
            <a className="p-2 rounded-lg hover:bg-surface-3 tap" href="#"><Github  className="h-4 w-4" /></a>
          </div>
        </div>

        {[
          { title: 'Product', links: [['Marketplace','/marketplace'],['Dealer Portal','/dealer/dashboard'],['Pricing','#pricing'],['Changelog','#']] },
          { title: 'Company',  links: [['About','#'],['Careers','#'],['Press','#'],['Contact','#']] },
          { title: 'Legal',    links: [['Privacy','#'],['Terms','#'],['Security','#'],['DPA','#']] },
        ].map(col => (
          <div key={col.title}>
            <div className="text-xs uppercase tracking-wider text-muted mb-3">{col.title}</div>
            <ul className="space-y-2">
              {col.links.map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="text-sm text-fg/75 hover:text-fg">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-border">
        <div className="container py-5 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-muted">
          <div>© {year} AutoTradeX Dubai. All rights reserved.</div>
          <div>Made with ❤ in the UAE</div>
        </div>
      </div>
    </footer>
  );
}
