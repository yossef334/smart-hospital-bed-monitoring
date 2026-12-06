import {
  ActivityLogEntry,
  AlertItem,
  BedRecord,
  Department,
} from '../types';
import {
  BedTransitionPayload,
  HospitalSnapshot,
} from './hospitalRepository';

const STORAGE_CACHED_SNAPSHOT_KEY = 'wardpulse_cached_snapshot_v1';
const STORAGE_OFFLINE_QUEUE_KEY = 'wardpulse_offline_queue_v1';

export interface CachedHospitalSnapshot extends HospitalSnapshot {
  cachedAt: string;
}

export type OfflineQueueItem =
  | {
      id: string;
      kind: 'bed_transition';
      createdAt: string;
      payload: BedTransitionPayload;
    }
  | {
      id: string;
      kind: 'alert_read';
      createdAt: string;
      alertId: string;
    }
  | {
      id: string;
      kind: 'all_alerts_read';
      createdAt: string;
    };

export function isOfflineOrNetworkError(err: unknown): boolean {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return true;
  }
  if (err instanceof TypeError) {
    return true;
  }
  const message =
    err instanceof Error
      ? err.message
      : typeof err === 'string'
        ? err
        : typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: unknown }).message)
          : '';

  return /failed to fetch|networkerror|network request failed|load failed|fetch failed|internet disconnected|err_internet_disconnected|offline|internet connection appears to be offline/i.test(
    message
  );
}

export function readCachedSnapshot(): CachedHospitalSnapshot | null {
  try {
    const raw = localStorage.getItem(STORAGE_CACHED_SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedHospitalSnapshot>;
    if (
      !Array.isArray(parsed.departments) ||
      !Array.isArray(parsed.beds) ||
      !Array.isArray(parsed.activityLog) ||
      !Array.isArray(parsed.alerts)
    ) {
      return null;
    }
    return {
      departments: parsed.departments as Department[],
      beds: parsed.beds as BedRecord[],
      activityLog: parsed.activityLog as ActivityLogEntry[],
      alerts: parsed.alerts as AlertItem[],
      nextCaseNumber:
        typeof parsed.nextCaseNumber === 'number' ? parsed.nextCaseNumber : 101,
      cachedAt:
        typeof parsed.cachedAt === 'string'
          ? parsed.cachedAt
          : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function writeCachedSnapshot(snapshot: HospitalSnapshot): void {
  try {
    const payload: CachedHospitalSnapshot = {
      ...snapshot,
      cachedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_CACHED_SNAPSHOT_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearCachedSnapshot(): void {
  try {
    localStorage.removeItem(STORAGE_CACHED_SNAPSHOT_KEY);
  } catch {
    // Ignore
  }
}

export function readOfflineQueue(): OfflineQueueItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_OFFLINE_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as OfflineQueueItem[]) : [];
  } catch {
    return [];
  }
}

export function writeOfflineQueue(items: OfflineQueueItem[]): void {
  try {
    if (items.length === 0) {
      localStorage.removeItem(STORAGE_OFFLINE_QUEUE_KEY);
    } else {
      localStorage.setItem(STORAGE_OFFLINE_QUEUE_KEY, JSON.stringify(items));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function enqueueOfflineOperation(
  item: OfflineQueueItem
): OfflineQueueItem[] {
  const next = [...readOfflineQueue(), item];
  writeOfflineQueue(next);
  return next;
}

export function applyQueuedOperationsToSnapshot(
  snapshot: HospitalSnapshot,
  queue: OfflineQueueItem[]
): HospitalSnapshot {
  if (queue.length === 0) return snapshot;

  let beds = [...snapshot.beds];
  let activityLog = [...snapshot.activityLog];
  let alerts = [...snapshot.alerts];

  for (const item of queue) {
    if (item.kind === 'bed_transition') {
      const { updatedBed, newLog, generatedAlerts } = item.payload;
      beds = beds.map((b) => (b.id === updatedBed.id ? updatedBed : b));
      if (!activityLog.some((l) => l.id === newLog.id)) {
        activityLog = [newLog, ...activityLog].slice(0, 120);
      }
      const newAlerts = generatedAlerts.filter(
        (a) => !alerts.some((existing) => existing.id === a.id)
      );
      if (newAlerts.length > 0) {
        alerts = [...newAlerts, ...alerts].slice(0, 60);
      }
    } else if (item.kind === 'alert_read') {
      alerts = alerts.map((a) =>
        a.id === item.alertId ? { ...a, read: true } : a
      );
    } else if (item.kind === 'all_alerts_read') {
      alerts = alerts.map((a) => (a.read ? a : { ...a, read: true }));
    }
  }

  return {
    ...snapshot,
    beds,
    activityLog,
    alerts,
  };
}
