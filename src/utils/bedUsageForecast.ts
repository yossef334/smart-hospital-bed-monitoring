import { ActivityLogEntry, BedRecord, Department } from '../types';

export type PressureLevel = 'balanced' | 'elevated' | 'high';
export type ConfidenceLevel = 'baseline' | 'moderate' | 'high';

export interface DepartmentPressureItem {
  department: Department;
  total: number;
  occupied: number;
  available: number;
  cleaning: number;
  occupancyPct: number;
  activeLoadPct: number;
}

export interface BedUsageForecastResult {
  totalBeds: number;
  occupiedCount: number;
  availableCount: number;
  cleaningCount: number;
  occupiedPct: number;
  availablePct: number;
  cleaningPct: number;
  pressureLevel: PressureLevel;
  highPressureDepartments: DepartmentPressureItem[];
  topDepartments: DepartmentPressureItem[];
  totalActivityEvents: number;
  admissionEvents: number;
  cleaningEvents: number;
  clearanceEvents: number;
  netAdmissionDelta: number;
  estimatedBedsNeededNext: number;
  recoverableFromCleaning: number;
  netCapacityBalance: number; // positive = surplus ready beds, negative = shortfall
  confidenceLevel: ConfidenceLevel;
}

export function analyzeBedUsageAndForecast(
  beds: BedRecord[],
  activityLog: ActivityLogEntry[],
  departments: Department[]
): BedUsageForecastResult {
  const totalBeds = beds.length;
  let occupiedCount = 0;
  let availableCount = 0;
  let cleaningCount = 0;

  const deptBuckets = new Map<
    string,
    { occupied: number; available: number; cleaning: number; total: number }
  >();

  for (const dept of departments) {
    deptBuckets.set(dept.id, { occupied: 0, available: 0, cleaning: 0, total: 0 });
  }

  for (const bed of beds) {
    if (bed.status === 'occupied') occupiedCount += 1;
    else if (bed.status === 'available') availableCount += 1;
    else cleaningCount += 1;

    const bucket = deptBuckets.get(bed.departmentId);
    if (bucket) {
      bucket.total += 1;
      bucket[bed.status] += 1;
    }
  }

  const safeTotal = totalBeds || 1;
  const occupiedPct = Math.round((occupiedCount / safeTotal) * 100);
  const cleaningPct = Math.round((cleaningCount / safeTotal) * 100);
  const availablePct = Math.max(0, 100 - occupiedPct - cleaningPct);

  const departmentPressures: DepartmentPressureItem[] = departments.map((dept) => {
    const b = deptBuckets.get(dept.id) ?? {
      occupied: 0,
      available: 0,
      cleaning: 0,
      total: 0,
    };
    const denom = b.total || 1;
    return {
      department: dept,
      total: b.total,
      occupied: b.occupied,
      available: b.available,
      cleaning: b.cleaning,
      occupancyPct: Math.round((b.occupied / denom) * 100),
      activeLoadPct: Math.round(((b.occupied + b.cleaning) / denom) * 100),
    };
  });

  const sortedByPressure = [...departmentPressures].sort(
    (a, b) => b.activeLoadPct - a.activeLoadPct || b.occupancyPct - a.occupancyPct
  );

  const highPressureDepartments = sortedByPressure.filter((d) => d.activeLoadPct >= 80);
  const topDepartments = sortedByPressure.slice(0, 3);

  let pressureLevel: PressureLevel = 'balanced';
  if (occupiedPct >= 75 || highPressureDepartments.length >= 4) {
    pressureLevel = 'high';
  } else if (occupiedPct >= 55 || highPressureDepartments.length >= 2) {
    pressureLevel = 'elevated';
  }

  // Analyze recent activity log signals (status transitions & additions)
  let admissionEvents = 0;
  let cleaningEvents = 0;
  let clearanceEvents = 0;

  for (const entry of activityLog) {
    if (entry.toStatus === 'occupied') {
      admissionEvents += 1;
    } else if (entry.toStatus === 'cleaning') {
      cleaningEvents += 1;
    } else if (entry.toStatus === 'available' && entry.kind !== 'bed_added') {
      clearanceEvents += 1;
    }
  }

  const totalActivityEvents = activityLog.length;
  const netAdmissionDelta = admissionEvents - clearanceEvents;

  // Transparent rule-based short-term demand forecast (upcoming shift window):
  // Base load turnover (~10% of currently occupied beds) + net positive admission trend
  // + pressure adjustment for departments operating >= 80% active load.
  const baseTurnoverDemand = occupiedCount * 0.1;
  const trendAdjustment = Math.max(0, netAdmissionDelta) * 0.5;
  const pressureAdjustment = highPressureDepartments.length * 0.5;
  const estimatedBedsNeededNext = Math.max(
    1,
    Math.round(baseTurnoverDemand + trendAdjustment + pressureAdjustment)
  );

  const recoverableFromCleaning = cleaningCount;
  const netCapacityBalance = availableCount - estimatedBedsNeededNext;

  let confidenceLevel: ConfidenceLevel = 'baseline';
  if (totalActivityEvents >= 12) {
    confidenceLevel = 'high';
  } else if (totalActivityEvents >= 4) {
    confidenceLevel = 'moderate';
  }

  return {
    totalBeds,
    occupiedCount,
    availableCount,
    cleaningCount,
    occupiedPct,
    availablePct,
    cleaningPct,
    pressureLevel,
    highPressureDepartments,
    topDepartments,
    totalActivityEvents,
    admissionEvents,
    cleaningEvents,
    clearanceEvents,
    netAdmissionDelta,
    estimatedBedsNeededNext,
    recoverableFromCleaning,
    netCapacityBalance,
    confidenceLevel,
  };
}
