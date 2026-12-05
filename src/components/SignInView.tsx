import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
} from 'lucide-react';
import { Translations } from '../i18n';
import { Language, SignInResult, UserRole } from '../types';

interface SignInViewProps {
  lang: Language;
  t: Translations;
  role: UserRole;
  onBack: () => void;
  onSignIn: (role: UserRole, operatorId: string, accessCode: string) => Promise<SignInResult>;
}

export function SignInView({
  lang,
  t,
  role,
  onBack,
  onSignIn,
}: SignInViewProps) {
  const [operatorId, setOperatorId] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const BackArrow = lang === 'ar' ? ArrowRight : ArrowLeft;

  const clearError = () => {
    if (error) setError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setError('');
    setIsSubmitting(true);
    try {
      const res = await onSignIn(role, operatorId, accessCode);
      if (!res.success) {
        setError(res.error ?? t.errorInvalidCredentials);
      }
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      setError(
        lang === 'ar'
          ? `تعذّر الاتصال بقاعدة البيانات: ${detail}`
          : `Database connection error: ${detail}`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="w-full px-6 lg:px-10 py-10 lg:py-16">
      <div className="max-w-lg mx-auto">
        <div className="mb-8 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 dark:text-slate-200 dark:hover:text-white bg-white hover:bg-slate-100 dark:bg-[#111A2B] dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <BackArrow className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.backToRoleSelection}</span>
          </button>

          <span className="text-xs font-semibold text-teal-700 dark:text-teal-400">
            {t.step2Label}
          </span>
        </div>

        <section className="bg-white dark:bg-[#111A2B] border border-slate-200 dark:border-slate-800 rounded-xl p-7 lg:p-8 shadow-xs dark:shadow-none transition-colors duration-200">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight mb-2">
              {role === 'nurse' ? t.signInTitleNurse : t.signInTitleStaff}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.signInSubtitle}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="operator-id-input"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.operatorIdLabel}
              </label>
              <input
                id="operator-id-input"
                type="text"
                autoComplete="username"
                value={operatorId}
                disabled={isSubmitting}
                onChange={(e) => {
                  setOperatorId(e.target.value);
                  clearError();
                }}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-[#0B1220] border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="access-code-input"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.accessCodeLabel}
              </label>
              <div className="relative">
                <input
                  id="access-code-input"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={accessCode}
                  disabled={isSubmitting}
                  onChange={(e) => {
                    setAccessCode(e.target.value);
                    clearError();
                  }}
                  className="w-full ps-3.5 pe-11 py-2.5 text-sm font-mono-tabular bg-slate-50 dark:bg-[#0B1220] border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  disabled={isSubmitting}
                  aria-label={showPassword ? t.hidePasswordLabel : t.showPasswordLabel}
                  aria-pressed={showPassword}
                  title={showPassword ? t.hidePasswordLabel : t.showPasswordLabel}
                  className="absolute inset-y-0 end-0 px-3 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 transition-colors cursor-pointer disabled:opacity-60 focus:outline-none focus-visible:text-teal-600 dark:focus-visible:text-teal-400"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                aria-live="assertive"
                className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/80 border border-red-300 dark:border-red-500/80 text-red-800 dark:text-red-100 text-sm font-medium flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="break-words">{error}</span>
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full px-5 py-2.5 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-500 disabled:opacity-60 rounded-lg transition-colors duration-150 cursor-pointer flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 shrink-0 animate-spin" aria-hidden="true" />
                ) : (
                  <KeyRound className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{isSubmitting ? t.signingInButton : t.signInButton}</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
