import React, { useState } from 'react';
import { MapPin, Send, Search, Download, AlertTriangle, CheckCircle2, Camera } from 'lucide-react';
import { AppDatabase, Complaint, UserAccount } from '../../types';
import { api } from '../../services/api';
import { Badge } from '../ui/Badge';
import { exportToCsv } from '../../utils/exportUtils';

interface PublicComplaintsPageProps {
  db: AppDatabase;
  currentUser: UserAccount;
  onRefresh: () => Promise<void>;
}

export const PublicComplaintsPage: React.FC<PublicComplaintsPageProps> = ({
  db,
  currentUser,
  onRefresh,
}) => {
  const wards = Array.from(new Set(db.locations.map((l) => l.ward)));
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Plastic Waste Blockage');
  const [ward, setWard] = useState(wards[0] || 'Ward 173 - Adyar');
  const [location, setLocation] = useState('');
  const [severity, setSeverity] = useState<'Low' | 'Moderate' | 'High' | 'Critical'>('High');
  const [description, setDescription] = useState('');
  const [gps, setGps] = useState<{ lat?: number; lng?: number }>({});
  const [imageUrl, setImageUrl] = useState('');
  const [similarMatches, setSimilarMatches] = useState<Complaint[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState('');
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGps({ lat: Number(pos.coords.latitude.toFixed(4)), lng: Number(pos.coords.longitude.toFixed(4)) });
      },
      () => setError('Location permission denied. You can still enter location manually.')
    );
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImageUrl(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleCheckSimilarity = async () => {
    if (!location.trim()) return;
    const res = await api.checkSimilarity({ ward, category, location });
    setSimilarMatches(res.matches);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!title.trim() || !location.trim()) {
      setError('Please enter both an issue title and location details.');
      return;
    }
    setSubmitting(true);
    try {
      const created = (await api.createComplaint({
        title,
        category,
        ward,
        location,
        severity,
        reporter: currentUser.name,
        description,
        lat: gps.lat,
        lng: gps.lng,
        imageUrl,
      })) as Complaint;
      setSubmittedId(created.id);
      setTitle('');
      setLocation('');
      setDescription('');
      setImageUrl('');
      setSimilarMatches([]);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = db.complaints.filter(
    (c) =>
      (statusFilter === 'All' || c.status === statusFilter) &&
      (c.id.toLowerCase().includes(search.toLowerCase()) ||
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.ward.toLowerCase().includes(search.toLowerCase()) ||
        c.location.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {submittedId && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-center gap-3 text-sm text-emerald-900">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <div>
            <strong>Complaint Submitted Successfully!</strong> Your tracking ID is{' '}
            <span className="font-mono font-bold">{submittedId}</span>. Dashboard statistics and notification centre have been updated.
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Submission Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <h3 className="text-base font-semibold text-slate-900">Report a Drainage Issue</h3>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Issue Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Plastic waste blocking corner storm grate"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option>Plastic Waste Blockage</option>
                <option>Leaves & Organic Debris</option>
                <option>Solid Waste Accumulation</option>
                <option>Waterlogging / Overflow</option>
                <option>Damaged Structure</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Severity</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as 'Low' | 'Moderate' | 'High' | 'Critical')}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option>Low</option>
                <option>Moderate</option>
                <option>High</option>
                <option>Critical</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Ward</label>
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
            <label className="block text-xs font-semibold text-slate-600 mb-1">Street / Landmark *</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                onBlur={handleCheckSimilarity}
                placeholder="Street name or junction"
                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={handleUseGps}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                title="Use GPS location"
              >
                <MapPin className="w-3.5 h-3.5 text-cyan-600" /> GPS
              </button>
            </div>
            {gps.lat && (
              <p className="text-[11px] text-emerald-700 mt-1">GPS tagged: {gps.lat}, {gps.lng}</p>
            )}
          </div>

          {similarMatches.length > 0 && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 space-y-1">
              <div className="font-semibold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                Possible Duplicate / Similar Complaint Detected
              </div>
              <p>
                {similarMatches.length} active report(s) in {ward} match "{category}" ({similarMatches[0].id}: {similarMatches[0].title}).
              </p>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the blockage or waterlogging extent..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Upload Photo (Optional)</label>
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer">
              <Camera className="w-4 h-4 text-cyan-600" />
              {imageUrl ? 'Photo Attached (Change)' : 'Choose Drain Photo'}
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
            </label>
          </div>

          {error && <div className="text-xs text-rose-600 font-medium">{error}</div>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-50"
          >
            <Send className="w-4 h-4 text-cyan-400" />
            {submitting ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </form>

        {/* Searchable Complaint Database */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-slate-900">Complaint Tracker & Database ({filtered.length})</h3>
            <button
              onClick={() => exportToCsv('drainvision_complaints.csv', filtered as unknown as Record<string, unknown>[])}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by Complaint ID, title, ward..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="All">All Statuses</option>
              <option>New</option>
              <option>Awaiting Inspection</option>
              <option>Assigned</option>
              <option>In Progress</option>
              <option>Verification Pending</option>
              <option>Completed</option>
            </select>
          </div>

          <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
            {filtered.map((c) => (
              <div key={c.id} className="p-4 rounded-xl border border-slate-200 hover:border-cyan-300 transition bg-slate-50/50">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-cyan-800 bg-cyan-50 px-2 py-0.5 rounded">{c.id}</span>
                    <span className="text-sm font-semibold text-slate-900">{c.title}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge label={c.severity} variant="severity" />
                    <Badge label={c.status} variant="status" />
                  </div>
                </div>
                <p className="text-xs text-slate-600 mt-1.5">{c.description || 'No additional description provided.'}</p>
                <div className="mt-2 flex flex-wrap items-center justify-between text-[11px] text-slate-500">
                  <span>{c.location} • {c.ward}</span>
                  <span>Reported by {c.reporter} • {new Date(c.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
