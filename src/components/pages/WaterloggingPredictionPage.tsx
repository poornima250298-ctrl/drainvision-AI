import React, { useState } from 'react';
import { CloudRain, Cpu, AlertTriangle, CheckCircle2, BarChart3 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { AppDatabase, UserAccount } from '../../types';
import { api } from '../../services/api';
import { Badge } from '../ui/Badge';

interface WaterloggingPredictionPageProps {
  db: AppDatabase;
  currentUser: UserAccount;
  onRefresh: () => Promise<void>;
}

interface PredictionResult {
  isDemo: boolean;
  mode: string;
  ward: string;
  riskScore: number;
  category: string;
  priority: string;
  suggestedAction: string;
  factors: { factor: string; contribution: number }[];
  explanation: string;
}

export const WaterloggingPredictionPage: React.FC<WaterloggingPredictionPageProps> = ({
  db,
  currentUser,
  onRefresh,
}) => {
  const wards = Array.from(new Set(db.locations.map((l) => l.ward)));
  const [ward, setWard] = useState(wards[0] || 'Ward 178 - Velachery');
  const [rainfallMm, setRainfallMm] = useState(65);
  const [historicalFrequency, setHistoricalFrequency] = useState(4);
  const [drainageCondition, setDrainageCondition] = useState('Poor');
  const [blockageSeverity, setBlockageSeverity] = useState('High');
  const [waterLevelCm, setWaterLevelCm] = useState(18);
  const [daysSinceMaintenance, setDaysSinceMaintenance] = useState(60);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [tab, setTab] = useState<'predict' | 'metrics'>('predict');

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = (await api.predictRisk({
        ward,
        rainfallMm,
        historicalFrequency,
        drainageCondition,
        blockageSeverity,
        waterLevelCm,
        daysSinceMaintenance,
        user: currentUser.name,
        role: currentUser.role,
      })) as PredictionResult;
      setResult(res);
      await onRefresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 bg-white p-1 rounded-xl border border-slate-200">
          <button
            onClick={() => setTab('predict')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
              tab === 'predict' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Risk Prediction Engine
          </button>
          <button
            onClick={() => setTab('metrics')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
              tab === 'metrics' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Model Performance Dashboard
          </button>
        </div>
        <Badge label="Transparent Sample Prediction Mode" variant="demo" />
      </div>

      {tab === 'predict' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handlePredict} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
            <h3 className="text-base font-semibold text-slate-900">ML Prediction Input Parameters</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Ward / Location</label>
                <select
                  value={ward}
                  onChange={(e) => setWard(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {wards.map((w) => (
                    <option key={w} value={w}>{w}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Rainfall Amount (mm)</label>
                <input
                  type="number"
                  min={0}
                  max={400}
                  value={rainfallMm}
                  onChange={(e) => setRainfallMm(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Historical Flood Frequency (yr)</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={historicalFrequency}
                  onChange={(e) => setHistoricalFrequency(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Drainage Condition</label>
                <select
                  value={drainageCondition}
                  onChange={(e) => setDrainageCondition(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option>Good</option>
                  <option>Fair</option>
                  <option>Poor</option>
                  <option>Critical</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Blockage Severity</label>
                <select
                  value={blockageSeverity}
                  onChange={(e) => setBlockageSeverity(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option>Low</option>
                  <option>Moderate</option>
                  <option>High</option>
                  <option>Critical</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Water-Level Observation (cm)</label>
                <input
                  type="number"
                  min={0}
                  max={200}
                  value={waterLevelCm}
                  onChange={(e) => setWaterLevelCm(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Days Since Maintenance</label>
                <input
                  type="number"
                  min={0}
                  max={365}
                  value={daysSinceMaintenance}
                  onChange={(e) => setDaysSinceMaintenance(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition"
            >
              <CloudRain className="w-4 h-4 text-cyan-400" />
              {loading ? 'Calculating...' : 'Run Waterlogging Risk Prediction'}
            </button>
          </form>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">Prediction Output & Explanation</h3>
              {result && <Badge label={result.category} variant="severity" />}
            </div>

            {result ? (
              <>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-slate-500">Vulnerability Risk Score (Demo Estimate)</div>
                    <div className="text-3xl font-extrabold text-slate-900 mt-1">{result.riskScore} / 100</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-500">Inspection Priority</div>
                    <div className="text-sm font-semibold text-cyan-700 mt-1">{result.priority}</div>
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-slate-700 mb-2">Main Contributing Factors</div>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={result.factors} layout="vertical" margin={{ left: 30 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis type="number" tick={{ fontSize: 11 }} />
                        <YAxis type="category" dataKey="factor" width={130} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="contribution" fill="#0891b2" radius={[0, 6, 6, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-cyan-50/70 border border-cyan-200 text-xs text-slate-800 space-y-1.5">
                  <div className="font-semibold text-cyan-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-cyan-700" />
                    Prediction Explanation
                  </div>
                  <p>{result.explanation}</p>
                  <p><strong>Suggested Preventive Action:</strong> {result.suggestedAction}</p>
                </div>
              </>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center text-sm text-slate-500">
                <Cpu className="w-10 h-10 text-slate-300 mb-2" />
                Adjust the environmental & drainage parameters and click <strong>Run Waterlogging Risk Prediction</strong>.
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-5">
          <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong>No Trained Model Artifact Loaded:</strong> Evaluation metrics (Accuracy, Precision, Recall, F1, ROC-AUC) are only displayed after training and mounting a real Random Forest or XGBoost model in <code>backend-python/services/risk_prediction_service.py</code>.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { name: 'Random Forest Classifier', status: 'Awaiting Training Dataset', target: 'Scikit-learn Pipeline' },
              { name: 'XGBoost Risk Regressor', status: 'Awaiting Training Dataset', target: 'Gradient Boosted Trees' },
              { name: 'YOLOv8 Blockage Detector', status: 'Awaiting .pt Weights', target: 'Ultralytics + OpenCV' },
            ].map((m) => (
              <div key={m.name} className="p-5 rounded-xl border border-slate-200 bg-slate-50">
                <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
                  <BarChart3 className="w-4 h-4 text-cyan-600" />
                  {m.name}
                </div>
                <div className="text-xs text-slate-500 mt-1">{m.target}</div>
                <div className="mt-3"><Badge label={m.status} variant="demo" /></div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
