import React, { useEffect, useState, useCallback } from 'react';
import {
  LayoutDashboard,
  Camera,
  CloudRain,
  Map,
  Activity,
  MessageSquareWarning,
  Wrench,
  ClipboardCheck,
  HardHat,
  Lightbulb,
  CloudLightning,
  Flame,
  TrendingUp,
  FileDown,
  Award,
  Users,
  Bell,
  History,
  Settings,
  HelpCircle,
  Search,
  Globe,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Home,
} from 'lucide-react';
import { AppDatabase, Language, NavSection, Role, UserAccount } from './types';
import { api, API_BASE, IS_API_CONFIGURED } from './services/api';
import { NAV_LABELS, UI_TEXT } from './i18n/translations';
import { LandingPage } from './components/LandingPage';
import { OverviewDashboard } from './components/pages/OverviewDashboard';
import { AIDetectionPage } from './components/pages/AIDetectionPage';
import { WaterloggingPredictionPage } from './components/pages/WaterloggingPredictionPage';
import { SmartCityMapPage } from './components/pages/SmartCityMapPage';
import { DrainageMonitoringPage } from './components/pages/DrainageMonitoringPage';
import { PublicComplaintsPage } from './components/pages/PublicComplaintsPage';
import { MaintenanceManagementPage } from './components/pages/MaintenanceManagementPage';
import { FieldInspectorPage } from './components/pages/FieldInspectorPage';
import { TechnicianWorkspacePage } from './components/pages/TechnicianWorkspacePage';
import { AIRecommendationsPage } from './components/pages/AIRecommendationsPage';
import { RainfallIntelligencePage } from './components/pages/RainfallIntelligencePage';
import { HotspotAnalysisPage } from './components/pages/HotspotAnalysisPage';
import { HistoricalAnalyticsPage } from './components/pages/HistoricalAnalyticsPage';
import { ReportsDownloadsPage } from './components/pages/ReportsDownloadsPage';
import { DepartmentPerformancePage } from './components/pages/DepartmentPerformancePage';
import { UserManagementPage } from './components/pages/UserManagementPage';
import { NotificationsPage } from './components/pages/NotificationsPage';
import { AuditLogsPage } from './components/pages/AuditLogsPage';
import { SettingsPage } from './components/pages/SettingsPage';
import { HelpDocumentationPage } from './components/pages/HelpDocumentationPage';

const NAV_ITEMS: { id: NavSection; icon: React.ComponentType<{ className?: string }>; roles?: Role[] }[] = [
  { id: 'overview', icon: LayoutDashboard },
  { id: 'detection', icon: Camera },
  { id: 'prediction', icon: CloudRain },
  { id: 'map', icon: Map },
  { id: 'monitoring', icon: Activity },
  { id: 'complaints', icon: MessageSquareWarning },
  { id: 'maintenance', icon: Wrench, roles: ['Super Admin', 'Municipal Admin', 'Field Inspector', 'Maintenance Technician'] },
  { id: 'inspector', icon: ClipboardCheck, roles: ['Super Admin', 'Municipal Admin', 'Field Inspector'] },
  { id: 'technician', icon: HardHat, roles: ['Super Admin', 'Municipal Admin', 'Maintenance Technician'] },
  { id: 'recommendations', icon: Lightbulb, roles: ['Super Admin', 'Municipal Admin', 'Field Inspector'] },
  { id: 'rainfall', icon: CloudLightning },
  { id: 'hotspots', icon: Flame },
  { id: 'analytics', icon: TrendingUp },
  { id: 'reports', icon: FileDown },
  { id: 'performance', icon: Award, roles: ['Super Admin', 'Municipal Admin'] },
  { id: 'users', icon: Users, roles: ['Super Admin', 'Municipal Admin'] },
  { id: 'notifications', icon: Bell },
  { id: 'audit', icon: History, roles: ['Super Admin', 'Municipal Admin'] },
  { id: 'settings', icon: Settings },
  { id: 'help', icon: HelpCircle },
];

export function App() {
  const [showLanding, setShowLanding] = useState(true);
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [lang, setLang] = useState<Language>('en');
  const [db, setDb] = useState<AppDatabase | null>(null);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [loadError, setLoadError] = useState('');
  const [retrying, setRetrying] = useState(false);

  const loadData = useCallback(async () => {
    setRetrying(true);
    try {
      const data = await api.bootstrap();
      setDb(data);
      setCurrentUser((prev) => prev || data.users[0]);
      setLoadError('');
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to connect to DrainVision API server.');
    } finally {
      setRetrying(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleLang = () => setLang((prev) => (prev === 'en' ? 'ta' : 'en'));

  if (showLanding) {
    return (
      <LandingPage
        lang={lang}
        onToggleLang={toggleLang}
        onEnterApp={(section = 'overview') => {
          setActiveSection(section);
          setShowLanding(false);
        }}
      />
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl border border-rose-200 p-8 max-w-lg text-center space-y-4 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Backend Connection Error</h2>
          <p className="text-sm text-slate-600">{loadError}</p>
          <div className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-3 text-left space-y-1">
            <div><strong>Active API Base:</strong> <code>{API_BASE}</code></div>
            {import.meta.env.PROD && !IS_API_CONFIGURED ? (
              <div>
                Set <code>VITE_API_BASE_URL</code> in Vercel Project Settings (e.g., <code>https://drainvision-ai-api.onrender.com</code>) and redeploy.
              </div>
            ) : (
              <div>
                If deployed on Render free tier, wait 20–40s for cold start and click Retry. For local dev, ensure the backend server is running on port 8000.
              </div>
            )}
          </div>
          <div className="flex justify-center gap-3">
            <button
              onClick={() => setShowLanding(true)}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50"
            >
              Back to Landing
            </button>
            <button
              onClick={loadData}
              disabled={retrying}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-50"
            >
              {retrying ? 'Connecting...' : 'Retry Connection'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!db || !currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
        Loading DrainVision AI platform...
      </div>
    );
  }

  const t = UI_TEXT[lang];
  const navLabels = NAV_LABELS[lang];
  const unreadCount = db.notifications.filter((n) => !n.read).length;

  const visibleNavItems = NAV_ITEMS.filter(
    (item) => !item.roles || item.roles.includes(currentUser.role)
  );

  // Global search quick results
  const searchResults = globalSearch.trim()
    ? [
        ...db.locations
          .filter((l) => l.name.toLowerCase().includes(globalSearch.toLowerCase()) || l.ward.toLowerCase().includes(globalSearch.toLowerCase()))
          .slice(0, 3)
          .map((l) => ({ label: `${l.id}: ${l.name}`, sub: l.ward, section: 'monitoring' as NavSection })),
        ...db.complaints
          .filter((c) => c.title.toLowerCase().includes(globalSearch.toLowerCase()) || c.id.toLowerCase().includes(globalSearch.toLowerCase()))
          .slice(0, 3)
          .map((c) => ({ label: `${c.id}: ${c.title}`, sub: c.status, section: 'complaints' as NavSection })),
      ]
    : [];

  const renderPage = () => {
    switch (activeSection) {
      case 'overview':
        return <OverviewDashboard db={db} lang={lang} onNavigate={setActiveSection} />;
      case 'detection':
        return <AIDetectionPage db={db} currentUser={currentUser} onRefresh={loadData} />;
      case 'prediction':
        return <WaterloggingPredictionPage db={db} currentUser={currentUser} onRefresh={loadData} />;
      case 'map':
        return <SmartCityMapPage db={db} onNavigate={setActiveSection} />;
      case 'monitoring':
        return <DrainageMonitoringPage db={db} onNavigate={setActiveSection} />;
      case 'complaints':
        return <PublicComplaintsPage db={db} currentUser={currentUser} onRefresh={loadData} />;
      case 'maintenance':
        return <MaintenanceManagementPage db={db} currentUser={currentUser} onRefresh={loadData} />;
      case 'inspector':
        return <FieldInspectorPage db={db} currentUser={currentUser} onRefresh={loadData} />;
      case 'technician':
        return <TechnicianWorkspacePage db={db} currentUser={currentUser} onRefresh={loadData} />;
      case 'recommendations':
        return <AIRecommendationsPage db={db} onNavigate={setActiveSection} />;
      case 'rainfall':
        return <RainfallIntelligencePage db={db} />;
      case 'hotspots':
        return <HotspotAnalysisPage db={db} />;
      case 'analytics':
        return <HistoricalAnalyticsPage db={db} />;
      case 'reports':
        return <ReportsDownloadsPage db={db} currentUser={currentUser} onRefresh={loadData} />;
      case 'performance':
        return <DepartmentPerformancePage db={db} />;
      case 'users':
        return (
          <UserManagementPage
            db={db}
            currentUser={currentUser}
            onSwitchUser={(u) => {
              setCurrentUser(u);
              setActiveSection('overview');
            }}
            onRefresh={loadData}
          />
        );
      case 'notifications':
        return <NotificationsPage db={db} onRefresh={loadData} />;
      case 'audit':
        return <AuditLogsPage db={db} />;
      case 'settings':
        return (
          <SettingsPage
            db={db}
            lang={lang}
            currentUser={currentUser}
            onToggleLang={toggleLang}
            onRefresh={loadData}
          />
        );
      case 'help':
        return <HelpDocumentationPage />;
      default:
        return <OverviewDashboard db={db} lang={lang} onNavigate={setActiveSection} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen bg-slate-950 text-slate-200 flex flex-col border-r border-slate-800 transition-all duration-200 ${
          sidebarCollapsed ? 'lg:w-20' : 'lg:w-64'
        } ${mobileMenuOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800 shrink-0">
          <button
            onClick={() => setShowLanding(true)}
            className="flex items-center gap-2.5 text-left overflow-hidden"
            title="Return to Landing Page"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-teal-500 flex items-center justify-center shrink-0">
              <Activity className="w-4 h-4 text-slate-950" />
            </div>
            {!sidebarCollapsed && (
              <div className="truncate">
                <div className="font-bold text-sm text-white leading-tight">DrainVision AI</div>
                <div className="text-[10px] text-cyan-400">{t.tagline}</div>
              </div>
            )}
          </button>
          <button
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="hidden lg:inline-flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
          <button onClick={() => setMobileMenuOpen(false)} className="lg:hidden p-1.5 text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-1">
          {visibleNavItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveSection(item.id);
                  setMobileMenuOpen(false);
                }}
                title={navLabels[item.id]}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition ${
                  active
                    ? 'bg-gradient-to-r from-cyan-500/20 to-teal-500/10 text-cyan-300 border border-cyan-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                <item.icon className={`w-4 h-4 shrink-0 ${active ? 'text-cyan-400' : ''}`} />
                {!sidebarCollapsed && <span className="truncate">{navLabels[item.id]}</span>}
                {!sidebarCollapsed && item.id === 'notifications' && unreadCount > 0 && (
                  <span className="ml-auto px-1.5 py-0.5 text-[10px] rounded-full bg-cyan-500 text-slate-950 font-bold">
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800">
          <button
            onClick={() => setShowLanding(true)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-slate-900 text-slate-300 hover:text-white text-xs font-medium"
          >
            <Home className="w-3.5 h-3.5" />
            {!sidebarCollapsed && <span>Landing Page</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
              {navLabels[activeSection]}
            </h1>
          </div>

          {/* Global Search */}
          <div className="relative hidden md:block w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
            {searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl border border-slate-200 shadow-lg p-1.5 z-50">
                {searchResults.map((r, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setActiveSection(r.section);
                      setGlobalSearch('');
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 text-xs"
                  >
                    <div className="font-semibold text-slate-900 truncate">{r.label}</div>
                    <div className="text-[11px] text-slate-500">{r.sub}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={toggleLang}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Globe className="w-3.5 h-3.5 text-cyan-600" />
              {lang === 'en' ? 'தமிழ்' : 'EN'}
            </button>

            <button
              onClick={() => setActiveSection('notifications')}
              className="relative p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Demo Role Switcher */}
            <select
              value={currentUser.id}
              onChange={(e) => {
                const found = db.users.find((u) => u.id === e.target.value);
                if (found) {
                  setCurrentUser(found);
                  setActiveSection('overview');
                }
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 max-w-[165px]"
              title="Switch Demo Role"
            >
              {db.users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.role}: {u.name.split(' ')[0]}
                </option>
              ))}
            </select>
          </div>
        </header>

        {/* Demo Data Banner */}
        <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 py-2 text-[11px] sm:text-xs text-amber-900 flex items-center justify-between gap-2">
          <span>{t.demoBanner}</span>
          <span className="hidden sm:inline-block font-semibold shrink-0">Role: {currentUser.role}</span>
        </div>

        {/* Main View */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

export default App;
