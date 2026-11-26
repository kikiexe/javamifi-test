'use client';

import { useEffect, useState } from 'react';
import { apiFetch, formatMoney } from '@/lib/api';
import type { DashboardStats } from '@/lib/types';

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<DashboardStats>('/cms/admin/stats', { auth: true })
      .then(setStats)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load stats'));
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-normal text-foreground">
          CMS Overview
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Real-time snapshot of travel plans, paid orders, published guides, and n8n webhooks.
        </p>
      </div>

      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {stats && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-3xl bg-foreground p-6 text-background card-shadow">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Gross Revenue (Paid)
            </p>
            <p className="mt-3 text-3xl font-light tracking-tight text-white">
              {formatMoney(stats.grossRevenueIdr, 'IDR', { IDR: 1 })}
            </p>
          </div>
          <div className="rounded-3xl bg-white p-6 card-shadow">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Orders (Paid / Total)
            </p>
            <p className="mt-3 text-4xl font-light tracking-tight text-foreground">
              {stats.paidOrdersCount} / {stats.totalOrders}
            </p>
          </div>
          <div className="rounded-3xl bg-white p-6 card-shadow">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Active Travel Plans
            </p>
            <p className="mt-3 text-4xl font-light tracking-tight text-foreground">
              {stats.activePlans}
            </p>
          </div>
          <div className="rounded-3xl bg-white p-6 card-shadow">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Published CMS Guides
            </p>
            <p className="mt-3 text-4xl font-light tracking-tight text-foreground">
              {stats.publishedArticles}
            </p>
          </div>
          <div className="rounded-3xl bg-emerald-50 border border-emerald-100 p-6">
            <p className="text-xs font-medium uppercase tracking-wider text-emerald-800">
              n8n Automation Runs
            </p>
            <p className="mt-3 text-4xl font-light tracking-tight text-emerald-950">
              {stats.automationRuns}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
