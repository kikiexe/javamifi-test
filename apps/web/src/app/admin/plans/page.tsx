'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';
import type { Plan, PlanType } from '@/lib/types';

export default function AdminPlansPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [slug, setSlug] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState<PlanType>('ESIM');
  const [countryCode, setCountryCode] = useState('TH');
  const [destination, setDestination] = useState('');
  const [dataQuota, setDataQuota] = useState('Unlimited 5G');
  const [speedSpec, setSpeedSpec] = useState('5G / 4G LTE');
  const [pricePerDayIdr, setPricePerDayIdr] = useState(38000);
  const [description, setDescription] = useState('');

  const loadPlans = useCallback(async () => {
    try {
      const data = await apiFetch<Plan[]>('/plans/admin/all', { auth: true });
      setPlans(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load plans');
    }
  }, []);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiFetch('/plans', {
        method: 'POST',
        auth: true,
        body: JSON.stringify({
          slug,
          name,
          type,
          countryCode,
          destination,
          dataQuota,
          speedSpec,
          pricePerDayIdr: Number(pricePerDayIdr),
          description,
          features: ['Instant activation', 'Hotspot enabled'],
        }),
      });
      setShowForm(false);
      setSlug('');
      setName('');
      setDestination('');
      setDescription('');
      await loadPlans();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create plan');
    }
  }

  async function toggleActive(plan: Plan) {
    await apiFetch(`/plans/${plan.id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ isActive: !plan.isActive }),
    });
    await loadPlans();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="display-heading text-[32px] uppercase text-[#0e0f0c]">PLANS CATALOG</h1>
          <p className="mt-1 text-sm text-[#454745]">
            Create and manage eSIM and Pocket WiFi products on the storefront.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="btn-primary text-sm"
        >
          <Plus className="h-4 w-4" />
          New Plan
        </button>
      </div>

      {error && (
        <div className="rounded-[16px] bg-[#320707] p-4 text-xs text-[#ffffff]">{error}</div>
      )}

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-[24px] border border-[#0e0f0c] bg-[#ffffff] p-6 grid gap-4 sm:grid-cols-2"
        >
          <div>
            <label className="block text-xs font-semibold uppercase text-[#454745]">
              Plan Name
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Thailand 5G Unlimited eSIM"
              className="form-input mt-1.5"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#454745]">Slug</label>
            <input
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="thailand-5g-unlimited-esim"
              className="form-input mt-1.5"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#454745]">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as PlanType)}
              className="form-input mt-1.5"
            >
              <option value="ESIM">ESIM</option>
              <option value="POCKET_WIFI">POCKET_WIFI</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#454745]">
              Country Code (ISO-2)
            </label>
            <input
              required
              maxLength={2}
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value.toUpperCase())}
              className="form-input mt-1.5"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#454745]">
              Destination Label
            </label>
            <input
              required
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Thailand"
              className="form-input mt-1.5"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#454745]">
              Price / Day (IDR)
            </label>
            <input
              required
              type="number"
              min={1000}
              value={pricePerDayIdr}
              onChange={(e) => setPricePerDayIdr(Number(e.target.value))}
              className="form-input mt-1.5"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#454745]">
              Data Quota
            </label>
            <input
              required
              value={dataQuota}
              onChange={(e) => setDataQuota(e.target.value)}
              className="form-input mt-1.5"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#454745]">
              Speed Spec
            </label>
            <input
              required
              value={speedSpec}
              onChange={(e) => setSpeedSpec(e.target.value)}
              className="form-input mt-1.5"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold uppercase text-[#454745]">
              Description
            </label>
            <textarea
              required
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="form-input mt-1.5"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="btn-secondary text-sm"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary text-sm">
              Save Plan
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-[24px] bg-[#ffffff] p-2">
        <table className="w-full text-left text-sm">
          <thead className="admin-table-head text-xs font-semibold uppercase tracking-wider text-[#454745]">
            <tr>
              <th className="rounded-l-[12px] px-4 py-3">Plan</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Destination</th>
              <th className="px-4 py-3">Daily Rate</th>
              <th className="px-4 py-3">Status</th>
              <th className="rounded-r-[12px] px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e8ebe6]">
            {plans.map((plan) => (
              <tr key={plan.id}>
                <td className="px-4 py-3.5 font-semibold text-[#0e0f0c]">{plan.name}</td>
                <td className="px-4 py-3.5 text-xs font-mono text-[#454745]">{plan.type}</td>
                <td className="px-4 py-3.5 text-[#454745]">
                  {plan.destination} ({plan.countryCode})
                </td>
                <td className="px-4 py-3.5 font-mono font-semibold text-[#0e0f0c]">
                  {formatMoney(plan.pricePerDayIdr, 'IDR', { IDR: 1 })}
                </td>
                <td className="px-4 py-3.5">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      plan.isActive
                        ? 'bg-[#e2f6d5] text-[#054d28]'
                        : 'bg-[#e8ebe6] text-[#868685]'
                    }`}
                  >
                    {plan.isActive ? 'ACTIVE' : 'ARCHIVED'}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => toggleActive(plan)}
                    className="text-xs font-semibold text-[#0e0f0c] underline cursor-pointer"
                  >
                    {plan.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
