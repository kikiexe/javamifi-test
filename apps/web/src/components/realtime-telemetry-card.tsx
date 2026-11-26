'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plane, Sparkles, ArrowRight } from 'lucide-react';
import { formatMoney } from '@/lib/api';
import type { ExchangeRates, Plan } from '@/lib/types';

const CURRENCIES = ['IDR', 'USD', 'EUR', 'JPY', 'SGD'] as const;

// Estimasi rata-rata tarif roaming harian operator seluler konvensional
const CARRIER_ROAMING_PER_DAY_IDR = 150000;

export function RealtimeTelemetryCard({
  plans,
  fx,
  currency,
  onCurrencyChange,
}: {
  plans: Plan[];
  fx: ExchangeRates | null;
  currency: string;
  onCurrencyChange: (code: string) => void;
}) {
  const [selectedSlug, setSelectedSlug] = useState('');
  const [tripDays, setTripDays] = useState(7);

  useEffect(() => {
    if (plans[0] && !selectedSlug) {
      setSelectedSlug(plans[0].slug);
    }
  }, [plans, selectedSlug]);

  const rates = fx?.rates ?? { IDR: 1 };
  const selectedPlan = plans.find((p) => p.slug === selectedSlug) ?? plans[0];

  const roamfiTotalIdr = selectedPlan ? selectedPlan.pricePerDayIdr * tripDays : 0;
  const carrierRoamingTotalIdr = CARRIER_ROAMING_PER_DAY_IDR * tripDays;
  const savedIdr = Math.max(0, carrierRoamingTotalIdr - roamfiTotalIdr);
  const savedPercent =
    carrierRoamingTotalIdr > 0
      ? Math.round((savedIdr / carrierRoamingTotalIdr) * 100)
      : 70;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      viewport={{ once: true }}
      className="w-full rounded-3xl bg-white p-6 sm:p-8 card-shadow"
    >
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Trip Cost & Savings Calculator</h3>
          <p className="text-xs text-slate-500">
            See how much you save vs standard mobile carrier roaming
          </p>
        </div>
        <div className="inline-flex items-center gap-1 rounded-full bg-slate-100 p-1">
          {CURRENCIES.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => onCurrencyChange(code)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                currency === code
                  ? 'bg-black text-white'
                  : 'text-slate-600 hover:text-black'
              }`}
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6 space-y-4">
        <div>
          <label
            htmlFor="calc-dest"
            className="block text-xs font-medium uppercase tracking-wider text-slate-500 mb-1.5"
          >
            Where are you traveling?
          </label>
          <select
            id="calc-dest"
            value={selectedSlug}
            onChange={(e) => setSelectedSlug(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-medium text-slate-900 focus:border-black focus:outline-none"
          >
            {plans.map((p) => (
              <option key={p.id} value={p.slug}>
                {p.destination} — {p.name} ({p.type === 'ESIM' ? 'Instant eSIM' : 'Pocket WiFi'})
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="calc-days-slider"
              className="text-xs font-medium uppercase tracking-wider text-slate-500"
            >
              Trip length
            </label>
            <span className="text-sm font-bold text-slate-900">{tripDays} days</span>
          </div>
          <input
            id="calc-days-slider"
            type="range"
            min={selectedPlan?.minDays ?? 1}
            max={selectedPlan?.maxDays ?? 30}
            value={tripDays}
            onChange={(e) => setTripDays(Number(e.target.value))}
            className="w-full accent-black cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-slate-400 mt-1">
            <span>{selectedPlan?.minDays ?? 1} day(s)</span>
            <span>14 days</span>
            <span>{selectedPlan?.maxDays ?? 30} days</span>
          </div>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4">
        <motion.div
          className="rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-100/80 border border-emerald-200/70 p-4 text-black"
          whileHover={{ scale: 1.01 }}
          transition={{ type: 'spring', stiffness: 300 }}
        >
          <div className="flex items-center gap-1.5 mb-1">
            <Plane className="w-4 h-4 text-emerald-700" />
            <p className="text-xs font-medium text-emerald-900">Your RoamFi Total</p>
          </div>
          <AnimatePresence mode="wait">
            <motion.p
              key={`${roamfiTotalIdr}-${currency}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="text-2xl sm:text-3xl font-bold text-slate-900"
            >
              {formatMoney(roamfiTotalIdr, currency, rates)}
            </motion.p>
          </AnimatePresence>
          <p className="mt-1 text-[11px] text-emerald-800">
            {selectedPlan
              ? `${formatMoney(selectedPlan.pricePerDayIdr, currency, rates)} / day • ${selectedPlan.dataQuota}`
              : 'Unlimited high-speed data'}
          </p>
        </motion.div>

        <motion.div
          className="rounded-2xl bg-gradient-to-br from-amber-50 to-orange-100/70 border border-amber-200/70 p-4 text-black"
          whileHover={{ scale: 1.01 }}
          transition={{ type: 'spring', stiffness: 300 }}
        >
          <div className="flex items-center gap-1.5 mb-1">
            <Sparkles className="w-4 h-4 text-amber-700" />
            <p className="text-xs font-medium text-amber-900">Estimated Savings</p>
          </div>
          <AnimatePresence mode="wait">
            <motion.p
              key={`${savedIdr}-${currency}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="text-2xl sm:text-3xl font-bold text-slate-900"
            >
              {formatMoney(savedIdr, currency, rates)}
            </motion.p>
          </AnimatePresence>
          <p className="mt-1 text-[11px] text-amber-900">
            Save ~{savedPercent}% vs regular operator roaming
          </p>
        </motion.div>
      </div>

      <div className="mb-6">
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Popular Destinations This Week
        </p>
        <div className="space-y-2">
          {plans.slice(0, 4).map((p) => {
            const active = p.slug === selectedPlan?.slug;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedSlug(p.slug)}
                className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                  active ? 'bg-slate-900 text-white' : 'bg-slate-50 hover:bg-slate-100 text-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <img
                    src={`https://flagcdn.com/w40/${p.countryCode.toLowerCase()}.png`}
                    alt={p.destination}
                    className="h-3.5 w-5 rounded-xs object-cover"
                  />
                  <span className="text-sm font-medium">{p.destination}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      active ? 'bg-white/20 text-white' : 'bg-slate-200/80 text-slate-700'
                    }`}
                  >
                    {p.type === 'ESIM' ? 'eSIM' : 'Pocket WiFi'}
                  </span>
                </div>
                <span className="text-xs font-semibold">
                  {formatMoney(p.pricePerDayIdr, currency, rates)}/day
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {selectedPlan && (
        <Link
          href={`/plans/${selectedPlan.slug}`}
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-black py-3.5 text-sm font-semibold text-white hover:bg-black/90 transition-colors"
        >
          Book {selectedPlan.destination} for {tripDays} days
          <ArrowRight className="w-4 h-4" />
        </Link>
      )}
    </motion.div>
  );
}
