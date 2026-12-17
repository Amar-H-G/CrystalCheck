import { useMemo, useState, useCallback } from 'react';
import { computeEmployeeSummary } from '../../utils/reviews/scoreUtils';
import { sortReviewsAsc, sortReviewsDesc } from '../../utils/common/dateUtils';

/**
 * Employee-focused hook that filters, sorts, and aggregates
 * an employee's monthly check-in history for their timeline view.
 */
export function useEmployeeTimeline({ reviews, employeeId }) {
  const [sortOrder, setSortOrder] = useState('desc');

  const employeeReviews = useMemo(
    () => reviews.filter((r) => r.employee_id === employeeId),
    [reviews, employeeId]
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

  const toggleSortOrder = useCallback(() => {
    setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'));
  }, []);

  return {
    employeeReviews,
    chronologicalAsc,
    sortedForTimeline,
    summary,
    sortOrder,
    toggleSortOrder,
  };
}
