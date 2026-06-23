import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import * as React from 'react';

export interface Crumb { label: string; href?: string }

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className="flex items-center gap-1 text-xs text-muted mb-4 overflow-x-auto no-scrollbar">
      {items.map((c, i) => (
        <React.Fragment key={i}>
          {i > 0 && <ChevronRight className="h-3 w-3 opacity-60 shrink-0" />}
          {c.href ? (
            <Link href={c.href} className="hover:text-white whitespace-nowrap">{c.label}</Link>
          ) : (
            <span className="text-white whitespace-nowrap">{c.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}

export function PageHeader({
  title, description, actions,
}: {
  title: string; description?: string; actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="text-sm text-muted mt-1">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
