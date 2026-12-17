import { TEAM_MEMBERS } from '../../data/common/teamMembers';
import { SEED_REVIEWS } from '../../data/reviews/seedReviews';
import {
  upsertEmployeesBatch,
  upsertReviewsBatch,
  writeLocalReviews,
} from '../common/reviewsApi';

/**
 * Seeds the 20 Crystal Group team members and sample multi-month reviews
 * into Supabase (or localStorage if running in local demo mode).
 */
export async function seedDemoDataToCloud() {
  const employeeRows = TEAM_MEMBERS.map((m) => ({
    id: m.id,
    name: m.name,
    role: m.role,
    department: m.department,
    email: m.email,
    avatar_color: m.avatarColor,
    joined_month: m.joinedMonth,
  }));

  await upsertEmployeesBatch(employeeRows);

  const reviewRows = SEED_REVIEWS.map((r) => ({
    employee_id: r.employee_id,
    employee_name: r.employee_name,
    employee_role: r.employee_role,
    review_month: r.review_month,
    output_quality: r.output_quality,
    attendance: r.attendance,
    teamwork: r.teamwork,
    comment: r.comment,
    ai_polished_comment: r.ai_polished_comment,
    reviewer_name: r.reviewer_name,
    created_at: r.created_at,
  }));

  const result = await upsertReviewsBatch(reviewRows);
  return {
    insertedCount: result.data.length,
    source: result.source,
  };
}

/**
 * Resets local demo storage back to initial seed reviews.
 */
export function resetLocalDemoData() {
  writeLocalReviews(SEED_REVIEWS);
  return SEED_REVIEWS;
}
