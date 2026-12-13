import React, { useState } from 'react';
import { FileDown, Table } from 'lucide-react';
import { AppDatabase, UserAccount } from '../../types';
import { exportToCsv, generatePdfReport } from '../../utils/exportUtils';
import { api } from '../../services/api';

interface ReportsDownloadsPageProps {
  db: AppDatabase;
  currentUser: UserAccount;
  onRefresh: () => Promise<void>;
}

export const ReportsDownloadsPage: React.FC<ReportsDownloadsPageProps> = ({
  db,
  currentUser,
  onRefresh,
}) => {
  const [selectedComplaintId, setSelectedComplaintId] = useState(db.complaints[0]?.id || '');

  const handleGeneratePdf = async () => {
    const cmp = db.complaints.find((c) => c.id === selectedComplaintId) || db.complaints[0];
    if (!cmp) return;
    const wo = db.workOrders.find((w) => w.complaintId === cmp.id);
    generatePdfReport({
      reportId: `RPT-${cmp.id}`,
      title: `Drainage Incident & Maintenance Report: ${cmp.title}`,
      location: cmp.location,
      ward: cmp.ward,
      detectionResult: cmp.category,
      confidence: 'Citizen / Field Report',
      riskAssessment: `Reported Severity: ${cmp.severity}`,
      environmentalInfo: `Demo Ward Rainfall Status available in Rainfall Intelligence`,
      recommendedAction: wo ? wo.inspectionNotes : 'Assign field inspection to assess blockage.',
      maintenanceStatus: wo ? `${wo.status} (Technician: ${wo.assignedTechnician})` : cmp.status,
      imageDataUrl: cmp.imageUrl,
    });
    await api.logAudit({
      user: currentUser.name,
      role: currentUser.role,
      action: 'Report downloaded',
      recordId: `RPT-${cmp.id}`,
      details: `Generated PDF report for ${cmp.id}`,
    });
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
        <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
          <FileDown className="w-4 h-4 text-cyan-600" /> Generate Official PDF Report
        </h3>
        <p className="text-xs text-slate-500">
          Creates a formatted PDF containing project metadata, report ID, timestamp, location, detection/complaint details, risk assessment, recommended action, and maintenance status.
        </p>
        <div className="flex flex-wrap gap-3 items-center">
          <select
            value={selectedComplaintId}
            onChange={(e) => setSelectedComplaintId(e.target.value)}
            className="flex-1 min-w-[260px] rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
          >
            {db.complaints.map((c) => (
              <option key={c.id} value={c.id}>
                {c.id} — {c.title} ({c.ward})
              </option>
            ))}
          </select>
          <button
            onClick={handleGeneratePdf}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
          >
            <FileDown className="w-4 h-4 text-cyan-400" /> Download PDF Report
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
        <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
          <Table className="w-4 h-4 text-cyan-600" /> CSV Data Exports
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Drainage Locations', count: db.locations.length, file: 'drainage_locations.csv', data: db.locations },
            { label: 'Public Complaints', count: db.complaints.length, file: 'public_complaints.csv', data: db.complaints },
            { label: 'Maintenance Work Orders', count: db.workOrders.length, file: 'work_orders.csv', data: db.workOrders },
            { label: 'Audit Logs', count: db.auditLogs.length, file: 'audit_logs.csv', data: db.auditLogs },
          ].map((item) => (
            <div key={item.label} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-3">
              <div>
                <div className="font-semibold text-sm text-slate-900">{item.label}</div>
                <div className="text-xs text-slate-500">{item.count} records</div>
              </div>
              <button
                onClick={() => exportToCsv(item.file, item.data as unknown as Record<string, unknown>[])}
                className="w-full py-2 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Export CSV
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
