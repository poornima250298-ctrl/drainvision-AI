import React, { useState } from 'react';
import { ClipboardCheck, MapPin, CheckCircle2, Camera } from 'lucide-react';
import { AppDatabase, UserAccount } from '../../types';
import { api } from '../../services/api';
import { Badge } from '../ui/Badge';

interface FieldInspectorPageProps {
  db: AppDatabase;
  currentUser: UserAccount;
  onRefresh: () => Promise<void>;
}

export const FieldInspectorPage: React.FC<FieldInspectorPageProps> = ({ db, currentUser, onRefresh }) => {
  const [locationId, setLocationId] = useState(db.locations[0]?.id || '');
  const [condition, setCondition] = useState('Poor');
  const [severity, setSeverity] = useState<'Low' | 'Moderate' | 'High' | 'Critical'>('High');
  const [checklist, setChecklist] = useState({
    grateClear: false,
    structuralIntact: true,
    flowNormal: false,
    odorOrStagnation: true,
  });
  const [remarks, setRemarks] = useState('');
  const [gps, setGps] = useState('13.0012, 80.2565');
  const [photoName, setPhotoName] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const selectedLoc = db.locations.find((l) => l.id === locationId) || db.locations[0];

  const handleTagGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setGps(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLoc) return;
    await api.createInspection({
      locationId: selectedLoc.id,
      location: selectedLoc.name,
      ward: selectedLoc.ward,
      inspector: currentUser.name,
      condition,
      severity,
      checklist,
      remarks,
      gps,
    });
    setRemarks('');
    setPhotoName('');
    setSavedMsg(`Inspection submitted for ${selectedLoc.name}.`);
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      {savedMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" /> {savedMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-cyan-600" /> Field Inspection Form
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Assigned Drainage Location</label>
            <select
              value={locationId}
              onChange={(e) => setLocationId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              {db.locations.map((l) => (
                <option key={l.id} value={l.id}>{l.id} — {l.name} ({l.ward})</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Drainage Condition</label>
              <select value={condition} onChange={(e) => setCondition(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
                <option>Good</option><option>Fair</option><option>Poor</option><option>Critical</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Severity</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as 'Low' | 'Moderate' | 'High' | 'Critical')}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option>Low</option><option>Moderate</option><option>High</option><option>Critical</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">Inspection Checklist</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {[
                { key: 'grateClear', label: 'Inlet grate is clear' },
                { key: 'structuralIntact', label: 'Structure intact (no cracks)' },
                { key: 'flowNormal', label: 'Water flow unobstructed' },
                { key: 'odorOrStagnation', label: 'Stagnation / odor observed' },
              ].map((item) => (
                <label key={item.key} className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checklist[item.key as keyof typeof checklist]}
                    onChange={(e) => setChecklist({ ...checklist, [item.key]: e.target.checked })}
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            <input
              type="text"
              value={gps}
              onChange={(e) => setGps(e.target.value)}
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
            />
            <button type="button" onClick={handleTagGps} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
              <MapPin className="w-3.5 h-3.5 text-cyan-600" /> Tag GPS
            </button>
            <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold cursor-pointer">
              <Camera className="w-3.5 h-3.5 text-cyan-600" /> {photoName || 'Attach Photo'}
              <input type="file" accept="image/*" className="hidden" onChange={(e) => setPhotoName(e.target.files?.[0]?.name || '')} />
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Inspection Remarks</label>
            <textarea rows={3} value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Field observations and recommended crew..." className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </div>

          <button type="submit" className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800">
            Submit Field Inspection
          </button>
        </form>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <h3 className="text-base font-semibold text-slate-900">Inspection History ({db.inspections.length})</h3>
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {db.inspections.map((ins) => (
              <div key={ins.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-cyan-800">{ins.id}</span>
                  <Badge label={ins.severity} variant="severity" />
                </div>
                <div className="font-semibold text-sm text-slate-900 mt-1">{ins.location}</div>
                <div className="text-xs text-slate-500">{ins.ward} • Condition: <strong>{ins.condition}</strong></div>
                <p className="text-xs text-slate-600 mt-1.5">{ins.remarks}</p>
                <div className="text-[11px] text-slate-400 mt-2">
                  Inspector: {ins.inspector} • GPS: {ins.gps} • {new Date(ins.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
