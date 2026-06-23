import { MarketingHeader } from '@/components/marketing/header';
import { MarketingHero } from '@/components/marketing/hero';
import { MarketingStats } from '@/components/marketing/stats';
import { MarketingFeatures } from '@/components/marketing/features';
import { MarketingHow } from '@/components/marketing/how';
import { MarketingCTA } from '@/components/marketing/cta';
import { MarketingFooter } from '@/components/marketing/footer';

export default function HomePage() {
  return (
    <>
      <MarketingHeader />
      <main>
        <MarketingHero />
        <MarketingStats />
        <MarketingFeatures />
        <MarketingHow />
        <MarketingCTA />
      </main>
      <MarketingFooter />
    </>
  );
}

