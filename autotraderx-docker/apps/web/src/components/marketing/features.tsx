import {
  Camera, BrainCircuit, Globe, MessagesSquare, ShieldCheck, BarChart3,
} from 'lucide-react';

const FEATURES = [
  {
    icon: Camera,
    title: 'AI Vehicle Scanner',
    text: 'Snap a photo, get full make/model/trim, VIN extraction and condition assessment in seconds.',
  },
  {
    icon: BrainCircuit,
    title: 'Dynamic Pricing',
    text: 'Live market comparison against UAE & GCC listings. Min/Max/Suggested in real time.',
  },
  {
    icon: Globe,
    title: 'Global Export',
    text: 'Tooling for Africa, CIS, Asia. GCC-spec, customs paperwork & shipping integrations.',
  },
  {
    icon: MessagesSquare,
    title: 'Built-in CRM',
    text: 'WhatsApp, email, phone — all leads in one place. Auto-routed by language & priority.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Dealer',
    text: 'Free Zone verification, escrow-ready payments, trust score across the marketplace.',
  },
  {
    icon: BarChart3,
    title: 'Real-time Analytics',
    text: 'Stock turnover, average days in inventory, conversion rate, by-make breakdown.',
  },
];

export function MarketingFeatures() {
  return (
    <section id="features" className="container py-20 md:py-28">
      <div className="text-center max-w-2xl mx-auto">
        <div className="text-xs uppercase tracking-[0.2em] text-brand-500 font-semibold mb-3">Why AutoTradeX</div>
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-fg">
          Everything a Dubai dealer needs, in one place
        </h2>
        <p className="mt-3 text-muted text-base md:text-lg">
          From a single photo to a closed deal in the buyer's country — automated.
        </p>
      </div>

      <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {FEATURES.map(f => (
          <div
            key={f.title}
            className="card card-hover p-6 group"
          >
            <div className="h-11 w-11 rounded-xl bg-brand-50 dark:bg-brand-500/15 border border-brand-100 dark:border-brand-500/30 text-brand-600 dark:text-brand-300 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <f.icon className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-fg">{f.title}</h3>
            <p className="text-sm text-muted mt-1.5 leading-relaxed">{f.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
