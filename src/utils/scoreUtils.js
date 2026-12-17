export const SCORE_DIMENSIONS = [
  {
    key: 'output_quality',
    label: 'Output Quality',
    shortLabel: 'Output',
    description: 'Craft, thoroughness, reliability, and impact of shipped work.',
  },
  {
    key: 'attendance',
    label: 'Attendance',
    shortLabel: 'Attendance',
    description: 'Dependability, punctuality in syncs, and predictable availability.',
  },
  {
    key: 'teamwork',
    label: 'Teamwork',
    shortLabel: 'Teamwork',
    description: 'Collaboration, responsiveness, peer unblocking, and shared ownership.',
  },
];

export const SCORE_LABELS = {
  1: 'Needs Support',
  2: 'Developing',
  3: 'Solid',
  4: 'Strong',
  5: 'Exceptional',
};

/**
 * Computes the arithmetic mean of the 3 dimensions for a single review.
 */
export function computeReviewAverage(review) {
  if (!review) return 0;
  const total =
    Number(review.output_quality || 0) +
    Number(review.attendance || 0) +
    Number(review.teamwork || 0);
  return Number((total / 3).toFixed(1));
}

/**
 * Maps a numeric 1–5 score to consistent visual status styles.
 */
export function getScoreTone(score) {
  const num = Number(score);
  if (num >= 4.5) {
    return {
      pill: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
      bar: 'bg-emerald-500',
      text: 'text-emerald-700',
      dot: 'bg-emerald-500',
    };
  }
  if (num >= 3.5) {
    return {
      pill: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/20',
      bar: 'bg-sky-500',
      text: 'text-sky-700',
      dot: 'bg-sky-500',
    };
  }
  if (num >= 2.5) {
    return {
      pill: 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/20',
      bar: 'bg-amber-500',
      text: 'text-amber-700',
      dot: 'bg-amber-500',
    };
  }
  return {
    pill: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
    bar: 'bg-rose-500',
    text: 'text-rose-700',
    dot: 'bg-rose-500',
  };
}

/**
 * Aggregates historical review metrics for an employee's timeline summary.
 */
export function computeEmployeeSummary(employeeReviews = []) {
  if (!employeeReviews.length) {
    return {
      totalReviews: 0,
      latestReview: null,
      overallAvg: 0,
      avgOutput: 0,
      avgAttendance: 0,
      avgTeamwork: 0,
      trendDelta: 0,
      strongestDimension: null,
    };
  }

  const sortedDesc = [...employeeReviews].sort((a, b) =>
    b.review_month.localeCompare(a.review_month)
  );
  const latestReview = sortedDesc[0];
  const previousReview = sortedDesc[1] || null;

  const count = sortedDesc.length;
  const sumOutput = sortedDesc.reduce((acc, r) => acc + Number(r.output_quality), 0);
  const sumAttendance = sortedDesc.reduce((acc, r) => acc + Number(r.attendance), 0);
  const sumTeamwork = sortedDesc.reduce((acc, r) => acc + Number(r.teamwork), 0);

  const avgOutput = Number((sumOutput / count).toFixed(1));
  const avgAttendance = Number((sumAttendance / count).toFixed(1));
  const avgTeamwork = Number((sumTeamwork / count).toFixed(1));
  const overallAvg = Number(((avgOutput + avgAttendance + avgTeamwork) / 3).toFixed(1));

  const latestAvg = computeReviewAverage(latestReview);
  const prevAvg = previousReview ? computeReviewAverage(previousReview) : latestAvg;
  const trendDelta = Number((latestAvg - prevAvg).toFixed(1));

  const dimAvgs = [
    { key: 'output_quality', label: 'Output Quality', value: avgOutput },
    { key: 'attendance', label: 'Attendance', value: avgAttendance },
    { key: 'teamwork', label: 'Teamwork', value: avgTeamwork },
  ].sort((a, b) => b.value - a.value);

  return {
    totalReviews: count,
    latestReview,
    overallAvg,
    avgOutput,
    avgAttendance,
    avgTeamwork,
    trendDelta,
    strongestDimension: dimAvgs[0],
  };
}

/**
 * Generates clean 2-letter initials for user avatars.
 */
export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
