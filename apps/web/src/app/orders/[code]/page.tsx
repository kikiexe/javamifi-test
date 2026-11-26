'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { RefreshCw } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { StatusBadge } from '@/components/StatusBadge';
import { apiFetch, formatMoney } from '@/lib/api';
import type { Order } from '@/lib/types';

export default function OrderStatusPage() {
  const params = useParams<{ code: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOrder = useCallback(async () => {
    try {
      const data = await apiFetch<Order>(`/orders/${params.code}`);
      setOrder(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order not found');
    } finally {
      setLoading(false);
    }
  }, [params.code]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  return (
    <main className="min-h-screen bg-background pt-32 pb-20 px-6">
      <Navbar />
      <div className="mx-auto max-w-xl">
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading booking confirmation...</p>
        ) : !order ? (
          <p className="text-sm text-rose-700">{error || 'Order not found.'}</p>
        ) : (
          <div className="rounded-3xl bg-white p-8 sm:p-10 card-shadow space-y-6">
            <div className="flex items-start justify-between border-b border-border pb-6">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Booking Confirmation
                </p>
                <h1 className="mt-1 font-serif text-3xl font-normal text-foreground">
                  {order.orderCode}
                </h1>
              </div>
              <StatusBadge status={order.status} />
            </div>

            <div className="rounded-2xl bg-zinc-50 p-5 text-sm space-y-2.5">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Plan</span>
                <span className="font-semibold text-foreground">{order.plan.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Traveler</span>
                <span className="text-foreground">
                  {order.customerName} ({order.customerEmail})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Travel Dates</span>
                <span className="text-foreground">
                  {order.startDate.slice(0, 10)} to {order.endDate.slice(0, 10)} ({order.days} days)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment Reference</span>
                <span className="font-mono text-foreground">
                  {order.payment?.externalReference || 'Pending'}
                </span>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-lg font-bold text-foreground">
                <span>Total Paid</span>
                <span>{formatMoney(order.totalAmountIdr, 'IDR', { IDR: 1 })}</span>
              </div>
            </div>

            {order.fulfillmentCode ? (
              <div className="rounded-2xl bg-foreground p-6 space-y-2 text-background">
                <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">
                  {order.plan.type === 'ESIM'
                    ? 'Your eSIM Activation Code'
                    : 'Your Airport Router Pickup Pass'}
                </p>
                <p className="font-mono text-base font-bold text-white break-all">
                  {order.fulfillmentCode}
                </p>
                {order.fulfillmentNotes && (
                  <p className="text-xs text-zinc-300 leading-relaxed">{order.fulfillmentNotes}</p>
                )}
              </div>
            ) : order.status === 'PAID' ? (
              <div className="rounded-2xl bg-zinc-50 border border-border p-5 text-xs text-muted-foreground space-y-3">
                <p className="font-semibold text-sm text-foreground">
                  Preparing your activation pass
                </p>
                <p className="leading-relaxed">
                  Your payment is confirmed. Your eSIM activation code or airport pickup reservation
                  is being generated automatically.
                </p>
                <button
                  type="button"
                  onClick={loadOrder}
                  className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Check Activation Status
                </button>
              </div>
            ) : null}

            <div className="flex items-center justify-between pt-2">
              <Link href="/" className="btn-secondary text-sm px-5 py-2.5">
                Back to Storefront
              </Link>
              <Link
                href="/#guides"
                className="text-sm font-medium text-muted-foreground hover:text-foreground underline"
              >
                Read setup guide
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
