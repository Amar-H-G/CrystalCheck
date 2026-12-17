const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const LONG_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/**
 * Formats 'YYYY-MM' into 'Dec 2026'.
 */
export function formatMonthShort(ym) {
  if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return ym || '—';
  const [year, month] = ym.split('-').map(Number);
  return `${SHORT_MONTHS[month - 1]} ${year}`;
}

/**
 * Formats 'YYYY-MM' into 'December 2026'.
 */
export function formatMonthLong(ym) {
  if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return ym || '—';
  const [year, month] = ym.split('-').map(Number);
  return `${LONG_MONTHS[month - 1]} ${year}`;
}

/**
 * Returns current month as 'YYYY-MM'.
 */
export function getCurrentYearMonth() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

/**
 * Builds a descending list of recent 'YYYY-MM' month options for selectors.
 */
export function getRecentMonthOptions(count = 8) {
  const options = [];
  const now = new Date();
  for (let i = 0; i < count; i += 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    options.push({
      value: ym,
      label: formatMonthLong(ym),
      shortLabel: formatMonthShort(ym),
    });
  }
  return options;
}

/**
 * Formats an ISO timestamp into a clean human-readable date like 'Dec 17, 2026'.
 */
export function formatDisplayDate(isoString) {
  if (!isoString) return '—';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function sortReviewsDesc(reviews = []) {
  return [...reviews].sort((a, b) => b.review_month.localeCompare(a.review_month));
}

export function sortReviewsAsc(reviews = []) {
  return [...reviews].sort((a, b) => a.review_month.localeCompare(b.review_month));
}

/**
 * Builds an ascending array of `count` consecutive 'YYYY-MM' months ending at `endYm`
 * (defaults to the previous calendar month if `endYm` is not provided).
 */
export function getPreviousMonthsWindow(endYm, count = 5) {
  let baseDate;
  if (endYm && /^\d{4}-\d{2}$/.test(endYm)) {
    const [year, month] = endYm.split('-').map(Number);
    baseDate = new Date(year, month - 1, 1);
  } else {
    const now = new Date();
    baseDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  }

  const months = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(baseDate.getFullYear(), baseDate.getMonth() - i, 1);
    months.push(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    );
  }
  return months;
}
