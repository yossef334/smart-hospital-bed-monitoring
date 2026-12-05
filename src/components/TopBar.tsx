import { Globe, LogOut, Moon, RotateCcw, Sun } from 'lucide-react';
import { getRoleLabel, Translations } from '../i18n';
import { ActiveSession, Language, ThemeMode } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface TopBarProps {
  lang: Language;
  onToggleLang: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  t: Translations;
  session: ActiveSession | null;
  onLogOut: () => void;
  onResetData?: () => void;
}

export function TopBar({
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  t,
  session,
  onLogOut,
  onResetData,
}: TopBarProps) {
  const isDark = theme === 'dark';

  return (
    <header className="w-full bg-white dark:bg-[#0F172A] border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 transition-colors duration-200">
      <div className="w-full px-3 sm:px-6 lg:px-10 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-6 overflow-x-hidden">
        {/* Brand Zone */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center shrink-0">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              className="w-3.5 h-3.5 sm:w-4 sm:h-4"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" strokeLinecap="round" />
            </svg>
          </div>
          <span className="text-sm sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 truncate min-w-0">
            {t.appName}
          </span>
        </div>

        {/* Right Controls Zone */}
        <div className="flex items-center gap-1.5 sm:gap-3 lg:gap-4 shrink-0">
          {session && (
            <div className="hidden md:flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 me-1 lg:me-2">
              <span className="text-slate-500 dark:text-slate-400">{t.activeUserLabel}:</span>
              <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white">
                {session.operatorId}
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                ·
              </span>
              <span className="font-medium text-teal-700 dark:text-teal-400">
                {getRoleLabel(session.role, lang)}
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600 hidden xl:inline">
                ·
              </span>
              <span className="text-slate-500 dark:text-slate-400 hidden xl:inline">
                {lang === 'ar' ? session.unitLabelAr : session.unitLabelEn}
              </span>
            </div>
          )}

          {session && onResetData && (
            <button
              type="button"
              onClick={onResetData}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              title={t.resetData}
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.resetData}</span>
            </button>
          )}

          <PWAInstallButton t={t} />

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? t.switchToLightLabel : t.switchToDarkLabel}
            title={isDark ? t.switchToLightLabel : t.switchToDarkLabel}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium text-slate-700 hover:text-slate-900 dark:text-slate-200 dark:hover:text-white bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/70 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isDark ? (
              <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-slate-700 shrink-0" aria-hidden="true" />
            )}
            <span>{isDark ? t.themeLight : t.themeDark}</span>
          </button>

          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium text-slate-700 hover:text-slate-900 dark:text-slate-200 dark:hover:text-white bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/70 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" aria-hidden="true" />
            <span>{t.languageToggle}</span>
          </button>

          {session && (
            <button
              type="button"
              onClick={onLogOut}
              className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold text-white bg-teal-600 hover:bg-teal-500 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.logOut}</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile active user sub-bar only when signed in on narrow viewports */}
      {session && (
        <div className="md:hidden px-3 sm:px-6 py-2 bg-slate-100 dark:bg-[#0B1220] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-2 min-w-0 truncate">
            <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white truncate">
              {session.operatorId}
            </span>
            <span aria-hidden="true" className="text-slate-400 dark:text-slate-600 shrink-0">
              ·
            </span>
            <span className="font-medium text-teal-700 dark:text-teal-400 shrink-0">
              {getRoleLabel(session.role, lang)}
            </span>
          </div>
          <span className="text-slate-500 dark:text-slate-400 truncate">
            {lang === 'ar' ? session.unitLabelAr : session.unitLabelEn}
          </span>
        </div>
      )}
    </header>
  );
}
