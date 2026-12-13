import React, { useState } from 'react';
import { Wrench, Play, CheckCircle2, Camera } from 'lucide-react';
import { AppDatabase, UserAccount, WorkOrder } from '../../types';
import { api } from '../../services/api';
import { Badge } from '../ui/Badge';

interface TechnicianWorkspacePageProps {
  db: AppDatabase;
  currentUser: UserAccount;
  onRefresh: () => Promise<void>;
}

export const TechnicianWorkspacePage: React.FC<TechnicianWorkspacePageProps> = ({
  db,
  currentUser,
  onRefresh,
}) => {
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [afterImgMap, setAfterImgMap] = useState<Record<string, string>>({});

  // Show tasks assigned to this technician, or all active tasks if viewing as Admin
  const tasks =
    currentUser.role === 'Maintenance Technician'
      ? db.workOrders.filter((w) => w.assignedTechnician === currentUser.name)
      : db.workOrders.filter((w) => w.assignedTechnician !== 'Unassigned');

  const handlePhoto = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAfterImgMap((prev) => ({ ...prev, [id]: String(reader.result) }));
    reader.readAsDataURL(file);
  };

  const updateTask = async (wo: WorkOrder, status: WorkOrder['status']) => {
    await api.updateWorkOrder(wo.id, {
      status,
      completionNotes: notesMap[wo.id] ?? wo.completionNotes,
      afterImage: afterImgMap[wo.id] ?? wo.afterImage,
      updatedBy: currentUser.name,
      role: currentUser.role,
    });
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Technician Work Queue</h3>
          <p className="text-xs text-slate-500">
            Updates made here immediately synchronize with Maintenance Management and the Overview Dashboard.
          </p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-cyan-50 text-cyan-800 border border-cyan-200">
          {tasks.length} Assigned Tasks
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {tasks.map((wo) => (
          <div key={wo.id} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-slate-700">{wo.id}</span>
              <div className="flex gap-2">
                <Badge label={wo.priority} variant="severity" />
                <Badge label={wo.status} variant="status" />
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900">{wo.title}</h4>
              <p className="text-xs text-slate-500 mt-0.5">{wo.location} • {wo.ward} • Due {wo.deadline}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
              <strong>Inspector Notes:</strong> {wo.inspectionNotes || 'Standard clearance required.'}
            </div>

            <textarea
              rows={2}
              value={notesMap[wo.id] ?? wo.completionNotes}
              onChange={(e) => setNotesMap((prev) => ({ ...prev, [wo.id]: e.target.value }))}
              placeholder="Enter repair progress or completion notes..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                <Camera className="w-3.5 h-3.5 text-cyan-600" />
                {afterImgMap[wo.id] || wo.afterImage ? 'Repair Photo Ready' : 'Upload Repair Photo'}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handlePhoto(wo.id, e)} />
              </label>

              {wo.status === 'Assigned' && (
                <button
                  onClick={() => updateTask(wo, 'In Progress')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700"
                >
                  <Play className="w-3.5 h-3.5" /> Start Task
                </button>
              )}

              {(wo.status === 'In Progress' || wo.status === 'Assigned') && (
                <button
                  onClick={() => updateTask(wo, 'Verification Pending')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 ml-auto"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" /> Request Verification
                </button>
              )}
            </div>
          </div>
        ))}
        {tasks.length === 0 && (
          <div className="col-span-2 bg-white rounded-2xl border p-10 text-center text-sm text-slate-500">
            <Wrench className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            No work orders currently assigned to {currentUser.name}.
          </div>
        )}
      </div>
    </div>
  );
};
