'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';
import type { Order, Plan } from '@/lib/types';

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const INDONESIA_DIAL_CODE = '+62';
const PHONE_MIN_DIGITS = 9;
const PHONE_MAX_DIGITS = 13;
const DIAL_CODE_INPUT_PADDING = '3.25rem';

// Hanya menyimpan digit nomor setelah +62 (input "0812..." atau "+62812..." dinormalisasi menjadi "812...")
function normalizeLocalPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  const withoutDialCode = digits.startsWith('62') ? digits.slice(2) : digits;
  return withoutDialCode.replace(/^0+/, '').slice(0, PHONE_MAX_DIGITS);
}

interface PlanReservationFormProps {
  plan: Plan;
  rates: Record<string, number>;
}

export function PlanReservationForm({ plan, rates }: PlanReservationFormProps) {
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);
  const fiveDaysLater = new Date(Date.now() + 4 * MS_PER_DAY).toISOString().slice(0, 10);

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(fiveDaysLater);
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const days = Math.max(
    1,
    Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / MS_PER_DAY) + 1,
  );
  const totalIdr = plan.pricePerDayIdr * days * quantity;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await apiFetch<{ order: Order; checkoutPath: string }>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          planSlug: plan.slug,
          customerName,
          customerEmail,
          customerPhone: `${INDONESIA_DIAL_CODE}${customerPhone}`,
          startDate,
          endDate,
          quantity,
        }),
      });
      router.push(res.checkoutPath);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create order');
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl bg-white p-6 sm:p-8 card-shadow space-y-5"
    >
      <div>
        <h2 className="font-serif text-3xl font-normal text-foreground">
          Reserve your plan
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Valid duration: {plan.minDays} to {plan.maxDays} days
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-700">
          {error}
        </div>
      )}

      <div>
        <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Full Name
        </label>
        <input
          required
          type="text"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          placeholder="Your full name"
          className="form-input mt-1.5"
        />
      </div>

      <div>
        <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Delivery Email
        </label>
        <input
          required
          type="email"
          value={customerEmail}
          onChange={(e) => setCustomerEmail(e.target.value)}
          placeholder="you@domain.com"
          className="form-input mt-1.5"
        />
      </div>

      <div>
        <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">
          WhatsApp Number
        </label>
        <div className="relative mt-1.5">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-foreground">
            {INDONESIA_DIAL_CODE}
          </span>
          <input
            required
            type="tel"
            inputMode="numeric"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(normalizeLocalPhone(e.target.value))}
            placeholder="812 3456 7890"
            minLength={PHONE_MIN_DIGITS}
            maxLength={PHONE_MAX_DIGITS}
            className="form-input"
            style={{ paddingLeft: DIAL_CODE_INPUT_PADDING }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Start Date
          </label>
          <input
            required
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="form-input mt-1.5"
          />
        </div>
        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">
            End Date
          </label>
          <input
            required
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="form-input mt-1.5"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Quantity
        </label>
        <input
          type="number"
          min={1}
          max={10}
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          className="form-input mt-1.5"
        />
      </div>

      <div className="rounded-2xl bg-zinc-50 p-4 text-sm space-y-2">
        <div className="flex justify-between text-muted-foreground">
          <span>
            {days} days x {quantity} unit(s)
          </span>
          <span>{formatMoney(plan.pricePerDayIdr, 'IDR', rates)}/day</span>
        </div>
        <div className="flex justify-between border-t border-border pt-2 text-xl font-bold text-foreground">
          <span>Total due</span>
          <span>{formatMoney(totalIdr, 'IDR', rates)}</span>
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full relative flex items-center justify-between bg-foreground text-background rounded-full pl-6 pr-1.5 py-1.5 transition-all duration-300 hover:opacity-90 disabled:opacity-50 cursor-pointer"
      >
        <span className="text-sm font-medium">
          {submitting ? 'Creating checkout session...' : 'Continue to payment'}
        </span>
        <span className="w-10 h-10 bg-background rounded-full flex items-center justify-center">
          <ArrowUpRight className="w-4 h-4 text-foreground" />
        </span>
      </button>
    </form>
  );
}
