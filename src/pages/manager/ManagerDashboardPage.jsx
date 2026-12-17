import { useMemo, useState } from 'react';
import { Users, CheckSquare, BarChart3, HeartHandshake } from 'lucide-react';
import { ReviewForm } from '../../components/manager/ReviewForm';
import { BurnoutAlertsPanel } from '../../components/manager/BurnoutAlertsPanel';
import { TeamOverviewTable } from '../../components/manager/TeamOverviewTable';
import { computeReviewAverage } from '../../utils/reviews/scoreUtils';
import { getCurrentYearMonth, formatMonthShort } from '../../utils/common/dateUtils';
import { useBurnoutAlerts } from '../../hooks/manager/useBurnoutAlerts';

/**
 * Manager Workspace:
 * - KPI summary strip across Crystal Group's 20-person team
 * - Monthly check-in form with Groq AI feedback assistant
 * - Multi-month anomaly / burnout check-in nudges
 * - Searchable 20-person team overview directory
 */
export function ManagerDashboardPage({
  managerProfile,
  employees,
  departments,
  reviews,
  onSubmitReview,
  onOpenEmployeeTimeline,
}) {
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(
    employees[0]?.id || 'emp-01'
  );
  const currentMonth = useMemo(() => getCurrentYearMonth(), []);
  const burnoutAlerts = useBurnoutAlerts({ reviews, employees });

  const stats = useMemo(() => {
    const currentMonthReviews = reviews.filter(
      (r) => r.review_month === currentMonth
    );
    const uniqueReviewedThisMonth = new Set(
      currentMonthReviews.map((r) => r.employee_id)
    ).size;

    const avgAll =
      reviews.length > 0
        ? (
            reviews.reduce((sum, r) => sum + computeReviewAverage(r), 0) /
            reviews.length
          ).toFixed(1)
        : '—';

    return {
      teamSize: employees.length,
      reviewedThisMonth: uniqueReviewedThisMonth,
      teamAvg: avgAll,
      flaggedCount: burnoutAlerts.anomalySignals.length,
    };
  }, [
    reviews,
    employees.length,
    currentMonth,
    burnoutAlerts.anomalySignals.length,
  ]);

  const handleSelectForReview = (empId) => {
    setSelectedEmployeeId(empId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Manager Check-In Hub
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Log monthly reviews for Crystal Group’s 20-person team and spot supportive 1:1 opportunities early.
          </p>
        </div>
        <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-sm">
          Active Cycle:{' '}
          <strong className="text-slate-900">
            {formatMonthShort(currentMonth)}
          </strong>
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Team Members</span>
            <Users className="h-4 w-4 text-crystal-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {stats.teamSize}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">Across 4 departments</p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>{formatMonthShort(currentMonth)} Coverage</span>
            <CheckSquare className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {stats.reviewedThisMonth}
            <span className="text-sm font-medium text-slate-400">
              /{stats.teamSize}
            </span>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Check-ins logged this month
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Overall Team Avg</span>
            <BarChart3 className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {stats.teamAvg}
            <span className="text-sm font-medium text-slate-400"> / 5</span>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Across {reviews.length} total reviews
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Check-In Nudges</span>
            <HeartHandshake className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {stats.flaggedCount}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Trends worth a 1:1 chat
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-5">
          <ReviewForm
            employees={employees}
            reviews={reviews}
            selectedEmployeeId={selectedEmployeeId}
            onSelectEmployeeId={setSelectedEmployeeId}
            onSubmitReview={onSubmitReview}
            managerName={managerProfile.name}
            groqConfigured={burnoutAlerts.groqConfigured}
          />
        </div>

        <div className="xl:col-span-7 space-y-6">
          <BurnoutAlertsPanel
            signals={burnoutAlerts.anomalySignals}
            nudgesByEmployeeId={burnoutAlerts.nudgesByEmployeeId}
            loading={burnoutAlerts.loading}
            error={burnoutAlerts.error}
            usedFallback={burnoutAlerts.usedFallback}
            groqConfigured={burnoutAlerts.groqConfigured}
            onRunAnalysis={burnoutAlerts.runAnalysis}
            onOpenEmployeeTimeline={onOpenEmployeeTimeline}
            onSelectForReview={handleSelectForReview}
          />

          <TeamOverviewTable
            employees={employees}
            departments={departments}
            reviews={reviews}
            selectedEmployeeId={selectedEmployeeId}
            onSelectForReview={handleSelectForReview}
            onOpenTimeline={onOpenEmployeeTimeline}
          />
        </div>
      </div>
    </div>
  );
}
