import { useState } from 'react';
import { Database, Sparkles, RotateCcw, X, CheckCircle2 } from 'lucide-react';

/**
 * Guides evaluators during first-run setup:
 * - When Supabase is configured and empty: offers one-click seeding of the 20-member demo dataset.
 * - When Supabase keys are not yet added: informs user local demo storage is active so everything still works.
 */
export function SeedDataBanner({
  isSupabaseConfigured,
  reviewsCount,
  isSeeding,
  onSeedCloud,
  onResetLocal,
}) {
  const [dismissed, setDismissed] = useState(false);
  const [seedMessage, setSeedMessage] = useState('');

  if (dismissed && !(isSupabaseConfigured && reviewsCount === 0)) {
    return null;
  }

  const handleSeed = async () => {
    setSeedMessage('');
    try {
      await onSeedCloud();
      setSeedMessage(
        'Seeded 20 team members and multi-month demo reviews to Supabase.'
      );
    } catch {
      // Error state is surfaced by AppShell
    }
  };

  if (isSupabaseConfigured && reviewsCount === 0) {
    return (
      <div className="mb-6 rounded-2xl border border-crystal-200 bg-gradient-to-r from-crystal-50 via-white to-indigo-50/70 p-4 sm:p-5 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-crystal-600 text-white">
              <Database className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Your Supabase `monthly_reviews` table is currently empty
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-600">
                Seed Crystal Group’s 20 team members and realistic multi-month check-in history in one click so you can test AI Growth Plans and Burnout Alerts right away.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isSeeding}
            onClick={handleSeed}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-crystal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-crystal-700 disabled:opacity-60 transition-colors"
          >
            <Sparkles className="h-4 w-4" />
            {isSeeding ? 'Seeding Supabase…' : 'Seed Demo Data'}
          </button>
        </div>
      </div>
    );
  }

  if (seedMessage) {
    return (
      <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{seedMessage}</span>
        </div>
        <button
          type="button"
          onClick={() => setSeedMessage('')}
          className="rounded-lg p-1 hover:bg-emerald-100"
          aria-label="Dismiss notification"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="mb-6 rounded-xl border border-amber-200/80 bg-amber-50/80 px-4 py-3 text-xs sm:text-sm text-amber-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-2 w-2 rounded-full bg-amber-500 shrink-0" />
            <p>
              <span className="font-semibold">Local Demo Mode:</span>{' '}
              Supabase keys aren’t set in{' '}
              <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-xs">
                .env
              </code>{' '}
              yet, so check-ins save locally in your browser.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onResetLocal}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100/60 transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Seed Data
            </button>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="rounded-lg p-1 text-amber-700 hover:bg-amber-100"
              aria-label="Dismiss local mode notice"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
