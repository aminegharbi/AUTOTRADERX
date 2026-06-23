import { Camera, FileSpreadsheet, Handshake } from 'lucide-react';

const STEPS = [
  {
    n: '01',
    icon: Camera,
    title: 'Snap & scan',
    text: 'Upload a single photo — AI extracts make, model, trim, VIN, condition.',
  },
  {
    n: '02',
    icon: FileSpreadsheet,
    title: 'AI prices & lists',
    text: 'Real-time market price, SEO-optimized title & description, multi-channel publish.',
  },
  {
    n: '03',
    icon: Handshake,
    title: 'Close the deal',
    text: 'WhatsApp leads land in your CRM. Negotiate, reserve, ship — all from one place.',
  },
];

export function MarketingHow() {
  return (
    <section id="how" className="container py-20 md:py-28">
      <div className="text-center max-w-2xl mx-auto">
        <div className="text-xs uppercase tracking-[0.2em] text-gold-600 dark:text-gold-400 font-semibold mb-3">How it works</div>
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-fg">
          From photo to deal — in under 2 minutes
        </h2>
      </div>

      <div className="mt-12 grid md:grid-cols-3 gap-4">
        {STEPS.map(s => (
          <div key={s.n} className="card card-hover p-6 relative overflow-hidden">
            <div className="absolute -top-4 -right-2 text-7xl font-bold text-fg/[0.05] select-none">
              {s.n}
            </div>
            <div className="h-11 w-11 rounded-xl bg-gold-300/30 dark:bg-gold-500/15 border border-gold-400/40 dark:border-gold-500/30 text-gold-600 dark:text-gold-400 flex items-center justify-center mb-4">
              <s.icon className="h-5 w-5" />
            </div>
            <div className="text-[11px] uppercase tracking-wider text-muted">{`Step ${s.n}`}</div>
            <h3 className="font-semibold text-fg mt-1">{s.title}</h3>
            <p className="text-sm text-muted mt-1.5 leading-relaxed">{s.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
