import React, { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { AppDatabase } from '../../types';

const SEASONAL_DATA = [
  { season: 'Pre-Monsoon (Q2)', blockages: 18, waterlogging: 6, completed: 17 },
  { season: 'SW Monsoon (Q3)', blockages: 34, waterlogging: 19, completed: 30 },
  { season: 'NE Monsoon (Q4)', blockages: 52, waterlogging: 31, completed: 44 },
  { season: 'Dry Season (Q1)', blockages: 12, waterlogging: 2, completed: 12 },
];

export const HistoricalAnalyticsPage: React.FC<{ db: AppDatabase }> = ({ db }) => {
  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly' | 'seasonal'>('weekly');

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Historical Drainage & Maintenance Analytics</h3>
          <p className="text-xs text-slate-500">Demonstration historical trends across wards and monsoon seasons</p>
        </div>
        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
          {(['weekly', 'monthly', 'seasonal'] as const).map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-3 py-1.5 rounded-lg capitalize ${
                timeframe === tf ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <h4 className="text-sm font-semibold text-slate-900 mb-3">
            {timeframe === 'weekly'
              ? 'Weekly Blockage Reports vs Rainfall'
              : timeframe === 'monthly'
              ? 'Monthly Rainfall Comparison'
              : 'Seasonal Blockage & Waterlogging Trends'}
          </h4>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              {timeframe === 'weekly' ? (
                <LineChart data={db.rainfall.weekly}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="complaints" name="Complaints" stroke="#0891b2" strokeWidth={2.5} />
                  <Line type="monotone" dataKey="mm" name="Rainfall (mm)" stroke="#0f172a" strokeWidth={2} />
                </LineChart>
              ) : timeframe === 'monthly' ? (
                <BarChart data={db.rainfall.monthly}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="currentYear" name="2026 (mm)" fill="#0891b2" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="lastYear" name="2025 (mm)" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                </BarChart>
              ) : (
                <BarChart data={SEASONAL_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="season" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="blockages" name="Blockages" fill="#0f172a" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="waterlogging" name="Waterlogging" fill="#e11d48" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="completed" name="Completed" fill="#059669" radius={[4, 4, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <h4 className="text-sm font-semibold text-slate-900 mb-3">Complaint Category Breakdown</h4>
          <div className="space-y-3 mt-4">
            {Array.from(new Set(db.complaints.map((c) => c.category))).map((cat) => {
              const count = db.complaints.filter((c) => c.category === cat).length;
              const pct = Math.round((count / Math.max(1, db.complaints.length)) * 100);
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <span>{cat}</span>
                    <span>{count} ({pct}%)</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-cyan-600 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
