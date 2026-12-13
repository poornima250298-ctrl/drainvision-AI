import React from 'react';
import { Award } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { AppDatabase } from '../../types';

export const DepartmentPerformancePage: React.FC<{ db: AppDatabase }> = ({ db }) => {
  const technicians = db.users.filter((u) => u.role === 'Maintenance Technician');
  const techPerf = technicians.map((t) => {
    const assigned = db.workOrders.filter((w) => w.assignedTechnician === t.name);
    const completed = assigned.filter((w) => w.status === 'Completed' || w.status === 'Verification Pending').length;
    return {
      name: t.name,
      assigned: assigned.length,
      completed,
      slaCompliance: assigned.length ? Math.round((completed / assigned.length) * 100) : 100,
    };
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Overall Work Order Closure', value: `${Math.round((db.workOrders.filter((w) => w.status === 'Completed').length / Math.max(1, db.workOrders.length)) * 100)}%` },
          { label: 'Active Field Technicians', value: technicians.length },
          { label: 'Avg Inspection Turnaround', value: '6.2 hrs (Demo)' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
            <div className="text-xs font-medium text-slate-500">{stat.label}</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
        <h3 className="text-base font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Award className="w-4 h-4 text-cyan-600" /> Technician & Maintenance Performance
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={techPerf}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="assigned" name="Assigned Tasks" fill="#0f172a" radius={[6, 6, 0, 0]} />
              <Bar dataKey="completed" name="Completed / Pending Verification" fill="#0d9488" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
