import React from 'react';
import { CloudRain, AlertCircle } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { AppDatabase } from '../../types';
import { Badge } from '../ui/Badge';

export const RainfallIntelligencePage: React.FC<{ db: AppDatabase }> = ({ db }) => {
  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 flex items-start gap-3 text-xs text-amber-900">
        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <strong>{db.rainfall.sourceLabel}:</strong> Configure <code>WEATHER_API_KEY</code> in your backend environment variables to stream live meteorological data. No fabricated live weather is shown.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900 mb-1">Daily Rainfall Distribution (mm)</h3>
          <p className="text-xs text-slate-500 mb-4">12-day demonstration precipitation profile</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={db.rainfall.daily}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="mm" name="Rainfall (mm)" fill="#0284c7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900 mb-1">Monthly Comparison (Current vs Prior Year)</h3>
          <p className="text-xs text-slate-500 mb-4">Seasonal monsoon accumulation comparison (mm)</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={db.rainfall.monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="currentYear" name="2026 (Demo)" stroke="#0891b2" strokeWidth={2.5} />
                <Line type="monotone" dataKey="lastYear" name="2025 (Demo)" stroke="#94a3b8" strokeWidth={2} strokeDasharray="4 4" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
        <h3 className="text-base font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <CloudRain className="w-4 h-4 text-cyan-600" /> Ward-Wise Rainfall & Vulnerability Indicators
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                <th className="py-2.5 pr-4">Ward</th>
                <th className="py-2.5 pr-4">24h Sample Rainfall</th>
                <th className="py-2.5 pr-4">Intensity Category</th>
                <th className="py-2.5">Vulnerability Indicator</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {db.rainfall.wardRainfall.map((w) => (
                <tr key={w.ward}>
                  <td className="py-3 pr-4 font-medium text-slate-900">{w.ward}</td>
                  <td className="py-3 pr-4">{w.mm24h} mm</td>
                  <td className="py-3 pr-4">{w.mm24h >= 55 ? 'Very Heavy' : w.mm24h >= 40 ? 'Heavy' : 'Moderate'}</td>
                  <td className="py-3"><Badge label={w.riskIndicator} variant="severity" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
