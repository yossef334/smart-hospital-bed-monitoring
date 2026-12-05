import { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BedDouble,
  Bell,
  Check,
  CheckCheck,
  CheckCircle2,
  Layers,
  Plus,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { AddBedsInput } from '../hooks/useHospitalStore';
import { Translations } from '../i18n';
import {
  ActivityLogEntry,
  AlertItem,
  BedRecord,
  BedStatus,
  Department,
  Language,
} from '../types';
import { formatRelativeTime, formatTimeShort } from '../utils/formatters';
import { ActivityLogPanel } from './ActivityLogPanel';
import { AddBedsModal } from './AddBedsModal';
import { BedUsageForecastPanel } from './BedUsageForecastPanel';
import { StatusIndicator } from './StatusIndicator';

interface StaffDashboardProps {
  lang: Language;
  t: Translations;
  departments: Department[];
  beds: BedRecord[];
  alerts: AlertItem[];
  activityLog: ActivityLogEntry[];
  errorMessage?: string | null;
  onRetry?: () => void;
  onDismissError?: () => void;
  onMarkAlertRead: (alertId: string) => void | Promise<void>;
  onMarkAllAlertsRead: () => void | Promise<void>;
  onAddBeds: (input: AddBedsInput) => Promise<BedRecord[]>;
}

export function StaffDashboard({
  lang,
  t,
  departments,
  beds,
  alerts,
  activityLog,
  errorMessage,
  onRetry,
  onDismissError,
  onMarkAlertRead,
  onMarkAllAlertsRead,
  onAddBeds,
}: StaffDashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<BedStatus | 'all'>('all');
  const [alertViewMode, setAlertViewMode] = useState<'all' | 'unread'>('all');
  const [isAddBedsOpen, setIsAddBedsOpen] = useState(false);

  const deptMap = useMemo(() => new Map(departments.map((d) => [d.id, d])), [departments]);

  const counts = useMemo(() => {
    let available = 0;
    let occupied = 0;
    let cleaning = 0;
    for (const b of beds) {
      if (b.status === 'available') available++;
      else if (b.status === 'occupied') occupied++;
      else cleaning++;
    }
    const total = beds.length || 1;
    const occupiedPct = Math.round((occupied / total) * 100);
    const cleaningPct = Math.round((cleaning / total) * 100);
    const availablePct = Math.max(0, 100 - occupiedPct - cleaningPct);
    return {
      total: beds.length,
      available,
      occupied,
      cleaning,
      occupiedPct,
      cleaningPct,
      availablePct,
    };
  }, [beds]);

  const filteredBeds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return beds.filter((bed) => {
      if (departmentFilter !== 'all' && bed.departmentId !== departmentFilter) return false;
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
  }, [beds, departmentFilter, statusFilter, searchQuery, deptMap]);

  const unreadAlertsCount = useMemo(
    () => alerts.filter((a) => !a.read).length,
    [alerts]
  );

  const visibleAlerts = useMemo(() => {
    if (alertViewMode === 'unread') {
      return alerts.filter((a) => !a.read);
    }
    return alerts;
  }, [alerts, alertViewMode]);

  const clearAllFilters = () => {
    setSearchQuery('');
    setDepartmentFilter('all');
    setStatusFilter('all');
  };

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

      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {t.staffDashboardTitle}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {departments.length} {t.departmentsTitle} · {counts.total} {t.bedsUnit}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddBedsOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-500 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t.addBedsButton}</span>
        </button>
      </div>

      {/* 4 Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#111A2B] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center justify-between shadow-xs dark:shadow-none transition-colors duration-200">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              {t.totalBedsCard}
            </p>
            <p className="text-3xl font-bold font-mono-tabular text-slate-900 dark:text-slate-50">
              {counts.total}
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#111A2B] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center justify-between shadow-xs dark:shadow-none transition-colors duration-200">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              {t.availableBedsCard}
            </p>
            <p className="text-3xl font-bold font-mono-tabular text-emerald-600 dark:text-emerald-400">
              {counts.available}
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-700/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#111A2B] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center justify-between shadow-xs dark:shadow-none transition-colors duration-200">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              {t.occupiedBedsCard}
            </p>
            <p className="text-3xl font-bold font-mono-tabular text-sky-600 dark:text-sky-400">
              {counts.occupied}
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-sky-50 dark:bg-sky-950/70 border border-sky-200 dark:border-sky-700/60 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
            <BedDouble className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#111A2B] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center justify-between shadow-xs dark:shadow-none transition-colors duration-200">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              {t.cleaningBedsCard}
            </p>
            <p className="text-3xl font-bold font-mono-tabular text-amber-600 dark:text-amber-400">
              {counts.cleaning}
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-700/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <RefreshCw className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* Full-Width Occupancy Bar */}
      <section className="bg-white dark:bg-[#111A2B] border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs dark:shadow-none transition-colors duration-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {t.occupancyBarTitle}
            </h2>
            <span className="text-xs font-mono-tabular font-semibold text-sky-600 dark:text-sky-400">
              {counts.occupiedPct}% {t.occupancyRateLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300 font-mono-tabular">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-sky-500 inline-block" aria-hidden="true" />
              <span>
                {t.statusOccupied}: {counts.occupied} ({counts.occupiedPct}%)
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-amber-500 inline-block" aria-hidden="true" />
              <span>
                {t.statusCleaning}: {counts.cleaning} ({counts.cleaningPct}%)
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block" aria-hidden="true" />
              <span>
                {t.statusAvailable}: {counts.available} ({counts.availablePct}%)
              </span>
            </span>
          </div>
        </div>

        <div
          className="w-full h-3.5 bg-slate-100 dark:bg-[#0B1220] rounded-md overflow-hidden flex border border-slate-200 dark:border-slate-800"
          role="img"
          aria-label={`${t.occupancyBarTitle}: ${counts.occupiedPct}% ${t.statusOccupied}`}
        >
          <div
            className="bg-sky-500 h-full transition-all duration-200"
            style={{ width: `${(counts.occupied / counts.total) * 100}%` }}
          />
          <div
            className="bg-amber-500 h-full transition-all duration-200"
            style={{ width: `${(counts.cleaning / counts.total) * 100}%` }}
          />
          <div
            className="bg-emerald-500 h-full transition-all duration-200"
            style={{ width: `${(counts.available / counts.total) * 100}%` }}
          />
        </div>
      </section>

      {/* Bed Usage Analysis & Forecast */}
      <BedUsageForecastPanel
        lang={lang}
        t={t}
        beds={beds}
        activityLog={activityLog}
        departments={departments}
      />

      {/* Main Split Workspace: Bed Grid (Left/Wide) + Live Alerts & Activity Log (Right) */}
      <div className="flex flex-col xl:flex-row gap-6 items-start">
        {/* Left: Search, Filters & Bed Grid */}
        <section className="flex-1 min-w-0 w-full space-y-4">
          {/* Toolbar */}
          <div className="bg-white dark:bg-[#111A2B] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3 shadow-xs dark:shadow-none transition-colors duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="relative flex-1 min-w-0">
                <Search
                  className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full ps-9 pe-3 py-2 text-sm bg-slate-50 dark:bg-[#0B1220] border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-teal-500"
                />
              </div>

              <select
                aria-label={t.departmentFilterLabel}
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="w-full sm:w-auto sm:min-w-[220px] px-3 py-2 text-sm bg-slate-50 dark:bg-[#0B1220] border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-500 cursor-pointer shrink-0"
              >
                <option value="all">{t.allDepartments}</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.code} · {lang === 'ar' ? dept.nameAr : dept.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div
              className="flex flex-wrap items-center gap-1.5 pt-1"
              role="group"
              aria-label={t.statusFilterLabel}
            >
              {(['all', 'available', 'occupied', 'cleaning'] as const).map((st) => {
                const label =
                  st === 'all'
                    ? t.statusAll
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
                    aria-pressed={statusFilter === st}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                      statusFilter === st
                        ? 'bg-teal-600 text-white border-teal-500'
                        : 'bg-slate-50 dark:bg-[#0B1220] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 hover:text-slate-900 dark:hover:border-slate-700 dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Grid Header */}
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {t.bedGridTitle}
            </h2>
            <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
              {t.showingBedsCount} {filteredBeds.length} / {counts.total} {t.bedsUnit}
            </span>
          </div>

          {/* Bed Grid */}
          {filteredBeds.length === 0 ? (
            <div className="bg-white dark:bg-[#111A2B] border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center shadow-xs dark:shadow-none">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-1">
                {t.noBedsMatchTitle}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                {t.noBedsMatchDesc}
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-500 rounded-lg transition-colors cursor-pointer"
              >
                {t.clearFilters}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3.5">
              {filteredBeds.map((bed) => {
                const dept = deptMap.get(bed.departmentId);
                const deptName = dept
                  ? lang === 'ar'
                    ? dept.nameAr
                    : dept.nameEn
                  : bed.departmentId;

                return (
                  <article
                    key={bed.id}
                    className="bg-white dark:bg-[#111A2B] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3 shadow-xs dark:shadow-none transition-colors duration-200"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-sm font-bold font-mono-tabular text-slate-900 dark:text-slate-50">
                            {bed.id}
                          </h3>
                          {dept && (
                            <>
                              <span
                                className="text-slate-300 dark:text-slate-600"
                                aria-hidden="true"
                              >
                                ·
                              </span>
                              <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
                                {dept.code}
                              </span>
                            </>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {deptName}
                        </p>
                      </div>

                      <StatusIndicator status={bed.status} lang={lang} compact />
                    </div>

                    <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-xs">
                      <span
                        className={`font-mono-tabular font-semibold ${
                          bed.caseId
                            ? 'text-sky-700 dark:text-sky-300'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {bed.caseId ?? t.unassignedCase}
                      </span>
                      <span className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
                        {formatRelativeTime(bed.updatedAt, lang)}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Column: Live Alerts + Activity Log */}
        <aside className="w-full xl:w-[390px] shrink-0 space-y-6">
          {/* Live Alerts Panel */}
          <section className="bg-white dark:bg-[#111A2B] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs dark:shadow-none transition-colors duration-200">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" aria-hidden="true" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {t.liveAlertsTitle}
                </h2>
                <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
                  ({unreadAlertsCount} {t.unreadAlertsLabel})
                </span>
              </div>

              {unreadAlertsCount > 0 && (
                <button
                  type="button"
                  onClick={onMarkAllAlertsRead}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 hover:text-teal-700 dark:text-teal-400 dark:hover:text-teal-300 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.markAllAsRead}</span>
                </button>
              )}
            </div>

            <div className="px-5 py-2.5 bg-slate-50 dark:bg-[#0B1220] border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAlertViewMode('all')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  alertViewMode === 'all'
                    ? 'bg-slate-900 text-white border border-slate-900 dark:bg-slate-800 dark:border-slate-700'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 border border-transparent'
                }`}
              >
                {t.allAlertsFilter} ({alerts.length})
              </button>
              <button
                type="button"
                onClick={() => setAlertViewMode('unread')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  alertViewMode === 'unread'
                    ? 'bg-slate-900 text-white border border-slate-900 dark:bg-slate-800 dark:border-slate-700'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 border border-transparent'
                }`}
              >
                {t.unreadOnlyFilter} ({unreadAlertsCount})
              </button>
            </div>

            {visibleAlerts.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
                {t.noAlertsMessage}
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800/80 max-h-[360px] overflow-y-auto">
                {visibleAlerts.map((alert) => {
                  const dept = deptMap.get(alert.departmentId);
                  const deptName = dept
                    ? lang === 'ar'
                      ? dept.nameAr
                      : dept.nameEn
                    : alert.departmentId;

                  const title =
                    alert.type === 'cleaning_required'
                      ? t.alertCleaningTitle
                      : alert.type === 'high_occupancy'
                        ? t.alertHighOccupancyTitle
                        : t.alertBedAvailableTitle;

                  const fallbackDetail =
                    alert.type === 'cleaning_required'
                      ? `${alert.bedId ?? ''} ${t.alertCleaningDesc}`
                      : alert.type === 'high_occupancy'
                        ? `${deptName} (${alert.occupancyPercent ?? 83}%) ${t.alertHighOccupancyDesc}`
                        : `${alert.bedId ?? ''} ${t.alertBedAvailableDesc}`;

                  const detail =
                    lang === 'ar'
                      ? alert.messageAr || fallbackDetail
                      : alert.messageEn || fallbackDetail;

                  return (
                    <div
                      key={alert.id}
                      className={`px-5 py-3.5 transition-colors ${
                        alert.read
                          ? 'opacity-65'
                          : 'bg-amber-50/70 dark:bg-amber-950/20'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 mb-0.5">
                            {alert.type === 'high_occupancy' ? (
                              <AlertTriangle
                                className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0"
                                aria-hidden="true"
                              />
                            ) : alert.type === 'cleaning_required' ? (
                              <RefreshCw
                                className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0"
                                aria-hidden="true"
                              />
                            ) : (
                              <CheckCircle2
                                className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0"
                                aria-hidden="true"
                              />
                            )}
                            <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                              {title}
                            </span>
                          </div>
                          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                            {detail}
                          </p>
                          <div className="mt-1.5 flex items-center gap-2 text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
                            <span>{deptName}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatTimeShort(alert.timestamp, lang)}</span>
                          </div>
                        </div>

                        {!alert.read ? (
                          <button
                            type="button"
                            onClick={() => onMarkAlertRead(alert.id)}
                            className="px-2.5 py-1 text-[11px] font-semibold text-teal-700 bg-white hover:bg-teal-50 dark:text-teal-300 dark:bg-[#0B1220] dark:hover:bg-teal-950/70 border border-slate-300 hover:border-teal-500 dark:border-slate-700 dark:hover:border-teal-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {t.markAsRead}
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500 whitespace-nowrap shrink-0">
                            <Check className="w-3 h-3" aria-hidden="true" />
                            <span>{t.readLabel}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Activity Log Panel */}
          <ActivityLogPanel
            lang={lang}
            t={t}
            entries={activityLog}
            departments={departments}
            maxHeightClass="max-h-[400px]"
          />
        </aside>
      </div>
      {isAddBedsOpen && (
        <AddBedsModal
          lang={lang}
          t={t}
          departments={departments}
          existingBeds={beds}
          onClose={() => setIsAddBedsOpen(false)}
          onConfirm={onAddBeds}
        />
      )}
    </main>
  );
}
