import {
  queryMonthlyReviews,
  saveMonthlyReviewRow,
} from '../common/reviewsApi';

/**
 * Fetches all monthly reviews ordered chronologically (newest first).
 */
export async function fetchAllReviews() {
  return queryMonthlyReviews();
}

/**
 * Normalizes and persists a manager's monthly check-in (insert or update on conflict).
 */
export async function upsertMonthlyReview(payload) {
  const cleanRecord = {
    employee_id: payload.employee_id,
    employee_name: payload.employee_name,
    employee_role: payload.employee_role,
    review_month: payload.review_month,
    output_quality: Number(payload.output_quality),
    attendance: Number(payload.attendance),
    teamwork: Number(payload.teamwork),
    comment: (payload.comment || '').trim(),
    ai_polished_comment: payload.ai_polished_comment
      ? payload.ai_polished_comment.trim()
      : null,
    reviewer_name: payload.reviewer_name || 'Maya Lin (Manager)',
  };

  return saveMonthlyReviewRow(cleanRecord);
}
