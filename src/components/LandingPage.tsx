import React from 'react';
import {
  Camera,
  CloudRain,
  MapPin,
  ShieldCheck,
  Wrench,
  Activity,
  ArrowRight,
  Layers,
  Cpu,
  CheckCircle2,
  Globe,
} from 'lucide-react';
import { Language } from '../types';
import { UI_TEXT } from '../i18n/translations';

interface LandingPageProps {
  onEnterApp: (section?: 'overview' | 'complaints' | 'detection') => void;
  lang: Language;
  onToggleLang: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterApp, lang, onToggleLang }) => {
  const t = UI_TEXT[lang];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-teal-500 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Activity className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-white">DrainVision AI</span>
              <span className="hidden sm:inline-block ml-2 text-xs px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                {t.tagline}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onToggleLang}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 border border-slate-700 text-slate-200 hover:border-cyan-500/50 transition"
            >
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              {lang === 'en' ? 'தமிழ்' : 'English'}
            </button>
            <button
              onClick={() => onEnterApp('complaints')}
              className="hidden sm:inline-flex items-center px-3.5 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white transition"
            >
              Citizen Portal
            </button>
            <button
              onClick={() => onEnterApp('overview')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 hover:from-cyan-400 hover:to-teal-400 transition shadow-lg shadow-cyan-500/20"
            >
              {t.exploreDashboard}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 sm:py-28">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-cyan-900/25 via-slate-950 to-slate-950 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-xs font-medium mb-6">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              Smart-City Prototype • Demonstration Mode Enabled
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
              {t.heroTitle}
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-slate-300 leading-relaxed">
              {t.heroSubtitle}
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <button
                onClick={() => onEnterApp('overview')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-base font-semibold bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 hover:from-cyan-400 hover:to-teal-400 transition shadow-xl shadow-cyan-500/25"
              >
                {t.getStarted}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onEnterApp('detection')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-base font-semibold bg-slate-900 border border-slate-700 text-white hover:border-cyan-400/60 transition"
              >
                <Camera className="w-4 h-4 text-cyan-400" />
                Try AI Drainage Detection
              </button>
            </div>
          </div>

          {/* Demo Stats Strip */}
          <div className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Demo Drainage Nodes', value: '12 Wards', sub: 'Chennai-inspired sample grid' },
              { label: 'Platform Modules', value: '20 Views', sub: 'End-to-end municipal workflow' },
              { label: 'AI & ML Readiness', value: 'YOLO + RF/XGB', sub: 'Transparent demo & model hooks' },
              { label: 'Multilingual UI', value: 'EN / தமிழ்', sub: 'Full Unicode localization' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 backdrop-blur-sm"
              >
                <div className="text-xs font-medium text-cyan-400 uppercase tracking-wider">{stat.label}</div>
                <div className="mt-2 text-2xl font-bold text-white">{stat.value}</div>
                <div className="mt-1 text-xs text-slate-400">{stat.sub}</div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500">
            * Figures above describe the capabilities and demonstration dataset of this prototype.
          </p>
        </div>
      </section>

      {/* Product Features */}
      <section className="py-16 bg-slate-900/50 border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">Unified Urban Drainage Intelligence</h2>
            <p className="mt-2 text-slate-400">
              Built for municipal administrators, field inspectors, maintenance technicians, and citizens.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Camera,
                title: 'Computer Vision Detection',
                desc: 'Upload drainage images to classify plastic waste, organic debris, solid waste, or structural damage with bounding-box support.',
              },
              {
                icon: CloudRain,
                title: 'Waterlogging Prediction',
                desc: 'Combine rainfall intensity, historical flooding, and blockage severity to score vulnerability and prioritize inspections.',
              },
              {
                icon: MapPin,
                title: 'Smart City Geospatial Map',
                desc: 'Interactive Leaflet & OpenStreetMap view with severity filters, status layers, and hotspot clustering.',
              },
              {
                icon: Wrench,
                title: 'End-to-End Maintenance',
                desc: 'Convert complaints into work orders, assign technicians, track field progress, and verify repairs with before/after photos.',
              },
              {
                icon: Layers,
                title: 'Role-Based Workspaces',
                desc: 'Dedicated portals for Super Admins, Municipal Admins, Field Inspectors, Technicians, and Citizens.',
              },
              {
                icon: ShieldCheck,
                title: 'Transparent & Auditable',
                desc: 'Explicitly separates demonstration estimates from live sensor/model outputs, backed by full audit logs and PDF reports.',
              },
            ].map((f) => (
              <div
                key={f.title}
                className="rounded-2xl bg-slate-900 border border-slate-800 p-6 hover:border-cyan-500/40 transition"
              >
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-cyan-400" />
                </div>
                <h3 className="text-lg font-semibold text-white">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works & AI Architecture */}
      <section className="py-16 border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-start">
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">How It Works</h2>
            <div className="space-y-5">
              {[
                { step: '01', title: 'Report & Capture', desc: 'Citizens or inspectors upload drain photos with GPS coordinates and category.' },
                { step: '02', title: 'AI Blockage & Risk Analysis', desc: 'Vision & ML services classify obstruction severity and compute waterlogging risk.' },
                { step: '03', title: 'Prioritize & Dispatch', desc: 'AI Recommendations highlight critical wards; admins assign technicians with deadlines.' },
                { step: '04', title: 'Verify & Audit', desc: 'Technicians upload after-repair photos; inspectors verify closure and generate PDF reports.' },
              ].map((item) => (
                <div key={item.step} className="flex gap-4">
                  <div className="w-10 h-10 shrink-0 rounded-xl bg-slate-900 border border-cyan-500/30 text-cyan-400 font-bold text-sm flex items-center justify-center">
                    {item.step}
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">{item.title}</h4>
                    <p className="text-sm text-slate-400 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 sm:p-8">
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-3">
              <Cpu className="w-4 h-4" />
              AI & ML Architecture
            </div>
            <h3 className="text-xl font-bold text-white mb-4">Modular Production-Ready Pipeline</h3>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                <span><strong>Computer Vision:</strong> Service interface designed for YOLOv8 + OpenCV; runs in transparent Demo Analysis Mode until weights are mounted.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                <span><strong>Predictive ML:</strong> FastAPI-compatible Random Forest & XGBoost risk scoring with feature-importance explanations.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                <span><strong>Geospatial & Weather:</strong> Leaflet + OpenStreetMap clustering paired with an OpenWeatherMap integration adapter.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-800 bg-slate-950 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            <strong className="text-slate-300">DrainVision AI</strong> — Smart Drainage Intelligence, Blockage Detection & Waterlogging Prediction Platform
          </div>
          <div>Prototype Demonstration • No fabricated municipal partnerships or live sensor claims</div>
        </div>
      </footer>
    </div>
  );
};
