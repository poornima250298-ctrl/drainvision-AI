import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createSeedData } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function loadDb() {
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedData();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2));
    return seed;
  }
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
  } catch {
    const seed = createSeedData();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2));
    return seed;
  }
}

function saveDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

function addAudit(db, user, role, action, recordId, details) {
  const entry = {
    id: `AUD-${String(db.auditLogs.length + 1).padStart(3, '0')}`,
    timestamp: new Date().toISOString(),
    user: user || 'System User',
    role: role || 'Municipal Admin',
    action,
    recordId,
    details,
  };
  db.auditLogs.unshift(entry);
  return entry;
}

function addNotification(db, type, title, message) {
  const entry = {
    id: `NTF-${String(db.notifications.length + 1).padStart(3, '0')}`,
    type,
    title,
    message,
    read: false,
    createdAt: new Date().toISOString(),
  };
  db.notifications.unshift(entry);
  return entry;
}

function generateRecommendations(db) {
  const recs = [];
  const wardCounts = {};
  for (const c of db.complaints) {
    wardCounts[c.ward] = (wardCounts[c.ward] || 0) + 1;
  }

  for (const loc of db.locations) {
    if (loc.blockageSeverity === 'Critical' || (loc.blockageSeverity === 'High' && loc.waterloggingRisk === 'Critical')) {
      recs.push({
        id: `REC-LOC-${loc.id}`,
        reason: 'Severe visible obstruction combined with high rainfall exposure',
        supportingData: `${loc.name} (${loc.ward}) — Health Score: ${loc.healthScore}/100, Blockage: ${loc.blockageSeverity}, Risk: ${loc.waterloggingRisk}`,
        priority: 'Critical',
        suggestedAction: 'Dispatch emergency jetting & desilting crew within 24 hours',
        targetId: loc.id,
        targetType: 'location',
        status: 'Pending',
      });
    }
  }

  for (const [ward, count] of Object.entries(wardCounts)) {
    if (count >= 2) {
      recs.push({
        id: `REC-WARD-${ward.replace(/\s+/g, '-')}`,
        reason: 'Repeated complaint frequency detected in ward',
        supportingData: `${count} active/recent citizen complaints logged in ${ward}`,
        priority: 'High',
        suggestedAction: 'Schedule preventive ward-wide culvert & grate inspection',
        targetId: ward,
        targetType: 'ward',
        status: 'Pending',
      });
    }
  }

  for (const wo of db.workOrders) {
    if (wo.status === 'Verification Pending') {
      recs.push({
        id: `REC-WO-${wo.id}`,
        reason: 'Completed maintenance requires after-image & inspector verification',
        supportingData: `${wo.id}: ${wo.title} (${wo.ward}) updated by ${wo.assignedTechnician}`,
        priority: 'Moderate',
        suggestedAction: 'Review completion notes and after-image to close work order',
        targetId: wo.id,
        targetType: 'workOrder',
        status: 'Pending',
      });
    }
  }

  return recs;
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '15mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, mode: 'demo-local-persistence', timestamp: new Date().toISOString() });
});

app.get('/api/bootstrap', (_req, res) => {
  const db = loadDb();
  res.json({
    ...db,
    recommendations: generateRecommendations(db),
  });
});

app.post('/api/reset-demo', (req, res) => {
  const seed = createSeedData();
  addAudit(seed, req.body?.user || 'Super Admin', req.body?.role || 'Super Admin', 'Demo data reset', 'SYSTEM', 'Reset demonstration dataset to initial state.');
  saveDb(seed);
  res.json({ ...seed, recommendations: generateRecommendations(seed) });
});

// Complaints
app.post('/api/complaints/check-similarity', (req, res) => {
  const { ward, category, location } = req.body || {};
  const db = loadDb();
  const matches = db.complaints.filter(
    (c) =>
      c.status !== 'Completed' &&
      c.status !== 'Rejected' &&
      (c.ward === ward || (location && c.location.toLowerCase().includes(String(location).toLowerCase().slice(0, 8)))) &&
      c.category === category
  );
  res.json({ hasSimilar: matches.length > 0, matches });
});

app.post('/api/complaints', (req, res) => {
  const db = loadDb();
  const { title, category, ward, location, severity, reporter, description, lat, lng, imageUrl } = req.body || {};
  if (!title || !category || !ward || !location) {
    return res.status(400).json({ error: 'Title, category, ward, and location are required.' });
  }
  const id = `CMP-2026-${String(db.complaints.length + 1).padStart(3, '0')}`;
  const newComplaint = {
    id,
    title: String(title).trim(),
    category,
    ward,
    location: String(location).trim(),
    locationId: '',
    lat: Number(lat) || 13.04 + (Math.random() - 0.5) * 0.08,
    lng: Number(lng) || 80.23 + (Math.random() - 0.5) * 0.05,
    severity: severity || 'Moderate',
    status: 'New',
    reporter: reporter || 'Citizen User',
    description: description || '',
    createdAt: new Date().toISOString(),
    imageUrl: imageUrl || '',
    isDemo: true,
  };
  db.complaints.unshift(newComplaint);
  addNotification(
    db,
    severity === 'Critical' || severity === 'High' ? 'High-Priority Report' : 'New Complaint',
    `New complaint ${id} in ${ward}`,
    `${title} (${severity || 'Moderate'})`
  );
  addAudit(db, newComplaint.reporter, 'Citizen', 'New complaint submitted', id, `${category} at ${location}`);
  saveDb(db);
  res.status(201).json(newComplaint);
});

app.patch('/api/complaints/:id', (req, res) => {
  const db = loadDb();
  const idx = db.complaints.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Complaint not found' });
  db.complaints[idx] = { ...db.complaints[idx], ...req.body };
  addAudit(db, req.body?.updatedBy || 'Municipal Admin', req.body?.role || 'Municipal Admin', 'Complaint updated', req.params.id, `Status: ${db.complaints[idx].status}`);
  saveDb(db);
  res.json(db.complaints[idx]);
});

// AI Drainage Detection (Demo Analysis Mode)
app.post('/api/detect', (req, res) => {
  const db = loadDb();
  const { fileName, fileSize, width, height, location, user, role } = req.body || {};
  if (!fileName) {
    return res.status(400).json({ error: 'Image filename is required.' });
  }

  // Deterministic demo classification based on filename keywords or hash (never random)
  const lower = String(fileName).toLowerCase();
  const categories = [
    'Plastic waste',
    'Leaves and organic debris',
    'Solid waste accumulation',
    'Visible drainage obstruction',
    'Damaged drainage structures',
    'Unclear or insufficient image',
  ];

  let category = 'Visible drainage obstruction';
  let severity = 'Moderate';
  let confidence = 0.82;

  if (width && height && (width < 200 || height < 200)) {
    category = 'Unclear or insufficient image';
    severity = 'Low';
    confidence = 0.54;
  } else if (lower.includes('plastic') || lower.includes('bottle') || lower.includes('bag')) {
    category = 'Plastic waste';
    severity = 'High';
    confidence = 0.91;
  } else if (lower.includes('leaf') || lower.includes('leaves') || lower.includes('tree')) {
    category = 'Leaves and organic debris';
    severity = 'Moderate';
    confidence = 0.86;
  } else if (lower.includes('solid') || lower.includes('rubble') || lower.includes('trash')) {
    category = 'Solid waste accumulation';
    severity = 'Critical';
    confidence = 0.89;
  } else if (lower.includes('crack') || lower.includes('broken') || lower.includes('damage')) {
    category = 'Damaged drainage structures';
    severity = 'High';
    confidence = 0.84;
  } else {
    const hash = Array.from(lower).reduce((acc, ch) => acc + ch.charCodeAt(0), 0) + (Number(fileSize) || 0);
    category = categories[hash % 5];
    severity = ['Moderate', 'High', 'Critical'][hash % 3];
    confidence = Number((0.76 + (hash % 18) / 100).toFixed(2));
  }

  const record = {
    id: `DET-2026-${String(db.detections.length + 1).padStart(3, '0')}`,
    fileName,
    location: location || 'Unspecified Location',
    category,
    confidence,
    severity,
    mode: 'Demo Analysis Mode (No YOLO weights loaded)',
    boundingBoxes:
      category === 'Unclear or insufficient image'
        ? []
        : [{ label: category, confidence, x: 20, y: 26, w: 54, h: 44 }],
    createdAt: new Date().toISOString(),
    isDemo: true,
  };

  db.detections.unshift(record);
  if (severity === 'High' || severity === 'Critical') {
    addNotification(db, 'Detected Blockage', `Demo AI: ${category} (${Math.round(confidence * 100)}%)`, `Analyzed ${fileName} at ${record.location}`);
  }
  addAudit(db, user || 'Field Inspector', role || 'Field Inspector', 'Image analysis performed', record.id, `${category} (${Math.round(confidence * 100)}%) - Demo Mode`);
  saveDb(db);
  res.status(201).json(record);
});

// Waterlogging Risk Prediction (Transparent Sample Prediction Mode)
app.post('/api/predict', (req, res) => {
  const {
    ward = 'Ward 178 - Velachery',
    rainfallMm = 45,
    historicalFrequency = 3,
    drainageCondition = 'Fair',
    blockageSeverity = 'Moderate',
    waterLevelCm = 12,
    daysSinceMaintenance = 45,
    user = 'Municipal Admin',
    role = 'Municipal Admin',
  } = req.body || {};

  const condScore = { Good: 5, Fair: 18, Poor: 32, Critical: 42 }[drainageCondition] ?? 20;
  const blockScore = { Low: 6, Moderate: 16, High: 26, Critical: 34 }[blockageSeverity] ?? 16;
  const rainScore = Math.min(30, Math.round(Number(rainfallMm) * 0.35));
  const freqScore = Math.min(18, Number(historicalFrequency) * 3);
  const levelScore = Math.min(14, Math.round(Number(waterLevelCm) * 0.4));
  const maintScore = Math.min(10, Math.round(Number(daysSinceMaintenance) / 15));

  const rawScore = Math.min(98, Math.max(8, Math.round((rainScore + condScore + blockScore + freqScore + levelScore + maintScore) * 0.72)));

  let category = 'Low';
  let priority = 'Routine (7-14 days)';
  let action = 'Continue standard scheduled monitoring.';
  if (rawScore >= 78) {
    category = 'Critical';
    priority = 'Immediate (Within 12 hours)';
    action = 'Deploy emergency desilting pump & clear primary culvert before peak rainfall.';
  } else if (rawScore >= 58) {
    category = 'High';
    priority = 'Urgent (24-48 hours)';
    action = 'Schedule high-pressure jetting and field inspector verification.';
  } else if (rawScore >= 35) {
    category = 'Moderate';
    priority = 'Scheduled (3-5 days)';
    action = 'Assign preventive grate cleaning and monitor rainfall accumulation.';
  }

  const factors = [
    { factor: 'Drainage Condition', contribution: condScore },
    { factor: 'Blockage Severity', contribution: blockScore },
    { factor: 'Rainfall Exposure', contribution: rainScore },
    { factor: 'Historical Frequency', contribution: freqScore },
    { factor: 'Observed Water Level', contribution: levelScore },
    { factor: 'Maintenance Gap', contribution: maintScore },
  ].sort((a, b) => b.contribution - a.contribution);

  const db = loadDb();
  addAudit(db, user, role, 'Risk prediction executed', ward, `Sample Prediction: ${category} (${rawScore}/100)`);
  saveDb(db);

  res.json({
    isDemo: true,
    mode: 'Transparent Sample Prediction Mode (No trained RF/XGBoost model loaded)',
    ward,
    riskScore: rawScore,
    category,
    priority,
    suggestedAction: action,
    factors,
    explanation: `Estimated ${category} risk (${rawScore}/100) for ${ward} driven primarily by ${factors[0].factor} and ${factors[1].factor} under ${rainfallMm}mm rainfall.`,
  });
});

// Maintenance Work Orders
app.post('/api/work-orders', (req, res) => {
  const db = loadDb();
  const { title, location, ward, priority, assignedTechnician, deadline, inspectionNotes, complaintId, user, role } = req.body || {};
  if (!title || !location || !ward) {
    return res.status(400).json({ error: 'Title, location, and ward are required.' });
  }
  const id = `WO-2026-${String(db.workOrders.length + 1).padStart(3, '0')}`;
  const wo = {
    id,
    title,
    complaintId: complaintId || '',
    locationId: '',
    location,
    ward,
    priority: priority || 'Moderate',
    status: assignedTechnician && assignedTechnician !== 'Unassigned' ? 'Assigned' : 'New',
    assignedTechnician: assignedTechnician || 'Unassigned',
    deadline: deadline || '2026-12-20',
    inspectionNotes: inspectionNotes || '',
    completionNotes: '',
    beforeImage: '',
    afterImage: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isDemo: true,
  };
  db.workOrders.unshift(wo);
  addNotification(db, 'Maintenance Update', `Work order ${id} created`, `${title} (${wo.priority})`);
  addAudit(db, user || 'Municipal Admin', role || 'Municipal Admin', 'Work order created', id, `Assigned to ${wo.assignedTechnician}`);
  saveDb(db);
  res.status(201).json(wo);
});

app.patch('/api/work-orders/:id', (req, res) => {
  const db = loadDb();
  const idx = db.workOrders.findIndex((w) => w.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Work order not found' });
  const prev = db.workOrders[idx];
  const updated = { ...prev, ...req.body, updatedAt: new Date().toISOString() };
  db.workOrders[idx] = updated;

  if (req.body.status && req.body.status !== prev.status) {
    const nType =
      req.body.status === 'Verification Pending'
        ? 'Pending Verification'
        : req.body.status === 'Completed'
        ? 'Completed Work Order'
        : 'Maintenance Update';
    addNotification(db, nType, `${updated.id} moved to ${updated.status}`, updated.title);
  }
  addAudit(
    db,
    req.body.updatedBy || 'Municipal Admin',
    req.body.role || 'Municipal Admin',
    'Maintenance status updated',
    updated.id,
    `Status: ${updated.status}, Technician: ${updated.assignedTechnician}`
  );
  saveDb(db);
  res.json(updated);
});

// Field Inspections
app.post('/api/inspections', (req, res) => {
  const db = loadDb();
  const { locationId, location, ward, inspector, condition, severity, checklist, remarks, gps } = req.body || {};
  if (!location || !ward) return res.status(400).json({ error: 'Location and ward are required.' });
  const id = `INS-2026-${String(db.inspections.length + 1).padStart(3, '0')}`;
  const ins = {
    id,
    locationId: locationId || '',
    location,
    ward,
    inspector: inspector || 'Senthil Kumar',
    condition: condition || 'Fair',
    severity: severity || 'Moderate',
    checklist: checklist || { grateClear: true, structuralIntact: true, flowNormal: true, odorOrStagnation: false },
    remarks: remarks || '',
    gps: gps || '13.0418, 80.2341',
    createdAt: new Date().toISOString(),
    isDemo: true,
  };
  db.inspections.unshift(ins);
  addNotification(db, 'Inspection Assignment', `Inspection ${id} submitted`, `${location} rated ${condition} (${severity})`);
  addAudit(db, ins.inspector, 'Field Inspector', 'Inspection created', id, `${location}: ${condition}`);
  saveDb(db);
  res.status(201).json(ins);
});

// Users
app.post('/api/users', (req, res) => {
  const db = loadDb();
  const { name, email, role, ward, actor } = req.body || {};
  if (!name || !email || !role) return res.status(400).json({ error: 'Name, email, and role are required.' });
  const id = `USR-${String(db.users.length + 1).padStart(3, '0')}`;
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
  const newUser = { id, name, email, role, ward: ward || 'All Wards', status: 'Active', avatarInitials: initials };
  db.users.push(newUser);
  addAudit(db, actor || 'Super Admin', 'Super Admin', 'User account changes', id, `Added ${name} as ${role}`);
  saveDb(db);
  res.status(201).json(newUser);
});

app.patch('/api/users/:id', (req, res) => {
  const db = loadDb();
  const idx = db.users.findIndex((u) => u.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'User not found' });
  db.users[idx] = { ...db.users[idx], ...req.body };
  addAudit(db, req.body?.actor || 'Super Admin', 'Super Admin', 'User account changes', req.params.id, `Updated role/status to ${db.users[idx].role} (${db.users[idx].status})`);
  saveDb(db);
  res.json(db.users[idx]);
});

// Notifications
app.patch('/api/notifications/:id/read', (req, res) => {
  const db = loadDb();
  const n = db.notifications.find((item) => item.id === req.params.id);
  if (n) n.read = req.body?.read ?? true;
  saveDb(db);
  res.json(n || { ok: true });
});

app.post('/api/notifications/mark-all-read', (_req, res) => {
  const db = loadDb();
  db.notifications.forEach((n) => {
    n.read = true;
  });
  saveDb(db);
  res.json({ ok: true });
});

// Audit log for report downloads / imports
app.post('/api/audit', (req, res) => {
  const db = loadDb();
  const { user, role, action, recordId, details } = req.body || {};
  const entry = addAudit(db, user, role, action || 'System action', recordId || 'SYSTEM', details || '');
  saveDb(db);
  res.status(201).json(entry);
});

// Data import (CSV/JSON records)
app.post('/api/import', (req, res) => {
  const db = loadDb();
  const { target, records, user, role } = req.body || {};
  if (!Array.isArray(records) || records.length === 0) {
    return res.status(400).json({ error: 'No valid records provided.' });
  }
  if (target === 'locations') {
    records.forEach((r, i) => {
      db.locations.unshift({
        id: r.id || `DRN-IMP-${db.locations.length + i + 1}`,
        name: r.name || 'Imported Drain Location',
        ward: r.ward || 'Ward 173 - Adyar',
        lat: Number(r.lat) || 13.02,
        lng: Number(r.lng) || 80.24,
        drainType: r.drainType || 'Covered Storm Drain',
        healthScore: Number(r.healthScore) || 70,
        blockageSeverity: r.blockageSeverity || 'Low',
        waterloggingRisk: r.waterloggingRisk || 'Moderate',
        lastInspected: r.lastInspected || '2026-12-12',
        status: r.status || 'Healthy',
        isDemo: true,
      });
    });
  } else if (target === 'complaints') {
    records.forEach((r, i) => {
      db.complaints.unshift({
        id: r.id || `CMP-IMP-${db.complaints.length + i + 1}`,
        title: r.title || 'Imported Drainage Issue',
        category: r.category || 'Solid Waste Accumulation',
        ward: r.ward || 'Ward 173 - Adyar',
        location: r.location || 'Imported Street',
        locationId: '',
        lat: Number(r.lat) || 13.03,
        lng: Number(r.lng) || 80.24,
        severity: r.severity || 'Moderate',
        status: r.status || 'New',
        reporter: r.reporter || 'Imported Record',
        description: r.description || '',
        createdAt: new Date().toISOString(),
        imageUrl: '',
        isDemo: true,
      });
    });
  }
  addAudit(db, user || 'Municipal Admin', role || 'Municipal Admin', 'Data import', target, `Imported ${records.length} records into ${target}`);
  saveDb(db);
  res.json({ imported: records.length });
});

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`DrainVision AI API server running on http://localhost:${PORT}`);
});
