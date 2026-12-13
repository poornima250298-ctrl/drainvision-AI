import React, { useState } from 'react';
import { Plus, Wrench, Eye, X } from 'lucide-react';
import { AppDatabase, UserAccount, WorkOrder, WorkOrderStatus } from '../../types';
import { api } from '../../services/api';
import { Badge } from '../ui/Badge';

interface MaintenanceManagementPageProps {
  db: AppDatabase;
  currentUser: UserAccount;
  onRefresh: () => Promise<void>;
}

const ALL_STATUSES: WorkOrderStatus[] = [
  'New',
  'Awaiting Inspection',
  'Assigned',
  'In Progress',
  'Verification Pending',
  'Completed',
  'Rejected',
];

export const MaintenanceManagementPage: React.FC<MaintenanceManagementPageProps> = ({
  db,
  currentUser,
  onRefresh,
}) => {
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [showCreate, setShowCreate] = useState(false);
  const [selectedWo, setSelectedWo] = useState<WorkOrder | null>(null);

  // Create form state
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState(db.locations[0]?.name || '');
  const [ward, setWard] = useState(db.locations[0]?.ward || '');
  const [priority, setPriority] = useState<'Low' | 'Moderate' | 'High' | 'Critical'>('High');
  const [assignedTechnician, setAssignedTechnician] = useState('Muruganandam V');
  const [deadline, setDeadline] = useState('2026-12-18');
  const [inspectionNotes, setInspectionNotes] = useState('');

  const technicians = db.users.filter((u) => u.role === 'Maintenance Technician').map((u) => u.name);

  const filtered = db.workOrders.filter(
    (w) =>
      (statusFilter === 'All' || w.status === statusFilter) &&
      (priorityFilter === 'All' || w.priority === priorityFilter)
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await api.createWorkOrder({
      title,
      location,
      ward,
      priority,
      assignedTechnician,
      deadline,
      inspectionNotes,
      user: currentUser.name,
      role: currentUser.role,
    });
    setTitle('');
    setInspectionNotes('');
    setShowCreate(false);
    await onRefresh();
  };

  const handleUpdate = async (id: string, updates: Partial<WorkOrder>) => {
    await api.updateWorkOrder(id, {
      ...updates,
      updatedBy: currentUser.name,
      role: currentUser.role,
    });
    await onRefresh();
    if (selectedWo?.id === id) {
      setSelectedWo({ ...selectedWo, ...updates });
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm flex flex-wrap gap-3 items-center justify-between">
        <div className="flex flex-wrap gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="All">All Statuses ({db.workOrders.length})</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="All">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Moderate">Moderate</option>
            <option value="Low">Low</option>
          </select>
        </div>

        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
        >
          <Plus className="w-4 h-4 text-cyan-400" />
          Create Work Order
        </button>
      </div>

      {/* Work Order Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
              <th className="py-2.5 pr-4">Order ID</th>
              <th className="py-2.5 pr-4">Task & Location</th>
              <th className="py-2.5 pr-4">Priority</th>
              <th className="py-2.5 pr-4">Technician</th>
              <th className="py-2.5 pr-4">Status</th>
              <th className="py-2.5 pr-4">Deadline</th>
              <th className="py-2.5">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((wo) => (
              <tr key={wo.id} className="hover:bg-slate-50">
                <td className="py-3 pr-4 font-mono text-xs font-semibold">{wo.id}</td>
                <td className="py-3 pr-4">
                  <div className="font-medium text-slate-900">{wo.title}</div>
                  <div className="text-xs text-slate-500">{wo.location} • {wo.ward}</div>
                </td>
                <td className="py-3 pr-4"><Badge label={wo.priority} variant="severity" /></td>
                <td className="py-3 pr-4">
                  <select
                    value={wo.assignedTechnician}
                    onChange={(e) => handleUpdate(wo.id, { assignedTechnician: e.target.value })}
                    className="rounded-lg border border-slate-200 px-2 py-1 text-xs bg-white"
                  >
                    <option value="Unassigned">Unassigned</option>
                    {technicians.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </td>
                <td className="py-3 pr-4">
                  <select
                    value={wo.status}
                    onChange={(e) => handleUpdate(wo.id, { status: e.target.value as WorkOrderStatus })}
                    className="rounded-lg border border-slate-200 px-2 py-1 text-xs bg-white font-medium"
                  >
                    {ALL_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
                <td className="py-3 pr-4 text-xs text-slate-600">{wo.deadline}</td>
                <td className="py-3">
                  <button
                    onClick={() => setSelectedWo(wo)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:underline"
                  >
                    <Eye className="w-3.5 h-3.5" /> Inspect
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create Work Order Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Wrench className="w-4 h-4 text-cyan-600" /> New Maintenance Work Order
              </h3>
              <button type="button" onClick={() => setShowCreate(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Work Order Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., High-pressure jetting at storm inlet"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Ward</label>
                <input
                  type="text"
                  value={ward}
                  onChange={(e) => setWard(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as 'Low' | 'Moderate' | 'High' | 'Critical')}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option>Low</option><option>Moderate</option><option>High</option><option>Critical</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Technician</label>
                <select
                  value={assignedTechnician}
                  onChange={(e) => setAssignedTechnician(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="Unassigned">Unassigned</option>
                  {technicians.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Deadline</label>
              <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Inspection Notes</label>
              <textarea rows={2} value={inspectionNotes} onChange={(e) => setInspectionNotes(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold">Create Order</button>
            </div>
          </form>
        </div>
      )}

      {/* Before/After Comparison & Details Modal */}
      {selectedWo && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono text-xs text-cyan-700 font-bold">{selectedWo.id}</span>
                <h3 className="text-lg font-bold text-slate-900">{selectedWo.title}</h3>
              </div>
              <button onClick={() => setSelectedWo(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border"><strong>Location:</strong> {selectedWo.location}</div>
              <div className="p-3 rounded-xl bg-slate-50 border"><strong>Technician:</strong> {selectedWo.assignedTechnician}</div>
              <div className="p-3 rounded-xl bg-slate-50 border"><strong>Inspection Notes:</strong> {selectedWo.inspectionNotes || 'None'}</div>
              <div className="p-3 rounded-xl bg-slate-50 border"><strong>Completion Notes:</strong> {selectedWo.completionNotes || 'Pending'}</div>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-slate-700 mb-2">Before & After Photo Comparison</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="border rounded-xl p-3 bg-slate-50 text-center">
                  <div className="text-xs font-semibold text-slate-500 mb-2">Before Maintenance</div>
                  {selectedWo.beforeImage ? (
                    <img src={selectedWo.beforeImage} alt="Before" className="w-full h-36 object-cover rounded-lg" />
                  ) : (
                    <div className="h-36 flex items-center justify-center text-xs text-slate-400 border border-dashed rounded-lg">No before photo uploaded</div>
                  )}
                </div>
                <div className="border rounded-xl p-3 bg-slate-50 text-center">
                  <div className="text-xs font-semibold text-slate-500 mb-2">After Maintenance</div>
                  {selectedWo.afterImage ? (
                    <img src={selectedWo.afterImage} alt="After" className="w-full h-36 object-cover rounded-lg" />
                  ) : (
                    <div className="h-36 flex items-center justify-center text-xs text-slate-400 border border-dashed rounded-lg">No after photo uploaded</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
