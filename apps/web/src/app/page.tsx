'use client';

import { useEffect, useMemo, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/footer';
import { CatalogSection } from '@/components/sections/catalog-section';
import { FeaturesCalculatorSection } from '@/components/sections/features-calculator-section';
import { GuidesSection } from '@/components/sections/guides-section';
import { HeroSection } from '@/components/sections/hero-section';
import { MissionServicesSection } from '@/components/sections/mission-services-section';
import { RateComparisonSection } from '@/components/sections/rate-comparison-section';
import { StatsSection } from '@/components/sections/stats-section';
import { TestimonialsFaqSection } from '@/components/sections/testimonials-faq-section';
import { apiFetch } from '@/lib/api';
import type { CmsArticle, CmsBanner, ExchangeRates, Plan } from '@/lib/types';

export default function HomePage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [banners, setBanners] = useState<CmsBanner[]>([]);
  const [articles, setArticles] = useState<CmsArticle[]>([]);
  const [fx, setFx] = useState<ExchangeRates | null>(null);
  const [currency, setCurrency] = useState<string>('IDR');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadData() {
      try {
        const [plansRes, bannersRes, articlesRes, fxRes] = await Promise.all([
          apiFetch<Plan[]>('/plans'),
          apiFetch<CmsBanner[]>('/cms/banners'),
          apiFetch<CmsArticle[]>('/cms/articles'),
          apiFetch<ExchangeRates>('/external/rates'),
        ]);
        if (!active) return;
        setPlans(plansRes);
        setBanners(bannersRes);
        setArticles(articlesRes);
        setFx(fxRes);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadData();
    return () => {
      active = false;
    };
  }, []);

  const rates = fx?.rates ?? { IDR: 1 };
  const heroHeadline = banners[0]?.title || 'Stay connected anywhere you roam';
  const heroPlan = plans[0];
  const maxRentalDays = useMemo(
    () => (plans.length > 0 ? Math.max(...plans.map((p) => p.maxDays)) : 30),
    [plans],
  );

  return (
    <main className="min-h-screen bg-background">
      <Navbar />

      <HeroSection headline={heroHeadline} heroPlan={heroPlan} />

      <StatsSection
        planCount={plans.length}
        maxRentalDays={maxRentalDays}
        articleCount={articles.length}
      />

      <MissionServicesSection />

      <FeaturesCalculatorSection
        plans={plans}
        fx={fx}
        currency={currency}
        onCurrencyChange={setCurrency}
      />

      <CatalogSection
        plans={plans}
        loading={loading}
        currency={currency}
        rates={rates}
        onCurrencyChange={setCurrency}
      />

      <RateComparisonSection plans={plans} currency={currency} rates={rates} />

      <GuidesSection articles={articles} />

      <TestimonialsFaqSection />

      <Footer />
    </main>
  );
}
