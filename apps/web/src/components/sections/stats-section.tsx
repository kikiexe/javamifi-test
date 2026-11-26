'use client';

import { useEffect, useState } from 'react';

interface StatsSectionProps {
  planCount: number;
  maxRentalDays: number;
  articleCount: number;
}

export function StatsSection({
  planCount,
  maxRentalDays,
  articleCount,
}: StatsSectionProps) {
  const [statsVisible, setStatsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !statsVisible) {
          setStatsVisible(true);
        }
      },
      { threshold: 0.3 },
    );
    const el = document.getElementById('stats-section');
    if (el) observer.observe(el);
    return () => observer.disconnect();
  }, [statsVisible]);

  return (
    <section id="stats-section" className="py-24 px-6 bg-background">
      <div className="max-w-4xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-16">
          <div
            className={`text-center transition-all duration-1000 delay-200 ${
              statsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <p className="font-light text-foreground mb-2 text-6xl md:text-7xl leading-none">
              {planCount}
            </p>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">
              Active Destination Plans
            </p>
          </div>

          <div
            className={`text-center transition-all duration-1000 delay-300 ${
              statsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <p className="font-light text-foreground mb-2 text-6xl md:text-7xl leading-none">
              {maxRentalDays}d
            </p>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">
              Max Flexible Trip Window
            </p>
          </div>

          <div
            className={`text-center transition-all duration-1000 delay-400 ${
              statsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <p className="font-light text-foreground mb-2 text-6xl md:text-7xl leading-none">
              {articleCount}
            </p>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">
              Published Travel Guides
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
