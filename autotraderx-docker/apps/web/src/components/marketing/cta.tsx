import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function MarketingCTA() {
  return (
    <section className="container my-20 md:my-28">
      <div className="relative overflow-hidden rounded-3xl border border-border bg-surface p-8 md:p-14 text-center shadow-card">
        <div className="absolute inset-0 bg-radial-fade pointer-events-none" />
        <div className="relative">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-fg">
            Ready to move <span className="text-gradient-gold">faster</span>?
          </h2>
          <p className="text-muted mt-3 max-w-xl mx-auto">
            Join 850+ Dubai dealers already turning their inventory faster with
            AutoTradeX. No credit card required.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link href="/register">
              <Button size="lg" variant="gold" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Start free trial
              </Button>
            </Link>
            <Link href="/marketplace">
              <Button size="lg" variant="outline">Browse marketplace</Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
