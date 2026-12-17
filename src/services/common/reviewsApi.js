import { supabase, isSupabaseConfigured } from './supabaseClient';
import { SEED_REVIEWS } from '../../data/reviews/seedReviews';

const LOCAL_STORAGE_KEY = 'crystal_people_reviews_v1';

export function readLocalReviews() {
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

export function writeLocalReviews(reviews) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(reviews));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

/**
 * Low-level query for all rows in `monthly_reviews` (or local fallback).
 */
export async function queryMonthlyReviews() {
  if (!isSupabaseConfigured || !supabase) {
    return {
      data: readLocalReviews(),
      source: 'local',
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
  };
}

/**
 * Low-level upsert for a single monthly review row.
 */
export async function saveMonthlyReviewRow(cleanRecord) {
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
 * Low-level batch upsert helpers used by the seeding service.
 */
export async function upsertEmployeesBatch(employeeRows) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('employees').upsert(employeeRows, { onConflict: 'id' });
}

export async function upsertReviewsBatch(reviewRows) {
  if (!isSupabaseConfigured || !supabase) {
    writeLocalReviews(reviewRows);
    return { data: reviewRows, source: 'local' };
  }

  const { data, error } = await supabase
    .from('monthly_reviews')
    .upsert(reviewRows, { onConflict: 'employee_id,review_month' })
    .select();

  if (error) {
    throw new Error(error.message || 'Failed to seed demo data into Supabase.');
  }

  return { data: data || [], source: 'supabase' };
}
