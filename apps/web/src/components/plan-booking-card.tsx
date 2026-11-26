'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Calendar, MapPin, Wifi, Smartphone, Router, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatMoney } from '@/lib/api';
import { getPlanCoverImage } from '@/lib/plan-assets';
import type { Plan } from '@/lib/types';

export function PlanBookingCard({
  plan,
  currency,
  rates,
  className,
}: {
  plan: Plan;
  currency: string;
  rates: Record<string, number>;
  className?: string;
}) {
  const imageSrc = getPlanCoverImage(plan);

  const isEsim = plan.type === 'ESIM';

  return (
    <div
      className={cn(
        'w-full h-full flex flex-col overflow-hidden rounded-3xl bg-white card-shadow',
        className,
      )}
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden">
        <Image src={imageSrc} alt={plan.name} fill className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

        <div className="absolute left-3 top-3 flex items-center gap-2 rounded-lg bg-white/20 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
          <img
            src={`https://flagcdn.com/w40/${plan.countryCode.toLowerCase()}.png`}
            alt={plan.destination}
            className="h-3.5 w-5 rounded-xs object-cover"
          />
          <span>{plan.destination}</span>
        </div>

        <div className="absolute bottom-3 left-3 right-3">
          <div className="mb-1 flex items-center gap-2">
            {isEsim ? (
              <Smartphone className="h-4 w-4 text-white" />
            ) : (
              <Router className="h-4 w-4 text-white" />
            )}
            <span className="text-xs font-medium text-white/90">
              {isEsim ? 'Instant 5G eSIM' : 'Pocket WiFi Router'}
            </span>
          </div>
          <h3 className="text-balance text-xl font-bold text-white leading-snug">{plan.name}</h3>
        </div>
      </div>

      <div className="p-6 flex-1 flex flex-col">
        <div className="mb-4 space-y-2">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <MapPin className="h-4 w-4 shrink-0" />
            <span>
              {plan.destination} • {plan.speedSpec}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Calendar className="h-4 w-4 shrink-0" />
            <span>
              {plan.dataQuota} • {plan.minDays} to {plan.maxDays} days
            </span>
          </div>
        </div>

        {plan.features.length > 0 && (
          <div className="mb-4">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              What&apos;s Included
            </div>
            <div className="flex flex-wrap gap-2">
              {plan.features.slice(0, 3).map((feature, index) => (
                <span
                  key={index}
                  className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700"
                >
                  {feature}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mb-4 flex flex-wrap gap-4 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <Wifi className="h-3.5 w-3.5" />
            <span>Hotspot Ready</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5" />
            <span>{isEsim ? 'Instant QR Email' : 'Airport Pickup'}</span>
          </div>
        </div>

        <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
          <div>
            <div className="text-xs text-slate-500">From</div>
            <div className="text-2xl font-bold text-slate-900">
              {formatMoney(plan.pricePerDayIdr, currency, rates)}
              <span className="text-xs font-normal text-slate-500">/day</span>
            </div>
          </div>
          <Link
            href={`/plans/${plan.slug}`}
            className="rounded-xl bg-foreground px-5 py-3 font-semibold text-background transition-colors hover:bg-foreground/90 text-sm"
          >
            Book Now
          </Link>
        </div>
      </div>
    </div>
  );
}
