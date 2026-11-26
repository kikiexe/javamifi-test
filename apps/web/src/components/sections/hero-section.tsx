'use client';

import { useEffect, useState } from 'react';
import { AnimatedText } from '@/components/animated-text';
import { HeroPhonePreview } from '@/components/hero-phone-preview';
import type { Plan } from '@/lib/types';

interface HeroSectionProps {
  headline: string;
  heroPlan?: Plan;
}

export function HeroSection({ headline, heroPlan }: HeroSectionProps) {
  const [heroVisible] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let rafId: number;
    let currentProgress = 0;

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const maxScroll = 400;
      const targetProgress = Math.min(scrollY / maxScroll, 1);

      const smoothUpdate = () => {
        currentProgress += (targetProgress - currentProgress) * 0.1;
        if (Math.abs(targetProgress - currentProgress) > 0.001) {
          setScrollProgress(currentProgress);
          rafId = requestAnimationFrame(smoothUpdate);
        } else {
          setScrollProgress(targetProgress);
        }
      };

      cancelAnimationFrame(rafId);
      smoothUpdate();
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const easeOutQuad = (t: number) => t * (2 - t);
  const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

  const heroScale = 1 - easeOutQuad(scrollProgress) * 0.15;
  const heroBorderRadius = easeOutCubic(scrollProgress) * 48;
  const heroHeightVh = 100 - easeOutQuad(scrollProgress) * 37.5;

  return (
    <section className="pt-32 pb-12 px-6 min-h-screen flex items-center relative overflow-hidden">
      <div className="absolute inset-0 top-0">
        <div
          className="w-full will-change-transform overflow-hidden"
          style={{
            transform: `scale(${heroScale})`,
            borderRadius: `${heroBorderRadius}px`,
            height: `${heroHeightVh}vh`,
          }}
        >
          <video
            autoPlay
            loop
            muted
            playsInline
            poster="/images/hero-bg.webp"
            className="w-full h-full object-cover"
            src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/af7687fd-f2ad-4f2a-96f0-b56fa7d3769c-08wERpo5U1sktxs1vcRsJW9ueslNZv.mp4"
          />
        </div>
      </div>

      <div
        className="absolute bottom-0 left-0 right-0 w-full overflow-hidden pointer-events-none z-[5] flex items-end justify-center"
        style={{
          transform: `translateY(${scrollProgress * 150}px)`,
          opacity: 1 - scrollProgress * 0.8,
          height: '100%',
        }}
      >
        <span className="block text-white font-bold text-[26vw] sm:text-[23vw] md:text-[20vw] lg:text-[18vw] tracking-tighter select-none text-center leading-none">
          ROAMFI
        </span>
      </div>

      <div className="max-w-7xl mx-auto w-full relative z-10">
        <div className="text-center mb-10">
          <div
            className={`transition-all duration-1000 delay-[400ms] ${
              heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
            }`}
          >
            <h1 className="font-serif text-[3rem] sm:text-[4.2rem] md:text-[5.2rem] lg:text-[6.2rem] font-normal leading-tight mb-6 w-full px-4 max-w-6xl mx-auto text-balance">
              <AnimatedText text={headline} delay={0.2} />
            </h1>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center gap-8">
          <div className="relative">
            <HeroPhonePreview plan={heroPlan ?? null} visible={heroVisible} />
          </div>
        </div>
      </div>
    </section>
  );
}
