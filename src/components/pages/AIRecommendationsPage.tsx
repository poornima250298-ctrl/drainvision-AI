import React, { useState } from 'react';
import { Lightbulb, Check, X, ArrowRight } from 'lucide-react';
import { AppDatabase, NavSection } from '../../types';
import { Badge } from '../ui/Badge';

interface AIRecommendationsPageProps {
  db: AppDatabase;
  onNavigate: (section: NavSection) => void;
}

export const AIRecommendationsPage: React.FC<AIRecommendationsPageProps> = ({ db, onNavigate }) => {
  const [statuses, setStatuses] = useState<Record<string, 'Pending' | 'Accepted' | 'Dismissed'>>({});

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-cyan-50 border border-cyan-200 px-4 py-3 text-xs text-cyan-900">
        <strong>Advisory Recommendation Engine:</strong> Suggestions below are dynamically derived from current complaints, blockage severity, and work order states. They do not trigger automated real-world dispatches without human approval.
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {db.recommendations.map((rec) => {
          const status = statuses[rec.id] || rec.status;
          return (
            <div key={rec.id} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-800">
                    <Lightbulb className="w-4 h-4 text-cyan-600" /> {rec.id}
                  </span>
                  <div className="flex items-center gap-2">
                    <Badge label={rec.priority} variant="severity" />
                    <Badge label={status} variant="status" />
                  </div>
                </div>
                <h4 className="font-semibold text-slate-900 text-sm">{rec.reason}</h4>
                <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <strong>Supporting Data:</strong> {rec.supportingData}
                </p>
                <p className="text-xs text-slate-700">
                  <strong>Suggested Action:</strong> {rec.suggestedAction}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  onClick={() => setStatuses((prev) => ({ ...prev, [rec.id]: 'Accepted' }))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                >
                  <Check className="w-3.5 h-3.5" /> Accept
                </button>
                <button
                  onClick={() => setStatuses((prev) => ({ ...prev, [rec.id]: 'Dismissed' }))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-slate-600 text-xs font-semibold hover:bg-slate-50"
                >
                  <X className="w-3.5 h-3.5" /> Dismiss
                </button>
                <button
                  onClick={() => onNavigate(rec.targetType === 'workOrder' ? 'maintenance' : 'inspector')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:underline ml-auto"
                >
                  Open Module <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
