import React from 'react';
import { Flame, Download } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { AppDatabase } from '../../types';
import { LeafletMap } from '../ui/LeafletMap';
import { Badge } from '../ui/Badge';
import { exportToCsv } from '../../utils/exportUtils';

export const HotspotAnalysisPage: React.FC<{ db: AppDatabase }> = ({ db }) => {
  // Rank locations by combined blockage + complaint count + low health
  const ranked = db.locations
    .map((loc) => {
      const complaintCount = db.complaints.filter((c) => c.ward === loc.ward).length;
      const riskMultiplier = { Low: 1, Moderate: 2, High: 3, Critical: 4 }[loc.waterloggingRisk] || 1;
      const hotspotScore = Math.min(100, Math.round((100 - loc.healthScore) * 0.55 + complaintCount * 8 + riskMultiplier * 6));
      return {
        ...loc,
        complaintCount,
        hotspotScore,
      };
    })
    .sort((a, b) => b.hotspotScore - a.hotspotScore);

  const markers = ranked.map((r) => ({
    id: r.id,
    lat: r.lat,
    lng: r.lng,
    title: `${r.name} (Score: ${r.hotspotScore})`,
    subtitle: `${r.ward} • ${r.complaintCount} ward complaints`,
    severity: r.waterloggingRisk,
    status: r.status,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <Flame className="w-4 h-4 text-rose-600" /> Geospatial Hotspot Clustering & Ranking (Demo)
          </h3>
          <p className="text-xs text-slate-500">Combines complaint density, drainage health score, and waterlogging vulnerability.</p>
        </div>
        <button
          onClick={() => exportToCsv('drainvision_hotspots.csv', ranked as unknown as Record<string, unknown>[])}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Download className="w-4 h-4" /> Export Hotspot CSV
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <h4 className="text-sm font-semibold text-slate-900 mb-3">Hotspot Heatmap Overlay</h4>
          <LeafletMap markers={markers} heightClass="h-80" showHeatCircles={true} />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <h4 className="text-sm font-semibold text-slate-900 mb-3">Top Hotspot Ranking</h4>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ranked.slice(0, 6)} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="hotspotScore" name="Hotspot Score" fill="#e11d48" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
              <th className="py-2.5 pr-4">Rank</th>
              <th className="py-2.5 pr-4">Location</th>
              <th className="py-2.5 pr-4">Ward</th>
              <th className="py-2.5 pr-4">Hotspot Score</th>
              <th className="py-2.5 pr-4">Ward Complaints</th>
              <th className="py-2.5">Risk Tier</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {ranked.map((r, i) => (
              <tr key={r.id}>
                <td className="py-3 pr-4 font-bold text-slate-700">#{i + 1}</td>
                <td className="py-3 pr-4 font-medium text-slate-900">{r.name}</td>
                <td className="py-3 pr-4 text-slate-600">{r.ward}</td>
                <td className="py-3 pr-4 font-semibold text-rose-700">{r.hotspotScore}/100</td>
                <td className="py-3 pr-4">{r.complaintCount}</td>
                <td className="py-3"><Badge label={r.waterloggingRisk} variant="severity" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
