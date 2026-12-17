import { AlertCircle, RefreshCw } from 'lucide-react';
import { Navbar } from '../components/common/Navbar';
import { SeedDataBanner } from '../components/common/SeedDataBanner';
import { ManagerDashboardPage } from '../pages/manager/ManagerDashboardPage';
import { EmployeeTimelinePage } from '../pages/employee/EmployeeTimelinePage';
import { isGroqConfigured } from '../services/ai/groqClient';

/**
 * Authenticated workspace shell handling navigation, data banners, loading states,
 * and role-based page rendering (Manager vs. Employee).
 */
export function AppShell({ auth, employeesHook, reviewsHook }) {
  const {
    role,
    managerProfile,
    activeEmployee,
    switchRole,
    selectEmployee,
    signOut,
  } = auth;

  const { employees, departments } = employeesHook;
  const {
    reviews,
    loading,
    error,
    dataSource,
    isSupabaseConfigured,
    isSeeding,
    refreshReviews,
    submitReview,
    seedDemoData,
    resetLocalData,
  } = reviewsHook;

  const groqConfigured = isGroqConfigured();

  const handleOpenEmployeeTimeline = (employeeId) => {
    selectEmployee(employeeId);
    switchRole('employee');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar
        role={role}
        managerProfile={managerProfile}
        employees={employees}
        activeEmployee={activeEmployee}
        onSwitchRole={switchRole}
        onSelectEmployee={selectEmployee}
        onSignOut={signOut}
        dataSource={dataSource}
        groqConfigured={groqConfigured}
      />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <SeedDataBanner
          isSupabaseConfigured={isSupabaseConfigured}
          reviewsCount={reviews.length}
          isSeeding={isSeeding}
          onSeedCloud={seedDemoData}
          onResetLocal={resetLocalData}
        />

        {error && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={refreshReviews}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100/50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-24 rounded-2xl bg-slate-200/70" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 h-96 rounded-2xl bg-slate-200/70" />
              <div className="lg:col-span-7 h-96 rounded-2xl bg-slate-200/70" />
            </div>
          </div>
        ) : role === 'manager' ? (
          <ManagerDashboardPage
            managerProfile={managerProfile}
            employees={employees}
            departments={departments}
            reviews={reviews}
            onSubmitReview={submitReview}
            onOpenEmployeeTimeline={handleOpenEmployeeTimeline}
          />
        ) : (
          <EmployeeTimelinePage
            employees={employees}
            activeEmployee={activeEmployee}
            onSelectEmployee={selectEmployee}
            reviews={reviews}
          />
        )}
      </main>
    </div>
  );
}
