import React, { useState } from 'react';
import { Search, Download, Activity } from 'lucide-react';
import { AppDatabase, NavSection } from '../../types';
import { Badge } from '../ui/Badge';
import { exportToCsv } from '../../utils/exportUtils';

interface DrainageMonitoringPageProps {
  db: AppDatabase;
  onNavigate: (section: NavSection) => void;
}

export const DrainageMonitoringPage: React.FC<DrainageMonitoringPageProps> = ({ db, onNavigate }) => {
  const [search, setSearch] = useState('');
  const [wardFilter, setWardFilter] = useState('All');

  const wards = ['All', ...Array.from(new Set(db.locations.map((l) => l.ward)))];
  const filtered = db.locations.filter(
    (l) =>
      (wardFilter === 'All' || l.ward === wardFilter) &&
      (l.name.toLowerCase().includes(search.toLowerCase()) ||
        l.id.toLowerCase().includes(search.toLowerCase()) ||
        l.ward.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm flex flex-wrap gap-3 items-center justify-between">
        <div className="flex flex-wrap gap-3 flex-1">
          <div className="relative min-w-[220px] flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search drain ID, street, or ward..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <select
            value={wardFilter}
            onChange={(e) => setWardFilter(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            {wards.map((w) => (
              <option key={w} value={w}>{w}</option>
            ))}
          </select>
        </div>

        <button
          onClick={() => exportToCsv('drainvision_locations.csv', filtered as unknown as Record<string, unknown>[])}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
              <th className="py-2.5 pr-4">ID</th>
              <th className="py-2.5 pr-4">Drainage Location</th>
              <th className="py-2.5 pr-4">Ward</th>
              <th className="py-2.5 pr-4">Health Score</th>
              <th className="py-2.5 pr-4">Blockage</th>
              <th className="py-2.5 pr-4">Waterlogging Risk</th>
              <th className="py-2.5 pr-4">Status</th>
              <th className="py-2.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((loc) => (
              <tr key={loc.id} className="hover:bg-slate-50">
                <td className="py-3 pr-4 font-mono text-xs font-semibold">{loc.id}</td>
                <td className="py-3 pr-4">
                  <div className="font-medium text-slate-900">{loc.name}</div>
                  <div className="text-xs text-slate-500">{loc.drainType}</div>
                </td>
                <td className="py-3 pr-4 text-slate-600">{loc.ward}</td>
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${
                          loc.healthScore >= 75
                            ? 'bg-emerald-500'
                            : loc.healthScore >= 50
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                        }`}
                        style={{ width: `${loc.healthScore}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-slate-700">{loc.healthScore}</span>
                  </div>
                </td>
                <td className="py-3 pr-4"><Badge label={loc.blockageSeverity} variant="severity" /></td>
                <td className="py-3 pr-4"><Badge label={loc.waterloggingRisk} variant="severity" /></td>
                <td className="py-3 pr-4"><Badge label={loc.status} variant="status" /></td>
                <td className="py-3">
                  <button
                    onClick={() => onNavigate('inspector')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:underline"
                  >
                    <Activity className="w-3.5 h-3.5" /> Inspect
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
