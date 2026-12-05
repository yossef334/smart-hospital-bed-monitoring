import {
  ActiveSession,
  ActivityLogEntry,
  AlertItem,
  AlertSeverity,
  BedRecord,
  BedStatus,
  Department,
  UserRole,
} from '../types';

export interface AppUserRow {
  id: string;
  username: string;
  password?: string;
  role: UserRole;
  full_name: string | null;
  shift_or_dept: string | null;
  is_active: boolean;
  created_at?: string;
}

const SHIFT_AR_MAP: Record<string, string> = {
  'Shift A': 'المناوبة أ',
  'Shift B': 'المناوبة ب',
  'Critical Care': 'العناية الحرجة',
  'Bed Capacity': 'سعة الأسرة',
  Operations: 'العمليات',
};

export function mapAppUserToSession(row: AppUserRow): ActiveSession {
  const shiftEn =
    row.shift_or_dept?.trim() ||
    (row.role === 'nurse' ? 'Nursing Shift' : 'Hospital Staff');
  const shiftAr =
    SHIFT_AR_MAP[shiftEn] ??
    (row.role === 'nurse' ? 'مناوبة التمريض' : 'إدارة المستشفى');

  return {
    operatorId: row.username,
    role: row.role,
    unitLabelEn: shiftEn,
    unitLabelAr: shiftAr,
    signedInAt: new Date().toISOString(),
  };
}

export interface DepartmentRow {
  id: string;
  name_en: string;
  name_ar: string;
  sort_order: number;
}

export interface BedRow {
  id: string;
  bed_code: string;
  department_id: string;
  status: BedStatus;
  case_code: string | null;
  updated_at: string;
}

export interface AlertRow {
  id: string;
  bed_code: string | null;
  department_id: string;
  message_en: string;
  message_ar: string;
  is_read: boolean;
  created_at: string;
}

export interface ActivityLogRow {
  id: string;
  bed_code: string;
  department_id: string;
  actor_id: string;
  actor_role: UserRole;
  action_en: string;
  action_ar: string;
  created_at: string;
}

export function mapDepartmentRow(row: DepartmentRow): Department {
  return {
    id: row.id,
    code: row.id,
    nameEn: row.name_en,
    nameAr: row.name_ar,
    sortOrder: row.sort_order,
  };
}

export function mapDepartmentToRow(dept: Department, sortOrder: number): DepartmentRow {
  return {
    id: dept.id,
    name_en: dept.nameEn,
    name_ar: dept.nameAr,
    sort_order: dept.sortOrder ?? sortOrder,
  };
}

export function mapBedRow(row: BedRow, latestOperatorByBed?: Map<string, string>): BedRecord {
  return {
    id: row.bed_code,
    dbId: row.id,
    departmentId: row.department_id,
    status: row.status,
    caseId: row.case_code,
    updatedAt: row.updated_at,
    updatedBy: latestOperatorByBed?.get(row.bed_code) ?? '',
  };
}

export function mapBedToRow(bed: BedRecord): BedRow {
  const numPart = bed.id.replace(/^BED-/i, '').toLowerCase();
  return {
    id: bed.dbId ?? `bed-${numPart}`,
    bed_code: bed.id,
    department_id: bed.departmentId,
    status: bed.status,
    case_code: bed.caseId,
    updated_at: bed.updatedAt,
  };
}

function inferAlertMetadata(
  messageEn: string
): { type: AlertItem['type']; severity: AlertSeverity } {
  const lower = messageEn.toLowerCase();
  if (lower.includes('clean') || lower.includes('sanitation') || lower.includes('turnover')) {
    return { type: 'cleaning_required', severity: 'turnover' };
  }
  if (lower.includes('occupancy') || lower.includes('utilization') || lower.includes('capacity')) {
    return { type: 'high_occupancy', severity: 'capacity' };
  }
  return { type: 'bed_available', severity: 'attention' };
}

export function mapAlertRow(row: AlertRow): AlertItem {
  const { type, severity } = inferAlertMetadata(row.message_en || '');
  return {
    id: row.id,
    timestamp: row.created_at,
    severity,
    departmentId: row.department_id,
    bedId: row.bed_code ?? undefined,
    type,
    messageEn: row.message_en,
    messageAr: row.message_ar,
    read: row.is_read,
  };
}

export function mapAlertToRow(alert: AlertItem, deptNameEn?: string, deptNameAr?: string): AlertRow {
  let messageEn = alert.messageEn;
  let messageAr = alert.messageAr;

  if (!messageEn || !messageAr) {
    if (alert.type === 'cleaning_required') {
      messageEn = `${alert.bedId ?? ''} flagged for cleaning turnover before next admission.`.trim();
      messageAr = `السرير ${alert.bedId ?? ''} يتطلب تعقيماً وتجهيزاً قبل استقبال حالة جديدة.`.trim();
    } else if (alert.type === 'high_occupancy') {
      const pct = alert.occupancyPercent ?? 83;
      messageEn = `${deptNameEn ?? alert.departmentId} reached ${pct}% bed occupancy.`;
      messageAr = `وصل قسم ${deptNameAr ?? alert.departmentId} إلى نسبة إشغال ${pct}%.`;
    } else {
      messageEn = `${alert.bedId ?? ''} cleared and ready for patient placement.`.trim();
      messageAr = `السرير ${alert.bedId ?? ''} أصبح متاحاً وجاهزاً لاستقبال حالة جديدة.`.trim();
    }
  }

  return {
    id: alert.id,
    bed_code: alert.bedId ?? null,
    department_id: alert.departmentId,
    message_en: messageEn,
    message_ar: messageAr,
    is_read: alert.read,
    created_at: alert.timestamp,
  };
}

function parseStatusToken(token: string): BedStatus {
  const lower = token.toLowerCase();
  if (lower.includes('occupied')) return 'occupied';
  if (lower.includes('clean')) return 'cleaning';
  return 'available';
}

function formatStatusEn(status: BedStatus): string {
  if (status === 'available') return 'Available';
  if (status === 'occupied') return 'Occupied';
  return 'Cleaning Required';
}

function formatStatusAr(status: BedStatus): string {
  if (status === 'available') return 'متاح';
  if (status === 'occupied') return 'مشغول';
  return 'يتطلب تعقيماً';
}

export function mapActivityLogRow(row: ActivityLogRow): ActivityLogEntry {
  const actionEn = row.action_en || '';
  const suffixIndex = actionEn.indexOf(' · ');
  const caseId = suffixIndex !== -1 ? actionEn.slice(suffixIndex + 3).trim() || null : null;

  const isAddition = !actionEn.includes('→') && !actionEn.includes('->');
  const arrowParts = actionEn.split(/→|->/);
  const fromStatus = arrowParts[0] ? parseStatusToken(arrowParts[0]) : 'available';
  const toStatus = isAddition
    ? parseStatusToken(actionEn)
    : arrowParts[1]
      ? parseStatusToken(arrowParts[1])
      : 'occupied';

  return {
    id: row.id,
    timestamp: row.created_at,
    operatorId: row.actor_id,
    operatorRole: row.actor_role,
    bedId: row.bed_code,
    departmentId: row.department_id,
    fromStatus,
    toStatus,
    caseId,
    kind: isAddition ? 'bed_added' : 'status_change',
    actionEn: row.action_en,
    actionAr: row.action_ar,
  };
}

export function mapActivityLogToRow(entry: ActivityLogEntry): ActivityLogRow {
  const caseSuffix = entry.caseId ? ` · ${entry.caseId}` : '';
  const actionEn =
    entry.actionEn ??
    `${formatStatusEn(entry.fromStatus)} → ${formatStatusEn(entry.toStatus)}${caseSuffix}`;
  const actionAr =
    entry.actionAr ??
    `${formatStatusAr(entry.fromStatus)} ← ${formatStatusAr(entry.toStatus)}${caseSuffix}`;

  return {
    id: entry.id,
    bed_code: entry.bedId,
    department_id: entry.departmentId,
    actor_id: entry.operatorId,
    actor_role: entry.operatorRole,
    action_en: actionEn,
    action_ar: actionAr,
    created_at: entry.timestamp,
  };
}
