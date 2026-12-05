import { ArrowLeft, ArrowRight, History } from 'lucide-react';
import { getStatusLabel, Translations } from '../i18n';
import { ActivityLogEntry, Department, Language } from '../types';
import { formatRelativeTime, formatTimeShort } from '../utils/formatters';

interface ActivityLogPanelProps {
  lang: Language;
  t: Translations;
  entries: ActivityLogEntry[];
  departments: Department[];
  maxHeightClass?: string;
}

export function ActivityLogPanel({
  lang,
  t,
  entries,
  departments,
  maxHeightClass = 'max-h-[540px]',
}: ActivityLogPanelProps) {
  const deptMap = new Map(departments.map((d) => [d.id, d]));
  const TransitionArrow = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <section className="bg-white dark:bg-[#111A2B] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs dark:shadow-none transition-colors duration-200">
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" aria-hidden="true" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {t.activityLogTitle}
          </h2>
        </div>
        <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
          {entries.length}
        </span>
      </div>

      {entries.length === 0 ? (
        <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
          {t.noActivityMessage}
        </div>
      ) : (
        <div
          className={`divide-y divide-slate-200 dark:divide-slate-800/80 overflow-y-auto ${maxHeightClass}`}
        >
          {entries.map((entry) => {
            const dept = deptMap.get(entry.departmentId);
            const deptLabel = dept ? (lang === 'ar' ? dept.nameAr : dept.nameEn) : entry.departmentId;

            return (
              <div
                key={entry.id}
                className="px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-900 dark:text-slate-100 min-w-0">
                    <span className="font-mono-tabular font-semibold">{entry.bedId}</span>
                    <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-slate-600 dark:text-slate-300 truncate">{deptLabel}</span>
                  </div>
                  <span
                    className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0"
                    title={formatTimeShort(entry.timestamp, lang)}
                  >
                    {formatRelativeTime(entry.timestamp, lang)}
                  </span>
                </div>

                {entry.kind === 'bed_added' ||
                (entry.actionEn &&
                  !entry.actionEn.includes('→') &&
                  !entry.actionEn.includes('->')) ? (
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-300 font-medium mb-1">
                    <span>
                      {lang === 'ar'
                        ? entry.actionAr || entry.actionEn
                        : entry.actionEn || entry.actionAr}
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 mb-1">
                    <span className="text-slate-500 dark:text-slate-400">
                      {getStatusLabel(entry.fromStatus, lang)}
                    </span>
                    <TransitionArrow
                      className="w-3 h-3 text-slate-400 dark:text-slate-500 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {getStatusLabel(entry.toStatus, lang)}
                    </span>
                    {entry.caseId && (
                      <>
                        <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono-tabular text-sky-700 dark:text-sky-300 font-medium">
                          {entry.caseId}
                        </span>
                      </>
                    )}
                  </div>
                )}

                <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <span>{t.transitionBy}</span>
                  <span className="font-mono-tabular font-medium text-slate-700 dark:text-slate-300">
                    {entry.operatorId}
                  </span>
                  <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono-tabular">{formatTimeShort(entry.timestamp, lang)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
