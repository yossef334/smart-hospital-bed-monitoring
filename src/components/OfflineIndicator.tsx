import { CheckCircle2, RefreshCw, WifiOff } from 'lucide-react';
import { Translations } from '../i18n';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface OfflineIndicatorProps {
  t: Translations;
  pendingCount: number;
  isSyncing: boolean;
  lastSyncedCount: number;
}

export function OfflineIndicator({
  t,
  pendingCount,
  isSyncing,
  lastSyncedCount,
}: OfflineIndicatorProps) {
  const isOnline = useOnlineStatus();

  if (!isOnline) {
    const queuedLabel =
      pendingCount > 0
        ? ` · ${t.offlineQueuedSuffix.replace('{count}', String(pendingCount))}`
        : '';

    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-4 start-4 z-50 flex items-center gap-2 rounded-lg bg-amber-600/95 dark:bg-amber-600 text-white px-3.5 py-2 text-xs font-medium shadow-lg border border-amber-500 backdrop-blur-xs max-w-[calc(100vw-2rem)]"
      >
        <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>
          {t.offlineNotice}
          {queuedLabel}
        </span>
      </div>
    );
  }

  if (isSyncing) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-4 start-4 z-50 flex items-center gap-2 rounded-lg bg-teal-600 text-white px-3.5 py-2 text-xs font-medium shadow-lg border border-teal-500 max-w-[calc(100vw-2rem)]"
      >
        <RefreshCw className="w-3.5 h-3.5 shrink-0 animate-spin" aria-hidden="true" />
        <span>
          {t.offlineSyncingNotice.replace('{count}', String(Math.max(1, pendingCount)))}
        </span>
      </div>
    );
  }

  if (lastSyncedCount > 0) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-4 start-4 z-50 flex items-center gap-2 rounded-lg bg-emerald-600 text-white px-3.5 py-2 text-xs font-medium shadow-lg border border-emerald-500 max-w-[calc(100vw-2rem)]"
      >
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{t.offlineSyncedNotice.replace('{count}', String(lastSyncedCount))}</span>
      </div>
    );
  }

  return null;
}
