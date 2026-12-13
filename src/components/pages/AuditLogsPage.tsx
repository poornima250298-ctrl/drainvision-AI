import React, { useState } from 'react';
import { Search, Download, History } from 'lucide-react';
import { AppDatabase } from '../../types';
import { exportToCsv } from '../../utils/exportUtils';

export const AuditLogsPage: React.FC<{ db: AppDatabase }> = ({ db }) => {
  const [search, setSearch] = useState('');

  const filtered = db.auditLogs.filter(
    (l) =>
      l.action.toLowerCase().includes(search.toLowerCase()) ||
      l.user.toLowerCase().includes(search.toLowerCase()) ||
      l.recordId.toLowerCase().includes(search.toLowerCase()) ||
      l.details.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm flex flex-wrap gap-3 items-center justify-between">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search audit logs by user, action, or record ID..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm"
          />
        </div>
        <button
          onClick={() => exportToCsv('drainvision_audit_logs.csv', filtered as unknown as Record<string, unknown>[])}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Download className="w-4 h-4" /> Export Audit CSV
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm overflow-x-auto">
        <h3 className="text-base font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <History className="w-4 h-4 text-cyan-600" /> System Activity Audit Trail ({filtered.length})
        </h3>
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
              <th className="py-2.5 pr-4">Timestamp</th>
              <th className="py-2.5 pr-4">User & Role</th>
              <th className="py-2.5 pr-4">Action</th>
              <th className="py-2.5 pr-4">Record ID</th>
              <th className="py-2.5">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((log) => (
              <tr key={log.id} className="hover:bg-slate-50">
                <td className="py-3 pr-4 text-xs text-slate-500 whitespace-nowrap">{new Date(log.timestamp).toLocaleString()}</td>
                <td className="py-3 pr-4">
                  <div className="font-medium text-slate-900">{log.user}</div>
                  <div className="text-xs text-slate-500">{log.role}</div>
                </td>
                <td className="py-3 pr-4 font-semibold text-cyan-800 text-xs">{log.action}</td>
                <td className="py-3 pr-4 font-mono text-xs">{log.recordId}</td>
                <td className="py-3 text-xs text-slate-600">{log.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
