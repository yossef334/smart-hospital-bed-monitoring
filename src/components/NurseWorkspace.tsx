import { memo, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BedDouble,
  Check,
  CheckCircle2,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { Translations } from '../i18n';
import { ActivityLogEntry, BedRecord, BedStatus, Department, Language } from '../types';
import { formatRelativeTime } from '../utils/formatters';
import { ActivityLogPanel } from './ActivityLogPanel';
import { StatusIndicator } from './StatusIndicator';

interface NurseWorkspaceProps {
  lang: Language;
  t: Translations;
  departments: Department[];
  beds: BedRecord[];
  activityLog: ActivityLogEntry[];
  errorMessage?: string | null;
  onRetry?: () => void;
  onDismissError?: () => void;
  onUpdateBedStatus: (
    bedId: string,
    status: BedStatus,
    customCaseId?: string | null
  ) => Promise<boolean>;
}

interface NurseBedCardProps {
  bed: BedRecord;
  department: Department;
  lang: Language;
  t: Translations;
  onUpdateStatus: (
    bedId: string,
    status: BedStatus,
    customCaseId?: string | null
  ) => Promise<boolean>;
}

const NurseBedCard = memo(function NurseBedCard({
  bed,
  department,
  lang,
  t,
  onUpdateStatus,
}: NurseBedCardProps) {
  const [caseDraft, setCaseDraft] = useState(bed.caseId ?? '');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setCaseDraft(bed.caseId ?? '');
  }, [bed.caseId]);

  const deptName = lang === 'ar' ? department.nameAr : department.nameEn;
  const isCaseDirty = caseDraft.trim() !== (bed.caseId ?? '').trim();

  const handleStatusClick = async (status: BedStatus) => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      let explicitCaseId: string | null | undefined;
      if (isCaseDirty) {
        explicitCaseId = caseDraft.trim() || null;
      } else if (status === 'occupied') {
        explicitCaseId = bed.caseId ?? null;
      } else {
        explicitCaseId = null;
      }

      await onUpdateStatus(bed.id, status, explicitCaseId);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveCase = async () => {
    if (isSaving || !isCaseDirty) return;
    setIsSaving(true);
    try {
      const nextValue = caseDraft.trim() || null;
      await onUpdateStatus(bed.id, bed.status, nextValue);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <article className="bg-white dark:bg-[#111A2B] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-4 shadow-xs dark:shadow-none transition-colors duration-200">
      <div>
        <div className="flex items-start justify-between gap-2 mb-2.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold font-mono-tabular text-slate-900 dark:text-slate-50">
                {bed.id}
              </h3>
              <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="text-xs font-mono-tabular font-medium text-slate-500 dark:text-slate-400">
                {department.code}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{deptName}</p>
          </div>

          <StatusIndicator status={bed.status} lang={lang} compact />
        </div>

        {/* Editable Case Identifier Row */}
        <div className="py-1.5 px-3 rounded-lg bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
          <label
            htmlFor={`case-input-${bed.id}`}
            className="text-slate-500 dark:text-slate-400 shrink-0"
          >
            {t.caseCodeLabel}:
          </label>
          <div className="flex items-center gap-1 flex-1 min-w-0 justify-end">
            <input
              id={`case-input-${bed.id}`}
              type="text"
              value={caseDraft}
              disabled={isSaving}
              onChange={(e) => setCaseDraft(e.target.value)}
              placeholder={t.unassignedCase}
              className="w-full min-w-0 px-2 py-1 text-xs font-mono-tabular font-semibold text-end bg-transparent border border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:bg-white dark:focus:bg-[#111A2B] focus:border-teal-500 rounded text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 placeholder:font-sans placeholder:font-normal focus:outline-none disabled:opacity-60 transition-colors"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void handleSaveCase();
                }
                if (e.key === 'Escape') {
                  setCaseDraft(bed.caseId ?? '');
                }
              }}
            />
            {isCaseDirty && (
              <>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => void handleSaveCase()}
                  className="p-1 text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/60 rounded cursor-pointer shrink-0 disabled:opacity-60"
                  title={t.saveCaseButton}
                  aria-label={t.saveCaseButton}
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setCaseDraft(bed.caseId ?? '')}
                  className="p-1 text-slate-500 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-800 rounded cursor-pointer shrink-0 disabled:opacity-60"
                  title={t.cancelCaseButton}
                  aria-label={t.cancelCaseButton}
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Quick Status Update Buttons */}
      <div>
        <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={t.quickStatusLabel}>
          <button
            type="button"
            disabled={isSaving}
            onClick={() => void handleStatusClick('available')}
            className={`px-2 py-2 text-xs font-semibold rounded-lg border transition-colors duration-150 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap disabled:opacity-60 ${
              bed.status === 'available'
                ? 'bg-emerald-600 text-white border-emerald-500'
                : 'bg-slate-50 dark:bg-[#0B1220] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-200 dark:hover:border-emerald-700/60'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.statusAvailable}</span>
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => void handleStatusClick('occupied')}
            className={`px-2 py-2 text-xs font-semibold rounded-lg border transition-colors duration-150 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap disabled:opacity-60 ${
              bed.status === 'occupied'
                ? 'bg-sky-600 text-white border-sky-500'
                : 'bg-slate-50 dark:bg-[#0B1220] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-sky-50 hover:text-sky-700 hover:border-sky-300 dark:hover:bg-sky-950/60 dark:hover:text-sky-200 dark:hover:border-sky-700/60'
            }`}
          >
            <BedDouble className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.statusOccupied}</span>
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => void handleStatusClick('cleaning')}
            className={`px-2 py-2 text-xs font-semibold rounded-lg border transition-colors duration-150 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap disabled:opacity-60 ${
              bed.status === 'cleaning'
                ? 'bg-amber-600 text-white border-amber-500'
                : 'bg-slate-50 dark:bg-[#0B1220] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-amber-50 hover:text-amber-800 hover:border-amber-300 dark:hover:bg-amber-950/60 dark:hover:text-amber-200 dark:hover:border-amber-700/60'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.statusCleaning}</span>
          </button>
        </div>

        <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono-tabular">
          <span>
            {t.updatedLabel}: {formatRelativeTime(bed.updatedAt, lang)}
          </span>
          <span>{bed.updatedBy}</span>
        </div>
      </div>
    </article>
  );
});

export function NurseWorkspace({
  lang,
  t,
  departments,
  beds,
  activityLog,
  errorMessage,
  onRetry,
  onDismissError,
  onUpdateBedStatus,
}: NurseWorkspaceProps) {
  const [selectedDeptId, setSelectedDeptId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<BedStatus | 'all'>('all');

  const deptMap = useMemo(() => new Map(departments.map((d) => [d.id, d])), [departments]);

  const deptStats = useMemo(() => {
    const map = new Map<string, { available: number; occupied: number; cleaning: number; total: number }>();
    for (const d of departments) {
      map.set(d.id, { available: 0, occupied: 0, cleaning: 0, total: 0 });
    }
    for (const b of beds) {
      const current = map.get(b.departmentId);
      if (current) {
        current.total += 1;
        current[b.status] += 1;
      }
    }
    return map;
  }, [departments, beds]);

  const filteredBeds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return beds.filter((bed) => {
      if (selectedDeptId !== 'all' && bed.departmentId !== selectedDeptId) return false;
      if (statusFilter !== 'all' && bed.status !== statusFilter) return false;
      if (!q) return true;
      const dept = deptMap.get(bed.departmentId);
      const deptMatch =
        dept &&
        (dept.nameEn.toLowerCase().includes(q) ||
          dept.nameAr.toLowerCase().includes(q) ||
          dept.code.toLowerCase().includes(q));
      const bedMatch = bed.id.toLowerCase().includes(q);
      const caseMatch = bed.caseId ? bed.caseId.toLowerCase().includes(q) : false;
      return Boolean(deptMatch || bedMatch || caseMatch);
    });
  }, [beds, selectedDeptId, statusFilter, searchQuery, deptMap]);

  const activeSummary = useMemo(() => {
    const scopeBeds =
      selectedDeptId === 'all' ? beds : beds.filter((b) => b.departmentId === selectedDeptId);
    let available = 0;
    let occupied = 0;
    let cleaning = 0;
    for (const b of scopeBeds) {
      if (b.status === 'available') available++;
      else if (b.status === 'occupied') occupied++;
      else cleaning++;
    }
    return { total: scopeBeds.length, available, occupied, cleaning };
  }, [beds, selectedDeptId]);

  const selectedDeptObj = selectedDeptId === 'all' ? null : deptMap.get(selectedDeptId) ?? null;
  const totalAvailable = useMemo(
    () => beds.filter((b) => b.status === 'available').length,
    [beds]
  );

  return (
    <main className="w-full px-6 lg:px-10 py-6 space-y-6">
      {errorMessage && (
        <div
          role="alert"
          className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-700/60 text-red-800 dark:text-red-200 text-sm flex items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>{errorMessage}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="px-3 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 dark:bg-red-700 dark:hover:bg-red-600 rounded-md transition-colors cursor-pointer"
              >
                {t.retryButton}
              </button>
            )}
            {onDismissError && (
              <button
                type="button"
                onClick={onDismissError}
                className="p-1 text-red-600 hover:text-red-900 dark:text-red-300 dark:hover:text-white rounded cursor-pointer"
                aria-label={t.dismissErrorLabel}
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {t.nursePortalTitle}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {selectedDeptObj
              ? `${lang === 'ar' ? selectedDeptObj.nameAr : selectedDeptObj.nameEn} (${selectedDeptObj.code})`
              : t.allDepartments}
            <span className="mx-2 text-slate-300 dark:text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="font-mono-tabular text-slate-700 dark:text-slate-300">
              {activeSummary.available} {t.statusAvailable} / {activeSummary.occupied}{' '}
              {t.statusOccupied} / {activeSummary.cleaning} {t.statusCleaning}
            </span>
          </p>
        </div>

        {/* Search & Status Quick Filter */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.nurseSearchPlaceholder}
              className="w-64 sm:w-72 ps-9 pe-3 py-2 text-sm bg-white dark:bg-[#111A2B] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-teal-500"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-white dark:bg-[#111A2B] rounded-lg border border-slate-200 dark:border-slate-800">
            {(['all', 'available', 'occupied', 'cleaning'] as const).map((st) => {
              const label =
                st === 'all'
                  ? t.allAlertsFilter
                  : st === 'available'
                    ? t.statusAvailable
                    : st === 'occupied'
                      ? t.statusOccupied
                      : t.statusCleaning;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                    statusFilter === st
                      ? 'bg-slate-900 text-white border border-slate-900 dark:bg-slate-800 dark:border-slate-700'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Wrapped Department Selector Grid (no horizontal scrolling) */}
      <section
        aria-label={t.departmentsTitle}
        className="bg-white dark:bg-[#111A2B] border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs dark:shadow-none transition-colors duration-200"
      >
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="text-xs font-bold text-slate-800 dark:text-slate-200">
            {t.departmentsTitle}
          </h2>
          <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
            {totalAvailable}/{beds.length} {t.availableShort}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 gap-2">
          <button
            type="button"
            onClick={() => setSelectedDeptId('all')}
            aria-pressed={selectedDeptId === 'all'}
            className={`px-3 py-2.5 rounded-lg border text-start text-xs flex items-center justify-between gap-2 transition-colors duration-150 cursor-pointer ${
              selectedDeptId === 'all'
                ? 'bg-teal-600 text-white border-teal-500 font-semibold'
                : 'bg-slate-50 dark:bg-[#0B1220] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 hover:text-slate-900 dark:hover:border-slate-700 dark:hover:text-white font-medium'
            }`}
          >
            <span className="truncate">{t.allDepartments}</span>
            <span
              className={`font-mono-tabular shrink-0 ${
                selectedDeptId === 'all' ? 'text-teal-100' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {totalAvailable}/{beds.length}
            </span>
          </button>

          {departments.map((dept) => {
            const st = deptStats.get(dept.id) ?? { available: 0, total: 6 };
            const active = selectedDeptId === dept.id;
            return (
              <button
                key={dept.id}
                type="button"
                onClick={() => setSelectedDeptId(dept.id)}
                aria-pressed={active}
                className={`px-3 py-2.5 rounded-lg border text-start text-xs flex items-center justify-between gap-2 transition-colors duration-150 cursor-pointer ${
                  active
                    ? 'bg-teal-600 text-white border-teal-500 font-semibold'
                    : 'bg-slate-50 dark:bg-[#0B1220] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 hover:text-slate-900 dark:hover:border-slate-700 dark:hover:text-white font-medium'
                }`}
              >
                <span className="truncate">{lang === 'ar' ? dept.nameAr : dept.nameEn}</span>
                <span
                  className={`font-mono-tabular shrink-0 ${
                    active ? 'text-teal-100' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {st.available}/{st.total}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Split: Anonymous Bed Grid + Activity Log */}
      <div className="flex flex-col xl:flex-row gap-6 items-start">
        <section className="flex-1 min-w-0 w-full">
          {filteredBeds.length === 0 ? (
            <div className="bg-white dark:bg-[#111A2B] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center shadow-xs dark:shadow-none">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-1">
                {t.noBedsMatchTitle}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                {t.noBedsMatchDesc}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedDeptId('all');
                  setStatusFilter('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-500 rounded-lg transition-colors cursor-pointer"
              >
                {t.clearFilters}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredBeds.map((bed) => {
                const dept = deptMap.get(bed.departmentId) ??
                  departments[0] ?? {
                    id: bed.departmentId,
                    code: bed.departmentId,
                    nameEn: bed.departmentId,
                    nameAr: bed.departmentId,
                  };
                return (
                  <NurseBedCard
                    key={bed.id}
                    bed={bed}
                    department={dept}
                    lang={lang}
                    t={t}
                    onUpdateStatus={onUpdateBedStatus}
                  />
                );
              })}
            </div>
          )}
        </section>

        {/* Activity Log Panel */}
        <aside className="w-full xl:w-84 2xl:w-96 shrink-0">
          <ActivityLogPanel
            lang={lang}
            t={t}
            entries={activityLog}
            departments={departments}
            maxHeightClass="max-h-[680px]"
          />
        </aside>
      </div>
    </main>
  );
}
