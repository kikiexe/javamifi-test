'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { StatusBadge } from '@/components/StatusBadge';
import { apiFetch, formatMoney } from '@/lib/api';
import type { Order } from '@/lib/types';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Order[]>('/orders/admin/all', { auth: true })
      .then(setOrders)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load orders'));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="display-heading text-[32px] uppercase text-[#0e0f0c]">ORDERS & PAYMENTS</h1>
        <p className="mt-1 text-sm text-[#454745]">
          Track bookings, Mock Payment Gateway references, and n8n fulfillment codes.
        </p>
      </div>

      {error && (
        <div className="rounded-[16px] bg-[#320707] p-4 text-xs text-[#ffffff]">{error}</div>
      )}

      <div className="overflow-x-auto rounded-[24px] bg-[#ffffff] p-2">
        <table className="w-full text-left text-sm">
          <thead className="admin-table-head text-xs font-semibold uppercase tracking-wider text-[#454745]">
            <tr>
              <th className="rounded-l-[12px] px-4 py-3">Order Code</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="rounded-r-[12px] px-4 py-3">Fulfillment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e8ebe6]">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#868685]">
                  No orders yet. Book a plan from the storefront to test the end-to-end flow.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-3.5 font-mono font-bold text-[#0e0f0c]">
                    <Link href={`/orders/${order.orderCode}`} className="underline">
                      {order.orderCode}
                    </Link>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#0e0f0c]">{order.customerName}</p>
                    <p className="text-xs text-[#868685]">{order.customerEmail}</p>
                  </td>
                  <td className="px-4 py-3.5 text-[#454745]">{order.plan.name}</td>
                  <td className="px-4 py-3.5 font-mono font-semibold text-[#0e0f0c]">
                    {formatMoney(order.totalAmountIdr, 'IDR', { IDR: 1 })}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-[#454745]">
                    {order.fulfillmentCode || 'Pending n8n'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
