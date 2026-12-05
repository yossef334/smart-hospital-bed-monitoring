export type UserRole = 'nurse' | 'staff';

export type BedStatus = 'available' | 'occupied' | 'cleaning';

export type Language = 'en' | 'ar';

export type ThemeMode = 'dark' | 'light';

export interface Department {
  id: string;
  code: string;
  nameEn: string;
  nameAr: string;
  sortOrder?: number;
}

export interface BedRecord {
  id: string; // Display code: BED-001
  dbId?: string; // Database primary key: bed-001
  departmentId: string; // e.g., ED, ICU
  status: BedStatus;
  caseId: string | null; // e.g., CASE-101 when occupied, null otherwise
  updatedAt: string; // ISO string
  updatedBy: string; // Operator ID e.g., NRS-101 (or empty if not recorded)
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  operatorId: string;
  operatorRole: UserRole;
  bedId: string;
  departmentId: string;
  fromStatus: BedStatus;
  toStatus: BedStatus;
  caseId: string | null;
  kind?: 'status_change' | 'bed_added';
  actionEn?: string;
  actionAr?: string;
}

export type AlertSeverity = 'attention' | 'capacity' | 'turnover';

export interface AlertItem {
  id: string;
  timestamp: string;
  severity: AlertSeverity;
  departmentId: string;
  bedId?: string;
  caseId?: string | null;
  type: 'cleaning_required' | 'high_occupancy' | 'bed_available';
  occupancyPercent?: number;
  messageEn?: string;
  messageAr?: string;
  read: boolean;
}

export interface AuthorizedAccount {
  id: string;
  accessCode: string;
  role: UserRole;
  unitLabelEn: string;
  unitLabelAr: string;
}

export interface ActiveSession {
  operatorId: string;
  role: UserRole;
  unitLabelEn: string;
  unitLabelAr: string;
  signedInAt: string;
}

export interface AppUser {
  id: string;
  username: string;
  role: UserRole;
  fullName: string | null;
  shiftOrDept: string | null;
  isActive: boolean;
  session: ActiveSession;
}

export interface SignInResult {
  success: boolean;
  error?: string;
  user?: AppUser;
}

export interface HospitalStoreState {
  beds: BedRecord[];
  activityLog: ActivityLogEntry[];
  alerts: AlertItem[];
  nextCaseNumber: number;
}
