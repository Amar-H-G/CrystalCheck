import { TrendingUp, TrendingDown, Minus, Sparkles } from 'lucide-react';
import { ScoreBadge } from './ScoreBadge';
import { computeReviewAverage } from '../utils/scoreUtils';
import { formatMonthLong, formatDisplayDate } from '../utils/dateUtils';

/**
 * Single chronological monthly check-in card for the Employee Timeline.
 */
export function TimelineCard({ review, previousReview, isLatest }) {
  const avg = computeReviewAverage(review);
  const prevAvg = previousReview ? computeReviewAverage(previousReview) : null;
  const delta = prevAvg !== null ? Number((avg - prevAvg).toFixed(1)) : null;

  const dimensions = [
    { label: 'Output Quality', value: review.output_quality },
    { label: 'Attendance', value: review.attendance },
    { label: 'Teamwork', value: review.teamwork },
  ];

  return (
    <div className="relative pl-6 sm:pl-8 pb-6 last:pb-0">
      {/* Vertical timeline spine */}
      <div
        className="absolute left-[7px] top-2 bottom-0 w-px bg-slate-200"
        aria-hidden="true"
      />
      <div
        className={`absolute left-0 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-white shadow-sm ${
          isLatest ? 'bg-crystal-600 ring-4 ring-crystal-100' : 'bg-slate-400'
        }`}
        aria-hidden="true"
      />

      <article className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                {formatMonthLong(review.review_month)}
              </h3>
              {isLatest && (
                <span className="rounded-full bg-crystal-50 border border-crystal-200 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-crystal-700">
                  Latest
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Reviewed by {review.reviewer_name || 'Maya Lin (Manager)'} ·{' '}
              {formatDisplayDate(review.created_at)}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {delta !== null && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums ${
                  delta > 0
                    ? 'bg-emerald-50 text-emerald-700'
                    : delta < 0
                    ? 'bg-amber-50 text-amber-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {delta > 0 ? (
                  <TrendingUp className="h-3 w-3" />
                ) : delta < 0 ? (
                  <TrendingDown className="h-3 w-3" />
                ) : (
                  <Minus className="h-3 w-3" />
                )}
                {delta > 0 ? `+${delta}` : delta === 0 ? 'Steady' : delta}
              </span>
            )}
            <ScoreBadge score={avg} showDescriptor />
          </div>
        </div>

        {/* 3 Dimension Pills */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
          {dimensions.map((dim) => (
            <div
              key={dim.label}
              className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2"
            >
              <span className="text-xs font-medium text-slate-600">{dim.label}</span>
              <ScoreBadge score={dim.value} size="sm" />
            </div>
          ))}
        </div>

        {/* Manager Feedback Comment */}
        <div className="mt-4 rounded-xl bg-slate-50/60 border border-slate-100 p-3.5">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Manager Feedback
            </span>
            {review.ai_polished_comment && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600">
                <Sparkles className="h-3 w-3" />
                AI-Assisted Clarity
              </span>
            )}
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">{review.comment}</p>
        </div>
      </article>
    </div>
  );
}
