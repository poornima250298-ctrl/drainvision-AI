import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function exportToCsv(filename: string, rows: Record<string, unknown>[]) {
  if (!rows || rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const csvContent = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = row[h] ?? '';
          const str = typeof val === 'object' ? JSON.stringify(val) : String(val);
          return `"${str.replace(/"/g, '""')}"`;
        })
        .join(',')
    ),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export interface PdfReportPayload {
  reportId: string;
  title: string;
  location: string;
  ward?: string;
  detectionResult?: string;
  confidence?: string;
  riskAssessment?: string;
  environmentalInfo?: string;
  recommendedAction?: string;
  maintenanceStatus?: string;
  imageDataUrl?: string;
  extraRows?: [string, string][];
}

export function generatePdfReport(payload: PdfReportPayload) {
  const doc = new jsPDF();
  const timestamp = new Date().toLocaleString();

  // Header band
  doc.setFillColor(15, 23, 42); // Deep navy
  doc.rect(0, 0, 210, 32, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text('DRAINVISION AI', 14, 15);
  doc.setFontSize(9);
  doc.setTextColor(103, 232, 249); // Cyan accent
  doc.text('Smart Drainage Intelligence, Blockage Detection & Waterlogging Prediction Platform', 14, 22);
  doc.setTextColor(203, 213, 225);
  doc.text(`Report ID: ${payload.reportId}`, 145, 15);
  doc.text(`Generated: ${timestamp}`, 145, 22);

  // Demo Notice
  doc.setFillColor(254, 243, 199);
  doc.rect(14, 38, 182, 10, 'F');
  doc.setTextColor(146, 64, 14);
  doc.setFontSize(8.5);
  doc.text('NOTICE: Generated from DrainVision AI Demonstration Mode. Verify with field inspection before dispatch.', 17, 44.5);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(13);
  doc.text(payload.title, 14, 58);

  const tableRows: [string, string][] = [
    ['Project Name', 'DrainVision AI'],
    ['Report ID', payload.reportId],
    ['Date & Time', timestamp],
    ['Location', payload.location],
    ...(payload.ward ? [['Ward', payload.ward] as [string, string]] : []),
    ...(payload.detectionResult ? [['Detection Result', payload.detectionResult] as [string, string]] : []),
    ...(payload.confidence ? [['Confidence Value', payload.confidence] as [string, string]] : []),
    ...(payload.riskAssessment ? [['Risk Assessment', payload.riskAssessment] as [string, string]] : []),
    ...(payload.environmentalInfo ? [['Supporting Environmental Info', payload.environmentalInfo] as [string, string]] : []),
    ...(payload.recommendedAction ? [['Recommended Action', payload.recommendedAction] as [string, string]] : []),
    ...(payload.maintenanceStatus ? [['Maintenance Status', payload.maintenanceStatus] as [string, string]] : []),
    ...(payload.extraRows || []),
  ];

  autoTable(doc, {
    startY: 64,
    head: [['Field', 'Details']],
    body: tableRows,
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 62 } },
    styles: { fontSize: 9.5, cellPadding: 3 },
  });

  if (payload.imageDataUrl && payload.imageDataUrl.startsWith('data:image')) {
    const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 160;
    if (finalY < 215) {
      doc.setFontSize(11);
      doc.text('Uploaded / Attached Image Evidence:', 14, finalY + 12);
      try {
        doc.addImage(payload.imageDataUrl, 'JPEG', 14, finalY + 16, 75, 52);
      } catch {
        // Ignore unsupported image encoding in PDF
      }
    }
  }

  doc.save(`${payload.reportId}_DrainVision_Report.pdf`);
}
