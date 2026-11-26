'use client';

import { ArrowUpRight } from 'lucide-react';
import { formatMoney } from '@/lib/api';

interface SandboxPaymentFallbackProps {
  method: string;
  setMethod: (method: string) => void;
  processing: boolean;
  amountIdr: number;
  onPay: (outcome: 'PAID' | 'FAILED' | 'EXPIRED') => void;
}

export function SandboxPaymentFallback({
  method,
  setMethod,
  processing,
  amountIdr,
  onPay,
}: SandboxPaymentFallbackProps) {
  return (
    <>
      <div>
        <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2.5">
          Payment Method
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'QRIS', label: 'QRIS' },
            { id: 'BCA_VA', label: 'BCA Virtual Account' },
            { id: 'CREDIT_CARD', label: 'Card' },
          ].map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => setMethod(ch.id)}
              className={`rounded-full px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                method === ch.id
                  ? 'bg-foreground text-background'
                  : 'bg-zinc-100 text-foreground hover:bg-zinc-200'
              }`}
            >
              {ch.label}
            </button>
          ))}
        </div>
      </div>

      {method === 'QRIS' && (
        <div className="rounded-2xl border border-border p-6 text-center space-y-3">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Scan QRIS with any mobile banking or e-wallet app
          </p>
          <div className="mx-auto flex h-44 w-44 items-center justify-center rounded-2xl border border-zinc-200 bg-white p-3">
            <svg
              viewBox="0 0 120 120"
              className="h-full w-full text-foreground"
              aria-label="QRIS Payment Code"
            >
              <rect x="8" y="8" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="6" />
              <rect x="18" y="18" width="12" height="12" fill="currentColor" />
              <rect x="80" y="8" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="6" />
              <rect x="90" y="18" width="12" height="12" fill="currentColor" />
              <rect x="8" y="80" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="6" />
              <rect x="18" y="90" width="12" height="12" fill="currentColor" />
              <rect x="50" y="12" width="8" height="8" fill="currentColor" />
              <rect x="64" y="20" width="8" height="16" fill="currentColor" />
              <rect x="48" y="44" width="24" height="24" fill="currentColor" />
              <rect x="14" y="52" width="18" height="8" fill="currentColor" />
              <rect x="84" y="52" width="12" height="20" fill="currentColor" />
              <rect x="52" y="80" width="16" height="8" fill="currentColor" />
              <rect x="76" y="84" width="20" height="12" fill="currentColor" />
              <rect x="50" y="98" width="12" height="14" fill="currentColor" />
              <rect x="96" y="96" width="14" height="14" fill="currentColor" />
            </svg>
          </div>
          <p className="text-xs text-muted-foreground">
            ROAMFI TRAVEL CONNECTIVITY • NMID ID102600981274
          </p>
        </div>
      )}

      {method === 'BCA_VA' && (
        <div className="rounded-2xl border border-border p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">
              BCA Virtual Account Number
            </span>
            <span className="text-xs font-medium text-emerald-700">Auto-verification</span>
          </div>
          <p className="font-mono text-2xl font-bold tracking-wider text-foreground">
            8801 0812 3456 7890
          </p>
          <p className="text-xs text-muted-foreground">
            Transfer the exact amount via m-BCA, KlikBCA, or ATM BCA before the session
            expires.
          </p>
        </div>
      )}

      {method === 'CREDIT_CARD' && (
        <div className="rounded-2xl border border-border p-5 space-y-3">
          <div>
            <label className="block text-xs text-muted-foreground">Card Number</label>
            <input
              type="text"
              readOnly
              value="4242 •••• •••• 4242"
              className="form-input mt-1 font-mono text-sm bg-zinc-50"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-muted-foreground">Expiry</label>
              <input
                type="text"
                readOnly
                value="12 / 28"
                className="form-input mt-1 font-mono text-sm bg-zinc-50"
              />
            </div>
            <div>
              <label className="block text-xs text-muted-foreground">CVC</label>
              <input
                type="text"
                readOnly
                value="•••"
                className="form-input mt-1 font-mono text-sm bg-zinc-50"
              />
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3 pt-2">
        <button
          type="button"
          disabled={processing}
          onClick={() => onPay('PAID')}
          className="w-full relative flex items-center justify-between rounded-full pl-6 pr-1.5 py-1.5 transition-all duration-300 disabled:opacity-50 cursor-pointer bg-foreground text-background hover:opacity-90"
        >
          <span className="text-sm font-medium">
            {processing
              ? 'Confirming payment...'
              : `Confirm & Pay ${formatMoney(amountIdr, 'IDR', { IDR: 1 })}`}
          </span>
          <span className="w-10 h-10 rounded-full flex items-center justify-center bg-background">
            <ArrowUpRight className="w-4 h-4 text-foreground" />
          </span>
        </button>

        <div className="flex items-center justify-center gap-6 pt-1 text-xs text-muted-foreground">
          <button
            type="button"
            disabled={processing}
            onClick={() => onPay('FAILED')}
            className="hover:text-foreground underline cursor-pointer"
          >
            Simulate declined payment
          </button>
          <button
            type="button"
            disabled={processing}
            onClick={() => onPay('EXPIRED')}
            className="hover:text-foreground underline cursor-pointer"
          >
            Cancel order
          </button>
        </div>
      </div>
    </>
  );
}
