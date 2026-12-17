/**
 * Validates manager check-in submission payload before sending to Supabase/storage.
 */
export function validateReviewInput({
  employeeId,
  reviewMonth,
  outputQuality,
  attendance,
  teamwork,
  comment,
}) {
  const errors = {};

  if (!employeeId) {
    errors.employeeId = 'Please select a team member.';
  }

  if (!reviewMonth || !/^\d{4}-\d{2}$/.test(reviewMonth)) {
    errors.reviewMonth = 'Please choose a valid review month (YYYY-MM).';
  }

  const scores = { outputQuality, attendance, teamwork };
  Object.entries(scores).forEach(([key, val]) => {
    const num = Number(val);
    if (!Number.isInteger(num) || num < 1 || num > 5) {
      errors[key] = 'Score must be between 1 and 5.';
    }
  });

  const trimmedComment = (comment || '').trim();
  if (trimmedComment.length < 8) {
    errors.comment = 'Please provide at least a short, specific observation (8+ characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
