import React, { useMemo, useState } from 'react';
import { History, Search } from 'lucide-react';
import { formatDateTime } from '../../utils/formatters.js';
import { EmptyState, SectionHeader } from '../components/AdminUi.jsx';

export function AdminActivityLogs({ activityLogs = [] }) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return activityLogs;
    return activityLogs.filter(
      (l) =>
        (l.action || '').toLowerCase().includes(q) ||
        (l.actorEmail || '').toLowerCase().includes(q) ||
        (l.actorName || '').toLowerCase().includes(q) ||
        (l.details || '').toLowerCase().includes(q) ||
        (l.entityType || '').toLowerCase().includes(q)
    );
  }, [activityLogs, search]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Staff Activity & Audit Logs"
        subtitle="Immutable history of order updates, product edits, permission changes, and storefront publishes."
      />

      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by staff email, action, or entity..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#944552]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={History} title="No matching activity logs" description="Administrative actions will be recorded automatically." />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden text-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px]">
                <tr>
                  <th className="py-3 px-4 font-semibold">Timestamp</th>
                  <th className="py-3 px-4 font-semibold">Staff Member</th>
                  <th className="py-3 px-4 font-semibold">Action</th>
                  <th className="py-3 px-4 font-semibold">Target</th>
                  <th className="py-3 px-4 font-semibold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 whitespace-nowrap">{formatDateTime(log.createdAt)}</td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{log.actorName || 'Staff'}</p>
                      <p className="text-[11px] text-slate-400">{log.actorEmail}</p>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{log.action}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {log.entityType} {log.entityId ? `(${log.entityId})` : ''}
                    </td>
                    <td className="py-3 px-4 text-slate-500 max-w-xs truncate">{log.details || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
