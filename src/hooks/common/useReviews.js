import { useState, useEffect, useCallback } from 'react';
import { isSupabaseConfigured } from '../../services/common/supabaseClient';
import {
  fetchAllReviews,
  upsertMonthlyReview,
} from '../../services/reviews/reviewsService';
import {
  seedDemoDataToCloud,
  resetLocalDemoData,
} from '../../services/reviews/seedService';

/**
 * Shared monthly review query, submission, and demo seeding hook.
 */
export function useReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dataSource, setDataSource] = useState(
    isSupabaseConfigured ? 'supabase' : 'local'
  );
  const [isSeeding, setIsSeeding] = useState(false);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchAllReviews();
      setReviews(result.data);
      setDataSource(result.source);
    } catch (err) {
      setError(err.message || 'Unable to load monthly reviews.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const submitReview = useCallback(async (payload) => {
    const result = await upsertMonthlyReview(payload);
    const saved = result.data;

    setReviews((prev) => {
      const idx = prev.findIndex(
        (r) =>
          r.employee_id === saved.employee_id &&
          r.review_month === saved.review_month
      );
      if (idx >= 0) {
        return prev.map((r, i) => (i === idx ? saved : r));
      }
      return [saved, ...prev];
    });

    return saved;
  }, []);

  const seedDemoData = useCallback(async () => {
    setIsSeeding(true);
    setError(null);
    try {
      await seedDemoDataToCloud();
      await loadReviews();
    } catch (err) {
      setError(err.message || 'Failed to seed demo reviews.');
      throw err;
    } finally {
      setIsSeeding(false);
    }
  }, [loadReviews]);

  const resetLocalData = useCallback(() => {
    const reset = resetLocalDemoData();
    setReviews(reset);
  }, []);

  return {
    reviews,
    loading,
    error,
    dataSource,
    isSupabaseConfigured,
    isSeeding,
    refreshReviews: loadReviews,
    submitReview,
    seedDemoData,
    resetLocalData,
  };
}
