import { useMemo } from 'react';
import { Activity, BarChart3, Info, TrendingUp } from 'lucide-react';
import { Translations } from '../i18n';
import { ActivityLogEntry, BedRecord, Department, Language } from '../types';
import { analyzeBedUsageAndForecast } from '../utils/bedUsageForecast';

interface BedUsageForecastPanelProps {
  lang: Language;
  t: Translations;
  beds: BedRecord[];
  activityLog: ActivityLogEntry[];
  departments: Department[];
}

export function BedUsageForecastPanel({
  lang,
  t,
  beds,
  activityLog,
  departments,
}: BedUsageForecastPanelProps) {
  const analysis = useMemo(
    () => analyzeBedUsageAndForecast(beds, activityLog, departments),
    [beds, activityLog, departments]
  );

  const pressureLabel =
    analysis.pressureLevel === 'high'
      ? t.forecastPressureHigh
      : analysis.pressureLevel === 'elevated'
        ? t.forecastPressureElevated
        : t.forecastPressureBalanced;

  const pressureClass =
    analysis.pressureLevel === 'high'
      ? 'text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/70 border-amber-300 dark:border-amber-700/60'
      : analysis.pressureLevel === 'elevated'
        ? 'text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/70 border-sky-200 dark:border-sky-700/60'
        : 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 border-emerald-200 dark:border-emerald-700/60';

  const confidenceLabel =
    analysis.confidenceLevel === 'high'
      ? t.forecastConfidenceHigh
      : analysis.confidenceLevel === 'moderate'
        ? t.forecastConfidenceModerate
        : t.forecastConfidenceBaseline;

  const confidenceClass =
    analysis.confidenceLevel === 'high'
      ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 border-emerald-200 dark:border-emerald-700/60'
      : analysis.confidenceLevel === 'moderate'
        ? 'text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/70 border-sky-200 dark:border-sky-700/60'
        : 'text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/80 border-slate-300 dark:border-slate-700';

  const reliabilityNote =
    analysis.confidenceLevel === 'high'
      ? t.forecastReliabilityNoteHigh
      : analysis.confidenceLevel === 'moderate'
        ? t.forecastReliabilityNoteModerate
        : t.forecastReliabilityNoteBaseline;

  const balanceSummary =
    analysis.netCapacityBalance >= 0
      ? t.forecastReadySurplusLabel.replace('{count}', String(analysis.netCapacityBalance))
      : t.forecastReadyShortfallLabel
          .replace('{count}', String(Math.abs(analysis.netCapacityBalance)))
          .replace('{cleaning}', String(analysis.recoverableFromCleaning));

  return (
    <section className="bg-white dark:bg-[#111A2B] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs dark:shadow-none transition-colors duration-200">
      {/* Panel Header */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <BarChart3 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" aria-hidden="true" />
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {t.forecastTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.forecastSubtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {t.forecastPressureLabel}:
          </span>
          <span
            className={`px-2.5 py-0.5 text-xs font-semibold border rounded-md whitespace-nowrap ${pressureClass}`}
          >
            {pressureLabel}
          </span>
        </div>
      </div>

      {/* 3-Column Analytical Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x rtl:lg:divide-x-reverse divide-slate-200 dark:divide-slate-800">
        {/* Column 1: Bed-Use Pattern Summary */}
        <div className="p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
            <Activity className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
            <span>{t.forecastPatternTitle}</span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {t.statusOccupied}
              </p>
              <p className="text-lg font-bold font-mono-tabular text-sky-600 dark:text-sky-400 mt-0.5">
                {analysis.occupiedCount}
              </p>
              <p className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
                {analysis.occupiedPct}%
              </p>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {t.statusAvailable}
              </p>
              <p className="text-lg font-bold font-mono-tabular text-emerald-600 dark:text-emerald-400 mt-0.5">
                {analysis.availableCount}
              </p>
              <p className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
                {analysis.availablePct}%
              </p>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {t.statusCleaning}
              </p>
              <p className="text-lg font-bold font-mono-tabular text-amber-600 dark:text-amber-400 mt-0.5">
                {analysis.cleaningCount}
              </p>
              <p className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
                {analysis.cleaningPct}%
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              {t.forecastTopUnitsLabel}
            </p>
            <div className="space-y-1.5">
              {analysis.topDepartments.map((item) => {
                const name =
                  lang === 'ar' ? item.department.nameAr : item.department.nameEn;
                return (
                  <div
                    key={item.department.id}
                    className="flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="text-slate-700 dark:text-slate-300 truncate">
                      <span className="font-mono-tabular text-slate-500 dark:text-slate-400 me-1.5">
                        {item.department.code}
                      </span>
                      {name}
                    </span>
                    <span className="font-mono-tabular text-slate-800 dark:text-slate-200 shrink-0">
                      {item.occupied}/{item.total} ({item.occupancyPct}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Column 2: Short-Term Demand Forecast */}
        <div className="p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
            <TrendingUp className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" aria-hidden="true" />
            <span>{t.forecastDemandTitle}</span>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
              {t.forecastEstimatedNeededLabel}
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold font-mono-tabular text-teal-600 dark:text-teal-400">
                {analysis.estimatedBedsNeededNext}
              </span>
              <span className="text-xs text-slate-600 dark:text-slate-300">
                {t.forecastEstimatedNeededUnit}
              </span>
            </div>
            <p
              className={`text-xs mt-2 ${
                analysis.netCapacityBalance >= 0
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-amber-700 dark:text-amber-300'
              }`}
            >
              {balanceSummary}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              {t.forecastTurnaroundSignalsLabel}
            </p>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="px-2.5 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800">
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {t.forecastAdmissionsLabel}
                </p>
                <p className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {analysis.admissionEvents}
                </p>
              </div>
              <div className="px-2.5 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800">
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {t.forecastCleaningQueueLabel}
                </p>
                <p className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {analysis.cleaningEvents}
                </p>
              </div>
              <div className="px-2.5 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800">
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {t.forecastClearancesLabel}
                </p>
                <p className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {analysis.clearanceEvents}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Column 3: How It Works & Reliability */}
        <div className="p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
              <Info className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
              <span>{t.forecastReliabilityTitle}</span>
            </div>
            <span
              className={`px-2 py-0.5 text-[11px] font-semibold border rounded-md whitespace-nowrap ${confidenceClass}`}
            >
              {t.forecastConfidenceLabel}: {confidenceLabel}
            </span>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.forecastMethodNote}
          </p>

          <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800">
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {reliabilityNote}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
