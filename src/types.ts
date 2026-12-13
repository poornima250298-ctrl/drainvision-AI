export type Role =
  | 'Super Admin'
  | 'Municipal Admin'
  | 'Field Inspector'
  | 'Maintenance Technician'
  | 'Citizen';

export type Language = 'en' | 'ta';

export type Severity = 'Low' | 'Moderate' | 'High' | 'Critical';

export type WorkOrderStatus =
  | 'New'
  | 'Awaiting Inspection'
  | 'Assigned'
  | 'In Progress'
  | 'Verification Pending'
  | 'Completed'
  | 'Rejected';

export type NavSection =
  | 'overview'
  | 'detection'
  | 'prediction'
  | 'map'
  | 'monitoring'
  | 'complaints'
  | 'maintenance'
  | 'inspector'
  | 'technician'
  | 'recommendations'
  | 'rainfall'
  | 'hotspots'
  | 'analytics'
  | 'reports'
  | 'performance'
  | 'users'
  | 'notifications'
  | 'audit'
  | 'settings'
  | 'help';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: Role;
  ward: string;
  status: 'Active' | 'Inactive';
  avatarInitials: string;
}

export interface DrainageLocation {
  id: string;
  name: string;
  ward: string;
  lat: number;
  lng: number;
  drainType: string;
  healthScore: number;
  blockageSeverity: Severity;
  waterloggingRisk: Severity;
  lastInspected: string;
  status: string;
  isDemo?: boolean;
}

export interface Complaint {
  id: string;
  title: string;
  category: string;
  ward: string;
  location: string;
  locationId: string;
  lat: number;
  lng: number;
  severity: Severity;
  status: string;
  reporter: string;
  description: string;
  createdAt: string;
  imageUrl?: string;
  isDemo?: boolean;
}

export interface WorkOrder {
  id: string;
  title: string;
  complaintId: string;
  locationId: string;
  location: string;
  ward: string;
  priority: Severity;
  status: WorkOrderStatus;
  assignedTechnician: string;
  deadline: string;
  inspectionNotes: string;
  completionNotes: string;
  beforeImage?: string;
  afterImage?: string;
  createdAt: string;
  updatedAt: string;
  isDemo?: boolean;
}

export interface Inspection {
  id: string;
  locationId: string;
  location: string;
  ward: string;
  inspector: string;
  condition: string;
  severity: Severity;
  checklist: {
    grateClear: boolean;
    structuralIntact: boolean;
    flowNormal: boolean;
    odorOrStagnation: boolean;
  };
  remarks: string;
  gps: string;
  createdAt: string;
  isDemo?: boolean;
}

export interface BoundingBox {
  label: string;
  confidence: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DetectionRecord {
  id: string;
  fileName: string;
  location: string;
  category: string;
  confidence: number;
  severity: Severity;
  mode: string;
  boundingBoxes: BoundingBox[];
  createdAt: string;
  previewUrl?: string;
  isDemo?: boolean;
}

export interface Recommendation {
  id: string;
  reason: string;
  supportingData: string;
  priority: Severity;
  suggestedAction: string;
  targetId: string;
  targetType: 'location' | 'ward' | 'workOrder';
  status: 'Pending' | 'Accepted' | 'Dismissed';
}

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  role: string;
  action: string;
  recordId: string;
  details: string;
}

export interface RainfallData {
  isDemo: boolean;
  sourceLabel: string;
  daily: { date: string; mm: number; intensity: string }[];
  weekly: { week: string; mm: number; complaints: number }[];
  monthly: { month: string; currentYear: number; lastYear: number }[];
  wardRainfall: { ward: string; mm24h: number; riskIndicator: Severity }[];
}

export interface AppDatabase {
  meta: {
    isDemo: boolean;
    city: string;
    modelStatus: {
      yoloConnected: boolean;
      riskModelConnected: boolean;
      weatherApiConnected: boolean;
    };
    lastReset: string;
  };
  users: UserAccount[];
  locations: DrainageLocation[];
  complaints: Complaint[];
  workOrders: WorkOrder[];
  inspections: Inspection[];
  detections: DetectionRecord[];
  rainfall: RainfallData;
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
  recommendations: Recommendation[];
}
