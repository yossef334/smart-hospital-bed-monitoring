import { BedDouble, CheckCircle2, RefreshCw } from 'lucide-react';
import { getStatusLabel } from '../i18n';
import { BedStatus, Language } from '../types';

interface StatusIndicatorProps {
  status: BedStatus;
  lang: Language;
  compact?: boolean;
}

export function StatusIndicator({ status, lang, compact = false }: StatusIndicatorProps) {
  const label = getStatusLabel(status, lang);

  if (status === 'available') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-700/60 rounded-md whitespace-nowrap shrink-0 ${
          compact ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
        }`}
      >
        <CheckCircle2
          className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0"
          aria-hidden="true"
        />
        <span>{label}</span>
      </span>
    );
  }

  if (status === 'occupied') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-medium text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/70 border border-sky-200 dark:border-sky-700/60 rounded-md whitespace-nowrap shrink-0 ${
          compact ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
        }`}
      >
        <BedDouble
          className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0"
          aria-hidden="true"
        />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-700/60 rounded-md whitespace-nowrap shrink-0 ${
        compact ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <RefreshCw
        className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0"
        aria-hidden="true"
      />
      <span>{label}</span>
    </span>
  );
}
