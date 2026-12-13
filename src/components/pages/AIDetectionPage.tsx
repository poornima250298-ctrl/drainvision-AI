import React, { useState, useRef } from 'react';
import { Upload, Camera, Trash2, FileDown, AlertCircle, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { AppDatabase, DetectionRecord, UserAccount } from '../../types';
import { api } from '../../services/api';
import { Badge } from '../ui/Badge';
import { generatePdfReport } from '../../utils/exportUtils';

interface AIDetectionPageProps {
  db: AppDatabase;
  currentUser: UserAccount;
  onRefresh: () => Promise<void>;
}

interface QueuedImage {
  id: string;
  file: File;
  previewUrl: string;
  width: number;
  height: number;
  qualityOk: boolean;
  qualityNote: string;
}

export const AIDetectionPage: React.FC<AIDetectionPageProps> = ({ db, currentUser, onRefresh }) => {
  const [queued, setQueued] = useState<QueuedImage[]>([]);
  const [location, setLocation] = useState(db.locations[0]?.name || 'LB Road Storm Drain Junction');
  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeResult, setActiveResult] = useState<DetectionRecord | null>(db.detections[0] || null);
  const [activePreview, setActivePreview] = useState<string>('');
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const processFiles = (files: FileList | null) => {
    if (!files) return;
    setError('');
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) {
        setError(`Skipped "${file.name}": only image files are supported.`);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result);
        const img = new Image();
        img.onload = () => {
          const qualityOk = img.naturalWidth >= 200 && img.naturalHeight >= 200 && file.size >= 4096;
          const qualityNote = qualityOk
            ? `${img.naturalWidth}×${img.naturalHeight}px • Quality OK`
            : `${img.naturalWidth}×${img.naturalHeight}px • Low resolution / unclear`;
          setQueued((prev) => [
            ...prev,
            {
              id: `${file.name}-${Date.now()}-${Math.random()}`,
              file,
              previewUrl: dataUrl,
              width: img.naturalWidth,
              height: img.naturalHeight,
              qualityOk,
              qualityNote,
            },
          ]);
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleAnalyze = async () => {
    if (queued.length === 0) {
      setError('Please upload at least one drainage image before running analysis.');
      return;
    }
    setAnalyzing(true);
    setProgress(15);
    setError('');
    try {
      let lastRes: DetectionRecord | null = null;
      for (let i = 0; i < queued.length; i++) {
        const item = queued[i];
        setProgress(Math.round(((i + 0.5) / queued.length) * 90));
        const res = (await api.detectImage({
          fileName: item.file.name,
          fileSize: item.file.size,
          width: item.width,
          height: item.height,
          location,
          user: currentUser.name,
          role: currentUser.role,
        })) as DetectionRecord;
        lastRes = res;
        setActivePreview(item.previewUrl);
      }
      setProgress(100);
      if (lastRes) setActiveResult(lastRes);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setTimeout(() => {
        setAnalyzing(false);
        setProgress(0);
      }, 350);
    }
  };

  const handleDownloadPdf = async (rec: DetectionRecord) => {
    generatePdfReport({
      reportId: rec.id,
      title: `AI Drainage Blockage Detection Report`,
      location: rec.location,
      detectionResult: `${rec.category} (${rec.mode})`,
      confidence: `${Math.round(rec.confidence * 100)}% (Demo Mode)`,
      riskAssessment: `Severity Classification: ${rec.severity}`,
      recommendedAction:
        rec.severity === 'Critical' || rec.severity === 'High'
          ? 'Dispatch field inspection & desilting crew.'
          : 'Monitor during routine ward inspection.',
      maintenanceStatus: 'Pending Review',
      imageDataUrl: activePreview || undefined,
    });
    await api.logAudit({
      user: currentUser.name,
      role: currentUser.role,
      action: 'Report downloaded',
      recordId: rec.id,
      details: `Downloaded PDF detection report for ${rec.location}`,
    });
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 flex items-start gap-3 text-xs text-amber-900">
        <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <strong>Demo Analysis Mode Active:</strong> No trained YOLOv8 weights are currently loaded on the server. Uploaded images undergo client-side quality validation and deterministic demo classification. Connect <code>yolov8_drainage.pt</code> in <code>backend-python/</code> for live object detection.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload Workspace */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <h3 className="text-base font-semibold text-slate-900">Upload Drainage Photographs</h3>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Associated Location</label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              {db.locations.map((loc) => (
                <option key={loc.id} value={loc.name}>
                  {loc.name} ({loc.ward})
                </option>
              ))}
            </select>
          </div>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              processFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 hover:border-cyan-500 rounded-2xl p-8 text-center cursor-pointer bg-slate-50/70 transition"
          >
            <Upload className="w-8 h-8 text-cyan-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-800">Drag & drop drainage images here, or click to browse</p>
            <p className="text-xs text-slate-500 mt-1">Supports multiple JPG, PNG, WEBP images (min 200×200px)</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => processFiles(e.target.files)}
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          {queued.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-600">Queued Images ({queued.length})</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {queued.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-200 bg-slate-50">
                    <img src={item.previewUrl} alt={item.file.name} className="w-14 h-14 object-cover rounded-lg border" />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-slate-900 truncate">{item.file.name}</div>
                      <div className={`text-[11px] mt-0.5 ${item.qualityOk ? 'text-emerald-700' : 'text-amber-700'}`}>
                        {item.qualityNote}
                      </div>
                    </div>
                    <button
                      onClick={() => setQueued((prev) => prev.filter((q) => q.id !== item.id))}
                      className="p-1.5 text-slate-400 hover:text-rose-600"
                      title="Remove image"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {analyzing && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-600" />
                  Running drainage inspection pipeline...
                </span>
                <span>{progress}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-cyan-600 transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button
              onClick={handleAnalyze}
              disabled={analyzing || queued.length === 0}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-50 transition"
            >
              <Camera className="w-4 h-4 text-cyan-400" />
              {analyzing ? 'Analyzing...' : 'Analyze Drainage Image(s)'}
            </button>
            {queued.length > 0 && (
              <button
                onClick={() => setQueued([])}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Detection Result Visualization */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">Detection Result Visualization</h3>
            {activeResult && <Badge label="Demo Analysis Mode" variant="demo" />}
          </div>

          {activeResult ? (
            <>
              <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900 h-60 flex items-center justify-center">
                {activePreview ? (
                  <img src={activePreview} alt="Analyzed drain" className="w-full h-full object-contain" />
                ) : (
                  <div className="text-center text-slate-400 text-xs px-4">
                    Sample detection record selected ({activeResult.fileName}). Upload an image to preview live bounding-box overlay.
                  </div>
                )}
                {activeResult.boundingBoxes.map((box, idx) => (
                  <div
                    key={idx}
                    style={{ left: `${box.x}%`, top: `${box.y}%`, width: `${box.w}%`, height: `${box.h}%` }}
                    className="absolute border-2 border-cyan-400 bg-cyan-400/15 rounded-md pointer-events-none"
                  >
                    <span className="absolute -top-5 left-0 bg-cyan-500 text-slate-950 text-[10px] font-bold px-1.5 py-0.5 rounded whitespace-nowrap">
                      {box.label} ({Math.round(box.confidence * 100)}%)
                    </span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">Detection Category</div>
                  <div className="font-semibold text-slate-900 mt-0.5">{activeResult.category}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">Confidence Score (Demo)</div>
                  <div className="font-semibold text-slate-900 mt-0.5">{Math.round(activeResult.confidence * 100)}%</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">Severity Classification</div>
                  <div className="mt-1"><Badge label={activeResult.severity} variant="severity" /></div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">Location</div>
                  <div className="font-medium text-slate-800 mt-0.5 truncate">{activeResult.location}</div>
                </div>
              </div>

              <button
                onClick={() => handleDownloadPdf(activeResult)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 text-white text-sm font-semibold hover:bg-cyan-700 transition"
              >
                <FileDown className="w-4 h-4" />
                Download PDF Analysis Report
              </button>
            </>
          ) : (
            <div className="h-64 flex items-center justify-center text-sm text-slate-500">
              No detection results yet.
            </div>
          )}
        </div>
      </div>

      {/* Detection History */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
        <h3 className="text-base font-semibold text-slate-900 mb-4">Detection History</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                <th className="py-2.5 pr-4">ID</th>
                <th className="py-2.5 pr-4">Image File</th>
                <th className="py-2.5 pr-4">Location</th>
                <th className="py-2.5 pr-4">Category</th>
                <th className="py-2.5 pr-4">Confidence</th>
                <th className="py-2.5 pr-4">Severity</th>
                <th className="py-2.5">Report</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {db.detections.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50">
                  <td className="py-3 pr-4 font-mono text-xs font-semibold">{d.id}</td>
                  <td className="py-3 pr-4 text-slate-800">{d.fileName}</td>
                  <td className="py-3 pr-4 text-slate-600">{d.location}</td>
                  <td className="py-3 pr-4 font-medium text-slate-900">{d.category}</td>
                  <td className="py-3 pr-4">{Math.round(d.confidence * 100)}%</td>
                  <td className="py-3 pr-4"><Badge label={d.severity} variant="severity" /></td>
                  <td className="py-3">
                    <button
                      onClick={() => handleDownloadPdf(d)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:underline"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
