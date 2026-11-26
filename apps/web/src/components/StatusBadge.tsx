const STATUS_STYLES: Record<string, string> = {
  PAID: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  FULFILLED: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  PUBLISHED: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  SENT: 'bg-zinc-100 text-zinc-800 border border-zinc-200',
  PENDING: 'bg-amber-50 text-amber-800 border border-amber-200',
  DRAFT: 'bg-zinc-100 text-zinc-600 border border-zinc-200',
  FAILED: 'bg-rose-50 text-rose-700 border border-rose-200',
  EXPIRED: 'bg-zinc-100 text-zinc-500 border border-zinc-200',
};

export function StatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLES[status] ?? 'bg-zinc-100 text-zinc-700 border border-zinc-200';
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium tracking-wide ${style}`}
    >
      {status}
    </span>
  );
}
