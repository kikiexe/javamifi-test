'use client';

import { useEffect, useRef, useState } from 'react';
import { SERVICES } from '@/lib/storefront-content';

function AnimatedIcon({
  Icon,
}: {
  Icon: React.ComponentType<{
    className?: string;
    strokeWidth?: number;
    style?: React.CSSProperties;
  }>;
}) {
  const [isVisible, setIsVisible] = useState(false);
  const iconRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.3 },
    );
    if (iconRef.current) observer.observe(iconRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={iconRef} className="relative">
      <Icon
        className={`text-foreground h-16 w-16 ${isVisible ? 'animate-draw-icon' : ''}`}
        strokeWidth={1.25}
      />
    </div>
  );
}

export function MissionServicesSection() {
  const [missionVisible, setMissionVisible] = useState(false);
  const missionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setMissionVisible(true);
      },
      { threshold: 0.2 },
    );
    if (missionRef.current) observer.observe(missionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="how-it-works" className="py-32 px-6 pb-24 relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 flex justify-center pointer-events-none z-0">
        <span className="font-bold text-center text-[18vw] sm:text-[16vw] md:text-[14vw] lg:text-[12vw] leading-none tracking-tighter text-zinc-100 whitespace-nowrap select-none">
          MISSION
        </span>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div
          ref={missionRef}
          className="relative px-6 lg:px-10 py-16 lg:py-14 mb-32 overflow-hidden rounded-3xl"
        >
          <div className="absolute inset-0 w-full h-full">
            <img
              src="/images/mission-bg.webp"
              alt="RoamFi global travel mission"
              className={`w-full h-full object-cover transition-transform duration-1000 ease-out ${
                missionVisible ? 'scale-100' : 'scale-110'
              }`}
            />
            <div className="absolute inset-0 bg-black/30" />
          </div>

          <div className="relative z-10 grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div className="order-1 lg:order-2">
              <p className="text-sm uppercase tracking-[0.2em] text-white/80 font-medium mb-4">
                Our mission
              </p>
              <h2 className="font-sans md:text-4xl lg:text-5xl font-medium text-white text-balance mb-8 text-4xl">
                High-speed internet the moment you land
              </h2>
              <div className="space-y-6 text-white/90 leading-relaxed">
                <p>
                  At RoamFi, we believe getting online abroad should be as simple as booking a
                  hotel. Skip the airport SIM kiosks and expensive carrier roaming packages.
                </p>
                <p>
                  Choose an instant digital 5G eSIM for your phone or reserve a multi-device
                  Pocket WiFi router for the whole family, with clear daily rates and zero
                  surprise bills.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-5xl font-normal mb-6 text-balance font-serif">
            Everything you need
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Built for solo travelers, remote workers, and family holidays across Asia, Europe, and
            the Americas.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {SERVICES.map((service, index) => (
            <div
              key={index}
              className="group p-8 rounded-3xl hover:bg-zinc-50 transition-colors duration-300 text-center"
            >
              <div className="mb-6 flex justify-center">
                <AnimatedIcon Icon={service.icon} />
              </div>
              <h3 className="text-xl font-medium mb-3 text-foreground">{service.title}</h3>
              <p className="text-muted-foreground leading-relaxed text-sm">
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
