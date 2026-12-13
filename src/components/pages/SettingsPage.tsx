import React, { useState } from 'react';
import { Globe, Upload, RotateCcw, CheckCircle2 } from 'lucide-react';
import { AppDatabase, Language, UserAccount } from '../../types';
import { api } from '../../services/api';

interface SettingsPageProps {
  db: AppDatabase;
  lang: Language;
  currentUser: UserAccount;
  onToggleLang: () => void;
  onRefresh: () => Promise<void>;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  db,
  lang,
  currentUser,
  onToggleLang,
  onRefresh,
}) => {
  const [importTarget, setImportTarget] = useState<'locations' | 'complaints'>('locations');
  const [jsonInput, setJsonInput] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const handleImport = async () => {
    setStatusMsg('');
    try {
      const parsed = JSON.parse(jsonInput);
      const records = Array.isArray(parsed) ? parsed : [parsed];
      const res = await api.importRecords({
        target: importTarget,
        records,
        user: currentUser.name,
        role: currentUser.role,
      });
      setStatusMsg(`Imported ${res.imported} record(s) into ${importTarget}.`);
      setJsonInput('');
      await onRefresh();
    } catch {
      setStatusMsg('Invalid JSON array. Provide valid JSON objects to import.');
    }
  };

  const handleReset = async () => {
    await api.resetDemo(currentUser.name, currentUser.role);
    setStatusMsg('Demonstration dataset reset to initial Chennai-inspired sample state.');
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      {statusMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" /> {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <Globe className="w-4 h-4 text-cyan-600" /> Language & Environment Preferences
          </h3>
          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <div className="text-sm font-semibold text-slate-900">Interface Language</div>
              <div className="text-xs text-slate-500">Switch between English and Tamil (தமிழ்)</div>
            </div>
            <button
              onClick={onToggleLang}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
            >
              {lang === 'en' ? 'Switch to தமிழ்' : 'Switch to English'}
            </button>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
            <div className="font-semibold text-slate-900">Connected AI & External Service Status</div>
            <div className="flex justify-between">
              <span>YOLOv8 Blockage Model</span>
              <span className="font-semibold text-amber-700">{db.meta.modelStatus.yoloConnected ? 'Connected' : 'Demo Analysis Mode'}</span>
            </div>
            <div className="flex justify-between">
              <span>RF / XGBoost Risk Model</span>
              <span className="font-semibold text-amber-700">{db.meta.modelStatus.riskModelConnected ? 'Connected' : 'Sample Prediction Mode'}</span>
            </div>
            <div className="flex justify-between">
              <span>Weather API Feed</span>
              <span className="font-semibold text-amber-700">{db.meta.modelStatus.weatherApiConnected ? 'Live' : 'Sample Weather Data'}</span>
            </div>
          </div>

          <button
            onClick={handleReset}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-rose-300 text-rose-700 text-xs font-semibold hover:bg-rose-50"
          >
            <RotateCcw className="w-4 h-4" /> Reset Demonstration Dataset
          </button>
        </div>

        {/* Data Import Interface */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <Upload className="w-4 h-4 text-cyan-600" /> Data Import Interface (JSON)
          </h3>
          <p className="text-xs text-slate-500">
            Import additional drainage locations or complaint records into the local persistence store.
          </p>
          <select
            value={importTarget}
            onChange={(e) => setImportTarget(e.target.value as 'locations' | 'complaints')}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="locations">Drainage Locations</option>
            <option value="complaints">Public Complaints</option>
          </select>
          <textarea
            rows={5}
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder='[{"name": "Kotturpuram Canal Inlet", "ward": "Ward 173 - Adyar", "healthScore": 65}]'
            className="w-full rounded-xl border border-slate-300 p-3 text-xs font-mono"
          />
          <button
            onClick={handleImport}
            disabled={!jsonInput.trim()}
            className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-50"
          >
            Import Records
          </button>
        </div>
      </div>
    </div>
  );
};
