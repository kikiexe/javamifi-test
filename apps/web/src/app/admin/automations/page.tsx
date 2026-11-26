'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { StatusBadge } from '@/components/StatusBadge';
import { apiFetch } from '@/lib/api';
import type { AutomationLog } from '@/lib/types';

export default function AdminAutomationsPage() {
  const [logs, setLogs] = useState<AutomationLog[]>([]);
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadLogs = useCallback(async () => {
    try {
      const data = await apiFetch<AutomationLog[]>('/automation/logs', { auth: true });
      setLogs(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load automation logs');
    }
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  async function handleRetry(id: string) {
    setRetryingId(id);
    try {
      await apiFetch(`/automation/logs/${id}/retry`, { method: 'POST', auth: true });
      await loadLogs();
    } finally {
      setRetryingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="display-heading text-[32px] uppercase text-[#0e0f0c]">N8N AUTOMATIONS</h1>
          <p className="mt-1 text-sm text-[#454745]">
            Webhook delivery audit log for <code className="font-mono">order.paid</code> and{' '}
            <code className="font-mono">cms.published</code>.
          </p>
        </div>
        <button type="button" onClick={loadLogs} className="btn-tertiary text-sm">
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-[16px] bg-[#320707] p-4 text-xs text-[#ffffff]">{error}</div>
      )}

      <div className="overflow-x-auto rounded-[24px] bg-[#ffffff] p-2">
        <table className="w-full text-left text-sm">
          <thead className="admin-table-head text-xs font-semibold uppercase tracking-wider text-[#454745]">
            <tr>
              <th className="rounded-l-[12px] px-4 py-3">Event</th>
              <th className="px-4 py-3">Reference</th>
              <th className="px-4 py-3">Target Webhook</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Response</th>
              <th className="rounded-r-[12px] px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e8ebe6]">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#868685]">
                  No webhook executions logged yet. Complete a mock payment or publish an article.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#0e0f0c]">
                    {log.event}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-[#454745]">
                    {log.referenceId || '-'}
                  </td>
                  <td className="px-4 py-3.5 max-w-xs truncate font-mono text-xs text-[#868685]">
                    {log.targetUrl}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={log.status} />
                  </td>
                  <td className="px-4 py-3.5 max-w-xs truncate text-xs text-[#454745]">
                    {log.responseStatus ? `HTTP ${log.responseStatus}` : log.responseBody || '-'}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      disabled={retryingId === log.id}
                      onClick={() => handleRetry(log.id)}
                      className="text-xs font-semibold text-[#0e0f0c] underline disabled:opacity-50 cursor-pointer"
                    >
                      {retryingId === log.id ? 'Retrying...' : 'Retry'}
                    </button>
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
