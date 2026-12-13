import React from 'react';
import {
  MapPin,
  MessageSquareWarning,
  AlertTriangle,
  Droplets,
  ClipboardCheck,
  Wrench,
  CheckCircle2,
  Clock,
  TrendingUp,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { AppDatabase, Language, NavSection } from '../../types';
import { UI_TEXT } from '../../i18n/translations';
import { Badge } from '../ui/Badge';
import { LeafletMap } from '../ui/LeafletMap';

interface OverviewDashboardProps {
  db: AppDatabase;
  lang: Language;
  onNavigate: (section: NavSection) => void;
}

const PIE_COLORS = ['#059669', '#d97706', '#ea580c', '#e11d48'];

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({ db, lang, onNavigate }) => {
  const t = UI_TEXT[lang];

  const totalLocations = db.locations.length;
  const totalComplaints = db.complaints.length;
  const detectedBlockages = db.locations.filter(
    (l) => l.blockageSeverity === 'High' || l.blockageSeverity === 'Critical'
  ).length;
  const highRiskLocations = db.locations.filter(
    (l) => l.waterloggingRisk === 'High' || l.waterloggingRisk === 'Critical'
  ).length;
  const pendingInspections = db.workOrders.filter((w) => w.status === 'Awaiting Inspection' || w.status === 'New').length;
  const tasksInProgress = db.workOrders.filter((w) => w.status === 'In Progress' || w.status === 'Assigned').length;
  const completedTasks = db.workOrders.filter((w) => w.status === 'Completed').length;

  const kpis = [
    { label: t.totalLocations, value: totalLocations, trend: '+2 demo', icon: MapPin, color: 'text-cyan-600 bg-cyan-50' },
    { label: t.totalComplaints, value: totalComplaints, trend: 'Live count', icon: MessageSquareWarning, color: 'text-indigo-600 bg-indigo-50' },
    { label: t.detectedBlockages, value: detectedBlockages, trend: 'High/Critical', icon: AlertTriangle, color: 'text-rose-600 bg-rose-50' },
    { label: t.highRiskLocations, value: highRiskLocations, trend: 'Flood prone', icon: Droplets, color: 'text-orange-600 bg-orange-50' },
    { label: t.pendingInspections, value: pendingInspections, trend: 'Queue', icon: ClipboardCheck, color: 'text-amber-600 bg-amber-50' },
    { label: t.tasksInProgress, value: tasksInProgress, trend: 'Active crew', icon: Wrench, color: 'text-sky-600 bg-sky-50' },
    { label: t.completedTasks, value: completedTasks, trend: 'Verified', icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50' },
    { label: t.avgResolutionTime, value: '18.4 hrs', trend: '-12% demo', icon: Clock, color: 'text-teal-600 bg-teal-50' },
  ];

  // Vulnerability distribution
  const riskCounts = ['Low', 'Moderate', 'High', 'Critical'].map((level) => ({
    name: level,
    count: db.locations.filter((l) => l.waterloggingRisk === level).length,
  }));

  // Drainage health distribution
  const healthBuckets = [
    { name: 'Healthy (75-100)', value: db.locations.filter((l) => l.healthScore >= 75).length },
    { name: 'Fair (55-74)', value: db.locations.filter((l) => l.healthScore >= 55 && l.healthScore < 75).length },
    { name: 'Poor (40-54)', value: db.locations.filter((l) => l.healthScore >= 40 && l.healthScore < 55).length },
    { name: 'Critical (<40)', value: db.locations.filter((l) => l.healthScore < 40).length },
  ];

  // Ward-wise performance
  const wardMap: Record<string, { ward: string; avgHealth: number; count: number; complaints: number }> = {};
  db.locations.forEach((l) => {
    const shortWard = l.ward.split(' - ')[1] || l.ward;
    if (!wardMap[shortWard]) wardMap[shortWard] = { ward: shortWard, avgHealth: 0, count: 0, complaints: 0 };
    wardMap[shortWard].avgHealth += l.healthScore;
    wardMap[shortWard].count += 1;
  });
  db.complaints.forEach((c) => {
    const shortWard = c.ward.split(' - ')[1] || c.ward;
    if (wardMap[shortWard]) wardMap[shortWard].complaints += 1;
  });
  const wardPerfData = Object.values(wardMap).map((w) => ({
    ward: w.ward,
    health: Math.round(w.avgHealth / w.count),
    complaints: w.complaints,
  }));

  const mapMarkers = db.locations.map((l) => ({
    id: l.id,
    lat: l.lat,
    lng: l.lng,
    title: l.name,
    subtitle: `${l.ward} • Health ${l.healthScore}/100`,
    severity: l.waterloggingRisk,
    status: l.status,
  }));

  const criticalAlerts = db.workOrders.filter((w) => w.priority === 'Critical' || w.priority === 'High').slice(0, 4);

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition"
          >
            <div className="flex items-start justify-between">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${kpi.color}`}>
                <kpi.icon className="w-5 h-5" />
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                <TrendingUp className="w-3 h-3 text-teal-600" />
                {kpi.trend}
              </span>
            </div>
            <div className="mt-4 text-2xl font-bold text-slate-900">{kpi.value}</div>
            <div className="text-xs font-medium text-slate-500 mt-0.5">{kpi.label}</div>
          </div>
        ))}
      </div>

      {/* Map + Critical Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Smart City Drainage Overview Map</h3>
              <p className="text-xs text-slate-500">Sample Chennai-inspired demonstration locations</p>
            </div>
            <button
              onClick={() => onNavigate('map')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:text-cyan-800"
            >
              Open Full Map <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <LeafletMap markers={mapMarkers} heightClass="h-72" />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-slate-900">Critical Maintenance Alerts</h3>
            <button
              onClick={() => onNavigate('maintenance')}
              className="text-xs font-semibold text-cyan-700 hover:underline"
            >
              View Board
            </button>
          </div>
          <div className="space-y-3 flex-1">
            {criticalAlerts.map((wo) => (
              <div key={wo.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700">{wo.id}</span>
                  <Badge label={wo.priority} variant="severity" />
                </div>
                <div className="text-sm font-medium text-slate-900 mt-1 line-clamp-1">{wo.title}</div>
                <div className="text-xs text-slate-500 mt-1 flex items-center justify-between">
                  <span>{wo.ward}</span>
                  <Badge label={wo.status} variant="status" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900 mb-1">Waterlogging Vulnerability</h3>
          <p className="text-xs text-slate-500 mb-4">Locations grouped by risk tier (Demo)</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskCounts}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0891b2" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900 mb-1">Weekly Complaint Trend</h3>
          <p className="text-xs text-slate-500 mb-4">Weekly reported issues vs rainfall</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={db.rainfall.weekly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="complaints" stroke="#0d9488" fill="#ccfbf1" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900 mb-1">Drainage Health Distribution</h3>
          <p className="text-xs text-slate-500 mb-4">Infrastructure health score buckets</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={healthBuckets} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3}>
                  {healthBuckets.map((_, index) => (
                    <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Ward-wise Performance + Activity Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900 mb-1">Ward-Wise Drainage Health & Complaints</h3>
          <p className="text-xs text-slate-500 mb-4">Average health score (0-100) across demonstration wards</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wardPerfData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="ward" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="health" name="Health Score" fill="#0f172a" radius={[6, 6, 0, 0]} />
                <Bar dataKey="complaints" name="Complaints" fill="#06b6d4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-slate-900">Recent Activity Timeline</h3>
            <button onClick={() => onNavigate('audit')} className="text-xs font-semibold text-cyan-700 hover:underline">
              Audit Logs
            </button>
          </div>
          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {db.auditLogs.slice(0, 6).map((log) => (
              <div key={log.id} className="border-l-2 border-cyan-500 pl-3 py-0.5">
                <div className="text-xs font-semibold text-slate-900">{log.action}</div>
                <div className="text-xs text-slate-600">{log.details}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {log.user} • {new Date(log.timestamp).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Reports Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-slate-900">Recent Drainage Reports</h3>
          <button
            onClick={() => onNavigate('complaints')}
            className="text-xs font-semibold text-cyan-700 hover:underline"
          >
            Manage All Complaints
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                <th className="py-2.5 pr-4">ID</th>
                <th className="py-2.5 pr-4">Issue</th>
                <th className="py-2.5 pr-4">Ward</th>
                <th className="py-2.5 pr-4">Category</th>
                <th className="py-2.5 pr-4">Severity</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {db.complaints.slice(0, 5).map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/80">
                  <td className="py-3 pr-4 font-mono text-xs font-semibold text-slate-700">{c.id}</td>
                  <td className="py-3 pr-4 font-medium text-slate-900">{c.title}</td>
                  <td className="py-3 pr-4 text-slate-600">{c.ward}</td>
                  <td className="py-3 pr-4 text-slate-600">{c.category}</td>
                  <td className="py-3 pr-4"><Badge label={c.severity} variant="severity" /></td>
                  <td className="py-3"><Badge label={c.status} variant="status" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
