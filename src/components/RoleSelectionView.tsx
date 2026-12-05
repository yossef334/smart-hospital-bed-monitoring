import { ArrowLeft, ArrowRight, ClipboardList, LayoutDashboard } from 'lucide-react';
import { Translations } from '../i18n';
import { Language, UserRole } from '../types';

interface RoleSelectionViewProps {
  lang: Language;
  t: Translations;
  onSelectRole: (role: UserRole) => void;
}

export function RoleSelectionView({ lang, t, onSelectRole }: RoleSelectionViewProps) {
  const DirectionArrow = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <main className="w-full px-6 lg:px-10 py-12 lg:py-20">
      <div className="max-w-5xl mx-auto">
        <div className="mb-10">
          <p className="text-xs font-semibold text-teal-700 dark:text-teal-400 mb-2">
            {t.step1Label}
          </p>
          <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance mb-3">
            {t.selectRoleHeading}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
            {t.selectRoleSubheading}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Nurse Role Card */}
          <button
            type="button"
            onClick={() => onSelectRole('nurse')}
            className="group text-start bg-white dark:bg-[#111A2B] border border-slate-200 dark:border-slate-800 hover:border-teal-500 dark:hover:border-teal-500/80 hover:bg-slate-50/80 dark:hover:bg-[#142036] rounded-xl p-8 flex flex-col justify-between shadow-xs dark:shadow-none transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-500"
          >
            <div>
              <div className="w-11 h-11 rounded-lg bg-teal-50 dark:bg-teal-950/90 border border-teal-200 dark:border-teal-700/60 text-teal-700 dark:text-teal-300 flex items-center justify-center mb-6">
                <ClipboardList className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50 mb-2.5">
                {t.nurseRoleTitle}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                {t.nurseRoleDesc}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-8">{t.nurseRoleSubline}</p>
            </div>

            <div className="pt-5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-sm font-semibold text-teal-700 group-hover:text-teal-600 dark:text-teal-400 dark:group-hover:text-teal-300">
              <span>{t.nurseRoleAction}</span>
              <DirectionArrow
                className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
            </div>
          </button>

          {/* Hospital Staff Role Card */}
          <button
            type="button"
            onClick={() => onSelectRole('staff')}
            className="group text-start bg-white dark:bg-[#111A2B] border border-slate-200 dark:border-slate-800 hover:border-teal-500 dark:hover:border-teal-500/80 hover:bg-slate-50/80 dark:hover:bg-[#142036] rounded-xl p-8 flex flex-col justify-between shadow-xs dark:shadow-none transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-500"
          >
            <div>
              <div className="w-11 h-11 rounded-lg bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center mb-6">
                <LayoutDashboard className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50 mb-2.5">
                {t.staffRoleTitle}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                {t.staffRoleDesc}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-8">{t.staffRoleSubline}</p>
            </div>

            <div className="pt-5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-sm font-semibold text-slate-800 group-hover:text-teal-700 dark:text-slate-100 dark:group-hover:text-teal-300">
              <span>{t.staffRoleAction}</span>
              <DirectionArrow
                className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
            </div>
          </button>
        </div>
      </div>
    </main>
  );
}
