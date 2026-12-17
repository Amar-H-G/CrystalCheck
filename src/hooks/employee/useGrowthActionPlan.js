import { useState, useEffect, useMemo, useCallback } from 'react';
import { isGroqConfigured } from '../../services/ai/groqClient';
import { generateEmployeeGrowthPlan } from '../../services/ai/growthPlanService';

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
 * Employee-focused hook managing Groq AI Growth & Action Plan
 * generation, caching per review-history signature, and fallback states.
 */
export function useGrowthActionPlan({ employee, employeeReviews }) {
  const groqConfigured = isGroqConfigured();
  const [growthCache, setGrowthCache] = useState(readGrowthCache);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [usedFallback, setUsedFallback] = useState(false);

  const historySignature = useMemo(
    () => computeHistorySignature(employeeReviews),
    [employeeReviews]
  );

  const cacheKey = employee ? `${employee.id}::${historySignature}` : '';
  const cachedEntry = cacheKey ? growthCache[cacheKey] || null : null;

  const generatePlan = useCallback(
    async (force = false) => {
      if (!employee || !employeeReviews.length) return;
      if (!force && cachedEntry?.plan) return;

      setLoading(true);
      setError(null);
      try {
        const result = await generateEmployeeGrowthPlan({
          employee,
          reviews: employeeReviews,
        });

        setUsedFallback(result.usedFallback);
        if (result.error) {
          setError(result.error);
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
        setError(err.message || 'Could not generate growth plan.');
      } finally {
        setLoading(false);
      }
    },
    [employee, employeeReviews, cacheKey, cachedEntry]
  );

  useEffect(() => {
    if (employee && employeeReviews.length > 0 && !cachedEntry) {
      generatePlan(false);
    }
  }, [employee, employeeReviews.length, cachedEntry, generatePlan]);

  return {
    groqConfigured,
    plan: cachedEntry?.plan || null,
    loading,
    error,
    usedFallback: cachedEntry?.usedFallback ?? usedFallback,
    refreshPlan: () => generatePlan(true),
  };
}
