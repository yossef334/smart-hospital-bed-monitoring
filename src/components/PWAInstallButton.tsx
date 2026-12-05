import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { Translations } from '../i18n';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  t: Translations;
}

export function PWAInstallButton({ t }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        aria-label={t.installApp}
        title={t.installApp}
        className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium text-teal-700 hover:text-teal-900 dark:text-teal-300 dark:hover:text-white bg-teal-50 hover:bg-teal-100 dark:bg-teal-950/60 dark:hover:bg-teal-900/70 border border-teal-200 dark:border-teal-800/80 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">{t.installApp}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label={t.installOnIOS}
          title={t.installOnIOS}
          className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium text-teal-700 hover:text-teal-900 dark:text-teal-300 dark:hover:text-white bg-teal-50 hover:bg-teal-100 dark:bg-teal-950/60 dark:hover:bg-teal-900/70 border border-teal-200 dark:border-teal-800/80 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">{t.installOnIOS}</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-dialog-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
          >
            <div className="w-full max-w-sm rounded-xl bg-white dark:bg-[#111A2B] border border-slate-200 dark:border-slate-800 p-5 shadow-xl">
              <div className="flex items-start justify-between gap-3">
                <h3
                  id="ios-install-dialog-title"
                  className="text-base font-bold text-slate-900 dark:text-slate-50"
                >
                  {t.iosInstallTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={t.closeButton}
                  className="p-1 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <ol className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300 list-decimal list-inside">
                <li className="leading-relaxed">
                  <span>{t.iosInstallStep1}</span>{' '}
                  <Share className="inline w-3.5 h-3.5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                </li>
                <li className="leading-relaxed">{t.iosInstallStep2}</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-lg bg-teal-600 hover:bg-teal-500 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                {t.closeButton}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
