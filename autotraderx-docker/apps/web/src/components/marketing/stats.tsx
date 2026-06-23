const STATS = [
  { value: '12k+',   label: 'vehicles listed' },
  { value: '850+',   label: 'verified dealers' },
  { value: '38',     label: 'export destinations' },
  { value: '4.9/5',  label: 'dealer satisfaction' },
];

export function MarketingStats() {
  return (
    <section className="relative border-y border-border bg-surface">
      <div className="container py-10 md:py-12 grid grid-cols-2 md:grid-cols-4 gap-6">
        {STATS.map(s => (
          <div key={s.label} className="text-center">
            <div className="text-3xl md:text-4xl font-bold tracking-tight text-gradient-brand">
              {s.value}
            </div>
            <div className="text-[11px] md:text-xs uppercase tracking-wider text-muted mt-1.5">{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
