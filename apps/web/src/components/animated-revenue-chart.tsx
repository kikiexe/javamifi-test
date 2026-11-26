'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Smartphone, Router, Globe } from 'lucide-react';
import { formatMoney } from '@/lib/api';
import type { Plan } from '@/lib/types';

const PALETTE = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899', '#14b8a6'];

export function AnimatedRevenueChart({
  plans,
  currency,
  rates,
}: {
  plans: Plan[];
  currency: string;
  rates: Record<string, number>;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  const data = useMemo(() => {
    return plans.map((plan, idx) => ({
      id: plan.id,
      name: `${plan.destination} (${plan.type === 'ESIM' ? 'eSIM' : 'Pocket WiFi'})`,
      type: plan.type,
      value: plan.pricePerDayIdr,
      quota: plan.dataQuota,
      color: PALETTE[idx % PALETTE.length],
    }));
  }, [plans]);

  useEffect(() => {
    if (data.length <= 1) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % data.length);
    }, 2600);
    return () => clearInterval(interval);
  }, [data.length]);

  const safeIndex = data.length > 0 ? activeIndex % data.length : 0;
  const activeItem = data[safeIndex];
  const avgDailyIdr =
    data.length > 0
      ? Math.round(data.reduce((sum, item) => sum + item.value, 0) / data.length)
      : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      viewport={{ once: true }}
      className="w-full max-w-md mx-auto rounded-3xl bg-white p-8 card-shadow"
    >
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Daily Rate Comparison</h3>
          <p className="text-sm text-slate-500">Live from Plans Catalog ({data.length} plans)</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-slate-900">
            {formatMoney(avgDailyIdr, currency, rates)}
          </p>
          <p className="text-xs font-medium text-emerald-600">Avg. daily rate</p>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Loading active plans from backend...
        </div>
      ) : (
        <>
          <div className="h-56 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                  animationDuration={800}
                >
                  {data.map((entry, index) => (
                    <Cell
                      key={`cell-${entry.id}`}
                      fill={entry.color}
                      opacity={index === safeIndex ? 1 : 0.55}
                      style={{
                        filter:
                          index === safeIndex ? 'drop-shadow(0 0 8px ' + entry.color + ')' : 'none',
                        transition: 'all 0.5s ease',
                      }}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            {activeItem && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-12">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeItem.id}
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={{ duration: 0.25 }}
                    className="text-center"
                  >
                    {activeItem.type === 'ESIM' ? (
                      <Smartphone
                        className="w-6 h-6 mx-auto mb-1"
                        style={{ color: activeItem.color }}
                      />
                    ) : (
                      <Router
                        className="w-6 h-6 mx-auto mb-1"
                        style={{ color: activeItem.color }}
                      />
                    )}
                    <p className="text-[11px] font-semibold text-slate-700 leading-tight">
                      {formatMoney(activeItem.value, currency, rates)}/day
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            )}
          </div>

          <div className="mt-6 space-y-2.5">
            {data.map((item, index) => {
              const Icon =
                item.type === 'ESIM' ? Smartphone : item.type === 'POCKET_WIFI' ? Router : Globe;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                    index === safeIndex ? 'bg-slate-100' : 'hover:bg-slate-50'
                  }`}
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: item.color + '20' }}
                  >
                    <Icon className="w-4 h-4" style={{ color: item.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{item.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{item.quota}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-sm font-semibold text-slate-900 block">
                      {formatMoney(item.value, currency, rates)}
                    </span>
                    <span className="text-[10px] text-slate-400">per day</span>
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}
    </motion.div>
  );
}
