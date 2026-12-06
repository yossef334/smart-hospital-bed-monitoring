import { getSupabaseClient, isSupabaseConfigured } from '../config/supabase';
import {
  ActivityLogRow,
  AlertRow,
  AppUserRow,
  BedRow,
  DepartmentRow,
  mapActivityLogRow,
  mapActivityLogToRow,
  mapAlertRow,
  mapAlertToRow,
  mapAppUserToSession,
  mapBedRow,
  mapBedToRow,
  mapDepartmentRow,
} from '../models/database';
import {
  ActiveSession,
  ActivityLogEntry,
  AlertItem,
  AppUser,
  BedRecord,
  Department,
  HospitalStoreState,
  Language,
  SignInResult,
  UserRole,
} from '../types';
import { isOfflineOrNetworkError } from './offlineStorage';

export interface HospitalSnapshot extends HospitalStoreState {
  departments: Department[];
}

export interface BedTransitionPayload {
  updatedBed: BedRecord;
  newLog: ActivityLogEntry;
  generatedAlerts: AlertItem[];
}

export interface AddBedsPayload {
  addedBeds: BedRecord[];
  newLogs: ActivityLogEntry[];
  generatedAlerts: AlertItem[];
}

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&');
}

function requireSupabaseClient() {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('SUPABASE_NOT_CONFIGURED');
  }
  return client;
}

export function computeNextSequentialBedCodes(
  existingCodes: Iterable<string>,
  quantity: number
): string[] {
  const used = new Set<string>();
  let maxNum = 0;

  for (const code of existingCodes) {
    const normalized = code.trim().toUpperCase();
    if (!normalized) continue;
    used.add(normalized);
    const match = normalized.match(/^BED-(\d+)$/);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }

  const generated: string[] = [];
  let candidate = maxNum + 1;
  while (generated.length < quantity) {
    const nextCode = `BED-${String(candidate).padStart(3, '0')}`;
    if (!used.has(nextCode)) {
      used.add(nextCode);
      generated.push(nextCode);
    }
    candidate += 1;
  }
  return generated;
}

function computeNextCaseNumber(beds: BedRecord[]): number {
  let maxCase = 100;
  for (const bed of beds) {
    if (bed.caseId && bed.caseId.startsWith('CASE-')) {
      const num = Number.parseInt(bed.caseId.slice(5), 10);
      if (Number.isFinite(num) && num > maxCase) {
        maxCase = num;
      }
    }
  }
  return maxCase + 1;
}

function buildLatestOperatorMap(logs: ActivityLogEntry[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const entry of logs) {
    if (!map.has(entry.bedId) && entry.operatorId) {
      map.set(entry.bedId, entry.operatorId);
    }
  }
  return map;
}

/**
 * Authenticates strictly against Supabase `app_users` and returns an explicit
 * `{ success, error, user }` result object without swallowing errors.
 */
export async function authenticateUser(
  expectedRole: UserRole,
  rawUsername: string,
  rawPassword: string,
  lang: Language = 'en'
): Promise<SignInResult> {
  const trimmedUsername = rawUsername.trim();
  const trimmedPassword = rawPassword.trim();
  if (!trimmedUsername || !trimmedPassword) {
    return {
      success: false,
      error:
        lang === 'ar'
          ? 'يرجى إدخال اسم المستخدم وكلمة المرور'
          : 'Please enter username and password.',
    };
  }

  const client = getSupabaseClient();
  if (!client) {
    return {
      success: false,
      error:
        lang === 'ar'
          ? 'تعذّر الاتصال بقاعدة البيانات: إعدادات Supabase غير متوفرة'
          : 'Database connection error: Supabase client is not configured.',
    };
  }

  try {
    const { data, error } = await client
      .from('app_users')
      .select('id, username, role, full_name, shift_or_dept, is_active')
      .ilike('username', escapeLikePattern(trimmedUsername))
      .eq('password', trimmedPassword)
      .eq('is_active', true)
      .limit(5);

    if (error) {
      const detail = error.code ? `${error.message} (${error.code})` : error.message;
      return {
        success: false,
        error:
          lang === 'ar'
            ? `خطأ في قاعدة البيانات: ${detail}`
            : `Database query error: ${detail}`,
      };
    }

    if (!Array.isArray(data)) {
      return {
        success: false,
        error:
          lang === 'ar'
            ? 'استجابة غير متوقعة من قاعدة البيانات أثناء التحقق من الحساب'
            : 'Unexpected database response while verifying account.',
      };
    }

    const matched = (data as AppUserRow[]).find(
      (row) =>
        row.is_active === true &&
        row.username.trim().toLowerCase() === trimmedUsername.toLowerCase()
    );

    if (!matched) {
      return {
        success: false,
        error:
          lang === 'ar'
            ? 'اسم المستخدم أو كلمة المرور غير صحيحة'
            : 'Invalid username or password.',
      };
    }

    const normalizedRole =
      typeof matched.role === 'string' ? matched.role.trim().toLowerCase() : '';
    if (normalizedRole !== expectedRole) {
      return {
        success: false,
        error:
          lang === 'ar'
            ? 'هذا الحساب غير مصرح له بالدخول إلى هذه البوابة'
            : 'This account is not authorized for this portal.',
      };
    }

    const session = mapAppUserToSession(matched);
    const user: AppUser = {
      id: matched.id,
      username: matched.username,
      role: matched.role,
      fullName: matched.full_name ?? null,
      shiftOrDept: matched.shift_or_dept ?? null,
      isActive: matched.is_active,
      session,
    };

    return {
      success: true,
      user,
    };
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    return {
      success: false,
      error:
        lang === 'ar'
          ? `تعذّر الاتصال بقاعدة البيانات: ${detail}`
          : `Database connection error: ${detail}`,
    };
  }
}

/**
 * Verifies an existing cached session against Supabase `app_users` (`is_active = true`).
 * Returns null if Supabase fails or user is no longer active/matching.
 */
export async function verifyActiveSession(
  username: string,
  role: UserRole
): Promise<
  | { status: 'valid'; session: ActiveSession }
  | { status: 'invalid' | 'db_error' | 'network_error' }
> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { status: 'network_error' };
  }

  const client = getSupabaseClient();
  if (!client) {
    return { status: 'db_error' };
  }

  const trimmed = username.trim();
  if (!trimmed) {
    return { status: 'invalid' };
  }

  try {
    const { data, error } = await client
      .from('app_users')
      .select('id, username, role, full_name, shift_or_dept, is_active')
      .ilike('username', escapeLikePattern(trimmed))
      .eq('role', role)
      .eq('is_active', true)
      .limit(5);

    if (error) {
      if (isOfflineOrNetworkError(error)) {
        return { status: 'network_error' };
      }
      return { status: 'db_error' };
    }

    if (!Array.isArray(data)) {
      return { status: 'db_error' };
    }

    const matched = (data as AppUserRow[]).find(
      (row) =>
        row.is_active === true &&
        row.role === role &&
        row.username.trim().toLowerCase() === trimmed.toLowerCase()
    );

    if (!matched) {
      return { status: 'invalid' };
    }

    return {
      status: 'valid',
      session: mapAppUserToSession(matched),
    };
  } catch (err) {
    if (isOfflineOrNetworkError(err)) {
      return { status: 'network_error' };
    }
    return { status: 'db_error' };
  }
}

/**
 * Strictly fetches departments, beds, alerts, and activity logs from Supabase.
 * Throws on any Supabase failure — zero fake or local fallback data.
 */
export async function fetchHospitalSnapshot(): Promise<HospitalSnapshot> {
  const client = requireSupabaseClient();

  const [deptRes, bedsRes, alertsRes, logsRes] = await Promise.all([
    client.from('departments').select('*').order('sort_order', { ascending: true }),
    client.from('beds').select('*').order('bed_code', { ascending: true }),
    client.from('alerts').select('*').order('created_at', { ascending: false }).limit(60),
    client.from('activity_logs').select('*').order('created_at', { ascending: false }).limit(120),
  ]);

  if (deptRes.error) throw new Error(deptRes.error.message);
  if (bedsRes.error) throw new Error(bedsRes.error.message);
  if (alertsRes.error) throw new Error(alertsRes.error.message);
  if (logsRes.error) throw new Error(logsRes.error.message);

  const activityLog = ((logsRes.data ?? []) as ActivityLogRow[]).map(mapActivityLogRow);
  const latestOps = buildLatestOperatorMap(activityLog);
  const departments = ((deptRes.data ?? []) as DepartmentRow[]).map(mapDepartmentRow);
  const beds = ((bedsRes.data ?? []) as BedRow[]).map((r) => mapBedRow(r, latestOps));
  const alerts = ((alertsRes.data ?? []) as AlertRow[]).map(mapAlertRow);

  return {
    departments,
    beds,
    alerts,
    activityLog,
    nextCaseNumber: computeNextCaseNumber(beds),
  };
}

export async function persistBedTransition(
  payload: BedTransitionPayload,
  departments: Department[]
): Promise<void> {
  const client = requireSupabaseClient();
  const dept = departments.find((d) => d.id === payload.updatedBed.departmentId);

  const bedUpdate = client
    .from('beds')
    .update({
      status: payload.updatedBed.status,
      case_code: payload.updatedBed.caseId,
      updated_at: payload.updatedBed.updatedAt,
    })
    .eq('bed_code', payload.updatedBed.id)
    .select('id');

  const logInsert = client
    .from('activity_logs')
    .insert(mapActivityLogToRow(payload.newLog));

  const [bedRes, logRes, alertsRes] = await Promise.all([
    bedUpdate,
    logInsert,
    payload.generatedAlerts.length > 0
      ? client
          .from('alerts')
          .insert(
            payload.generatedAlerts.map((alert) =>
              mapAlertToRow(alert, dept?.nameEn, dept?.nameAr)
            )
          )
      : Promise.resolve({ error: null }),
  ]);

  if (bedRes.error) throw new Error(bedRes.error.message);
  if (!bedRes.data || bedRes.data.length === 0) {
    throw new Error('Bed record could not be updated in Supabase.');
  }
  if (logRes.error) throw new Error(logRes.error.message);
  if (alertsRes.error) throw new Error(alertsRes.error.message);
}

export async function persistAlertRead(alertId: string): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.from('alerts').update({ is_read: true }).eq('id', alertId);
  if (error) throw new Error(error.message);
}

export async function persistAllAlertsRead(): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.from('alerts').update({ is_read: true }).eq('is_read', false);
  if (error) throw new Error(error.message);
}

export async function fetchExistingBedCodes(): Promise<string[]> {
  const client = requireSupabaseClient();
  const { data, error } = await client.from('beds').select('bed_code');
  if (error || !Array.isArray(data)) {
    throw new Error(error?.message ?? 'FAILED_TO_FETCH_BED_CODES');
  }

  const codes = new Set<string>();
  for (const row of data as Array<{ bed_code: string }>) {
    if (row.bed_code) {
      codes.add(row.bed_code.toUpperCase());
    }
  }
  return Array.from(codes);
}

export async function persistAddedBeds(
  payload: AddBedsPayload,
  departments: Department[]
): Promise<void> {
  const client = requireSupabaseClient();
  const dept = departments.find((d) => d.id === payload.addedBeds[0]?.departmentId);

  const { error: bedsErr } = await client
    .from('beds')
    .insert(payload.addedBeds.map(mapBedToRow));

  if (bedsErr) {
    throw new Error(bedsErr.message);
  }

  const [logsRes, alertsRes] = await Promise.all([
    payload.newLogs.length > 0
      ? client.from('activity_logs').insert(payload.newLogs.map(mapActivityLogToRow))
      : Promise.resolve({ error: null }),
    payload.generatedAlerts.length > 0
      ? client
          .from('alerts')
          .insert(
            payload.generatedAlerts.map((alert) =>
              mapAlertToRow(alert, dept?.nameEn, dept?.nameAr)
            )
          )
      : Promise.resolve({ error: null }),
  ]);

  if (logsRes.error) throw new Error(logsRes.error.message);
  if (alertsRes.error) throw new Error(alertsRes.error.message);
}

export function subscribeToHospitalRealtime(onRemoteChange: () => void): () => void {
  const client = getSupabaseClient();
  if (!client || !isSupabaseConfigured()) {
    return () => {};
  }

  try {
    const channel = client
      .channel('wardpulse-hospital-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'beds' }, onRemoteChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'alerts' }, onRemoteChange)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'activity_logs' },
        onRemoteChange
      )
      .subscribe();

    return () => {
      void client.removeChannel(channel);
    };
  } catch {
    return () => {};
  }
}

export const hospitalDataService = {
  isRemoteEnabled: isSupabaseConfigured,
  authenticateUser,
  verifyActiveSession,
  fetchHospitalSnapshot,
  fetchExistingBedCodes,
  persistBedTransition,
  persistAddedBeds,
  persistAlertRead,
  persistAllAlertsRead,
  subscribeToHospitalRealtime,
};
