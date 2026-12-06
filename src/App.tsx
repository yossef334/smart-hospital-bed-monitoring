import { AlertCircle, RefreshCw } from 'lucide-react';
import { NurseWorkspace } from './components/NurseWorkspace';
import { OfflineIndicator } from './components/OfflineIndicator';
import { RoleSelectionView } from './components/RoleSelectionView';
import { SignInView } from './components/SignInView';
import { StaffDashboard } from './components/StaffDashboard';
import { TopBar } from './components/TopBar';
import { useHospitalStore } from './hooks/useHospitalStore';

export default function App() {
  const {
    lang,
    toggleLang,
    theme,
    toggleTheme,
    t,
    selectedRole,
    selectRole,
    clearSelectedRole,
    session,
    isVerifyingSession,
    signIn,
    logOut,
    departments,
    beds,
    activityLog,
    alerts,
    isLoadingData,
    dataError,
    actionError,
    clearActionError,
    pendingQueueCount,
    isSyncingOffline,
    lastSyncedCount,
    retryLoadData,
    updateBedStatus,
    addBeds,
    markAlertRead,
    markAllAlertsRead,
  } = useHospitalStore();

  return (
    <div className="min-h-screen w-full bg-slate-50 text-slate-900 dark:bg-[#090F1A] dark:text-slate-100 flex flex-col transition-colors duration-200">
      <TopBar
        lang={lang}
        onToggleLang={toggleLang}
        theme={theme}
        onToggleTheme={toggleTheme}
        t={t}
        session={session}
        onLogOut={logOut}
      />

      {isVerifyingSession ? (
        <main className="w-full px-6 lg:px-10 py-16 flex items-center justify-center">
          <div className="bg-white dark:bg-[#111A2B] border border-slate-200 dark:border-slate-800 rounded-xl px-6 py-5 flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300 shadow-xs dark:shadow-none">
            <RefreshCw className="w-4 h-4 text-teal-600 dark:text-teal-400 animate-spin shrink-0" aria-hidden="true" />
            <span>{t.signingInButton}</span>
          </div>
        </main>
      ) : (
        <>
          {/* Strict Role-Separated Routing */}
          {!session && !selectedRole && (
            <RoleSelectionView lang={lang} t={t} onSelectRole={selectRole} />
          )}

          {!session && selectedRole && (
            <SignInView
              lang={lang}
              t={t}
              role={selectedRole}
              onBack={clearSelectedRole}
              onSignIn={signIn}
            />
          )}

          {session && isLoadingData && beds.length === 0 && !dataError && (
            <main className="w-full px-6 lg:px-10 py-16 flex items-center justify-center">
              <div className="bg-white dark:bg-[#111A2B] border border-slate-200 dark:border-slate-800 rounded-xl px-6 py-5 flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300 shadow-xs dark:shadow-none">
                <RefreshCw className="w-4 h-4 text-teal-600 dark:text-teal-400 animate-spin shrink-0" aria-hidden="true" />
                <span>{t.loadingHospitalData}</span>
              </div>
            </main>
          )}

          {session && dataError && beds.length === 0 && (
            <main className="w-full px-6 lg:px-10 py-12">
              <div
                role="alert"
                className="max-w-2xl mx-auto bg-red-50 dark:bg-red-950/50 border border-red-300 dark:border-red-700/60 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="text-sm text-red-800 dark:text-red-100 leading-relaxed">{dataError}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void retryLoadData()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 dark:bg-red-700 dark:hover:bg-red-600 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.retryButton}</span>
                </button>
              </div>
            </main>
          )}

          {session && session.role === 'nurse' && (beds.length > 0 || (!isLoadingData && !dataError)) && (
            <NurseWorkspace
              lang={lang}
              t={t}
              departments={departments}
              beds={beds}
              activityLog={activityLog}
              errorMessage={dataError || actionError}
              onRetry={dataError ? retryLoadData : undefined}
              onDismissError={actionError ? clearActionError : undefined}
              onUpdateBedStatus={updateBedStatus}
            />
          )}

          {session && session.role === 'staff' && (beds.length > 0 || (!isLoadingData && !dataError)) && (
            <StaffDashboard
              lang={lang}
              t={t}
              departments={departments}
              beds={beds}
              alerts={alerts}
              activityLog={activityLog}
              errorMessage={dataError || actionError}
              onRetry={dataError ? retryLoadData : undefined}
              onDismissError={actionError ? clearActionError : undefined}
              onMarkAlertRead={markAlertRead}
              onMarkAllAlertsRead={markAllAlertsRead}
              onAddBeds={addBeds}
            />
          )}
        </>
      )}

      <OfflineIndicator
        t={t}
        pendingCount={pendingQueueCount}
        isSyncing={isSyncingOffline}
        lastSyncedCount={lastSyncedCount}
      />
    </div>
  );
}
