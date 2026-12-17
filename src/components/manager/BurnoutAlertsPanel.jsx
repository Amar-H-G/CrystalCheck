import {
  HeartHandshake,
  RefreshCw,
  Sparkles,
  ArrowUpRight,
  MessageCircleQuestion,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { getInitials } from '../../utils/reviews/scoreUtils';

/**
 * AI Feature 3: Anomaly / Burnout Alert Panel (Manager View)
 * Combines deterministic multi-month trend detection with Groq AI synthesis
 * to surface empathetic, non-alarmist 1:1 check-in nudges.
 */
export function BurnoutAlertsPanel({
  signals,
  nudgesByEmployeeId,
  loading,
  error,
  usedFallback,
  groqConfigured,
  onRunAnalysis,
  onOpenEmployeeTimeline,
  onSelectForReview,
}) {
  return (
    <section className="saas-card p-5 sm:p-6 flex flex-col lg:absolute lg:inset-0">
      <div className="shrink-0 flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 mb-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 border border-amber-200/70 text-amber-700">
            <HeartHandshake className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Supportive Check-In Nudges
              </h2>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 tabular-nums">
                {signals.length} {signals.length === 1 ? 'person' : 'people'} flagged
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Multi-month trend signals &amp; AI-guided 1:1 prompts for workload balance and early burnout support.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={onRunAnalysis}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60 transition-colors"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          {loading
            ? 'Analyzing…'
            : groqConfigured
            ? 'Refresh AI Nudges'
            : 'Re-Scan Trends'}
        </button>
      </div>

      {error && (
        <div className="shrink-0 mb-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2.5 text-xs text-amber-900">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
          <span>{error}</span>
        </div>
      )}

      {signals.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center rounded-xl border border-emerald-200/70 bg-emerald-50/50 p-6 text-center">
          <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-600 mb-2" />
          <p className="text-sm font-semibold text-slate-800">
            Steady trends across the team
          </p>
          <p className="mt-1 text-xs text-slate-500">
            No consecutive drops or overload patterns detected across recent monthly check-ins.
          </p>
        </div>
      ) : (
        <div className="flex-1 min-h-0 max-h-[540px] lg:max-h-none overflow-y-auto pr-1.5 custom-scrollbar space-y-3.5">
          {signals.map((signal) => {
            const nudge =
              nudgesByEmployeeId[signal.employeeId] || signal.defaultNudge;
            const isPriority = signal.severity === 'attention';

            return (
              <article
                key={signal.employeeId}
                className={`rounded-xl border p-4 transition-colors ${
                  isPriority
                    ? 'border-amber-200/90 bg-gradient-to-br from-amber-50/50 via-white to-white'
                    : 'border-slate-200 bg-slate-50/50'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white shadow-sm"
                      style={{ backgroundColor: signal.avatarColor }}
                    >
                      {getInitials(signal.employeeName)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900 truncate">
                          {signal.employeeName}
                        </h3>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                            isPriority
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : 'bg-sky-100 text-sky-800 border border-sky-200'
                          }`}
                        >
                          {isPriority ? '1:1 Suggested' : 'Gentle Watch'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate">
                        {signal.employeeRole} · {signal.department}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {signal.recentMonths.map((m) => (
                      <span
                        key={m.month}
                        title={`${m.monthLabel}: Output ${m.output_quality}, Attendance ${m.attendance}, Teamwork ${m.teamwork}`}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 tabular-nums"
                      >
                        <span className="text-slate-400 mr-1">
                          {m.monthLabel.split(' ')[0]}
                        </span>
                        O:{m.output_quality} · A:{m.attendance} · T:{m.teamwork}
                      </span>
                    ))}
                  </div>
                </div>

                <p className="mt-2.5 text-xs font-medium text-amber-900/90">
                  Pattern: {signal.reasons[0]}
                </p>

                <div className="mt-3 rounded-xl border border-slate-200/80 bg-white p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700">
                      <Sparkles className="h-3.5 w-3.5" />
                      {nudge.nudgeTitle}
                    </span>
                    {!usedFallback && groqConfigured && (
                      <span className="text-[10px] font-medium text-slate-400">
                        Groq AI Nudge
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {nudge.supportiveMessage}
                  </p>
                  {nudge.suggestedQuestion && (
                    <div className="flex items-start gap-2 rounded-lg bg-slate-50 px-2.5 py-2 text-xs text-slate-600">
                      <MessageCircleQuestion className="h-3.5 w-3.5 shrink-0 mt-0.5 text-crystal-600" />
                      <span className="italic">{nudge.suggestedQuestion}</span>
                    </div>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectForReview(signal.employeeId)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    Log New Check-In
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenEmployeeTimeline(signal.employeeId)}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors"
                  >
                    <span>Open Timeline</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {signals.length > 0 && (
        <div className="shrink-0 mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="tabular-nums">
            Showing {signals.length} {signals.length === 1 ? 'nudge' : 'nudges'} · Scroll to review all
          </span>
          <span className="font-medium text-slate-600">
            {!usedFallback && groqConfigured ? 'Groq AI + Trend Rules' : 'Trend Rules Active'}
          </span>
        </div>
      )}
    </section>
  );
}
