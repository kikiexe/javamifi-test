'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { SandboxPaymentFallback } from '@/components/sandbox-payment-fallback';
import { StatusBadge } from '@/components/StatusBadge';
import { apiFetch, formatMoney } from '@/lib/api';
import type { Payment } from '@/lib/types';

declare global {
  interface Window {
    snap?: {
      pay: (
        token: string,
        callbacks: {
          onSuccess?: () => void;
          onPending?: () => void;
          onError?: () => void;
          onClose?: () => void;
        },
      ) => void;
    };
  }
}

interface CheckoutSessionResponse extends Payment {
  midtransConfigured?: boolean;
  midtransClientKey?: string | null;
  midtransSnapJsUrl?: string;
}

export default function CheckoutPage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const [session, setSession] = useState<CheckoutSessionResponse | null>(null);
  const [method, setMethod] = useState('QRIS');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadSession() {
      try {
        const data = await apiFetch<CheckoutSessionResponse>(
          `/payments/sessions/${params.token}`,
        );
        setSession(data);
        setMethod(data.method);

        if (data.midtransConfigured && data.midtransClientKey && data.midtransSnapJsUrl) {
          const existingScript = document.getElementById('midtrans-snap-script');
          if (!existingScript) {
            const script = document.createElement('script');
            script.id = 'midtrans-snap-script';
            script.src = data.midtransSnapJsUrl;
            script.setAttribute('data-client-key', data.midtransClientKey);
            document.body.appendChild(script);
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Payment session not found');
      } finally {
        setLoading(false);
      }
    }
    loadSession();
  }, [params.token]);

  async function handleMidtransSnapPay() {
    if (!session?.order) return;
    setProcessing(true);
    setError(null);

    try {
      const snapRes = await apiFetch<{
        snapToken: string;
        redirectUrl?: string;
      }>(`/payments/sessions/${params.token}/midtrans-snap`, {
        method: 'POST',
      });

      if (window.snap) {
        window.snap.pay(snapRes.snapToken, {
          onSuccess: async () => {
            await apiFetch(`/payments/sessions/${params.token}/midtrans-verify`, {
              method: 'POST',
            }).catch(() => null);
            router.push(`/orders/${session.order!.orderCode}`);
          },
          onPending: async () => {
            await apiFetch(`/payments/sessions/${params.token}/midtrans-verify`, {
              method: 'POST',
            }).catch(() => null);
            router.push(`/orders/${session.order!.orderCode}`);
          },
          onError: () => {
            setError('Midtrans payment failed. Please try again.');
            setProcessing(false);
          },
          onClose: () => {
            setProcessing(false);
          },
        });
      } else if (snapRes.redirectUrl) {
        window.location.href = snapRes.redirectUrl;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open Midtrans Snap');
      setProcessing(false);
    }
  }

  async function handleDirectPayment(outcome: 'PAID' | 'FAILED' | 'EXPIRED') {
    setProcessing(true);
    setError(null);
    try {
      const res = await apiFetch<{ orderCode: string }>(
        `/payments/sessions/${params.token}/simulate`,
        {
          method: 'POST',
          body: JSON.stringify({ outcome, method }),
        },
      );
      router.push(`/orders/${res.orderCode}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment could not be processed');
      setProcessing(false);
    }
  }

  return (
    <main className="min-h-screen bg-background pt-32 pb-20 px-6">
      <Navbar />
      <div className="mx-auto max-w-xl">
        <div className="rounded-3xl bg-white p-8 sm:p-10 card-shadow">
          <div className="flex items-start justify-between border-b border-border pb-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Checkout
              </p>
              <h1 className="mt-1 font-serif text-3xl font-normal text-foreground">
                Complete your payment
              </h1>
            </div>
            {session && <StatusBadge status={session.status} />}
          </div>

          {loading ? (
            <p className="mt-8 text-sm text-muted-foreground">Preparing your invoice...</p>
          ) : error && !session ? (
            <p className="mt-8 text-sm text-rose-700">{error}</p>
          ) : session && session.order ? (
            <div className="mt-6 space-y-6">
              {error && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-700">
                  {error}
                </div>
              )}

              <div className="rounded-2xl bg-zinc-50 p-5 text-sm space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Booking Reference</span>
                  <span className="font-mono font-semibold text-foreground">
                    {session.order.orderCode}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Plan</span>
                  <span className="font-medium text-foreground">{session.order.plan.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Duration</span>
                  <span className="text-foreground">
                    {session.order.days} days ({session.order.quantity} unit)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Traveler</span>
                  <span className="text-foreground">{session.order.customerName}</span>
                </div>
                <div className="flex justify-between border-t border-border pt-3 text-xl font-bold text-foreground">
                  <span>Total Due</span>
                  <span>{formatMoney(session.amountIdr, 'IDR', { IDR: 1 })}</span>
                </div>
              </div>

              {session.midtransConfigured ? (
                <>
                  <p className="rounded-2xl border border-border p-5 text-sm text-muted-foreground">
                    You will choose QRIS, GoPay, bank virtual account, or card in the secure
                    Midtrans payment window.
                  </p>
                  {session.status === 'PENDING' ? (
                    <div className="space-y-3 pt-2">
                      <button
                        type="button"
                        disabled={processing}
                        onClick={handleMidtransSnapPay}
                        className="w-full relative flex items-center justify-between bg-foreground text-background rounded-full pl-6 pr-1.5 py-1.5 transition-all duration-300 hover:opacity-90 disabled:opacity-50 cursor-pointer"
                      >
                        <span className="text-sm font-medium">
                          {processing
                            ? 'Opening payment window...'
                            : `Pay ${formatMoney(session.amountIdr, 'IDR', { IDR: 1 })}`}
                        </span>
                        <span className="w-10 h-10 bg-background rounded-full flex items-center justify-center">
                          <ArrowUpRight className="w-4 h-4 text-foreground" />
                        </span>
                      </button>
                    </div>
                  ) : null}
                </>
              ) : session.status === 'PENDING' ? (
                <SandboxPaymentFallback
                  method={method}
                  setMethod={setMethod}
                  processing={processing}
                  amountIdr={session.amountIdr}
                  onPay={handleDirectPayment}
                />
              ) : null}

              {session.status !== 'PENDING' && (
                <button
                  type="button"
                  onClick={() => router.push(`/orders/${session.order!.orderCode}`)}
                  className="btn-primary w-full"
                >
                  View Booking Confirmation
                </button>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </main>
  );
}
