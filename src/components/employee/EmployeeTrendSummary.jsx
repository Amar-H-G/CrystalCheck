import {
  formatMonthShort,
  getPreviousMonthsWindow,
} from '../../utils/common/dateUtils';
import {
  computeReviewAverage,
  getScoreTone,
  SCORE_DIMENSIONS,
} from '../../utils/reviews/scoreUtils';

/**
 * Lightweight, zero-dependency visual trend bar chart + dimension averages
 * tailored for clean rendering across 375px mobile and 1280px+ desktop.
 * Always displays a 5-month trajectory window ending at the latest review month.
 */
export function EmployeeTrendSummary({ chronologicalReviews, summary }) {
  if (!chronologicalReviews.length) return null;

  const dimensionAverages = [
    { ...SCORE_DIMENSIONS[0], avg: summary.avgOutput },
    { ...SCORE_DIMENSIONS[1], avg: summary.avgAttendance },
    { ...SCORE_DIMENSIONS[2], avg: summary.avgTeamwork },
  ];

  const latestMonth =
    chronologicalReviews[chronologicalReviews.length - 1]?.review_month;
  const fiveMonthWindow = getPreviousMonthsWindow(latestMonth, 5);
  const reviewByMonth = Object.fromEntries(
    chronologicalReviews.map((rev) => [rev.review_month, rev])
  );

  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
      <div className="saas-card p-5 flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Average Across Dimensions
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Cumulative 1–5 ratings across {summary.totalReviews} monthly{' '}
            {summary.totalReviews === 1 ? 'check-in' : 'check-ins'}.
          </p>
        </div>

        <div className="space-y-3.5 my-auto">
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

      <div className="saas-card p-5 flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Monthly Score Trajectory
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Previous 5 months overall averages (out of 5.0).
          </p>
        </div>

        <div className="flex items-end gap-2 sm:gap-3 h-40 pt-4 px-1">
          {fiveMonthWindow.map((ym) => {
            const rev = reviewByMonth[ym] || null;
            const monthLabel = formatMonthShort(ym);
            const shortMonth = monthLabel.split(' ')[0];

            if (!rev) {
              return (
                <div
                  key={ym}
                  className="flex flex-1 flex-col items-center justify-end h-full min-w-0"
                  title={`${monthLabel}: No check-in logged`}
                >
                  <span className="text-xs font-medium tabular-nums text-slate-300 mb-1.5">
                    —
                  </span>
                  <div className="w-full max-w-[44px] flex-1 flex items-end">
                    <div className="w-full h-4 rounded-t-lg border border-dashed border-slate-200 bg-slate-50/80" />
                  </div>
                  <span className="mt-2 text-[11px] font-medium text-slate-400 truncate max-w-full">
                    {shortMonth}
                  </span>
                </div>
              );
            }

            const avg = computeReviewAverage(rev);
            const heightPct = Math.max(16, Math.round((avg / 5) * 100));
            const tone = getScoreTone(avg);

            return (
              <div
                key={ym}
                className="flex flex-1 flex-col items-center justify-end h-full min-w-0"
              >
                <span className="text-xs font-bold tabular-nums text-slate-700 mb-1.5">
                  {avg.toFixed(1)}
                </span>
                <div className="w-full max-w-[44px] flex-1 flex items-end">
                  <div
                    className={`w-full rounded-t-lg transition-all duration-500 ${tone.bar}`}
                    style={{ height: `${heightPct}%` }}
                    title={`${monthLabel}: ${avg.toFixed(1)}/5`}
                  />
                </div>
                <span className="mt-2 text-[11px] font-semibold text-slate-600 truncate max-w-full">
                  {shortMonth}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
