import { useState, useEffect, useMemo, useCallback } from 'react';
import { detectTeamAnomalies } from '../services/anomalyDetector';
import {
  generateEmployeeGrowthPlan,
  synthesizeBurnoutNudges,
  isGroqConfigured,
} from '../services/groqService';

const GROWTH_CACHE_KEY = 'crystal_growth_plan_cache_v1';

function readGrowthCache() {
  try {
    const raw = localStorage.getItem(GROWTH_CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeGrowthCache(cache) {
  try {
    localStorage.setItem(GROWTH_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage quota errors
  }
}

function computeHistorySignature(employeeReviews = []) {
  return [...employeeReviews]
    .sort((a, b) => a.review_month.localeCompare(b.review_month))
    .map(
      (r) =>
        `${r.review_month}:${r.output_quality}${r.attendance}${r.teamwork}:${(r.comment || '').length}`
    )
    .join('|');
}

/**
 * Coordinates AI Growth & Action Plans (cached per employee history signature)
 * and Manager Burnout / Anomaly Check-In Nudges.
 */
export function useAiInsights({ employees, reviews, activeEmployee }) {
  const groqConfigured = isGroqConfigured();

  // --- Employee Growth & Action Plan state ---
  const [growthCache, setGrowthCache] = useState(readGrowthCache);
  const [growthLoading, setGrowthLoading] = useState(false);
  const [growthError, setGrowthError] = useState(null);
  const [growthUsedFallback, setGrowthUsedFallback] = useState(false);

  const activeEmployeeReviews = useMemo(
    () =>
      activeEmployee
        ? reviews.filter((r) => r.employee_id === activeEmployee.id)
        : [],
    [reviews, activeEmployee]
  );

  const historySignature = useMemo(
    () => computeHistorySignature(activeEmployeeReviews),
    [activeEmployeeReviews]
  );

  const cacheKey = activeEmployee ? `${activeEmployee.id}::${historySignature}` : '';
  const cachedGrowthEntry = cacheKey ? growthCache[cacheKey] || null : null;

  const runGrowthPlanGeneration = useCallback(
    async (force = false) => {
      if (!activeEmployee || !activeEmployeeReviews.length) return;
      if (!force && cachedGrowthEntry?.plan) return;

      setGrowthLoading(true);
      setGrowthError(null);
      try {
        const result = await generateEmployeeGrowthPlan({
          employee: activeEmployee,
          reviews: activeEmployeeReviews,
        });

        setGrowthUsedFallback(result.usedFallback);
        if (result.error) {
          setGrowthError(result.error);
        }

        if (result.plan) {
          setGrowthCache((prev) => {
            const next = {
              ...prev,
              [cacheKey]: {
                plan: result.plan,
                usedFallback: result.usedFallback,
              },
            };
            writeGrowthCache(next);
            return next;
          });
        }
      } catch (err) {
        setGrowthError(err.message || 'Could not generate growth plan.');
      } finally {
        setGrowthLoading(false);
      }
    },
    [activeEmployee, activeEmployeeReviews, cacheKey, cachedGrowthEntry]
  );

  // Auto-generate when an employee with reviews has no cached plan yet
  useEffect(() => {
    if (activeEmployee && activeEmployeeReviews.length > 0 && !cachedGrowthEntry) {
      runGrowthPlanGeneration(false);
    }
  }, [activeEmployee, activeEmployeeReviews.length, cachedGrowthEntry, runGrowthPlanGeneration]);

  // --- Manager Burnout / Anomaly Alert state ---
  const anomalySignals = useMemo(
    () => detectTeamAnomalies(reviews, employees),
    [reviews, employees]
  );

  const [nudgesByEmployeeId, setNudgesByEmployeeId] = useState({});
  const [burnoutLoading, setBurnoutLoading] = useState(false);
  const [burnoutError, setBurnoutError] = useState(null);
  const [burnoutUsedFallback, setBurnoutUsedFallback] = useState(false);
  const [lastAnalyzedAt, setLastAnalyzedAt] = useState(null);

  const signalsSignature = useMemo(
    () =>
      anomalySignals
        .map(
          (s) =>
            `${s.employeeId}:${s.latestMonth}:${s.latestScores.output_quality}${s.latestScores.attendance}${s.latestScores.teamwork}`
        )
        .join('|'),
    [anomalySignals]
  );

  const runBurnoutAnalysis = useCallback(async () => {
    if (!anomalySignals.length) {
      setNudgesByEmployeeId({});
      setBurnoutError(null);
      setLastAnalyzedAt(new Date().toISOString());
      return;
    }

    setBurnoutLoading(true);
    setBurnoutError(null);
    try {
      const result = await synthesizeBurnoutNudges(anomalySignals);
      setNudgesByEmployeeId(result.nudgesByEmployeeId);
      setBurnoutUsedFallback(result.usedFallback);
      setBurnoutError(result.error);
      setLastAnalyzedAt(new Date().toISOString());
    } catch (err) {
      setBurnoutError(err.message || 'Unable to run anomaly analysis.');
    } finally {
      setBurnoutLoading(false);
    }
  }, [anomalySignals]);

  // Seed default nudges immediately whenever anomaly signals change,
  // and auto-enrich with Groq once if configured.
  useEffect(() => {
    if (!anomalySignals.length) {
      setNudgesByEmployeeId({});
      return;
    }
    const defaults = Object.fromEntries(
      anomalySignals.map((s) => [s.employeeId, s.defaultNudge])
    );
    setNudgesByEmployeeId(defaults);

    if (groqConfigured) {
      runBurnoutAnalysis();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signalsSignature, groqConfigured]);

  return {
    groqConfigured,
    // Growth plan
    growthPlan: cachedGrowthEntry?.plan || null,
    growthLoading,
    growthError,
    growthUsedFallback: cachedGrowthEntry?.usedFallback ?? growthUsedFallback,
    refreshGrowthPlan: () => runGrowthPlanGeneration(true),
    // Burnout alerts
    anomalySignals,
    nudgesByEmployeeId,
    burnoutLoading,
    burnoutError,
    burnoutUsedFallback,
    lastAnalyzedAt,
    runBurnoutAnalysis,
  };
}
