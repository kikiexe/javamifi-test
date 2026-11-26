'use client';

import { useMemo, useState } from 'react';
import { PlanBookingCard } from '@/components/plan-booking-card';
import { CURRENCIES } from '@/lib/storefront-content';
import type { Plan, PlanType } from '@/lib/types';

interface CatalogSectionProps {
  plans: Plan[];
  loading: boolean;
  currency: string;
  rates: Record<string, number>;
  onCurrencyChange: (currency: string) => void;
}

export function CatalogSection({
  plans,
  loading,
  currency,
  rates,
  onCurrencyChange,
}: CatalogSectionProps) {
  const [typeFilter, setTypeFilter] = useState<'ALL' | PlanType>('ALL');
  const [search, setSearch] = useState('');

  const filteredPlans = useMemo(() => {
    return plans.filter((plan) => {
      const matchesType = typeFilter === 'ALL' || plan.type === typeFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        plan.name.toLowerCase().includes(q) ||
        plan.destination.toLowerCase().includes(q) ||
        plan.countryCode.toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [plans, typeFilter, search]);

  return (
    <section id="pricing" className="py-28 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-normal mb-6 text-balance font-serif">
            Featured destinations
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Discover our most popular 5G eSIMs and Pocket WiFi routers. Book in seconds with
            instant confirmation.
          </p>
        </div>

        <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {(['ALL', 'ESIM', 'POCKET_WIFI'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setTypeFilter(tab)}
                className={`rounded-full px-5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                  typeFilter === tab
                    ? 'bg-foreground text-background'
                    : 'bg-white border border-border text-foreground hover:bg-zinc-100'
                }`}
              >
                {tab === 'ALL' ? 'All Plans' : tab === 'ESIM' ? '5G eSIM' : 'Pocket WiFi'}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-1 rounded-full bg-white border border-border p-1">
              {CURRENCIES.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onCurrencyChange(code)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    currency === code
                      ? 'bg-foreground text-background'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search country..."
              className="rounded-full border border-border bg-white px-4 py-2 text-sm text-foreground focus:outline-none focus:border-foreground"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-[440px] rounded-3xl bg-white p-6 animate-pulse" />
            ))}
          </div>
        ) : filteredPlans.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center card-shadow">
            <p className="text-lg font-medium text-foreground">No matching travel plans</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try clearing your search query or switching back to all plan types.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPlans.map((plan) => (
              <PlanBookingCard key={plan.id} plan={plan} currency={currency} rates={rates} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
