import React from 'react';
import { BookOpen, Cpu, ShieldCheck, Terminal } from 'lucide-react';

export const HelpDocumentationPage: React.FC = () => {
  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-3">
        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-cyan-600" /> DrainVision AI — Architecture & Integration Guide
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed">
          DrainVision AI is a modular smart-city urban drainage monitoring and predictive maintenance platform. By default, this prototype runs with an Express JSON persistence API and transparent demonstration AI/weather modes so all 20 modules work out of the box.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
        <h4 className="text-base font-semibold text-slate-900 flex items-center gap-2">
          <Cpu className="w-4 h-4 text-cyan-600" /> Connecting Real AI/ML Models (Python FastAPI)
        </h4>
        <ul className="space-y-2.5 text-sm text-slate-600 list-disc pl-5">
          <li>
            <strong>Computer Vision (YOLOv8):</strong> Place your trained <code>yolov8_drainage.pt</code> weights in <code>backend-python/models/</code> and set <code>YOLO_MODEL_PATH</code>. The <code>image_analysis_service.py</code> module will automatically switch from Demo Analysis Mode to real inference.
          </li>
          <li>
            <strong>Waterlogging Risk (Random Forest / XGBoost):</strong> Export your scikit-learn / XGBoost pipeline as <code>waterlogging_rf.joblib</code> and set <code>RISK_MODEL_PATH</code>. Model evaluation metrics will populate from your validation set.
          </li>
          <li>
            <strong>Weather API:</strong> Set <code>WEATHER_API_KEY</code> in <code>.env</code> (never in frontend code) to fetch live rainfall telemetry.
          </li>
        </ul>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-3">
        <h4 className="text-base font-semibold text-slate-900 flex items-center gap-2">
          <Terminal className="w-4 h-4 text-cyan-600" /> Quick Start Commands
        </h4>
        <pre className="bg-slate-950 text-cyan-300 p-4 rounded-xl text-xs overflow-x-auto">
{`# Start both Node.js API (port 8000) and React Frontend (port 5173)
npm run dev

# Optional: Start Python FastAPI ML Backend (port 8000)
cd backend-python
pip install -r requirements.txt
uvicorn main:app --reload --port 8000`}
        </pre>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-2">
        <h4 className="text-base font-semibold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" /> Transparency & Data Ethics
        </h4>
        <p className="text-xs text-slate-600 leading-relaxed">
          All sample locations, complaints, rainfall figures, and simulated AI outputs in this prototype are explicitly marked as demonstration data. Never deploy prototype role-switching without configuring production authentication and municipal authorization policies.
        </p>
      </div>
    </div>
  );
};
