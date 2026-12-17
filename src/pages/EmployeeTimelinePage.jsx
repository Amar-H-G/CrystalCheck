import { useMemo, useState } from 'react';
import {
  Award,
  TrendingUp,
  TrendingDown,
  CalendarCheck,
  ArrowUpDown,
  Mail,
} from 'lucide-react';
import { ScoreBadge } from '../components/ScoreBadge';
import { EmployeeTrendSummary } from '../components/EmployeeTrendSummary';
import { GrowthActionPlanCard } from '../components/GrowthActionPlanCard';
import { TimelineCard } from '../components/TimelineCard';
import { computeEmployeeSummary, getInitials } from '../utils/scoreUtils';
import { sortReviewsAsc, sortReviewsDesc, formatMonthShort } from '../utils/dateUtils';

/**
 * Employee Personal Timeline & Growth Workspace:
 * - Profile header with demo employee selector
 * - Key score & trend KPIs
 * - Visual dimension averages + month-over-month bar chart
 * - AI-generated Growth & Action Plan
 * - Chronological review timeline
 */
export function EmployeeTimelinePage({
  employees,
  activeEmployee,
  onSelectEmployee,
  reviews,
  aiInsights,
}) {
  const [sortOrder, setSortOrder] = useState('desc');

  const employeeReviews = useMemo(
    () => reviews.filter((r) => r.employee_id === activeEmployee.id),
    [reviews, activeEmployee.id]
  );

  const chronologicalAsc = useMemo(
    () => sortReviewsAsc(employeeReviews),
    [employeeReviews]
  );

  const sortedForTimeline = useMemo(
    () => (sortOrder === 'desc' ? sortReviewsDesc(employeeReviews) : chronologicalAsc),
    [employeeReviews, chronologicalAsc, sortOrder]
  );

  const summary = useMemo(
    () => computeEmployeeSummary(employeeReviews),
    [employeeReviews]
  );

  return (
    <div className="space-y-6">
      {/* Employee Profile Banner */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-card">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-bold text-white shadow-sm"
              style={{ backgroundColor: activeEmployee.avatarColor }}
            >
              {getInitials(activeEmployee.name)}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 truncate">
                  {activeEmployee.name}
                </h1>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  {activeEmployee.department}
                </span>
              </div>
              <p className="text-sm text-slate-600 truncate">{activeEmployee.role}</p>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Mail className="h-3 w-3" />
                  {activeEmployee.email}
                </span>
                <span>Joined {formatMonthShort(activeEmployee.joinedMonth)}</span>
              </div>
            </div>
          </div>

          {/* Demo Employee Switcher */}
          <div className="w-full md:w-72 shrink-0">
            <label
              htmlFor="employee-page-switcher"
              className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1"
            >
              Viewing Timeline (Demo Switcher)
            </label>
            <select
              id="employee-page-switcher"
              value={activeEmployee.id}
              onChange={(e) => onSelectEmployee(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-medium text-slate-800 focus:border-crystal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-crystal-500/20"
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} — {emp.role}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Personal Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-card">
          <span className="text-xs font-medium text-slate-500">Overall Average</span>
          <div className="mt-2 flex items-center gap-2">
            {summary.totalReviews > 0 ? (
              <ScoreBadge score={summary.overallAvg} showDescriptor />
            ) : (
              <span className="text-lg font-bold text-slate-400">—</span>
            )}
          </div>
          <p className="mt-1.5 text-[11px] text-slate-400">Across all logged months</p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Month-over-Month</span>
            {summary.trendDelta >= 0 ? (
              <TrendingUp className="h-4 w-4 text-emerald-600" />
            ) : (
              <TrendingDown className="h-4 w-4 text-amber-600" />
            )}
          </div>
          <div
            className={`mt-2 text-2xl font-bold tabular-nums ${
              summary.trendDelta > 0
                ? 'text-emerald-700'
                : summary.trendDelta < 0
                ? 'text-amber-700'
                : 'text-slate-800'
            }`}
          >
            {summary.totalReviews < 2
              ? 'Baseline'
              : summary.trendDelta > 0
              ? `+${summary.trendDelta}`
              : summary.trendDelta === 0
              ? 'Steady'
              : summary.trendDelta}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">Latest vs. prior check-in</p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Strongest Area</span>
            <Award className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 text-base sm:text-lg font-bold text-slate-900 truncate">
            {summary.strongestDimension ? summary.strongestDimension.label : '—'}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">
            {summary.strongestDimension
              ? `${summary.strongestDimension.value.toFixed(1)}/5.0 average`
              : 'No scores yet'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Check-Ins Logged</span>
            <CalendarCheck className="h-4 w-4 text-crystal-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {summary.totalReviews}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">
            {summary.latestReview
              ? `Latest: ${formatMonthShort(summary.latestReview.review_month)}`
              : 'Awaiting first review'}
          </p>
        </div>
      </div>

      {/* Visual Charts */}
      <EmployeeTrendSummary
        chronologicalReviews={chronologicalAsc}
        summary={summary}
      />

      {/* AI Feature 2: Employee Growth & Action Plan */}
      <GrowthActionPlanCard
        employeeName={activeEmployee.name}
        plan={aiInsights.growthPlan}
        loading={aiInsights.growthLoading}
        error={aiInsights.growthError}
        usedFallback={aiInsights.growthUsedFallback}
        groqConfigured={aiInsights.groqConfigured}
        hasReviews={employeeReviews.length > 0}
        onRefresh={aiInsights.refreshGrowthPlan}
      />

      {/* Chronological Timeline Section */}
      <section className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Monthly Check-In History
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Scores and feedback from your monthly 1:1 check-ins.
            </p>
          </div>

          {employeeReviews.length > 1 && (
            <button
              type="button"
              onClick={() =>
                setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition-colors"
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              {sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}
            </button>
          )}
        </div>

        {sortedForTimeline.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="text-sm font-semibold text-slate-700">
              No monthly check-ins recorded yet for {activeEmployee.name}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Switch to Manager View to log their first monthly review.
            </p>
          </div>
        ) : (
          <div>
            {sortedForTimeline.map((review) => {
              const ascIndex = chronologicalAsc.findIndex(
                (r) => r.review_month === review.review_month
              );
              const previousReview =
                ascIndex > 0 ? chronologicalAsc[ascIndex - 1] : null;
              const isLatest =
                summary.latestReview?.review_month === review.review_month;

              return (
                <TimelineCard
                  key={review.id || review.review_month}
                  review={review}
                  previousReview={previousReview}
                  isLatest={isLatest}
                />
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
