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

      {/* 4-column equal-height KPI grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="saas-kpi">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Team Members</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-crystal-50 text-crystal-600">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {stats.teamSize}
          </div>
          <p className="mt-1 text-xs text-slate-400">Across 4 departments</p>
        </div>

        <div className="saas-kpi">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>{formatMonthShort(currentMonth)} Coverage</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <CheckSquare className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {stats.reviewedThisMonth}
            <span className="text-sm font-medium text-slate-400">
              /{stats.teamSize}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Check-ins logged this month
          </p>
        </div>

        <div className="saas-kpi">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Overall Team Avg</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <BarChart3 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {stats.teamAvg}
            <span className="text-sm font-medium text-slate-400"> / 5</span>
          </div>
          <p className="mt-1 text-xs text-slate-400 tabular-nums">
            Across {reviews.length} total reviews
          </p>
        </div>

        <div className="saas-kpi">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Check-In Nudges</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <HeartHandshake className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {stats.flaggedCount}
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Trends worth a 1:1 chat
          </p>
        </div>
      </div>

      {/* Balanced 6 / 6 equal-height primary workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:items-stretch">
        <div className="lg:col-span-6 flex">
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

        <div className="lg:col-span-6 lg:relative min-h-[460px]">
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
        </div>
      </div>

      {/* Full-width Team Directory below */}
      <div className="mt-6">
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
  );
}
