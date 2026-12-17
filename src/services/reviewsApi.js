import { supabase, isSupabaseConfigured } from './supabaseClient';
import { TEAM_MEMBERS } from '../data/teamMembers';
import { SEED_REVIEWS } from '../data/seedReviews';

const LOCAL_STORAGE_KEY = 'crystal_people_reviews_v1';

function readLocalReviews() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(SEED_REVIEWS));
      return SEED_REVIEWS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SEED_REVIEWS;
  } catch {
    return SEED_REVIEWS;
  }
}

function writeLocalReviews(reviews) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(reviews));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

/**
 * Fetches all monthly reviews from Supabase (or localStorage fallback if unconfigured).
 */
export async function fetchAllReviews() {
  if (!isSupabaseConfigured || !supabase) {
    return {
      data: readLocalReviews(),
      source: 'local',
      error: null,
    };
  }

  const { data, error } = await supabase
    .from('monthly_reviews')
    .select('*')
    .order('review_month', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message || 'Failed to load reviews from Supabase.');
  }

  return {
    data: data || [],
    source: 'supabase',
    error: null,
  };
}

/**
 * Inserts or updates a monthly review for (employee_id, review_month).
 */
export async function upsertReview(payload) {
  const cleanRecord = {
    employee_id: payload.employee_id,
    employee_name: payload.employee_name,
    employee_role: payload.employee_role,
    review_month: payload.review_month,
    output_quality: Number(payload.output_quality),
    attendance: Number(payload.attendance),
    teamwork: Number(payload.teamwork),
    comment: payload.comment.trim(),
    ai_polished_comment: payload.ai_polished_comment
      ? payload.ai_polished_comment.trim()
      : null,
    reviewer_name: payload.reviewer_name || 'Maya Lin (Manager)',
  };

  if (!isSupabaseConfigured || !supabase) {
    const existing = readLocalReviews();
    const matchIndex = existing.findIndex(
      (r) =>
        r.employee_id === cleanRecord.employee_id &&
        r.review_month === cleanRecord.review_month
    );

    const savedRow = {
      ...cleanRecord,
      id:
        matchIndex >= 0
          ? existing[matchIndex].id
          : `local-${cleanRecord.employee_id}-${cleanRecord.review_month}-${Date.now()}`,
      created_at:
        matchIndex >= 0 ? existing[matchIndex].created_at : new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const nextList =
      matchIndex >= 0
        ? existing.map((item, idx) => (idx === matchIndex ? savedRow : item))
        : [savedRow, ...existing];

    writeLocalReviews(nextList);
    return { data: savedRow, source: 'local' };
  }

  const { data, error } = await supabase
    .from('monthly_reviews')
    .upsert(cleanRecord, { onConflict: 'employee_id,review_month' })
    .select()
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to save review to Supabase.');
  }

  return { data, source: 'supabase' };
}

/**
 * Seeds the 20 team members and sample multi-month reviews into Supabase.
 * Safe to invoke multiple times thanks to unique constraints + upsert.
 */
export async function seedDemoDataToCloud() {
  if (!isSupabaseConfigured || !supabase) {
    writeLocalReviews(SEED_REVIEWS);
    return { insertedCount: SEED_REVIEWS.length, source: 'local' };
  }

  // Attempt optional employees table sync (non-blocking if user only created monthly_reviews)
  const employeeRows = TEAM_MEMBERS.map((m) => ({
    id: m.id,
    name: m.name,
    role: m.role,
    department: m.department,
    email: m.email,
    avatar_color: m.avatarColor,
    joined_month: m.joinedMonth,
  }));

  await supabase.from('employees').upsert(employeeRows, { onConflict: 'id' });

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

  const { data, error } = await supabase
    .from('monthly_reviews')
    .upsert(reviewRows, { onConflict: 'employee_id,review_month' })
    .select();

  if (error) {
    throw new Error(error.message || 'Failed to seed demo data into Supabase.');
  }

  return { insertedCount: (data || []).length, source: 'supabase' };
}

/**
 * Resets local demo storage back to initial seed data (when in local mode).
 */
export function resetLocalDemoData() {
  writeLocalReviews(SEED_REVIEWS);
  return SEED_REVIEWS;
}
