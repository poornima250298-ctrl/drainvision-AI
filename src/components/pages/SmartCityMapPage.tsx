import React, { useState } from 'react';
import { Search, Layers, MapPin, ArrowRight } from 'lucide-react';
import { AppDatabase, NavSection } from '../../types';
import { LeafletMap, MapMarkerItem } from '../ui/LeafletMap';
import { Badge } from '../ui/Badge';

interface SmartCityMapPageProps {
  db: AppDatabase;
  onNavigate: (section: NavSection) => void;
}

export const SmartCityMapPage: React.FC<SmartCityMapPageProps> = ({ db, onNavigate }) => {
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [layer, setLayer] = useState<'all' | 'vulnerability' | 'maintenance' | 'rainfall'>('all');
  const [selected, setSelected] = useState<MapMarkerItem | null>(null);

  const filteredLocations = db.locations.filter((loc) => {
    const matchesSearch =
      loc.name.toLowerCase().includes(search.toLowerCase()) ||
      loc.ward.toLowerCase().includes(search.toLowerCase());
    const matchesSev = severityFilter === 'All' || loc.waterloggingRisk === severityFilter;
    const matchesStat = statusFilter === 'All' || loc.status === statusFilter;
    const matchesLayer =
      layer === 'maintenance'
        ? loc.status === 'Maintenance In Progress' || loc.status === 'Awaiting Inspection'
        : true;
    return matchesSearch && matchesSev && matchesStat && matchesLayer;
  });

  const markers: MapMarkerItem[] = filteredLocations.map((l) => ({
    id: l.id,
    lat: l.lat,
    lng: l.lng,
    title: l.name,
    subtitle: `${l.ward} • ${l.drainType}`,
    severity: l.waterloggingRisk,
    status: l.status,
    category: l.blockageSeverity,
  }));

  const selectedLoc = db.locations.find((l) => l.id === selected?.id);

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-cyan-50 border border-cyan-200 px-4 py-2.5 text-xs text-cyan-900 flex items-center justify-between flex-wrap gap-2">
        <span>
          <strong>Sample Geospatial Layer:</strong> Displaying {markers.length} Chennai-inspired demonstration drainage nodes. Not live municipal telemetry.
        </span>
        {layer === 'rainfall' && (
          <span className="font-semibold text-amber-800">Rainfall Overlay: Sample Weather Data (No Live API Connected)</span>
        )}
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search street, drain, or ward..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>

        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="All">All Severities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Moderate">Moderate</option>
          <option value="Low">Low</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="All">All Statuses</option>
          <option value="Blockage Detected">Blockage Detected</option>
          <option value="Maintenance In Progress">Maintenance In Progress</option>
          <option value="Awaiting Inspection">Awaiting Inspection</option>
          <option value="Healthy">Healthy</option>
        </select>

        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-medium">
          <Layers className="w-3.5 h-3.5 text-slate-500 ml-1.5" />
          {(['all', 'vulnerability', 'maintenance', 'rainfall'] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLayer(l)}
              className={`px-2.5 py-1.5 rounded-lg capitalize transition ${
                layer === l ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Map + Details Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <LeafletMap
            markers={markers}
            heightClass="h-[520px]"
            showHeatCircles={layer === 'vulnerability' || layer === 'rainfall'}
            onSelectMarker={setSelected}
          />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col justify-between">
          {selectedLoc ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-mono text-cyan-700 font-semibold">{selectedLoc.id}</span>
                  <h3 className="text-lg font-bold text-slate-900 mt-0.5">{selectedLoc.name}</h3>
                  <p className="text-xs text-slate-500">{selectedLoc.ward}</p>
                </div>
                <Badge label={selectedLoc.waterloggingRisk} variant="severity" />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Health Score</div>
                  <div className="text-lg font-bold text-slate-900 mt-0.5">{selectedLoc.healthScore}/100</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Blockage Severity</div>
                  <div className="mt-1"><Badge label={selectedLoc.blockageSeverity} variant="severity" /></div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Drain Type</div>
                  <div className="font-semibold text-slate-800 mt-0.5">{selectedLoc.drainType}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Last Inspected</div>
                  <div className="font-semibold text-slate-800 mt-0.5">{selectedLoc.lastInspected}</div>
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <button
                  onClick={() => onNavigate('prediction')}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                >
                  Run Waterlogging Prediction <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onNavigate('maintenance')}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                >
                  Open Maintenance Board
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 py-16">
              <MapPin className="w-10 h-10 text-slate-300 mb-2" />
              <p className="text-sm font-medium text-slate-700">Select a drainage marker</p>
              <p className="text-xs text-slate-500 mt-1">Click any marker on the map to inspect ward telemetry, risk score, and maintenance actions.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
