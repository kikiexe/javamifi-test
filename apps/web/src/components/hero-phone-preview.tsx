'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getPlanCoverImage } from '@/lib/plan-assets';
import type { Plan } from '@/lib/types';

interface HeroPhonePreviewProps {
  plan: Plan | null;
  visible: boolean;
}

export function HeroPhonePreview({ plan, visible }: HeroPhonePreviewProps) {
  const coverImage = getPlanCoverImage(plan);

  return (
    <div
      className={`relative w-[234px] md:w-[281px] lg:w-[340px] will-change-transform transition-all duration-[1400ms] ease-out delay-300 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-[320px]'
      }`}
    >
      <div className="absolute top-[1.4%] bottom-[1.4%] left-[3.6%] right-[3.6%] z-10 flex flex-col justify-between overflow-hidden rounded-[36px] md:rounded-[44px] lg:rounded-[52px] bg-[#f8f9fa] px-3 pb-3.5 pt-[8.5%] md:px-4 md:pb-4 text-[#111111] select-none">
        <div className="relative h-28 md:h-36 lg:h-44 w-full overflow-hidden rounded-2xl">
          <img
            src={coverImage}
            alt={plan?.destination ?? 'Japan'}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
          <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[9px] md:text-[10px] font-medium text-zinc-900 backdrop-blur-sm">
              <img
                src={`https://flagcdn.com/w40/${(plan?.countryCode ?? 'jp').toLowerCase()}.png`}
                alt=""
                className="h-2.5 w-3.5 rounded-[2px] object-cover"
              />
              {plan?.destination ?? 'Japan'}
            </span>
            <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[8px] md:text-[9px] font-semibold text-white">
              5G Ready
            </span>
          </div>
          <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white">
            <p className="font-serif text-sm md:text-base lg:text-lg leading-tight">
              {plan?.name ?? 'Japan Unlimited 5G eSIM'}
            </p>
            <p className="mt-0.5 text-[9px] md:text-[10px] text-white/80">
              {plan?.speedSpec ?? '5G via NTT Docomo'}
            </p>
          </div>
        </div>

        <div className="my-2 rounded-2xl bg-white p-3 md:p-3.5 shadow-xs border border-zinc-200/70 space-y-2">
          <div className="flex items-center justify-between text-[10px] md:text-xs">
            <span className="text-zinc-500">Data allowance</span>
            <span className="font-medium text-zinc-900">
              {plan?.dataQuota ?? 'Unlimited 5G'}
            </span>
          </div>
          <div className="flex items-center justify-between text-[10px] md:text-xs">
            <span className="text-zinc-500">Activation</span>
            <span className="font-medium text-zinc-900">Instant QR</span>
          </div>
          <div className="flex items-center justify-between border-t border-zinc-100 pt-2">
            <span className="text-[10px] md:text-xs text-zinc-500">Daily rate</span>
            <span className="font-serif text-sm md:text-base font-semibold text-zinc-900">
              Rp {(plan?.pricePerDayIdr ?? 45000).toLocaleString('id-ID')}
              <span className="font-sans text-[9px] font-normal text-zinc-400">/day</span>
            </span>
          </div>
        </div>

        <Link
          href={plan ? `/plans/${plan.slug}` : '/#pricing'}
          className="flex items-center justify-between rounded-full bg-zinc-900 pl-3.5 pr-1 py-1 text-white transition-opacity hover:opacity-90"
        >
          <span className="text-[10px] md:text-xs font-medium">Reserve plan</span>
          <span className="flex h-6 w-6 md:h-7 md:w-7 items-center justify-center rounded-full bg-white text-zinc-900">
            <ArrowUpRight className="h-3 w-3 md:h-3.5 md:w-3.5" />
          </span>
        </Link>
      </div>

      <img
        src="/images/iphone-frame.webp"
        alt="RoamFi Travel eSIM & Pocket WiFi App"
        className="w-full h-auto relative z-20 pointer-events-none"
      />
    </div>
  );
}
