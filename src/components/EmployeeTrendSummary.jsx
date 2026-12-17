import { formatMonthShort } from '../utils/dateUtils';
import { computeReviewAverage, getScoreTone, SCORE_DIMENSIONS } from '../utils/scoreUtils';

/**
 * Lightweight, zero-dependency visual trend bar chart + dimension averages
 * tailored for clean rendering across 375px mobile and 1280px+ desktop.
 */
export function EmployeeTrendSummary({ chronologicalReviews, summary }) {
  if (!chronologicalReviews.length) return null;

  const dimensionAverages = [
    { ...SCORE_DIMENSIONS[0], avg: summary.avgOutput },
    { ...SCORE_DIMENSIONS[1], avg: summary.avgAttendance },
    { ...SCORE_DIMENSIONS[2], avg: summary.avgTeamwork },
  ];

  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Dimension Breakdown */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card">
        <h3 className="text-sm font-bold text-slate-900">
          Average Across Dimensions
        </h3>
        <p className="text-xs text-slate-500 mt-0.5 mb-4">
          Cumulative 1–5 ratings across {summary.totalReviews} monthly{' '}
          {summary.totalReviews === 1 ? 'check-in' : 'check-ins'}.
        </p>

        <div className="space-y-3.5">
          {dimensionAverages.map((dim) => {
            const pct = Math.min(100, Math.max(0, (dim.avg / 5) * 100));
            const tone = getScoreTone(dim.avg);
            return (
              <div key={dim.key}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-700">{dim.label}</span>
                  <span className={`font-bold tabular-nums ${tone.text}`}>
                    {dim.avg.toFixed(1)} / 5.0
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${tone.bar}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Month-over-Month Trajectory */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card">
        <h3 className="text-sm font-bold text-slate-900">
          Monthly Score Trajectory
        </h3>
        <p className="text-xs text-slate-500 mt-0.5 mb-4">
          Chronological overall averages (out of 5.0).
        </p>

        <div className="flex items-end gap-2 sm:gap-3 h-36 pt-4 px-1">
          {chronologicalReviews.slice(-6).map((rev) => {
            const avg = computeReviewAverage(rev);
            const heightPct = Math.max(14, Math.round((avg / 5) * 100));
            const tone = getScoreTone(avg);

            return (
              <div
                key={rev.id || rev.review_month}
                className="flex flex-1 flex-col items-center justify-end h-full min-w-0"
              >
                <span className="text-xs font-bold tabular-nums text-slate-700 mb-1.5">
                  {avg.toFixed(1)}
                </span>
                <div className="w-full max-w-[44px] flex-1 flex items-end">
                  <div
                    className={`w-full rounded-t-lg transition-all duration-500 ${tone.bar}`}
                    style={{ height: `${heightPct}%` }}
                    title={`${formatMonthShort(rev.review_month)}: ${avg}/5`}
                  />
                </div>
                <span className="mt-2 text-[11px] font-medium text-slate-500 truncate max-w-full">
                  {formatMonthShort(rev.review_month).split(' ')[0]}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
