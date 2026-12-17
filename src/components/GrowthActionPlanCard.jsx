import {
  Sparkles,
  RefreshCw,
  Target,
  TrendingUp,
  MessageSquareHeart,
  AlertCircle,
} from 'lucide-react';

/**
 * AI Feature 2: Employee Growth & Action Plan
 * Summarizes strengths, recent trajectory, and concrete next-month action steps.
 */
export function GrowthActionPlanCard({
  employeeName,
  plan,
  loading,
  error,
  usedFallback,
  groqConfigured,
  hasReviews,
  onRefresh,
}) {
  return (
    <section className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/60 via-white to-crystal-50/40 p-5 sm:p-6 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-indigo-100 pb-4 mb-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Growth &amp; Action Plan
              </h2>
              <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-800">
                {usedFallback || !groqConfigured ? 'Smart Summary' : 'Groq AI Coach'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Personalized focus areas for {employeeName.split(' ')[0]} based on monthly scores and feedback.
            </p>
          </div>
        </div>

        {hasReviews && (
          <button
            type="button"
            disabled={loading}
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs font-semibold text-indigo-700 shadow-sm hover:bg-indigo-50 disabled:opacity-60 transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Refreshing…' : 'Regenerate Plan'}
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/90 px-3 py-2.5 text-xs text-amber-900">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
          <span>{error}</span>
        </div>
      )}

      {!hasReviews ? (
        <p className="text-sm text-slate-500 py-4">
          Once your manager logs at least one monthly check-in, your personalized Growth &amp; Action Plan will appear here.
        </p>
      ) : loading && !plan ? (
        <div className="space-y-3 animate-pulse py-2">
          <div className="h-5 w-2/3 rounded bg-indigo-100" />
          <div className="h-16 w-full rounded-xl bg-slate-100" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="h-24 rounded-xl bg-slate-100" />
            <div className="h-24 rounded-xl bg-slate-100" />
            <div className="h-24 rounded-xl bg-slate-100" />
          </div>
        </div>
      ) : plan ? (
        <div className="space-y-4">
          <p className="text-sm sm:text-base font-semibold text-indigo-950">
            {plan.headline}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="rounded-xl border border-slate-200/80 bg-white p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-700 mb-1.5">
                <TrendingUp className="h-3.5 w-3.5" />
                Strengths Observed
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {plan.strengthsSummary}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-white p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-crystal-700 mb-1.5">
                <Target className="h-3.5 w-3.5" />
                Growth Opportunity
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {plan.growthSummary}
              </p>
            </div>
          </div>

          {/* Concrete Next-Month Action Steps */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2.5">
              Action Steps for Next Month
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {(plan.actionSteps || []).map((step, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-indigo-100 bg-white p-3.5 shadow-sm"
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-bold text-white">
                      {idx + 1}
                    </span>
                    <h4 className="text-xs sm:text-sm font-semibold text-slate-900">
                      {step.title}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {step.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {plan.oneOnOneTopic && (
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-white/90 px-4 py-3 text-xs sm:text-sm text-slate-700">
              <MessageSquareHeart className="h-4 w-4 shrink-0 mt-0.5 text-indigo-600" />
              <div>
                <span className="font-semibold text-slate-900">Next 1:1 Topic: </span>
                <span>{plan.oneOnOneTopic}</span>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
