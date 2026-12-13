import React from 'react';

const SEVERITY_COLORS: Record<string, string> = {
  Critical: 'bg-rose-50 text-rose-700 border-rose-200',
  High: 'bg-orange-50 text-orange-700 border-orange-200',
  Moderate: 'bg-amber-50 text-amber-700 border-amber-200',
  Low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const STATUS_COLORS: Record<string, string> = {
  New: 'bg-sky-50 text-sky-700 border-sky-200',
  'Awaiting Inspection': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Assigned: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  'In Progress': 'bg-amber-50 text-amber-700 border-amber-200',
  'Verification Pending': 'bg-purple-50 text-purple-700 border-purple-200',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Healthy: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-slate-100 text-slate-600 border-slate-300',
  'Blockage Detected': 'bg-rose-50 text-rose-700 border-rose-200',
  'Maintenance In Progress': 'bg-amber-50 text-amber-700 border-amber-200',
};

export const Badge: React.FC<{ label: string; variant?: 'severity' | 'status' | 'demo' }> = ({
  label,
  variant = 'status',
}) => {
  let cls = 'bg-slate-100 text-slate-700 border-slate-200';
  if (variant === 'severity') cls = SEVERITY_COLORS[label] || cls;
  if (variant === 'status') cls = STATUS_COLORS[label] || SEVERITY_COLORS[label] || cls;
  if (variant === 'demo') cls = 'bg-amber-50 text-amber-800 border-amber-300';

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${cls}`}>
      {label}
    </span>
  );
};
