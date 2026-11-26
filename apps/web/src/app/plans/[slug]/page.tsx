'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Check, Globe, Calendar, MapPin } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { PlanReservationForm } from '@/components/plan-reservation-form';
import { apiFetch } from '@/lib/api';
import { getPlanCoverImage } from '@/lib/plan-assets';
import type { CountryMetadata, ExchangeRates, Plan } from '@/lib/types';

export default function PlanDetailPage() {
  const params = useParams<{ slug: string }>();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [country, setCountry] = useState<CountryMetadata | null>(null);
  const [rates, setRates] = useState<Record<string, number>>({ IDR: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadPlan() {
      try {
        const [planData, fxData] = await Promise.all([
          apiFetch<Plan>(`/plans/${params.slug}`),
          apiFetch<ExchangeRates>('/external/rates'),
        ]);
        setPlan(planData);
        setRates(fxData.rates);
        const countryData = await apiFetch<CountryMetadata>(
          `/external/countries/${planData.countryCode}`,
        );
        setCountry(countryData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load plan');
      } finally {
        setLoading(false);
      }
    }
    loadPlan();
  }, [params.slug]);

  const coverImg = getPlanCoverImage(plan);

  return (
    <main className="min-h-screen bg-background pt-28 pb-20 px-6">
      <Navbar />
      <div className="max-w-7xl mx-auto">
        <Link
          href="/#pricing"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to featured travel plans
        </Link>

        {loading ? (
          <div className="mt-8 rounded-3xl bg-white p-12 text-sm text-muted-foreground card-shadow">
            Loading plan details...
          </div>
        ) : !plan ? (
          <div className="mt-8 rounded-3xl bg-white p-12 text-sm text-rose-700 card-shadow">
            {error || 'Plan not found.'}
          </div>
        ) : (
          <div className="mt-8 grid gap-10 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-7">
              <div className="overflow-hidden rounded-3xl bg-white card-shadow">
                <div className="relative aspect-[16/9] w-full">
                  <Image src={coverImg} alt={plan.name} fill className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6 text-white">
                    <span className="inline-block rounded-full bg-white/20 backdrop-blur-md px-3.5 py-1 text-xs font-medium mb-2">
                      {plan.type === 'ESIM' ? 'Instant 5G eSIM' : 'Pocket WiFi Router'}
                    </span>
                    <h1 className="font-serif text-3xl sm:text-4xl font-normal">{plan.name}</h1>
                  </div>
                </div>

                <div className="p-6 sm:p-8 space-y-6">
                  <div className="flex flex-wrap gap-6 text-sm text-slate-600">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      <span>
                        {plan.destination} • {plan.speedSpec}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {plan.dataQuota} • {plan.minDays} to {plan.maxDays} days
                      </span>
                    </div>
                  </div>

                  <p className="text-muted-foreground leading-relaxed">{plan.description}</p>

                  <div className="grid sm:grid-cols-2 gap-3 pt-2">
                    {plan.features.map((feature) => (
                      <div
                        key={feature}
                        className="flex items-center gap-2.5 rounded-xl bg-zinc-50 p-3 text-sm text-foreground"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-white">
                          <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                        </span>
                        {feature}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {country && (
                <div className="rounded-3xl bg-white p-6 sm:p-8 card-shadow">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2.5">
                      <Globe className="h-5 w-5 text-foreground" />
                      <h2 className="font-serif text-2xl font-normal">
                        Destination profile (REST Countries API)
                      </h2>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                      {country.source === 'restcountries_live' ? 'Live API' : 'Cached'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-8 text-sm">
                    <img
                      src={country.flagSvg}
                      alt={country.name}
                      className="h-10 w-16 rounded-lg border border-border object-cover"
                    />
                    <div>
                      <span className="text-xs text-muted-foreground uppercase tracking-wider">
                        Capital
                      </span>
                      <p className="font-semibold text-foreground">{country.capital}</p>
                    </div>
                    <div>
                      <span className="text-xs text-muted-foreground uppercase tracking-wider">
                        Region
                      </span>
                      <p className="font-semibold text-foreground">{country.region}</p>
                    </div>
                    <div>
                      <span className="text-xs text-muted-foreground uppercase tracking-wider">
                        Dial Code
                      </span>
                      <p className="font-semibold text-foreground">{country.callingCode}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <PlanReservationForm plan={plan} rates={rates} />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
