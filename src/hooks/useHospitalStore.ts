import { useCallback, useEffect, useRef, useState } from 'react';
import { getStatusLabel, TRANSLATIONS } from '../i18n';
import {
  computeNextSequentialBedCodes,
  hospitalDataService,
} from '../services/hospitalRepository';
import {
  applyQueuedOperationsToSnapshot,
  enqueueOfflineOperation,
  isOfflineOrNetworkError,
  OfflineQueueItem,
  readCachedSnapshot,
  readOfflineQueue,
  writeCachedSnapshot,
  writeOfflineQueue,
} from '../services/offlineStorage';
import {
  ActiveSession,
  ActivityLogEntry,
  AlertItem,
  BedRecord,
  BedStatus,
  Department,
  HospitalStoreState,
  Language,
  SignInResult,
  ThemeMode,
  UserRole,
} from '../types';

const STORAGE_SESSION_KEY = 'wardpulse_session_v1';
const LEGACY_STATE_KEY = 'wardpulse_state_v2';
const STORAGE_ROLE_KEY = 'wardpulse_selected_role_v1';
const STORAGE_LANG_KEY = 'wardpulse_lang_v1';
const STORAGE_THEME_KEY = 'wardpulse_theme_v1';

const EMPTY_STORE_STATE: HospitalStoreState = {
  beds: [],
  activityLog: [],
  alerts: [],
  nextCaseNumber: 101,
};

function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function readInitialLang(): Language {
  try {
    const raw = localStorage.getItem(STORAGE_LANG_KEY);
    return raw === 'ar' ? 'ar' : 'en';
  } catch {
    return 'en';
  }
}

function readInitialRole(): UserRole | null {
  try {
    const raw = localStorage.getItem(STORAGE_ROLE_KEY);
    return raw === 'nurse' || raw === 'staff' ? raw : null;
  } catch {
    return null;
  }
}

function readInitialTheme(): ThemeMode {
  try {
    const raw = localStorage.getItem(STORAGE_THEME_KEY);
    return raw === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export interface AddBedsInput {
  departmentId: string;
  status: BedStatus;
  quantity: number;
  initialCaseCode?: string;
}

export function useHospitalStore() {
  const [lang, setLang] = useState<Language>(readInitialLang);
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(readInitialRole);
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [isVerifyingSession, setIsVerifyingSession] = useState<boolean>(() => {
    const stored = readStoredJson<ActiveSession | null>(STORAGE_SESSION_KEY, null);
    return Boolean(stored?.operatorId && stored?.role);
  });

  const [departments, setDepartments] = useState<Department[]>([]);
  const [store, setStore] = useState<HospitalStoreState>(EMPTY_STORE_STATE);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingQueueCount, setPendingQueueCount] = useState<number>(() => readOfflineQueue().length);
  const [isSyncingOffline, setIsSyncingOffline] = useState<boolean>(false);
  const [lastSyncedCount, setLastSyncedCount] = useState<number>(0);

  const syncLockRef = useRef<boolean>(false);
  const departmentsRef = useRef<Department[]>([]);
  departmentsRef.current = departments;

  const t = TRANSLATIONS[lang];

  // Sync HTML dir and lang attributes for full RTL/LTR support
  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // Ignore
    }
  }, [lang]);

  // Sync HTML dark class and color-scheme for Light/Dark theme persistence
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  // Auto-dismiss synced confirmation banner after 3.5 seconds
  useEffect(() => {
    if (lastSyncedCount <= 0) return;
    const timer = window.setTimeout(() => {
      setLastSyncedCount(0);
    }, 3500);
    return () => {
      window.clearTimeout(timer);
    };
  }, [lastSyncedCount]);

  // Verify cached session against Supabase app_users, preserving verified session offline when cached snapshot exists
  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_STATE_KEY);
    } catch {
      // Ignore
    }

    const stored = readStoredJson<ActiveSession | null>(STORAGE_SESSION_KEY, null);
    if (!stored?.operatorId || !stored?.role) {
      setIsVerifyingSession(false);
      return;
    }

    let active = true;
    void hospitalDataService
      .verifyActiveSession(stored.operatorId, stored.role)
      .then((res) => {
        if (!active) return;
        if (res.status === 'valid') {
          setSession(res.session);
        } else if (res.status === 'network_error' && readCachedSnapshot()) {
          setSession(stored);
        } else {
          setSession(null);
          try {
            localStorage.removeItem(STORAGE_SESSION_KEY);
          } catch {
            // Ignore
          }
        }
      })
      .finally(() => {
        if (active) {
          setIsVerifyingSession(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const syncOfflineQueue = useCallback(async (): Promise<number> => {
    if (syncLockRef.current) return 0;
    if (typeof navigator !== 'undefined' && !navigator.onLine) return 0;

    const initialQueue = readOfflineQueue();
    if (initialQueue.length === 0) return 0;

    syncLockRef.current = true;
    setIsSyncingOffline(true);

    const remaining: OfflineQueueItem[] = [...initialQueue];
    let syncedCount = 0;

    try {
      const deptsForSync =
        departmentsRef.current.length > 0
          ? departmentsRef.current
          : (readCachedSnapshot()?.departments ?? []);

      while (remaining.length > 0) {
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          break;
        }
        const item = remaining[0];
        try {
          if (item.kind === 'bed_transition') {
            await hospitalDataService.persistBedTransition(item.payload, deptsForSync);
          } else if (item.kind === 'alert_read') {
            await hospitalDataService.persistAlertRead(item.alertId);
          } else if (item.kind === 'all_alerts_read') {
            await hospitalDataService.persistAllAlertsRead();
          }
          remaining.shift();
          syncedCount += 1;
          writeOfflineQueue(remaining);
          setPendingQueueCount(remaining.length);
        } catch (err) {
          if (isOfflineOrNetworkError(err)) {
            break;
          }
          // Non-network rejection (e.g. removed bed row): drop un-reconcilable item so queue isn't permanently blocked
          remaining.shift();
          writeOfflineQueue(remaining);
          setPendingQueueCount(remaining.length);
        }
      }

      if (syncedCount > 0) {
        setLastSyncedCount(syncedCount);
        setActionError(null);
      }
      return syncedCount;
    } finally {
      syncLockRef.current = false;
      setIsSyncingOffline(false);
    }
  }, []);

  const loadSnapshot = useCallback(async () => {
    setIsLoadingData(true);

    const loadFromCache = (): boolean => {
      const cached = readCachedSnapshot();
      if (!cached) return false;
      const merged = applyQueuedOperationsToSnapshot(cached, readOfflineQueue());
      setDepartments(merged.departments);
      setStore({
        beds: merged.beds,
        activityLog: merged.activityLog,
        alerts: merged.alerts,
        nextCaseNumber: merged.nextCaseNumber,
      });
      setDataError(null);
      return true;
    };

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      if (!loadFromCache()) {
        setDataError(TRANSLATIONS[lang].errorDataLoadFailed);
      }
      setIsLoadingData(false);
      return;
    }

    try {
      if (readOfflineQueue().length > 0) {
        await syncOfflineQueue();
      }
      const snapshot = await hospitalDataService.fetchHospitalSnapshot();
      const merged = applyQueuedOperationsToSnapshot(snapshot, readOfflineQueue());
      setDepartments(merged.departments);
      setStore({
        beds: merged.beds,
        activityLog: merged.activityLog,
        alerts: merged.alerts,
        nextCaseNumber: merged.nextCaseNumber,
      });
      writeCachedSnapshot(merged);
      setDataError(null);
    } catch (err) {
      if (isOfflineOrNetworkError(err) && loadFromCache()) {
        // Successfully fell back to local cached snapshot while offline
      } else {
        setDataError(TRANSLATIONS[lang].errorDataLoadFailed);
      }
    } finally {
      setIsLoadingData(false);
    }
  }, [lang, syncOfflineQueue]);

  // Fetch from Supabase (or cached offline snapshot) once authenticated, and sync via Realtime + online reconnect
  useEffect(() => {
    if (!session) {
      setDepartments([]);
      setStore(EMPTY_STORE_STATE);
      setDataError(null);
      setActionError(null);
      return;
    }

    void loadSnapshot();
    const unsubscribeRealtime = hospitalDataService.subscribeToHospitalRealtime(() => {
      void loadSnapshot();
    });

    const handleOnline = () => {
      void hospitalDataService
        .verifyActiveSession(session.operatorId, session.role)
        .then(async (res) => {
          if (res.status === 'invalid') {
            setSession(null);
            return;
          }
          await syncOfflineQueue();
          await loadSnapshot();
        });
    };

    window.addEventListener('online', handleOnline);

    return () => {
      unsubscribeRealtime();
      window.removeEventListener('online', handleOnline);
    };
  }, [session?.operatorId, session?.role, loadSnapshot, syncOfflineQueue]);

  // Persist active session token metadata (always re-verified against Supabase app_users on reload)
  useEffect(() => {
    if (isVerifyingSession) return;
    try {
      if (session) {
        localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(STORAGE_SESSION_KEY);
      }
    } catch {
      // Ignore
    }
  }, [session, isVerifyingSession]);

  // Persist selected role step
  useEffect(() => {
    try {
      if (selectedRole) {
        localStorage.setItem(STORAGE_ROLE_KEY, selectedRole);
      } else {
        localStorage.removeItem(STORAGE_ROLE_KEY);
      }
    } catch {
      // Ignore
    }
  }, [selectedRole]);

  const toggleLang = useCallback(() => {
    setLang((prev) => (prev === 'en' ? 'ar' : 'en'));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const selectRole = useCallback((role: UserRole) => {
    setSelectedRole(role);
  }, []);

  const clearSelectedRole = useCallback(() => {
    setSelectedRole(null);
  }, []);

  const signIn = useCallback(
    async (
      expectedRole: UserRole,
      rawUsername: string,
      rawPassword: string
    ): Promise<SignInResult> => {
      const result = await hospitalDataService.authenticateUser(
        expectedRole,
        rawUsername,
        rawPassword,
        lang
      );

      if (!result.success || !result.user) {
        return {
          success: false,
          error: result.error ?? t.errorInvalidCredentials,
        };
      }

      setSession(result.user.session);
      return result;
    },
    [lang, t]
  );

  const logOut = useCallback(() => {
    setSession(null);
    setSelectedRole(null);
    setDepartments([]);
    setStore(EMPTY_STORE_STATE);
    setDataError(null);
    setActionError(null);
  }, []);

  const clearActionError = useCallback(() => {
    setActionError(null);
  }, []);

  const updateBedStatus = useCallback(
    async (
      bedId: string,
      newStatus: BedStatus,
      explicitCaseId?: string | null
    ): Promise<boolean> => {
      if (!session) return false;

      const target = store.beds.find((b) => b.id === bedId);
      if (!target) return false;

      let assignedCaseId: string | null = null;
      if (explicitCaseId !== undefined) {
        const cleaned = explicitCaseId === null ? '' : explicitCaseId.trim();
        assignedCaseId = cleaned.length > 0 ? cleaned : null;
      } else if (newStatus === 'occupied') {
        assignedCaseId = target.caseId ?? null;
      }

      if (target.status === newStatus && (target.caseId ?? null) === assignedCaseId) {
        return true;
      }

      const nowIso = new Date().toISOString();

      const updatedBed: BedRecord = {
        ...target,
        status: newStatus,
        caseId: assignedCaseId,
        updatedAt: nowIso,
        updatedBy: session.operatorId,
      };

      const updatedBeds = store.beds.map((bed) => (bed.id === bedId ? updatedBed : bed));

      const newLog: ActivityLogEntry = {
        id: generateUuid(),
        timestamp: nowIso,
        operatorId: session.operatorId,
        operatorRole: session.role,
        bedId: target.id,
        departmentId: target.departmentId,
        fromStatus: target.status,
        toStatus: newStatus,
        caseId: assignedCaseId,
        kind: 'status_change',
      };

      const generatedAlerts: AlertItem[] = [];
      if (newStatus === 'cleaning' && target.status !== 'cleaning') {
        generatedAlerts.push({
          id: generateUuid(),
          timestamp: nowIso,
          severity: 'turnover',
          departmentId: target.departmentId,
          bedId: target.id,
          type: 'cleaning_required',
          read: false,
        });
      } else if (newStatus === 'available' && target.status !== 'available') {
        generatedAlerts.push({
          id: generateUuid(),
          timestamp: nowIso,
          severity: 'attention',
          departmentId: target.departmentId,
          bedId: target.id,
          type: 'bed_available',
          read: false,
        });
      } else if (newStatus === 'occupied') {
        const deptBeds = updatedBeds.filter((b) => b.departmentId === target.departmentId);
        const occupiedCount = deptBeds.filter((b) => b.status === 'occupied').length;
        const pct = deptBeds.length > 0 ? Math.round((occupiedCount / deptBeds.length) * 100) : 0;
        if (pct >= 83) {
          generatedAlerts.push({
            id: generateUuid(),
            timestamp: nowIso,
            severity: 'capacity',
            departmentId: target.departmentId,
            occupancyPercent: pct,
            type: 'high_occupancy',
            read: false,
          });
        }
      }

      const applyTransitionToStore = () => {
        setStore((prev) => {
          const nextState: HospitalStoreState = {
            beds: prev.beds.map((bed) => (bed.id === bedId ? updatedBed : bed)),
            activityLog: [newLog, ...prev.activityLog].slice(0, 120),
            alerts: [...generatedAlerts, ...prev.alerts].slice(0, 60),
            nextCaseNumber: prev.nextCaseNumber,
          };
          writeCachedSnapshot({
            departments,
            ...nextState,
          });
          return nextState;
        });
        setActionError(null);
      };

      const queueTransition = () => {
        const nextQueue = enqueueOfflineOperation({
          id: generateUuid(),
          kind: 'bed_transition',
          createdAt: nowIso,
          payload: {
            updatedBed,
            newLog,
            generatedAlerts,
          },
        });
        setPendingQueueCount(nextQueue.length);
        applyTransitionToStore();
      };

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        queueTransition();
        return true;
      }

      try {
        await hospitalDataService.persistBedTransition(
          {
            updatedBed,
            newLog,
            generatedAlerts,
          },
          departments
        );

        applyTransitionToStore();
        return true;
      } catch (err) {
        if (isOfflineOrNetworkError(err)) {
          queueTransition();
          return true;
        }
        const detail = err instanceof Error && err.message ? `: ${err.message}` : '';
        setActionError(`${t.errorOperationFailed}${detail}`);
        return false;
      }
    },
    [session, store, departments, t]
  );

  const addBeds = useCallback(
    async ({ departmentId, status, quantity, initialCaseCode }: AddBedsInput): Promise<BedRecord[]> => {
      if (!session || session.role !== 'staff') {
        throw new Error('UNAUTHORIZED');
      }

      const safeQty = Math.min(24, Math.max(1, Math.floor(quantity) || 1));

      try {
        const existingCodes = await hospitalDataService.fetchExistingBedCodes();
        const safeCodes = computeNextSequentialBedCodes(existingCodes, safeQty);
        const nowIso = new Date().toISOString();

        let nextCaseNumber = store.nextCaseNumber;
        let customCaseBaseNum: number | null = null;
        let customCaseRaw: string | null = null;

        if (status === 'occupied' && initialCaseCode && initialCaseCode.trim()) {
          const cleaned = initialCaseCode.trim().toUpperCase();
          customCaseRaw = cleaned.startsWith('CASE-') ? cleaned : `CASE-${cleaned}`;
          const numMatch = customCaseRaw.match(/^CASE-(\d+)$/);
          if (numMatch) {
            customCaseBaseNum = Number.parseInt(numMatch[1], 10);
          }
        }

        const addedBeds: BedRecord[] = safeCodes.map((code, idx) => {
          const numPart = code.replace(/^BED-/i, '').toLowerCase();
          let assignedCaseId: string | null = null;

          if (status === 'occupied') {
            if (customCaseBaseNum !== null) {
              assignedCaseId = `CASE-${customCaseBaseNum + idx}`;
              if (customCaseBaseNum + idx >= nextCaseNumber) {
                nextCaseNumber = customCaseBaseNum + idx + 1;
              }
            } else if (customCaseRaw && safeQty === 1) {
              assignedCaseId = customCaseRaw;
            } else if (customCaseRaw) {
              assignedCaseId = `${customCaseRaw}-${idx + 1}`;
            } else {
              assignedCaseId = `CASE-${nextCaseNumber}`;
              nextCaseNumber += 1;
            }
          }

          return {
            id: code,
            dbId: `bed-${numPart}`,
            departmentId,
            status,
            caseId: assignedCaseId,
            updatedAt: nowIso,
            updatedBy: session.operatorId,
          };
        });

        const statusEn = getStatusLabel(status, 'en');
        const statusAr = getStatusLabel(status, 'ar');

        const newLogs: ActivityLogEntry[] = addedBeds
          .map((bed) => {
            const caseSuffix = bed.caseId ? ` · ${bed.caseId}` : '';
            return {
              id: generateUuid(),
              timestamp: nowIso,
              operatorId: session.operatorId,
              operatorRole: session.role,
              bedId: bed.id,
              departmentId: bed.departmentId,
              fromStatus: status,
              toStatus: status,
              caseId: bed.caseId,
              kind: 'bed_added' as const,
              actionEn: `Added ${bed.id} (${statusEn})${caseSuffix}`,
              actionAr: `إضافة ${bed.id} (${statusAr})${caseSuffix}`,
            };
          })
          .reverse();

        const updatedBeds = [...store.beds, ...addedBeds];
        const generatedAlerts: AlertItem[] = [];
        if (status === 'cleaning') {
          for (const bed of addedBeds.slice(0, 3)) {
            generatedAlerts.push({
              id: generateUuid(),
              timestamp: nowIso,
              severity: 'turnover',
              departmentId,
              bedId: bed.id,
              type: 'cleaning_required',
              read: false,
            });
          }
        } else if (status === 'occupied') {
          const deptBeds = updatedBeds.filter((b) => b.departmentId === departmentId);
          const occupiedCount = deptBeds.filter((b) => b.status === 'occupied').length;
          const pct = deptBeds.length > 0 ? Math.round((occupiedCount / deptBeds.length) * 100) : 0;
          if (pct >= 83) {
            generatedAlerts.push({
              id: generateUuid(),
              timestamp: nowIso,
              severity: 'capacity',
              departmentId,
              occupancyPercent: pct,
              type: 'high_occupancy',
              read: false,
            });
          }
        }

        await hospitalDataService.persistAddedBeds(
          {
            addedBeds,
            newLogs,
            generatedAlerts,
          },
          departments
        );

        setStore((prev) => {
          const nextState: HospitalStoreState = {
            beds: [...prev.beds, ...addedBeds],
            activityLog: [...newLogs, ...prev.activityLog].slice(0, 120),
            alerts: [...generatedAlerts, ...prev.alerts].slice(0, 60),
            nextCaseNumber: Math.max(prev.nextCaseNumber, nextCaseNumber),
          };
          writeCachedSnapshot({
            departments,
            ...nextState,
          });
          return nextState;
        });
        setActionError(null);
        return addedBeds;
      } catch (err) {
        setActionError(t.errorOperationFailed);
        throw err;
      }
    },
    [session, store.beds, store.nextCaseNumber, departments, t]
  );

  const markAlertRead = useCallback(
    async (alertId: string) => {
      const applyReadLocally = () => {
        setStore((prev) => {
          const nextState: HospitalStoreState = {
            ...prev,
            alerts: prev.alerts.map((item) =>
              item.id === alertId ? { ...item, read: true } : item
            ),
          };
          writeCachedSnapshot({ departments, ...nextState });
          return nextState;
        });
        setActionError(null);
      };

      const queueAlertRead = () => {
        const nextQueue = enqueueOfflineOperation({
          id: generateUuid(),
          kind: 'alert_read',
          createdAt: new Date().toISOString(),
          alertId,
        });
        setPendingQueueCount(nextQueue.length);
        applyReadLocally();
      };

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        queueAlertRead();
        return;
      }

      try {
        await hospitalDataService.persistAlertRead(alertId);
        applyReadLocally();
      } catch (err) {
        if (isOfflineOrNetworkError(err)) {
          queueAlertRead();
          return;
        }
        setActionError(t.errorOperationFailed);
      }
    },
    [departments, t]
  );

  const markAllAlertsRead = useCallback(async () => {
    const applyAllReadLocally = () => {
      setStore((prev) => {
        const nextState: HospitalStoreState = {
          ...prev,
          alerts: prev.alerts.map((item) => (item.read ? item : { ...item, read: true })),
        };
        writeCachedSnapshot({ departments, ...nextState });
        return nextState;
      });
      setActionError(null);
    };

    const queueAllRead = () => {
      const nextQueue = enqueueOfflineOperation({
        id: generateUuid(),
        kind: 'all_alerts_read',
        createdAt: new Date().toISOString(),
      });
      setPendingQueueCount(nextQueue.length);
      applyAllReadLocally();
    };

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      queueAllRead();
      return;
    }

    try {
      await hospitalDataService.persistAllAlertsRead();
      applyAllReadLocally();
    } catch (err) {
      if (isOfflineOrNetworkError(err)) {
        queueAllRead();
        return;
      }
      setActionError(t.errorOperationFailed);
    }
  }, [departments, t]);

  return {
    lang,
    toggleLang,
    theme,
    toggleTheme,
    t,
    selectedRole,
    selectRole,
    clearSelectedRole,
    session,
    isVerifyingSession,
    signIn,
    logOut,
    departments,
    beds: store.beds,
    activityLog: store.activityLog,
    alerts: store.alerts,
    isLoadingData,
    dataError,
    actionError,
    clearActionError,
    pendingQueueCount,
    isSyncingOffline,
    lastSyncedCount,
    retryLoadData: loadSnapshot,
    updateBedStatus,
    addBeds,
    markAlertRead,
    markAllAlertsRead,
  };
}
