import { getScoreTone, SCORE_LABELS } from '../../utils/reviews/scoreUtils';

/**
 * Compact semantic status pill for 1–5 ratings and monthly averages.
 */
export function ScoreBadge({
  score,
  label,
  showMax = true,
  showDescriptor = false,
  size = 'md',
}) {
  const numeric = Number(score);
  const tone = getScoreTone(numeric);
  const rounded = Math.round(numeric);
  const descriptor = SCORE_LABELS[rounded] || '';

  const sizeClasses =
    size === 'sm'
      ? 'px-2 py-0.5 text-xs gap-1'
      : 'px-2.5 py-1 text-xs font-semibold gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium tabular-nums ${sizeClasses} ${tone.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} aria-hidden="true" />
      {label && <span className="font-normal opacity-80">{label}:</span>}
      <span className="font-semibold">
        {Number.isInteger(numeric) ? numeric : numeric.toFixed(1)}
        {showMax ? '/5' : ''}
      </span>
      {showDescriptor && descriptor && (
        <span className="hidden sm:inline opacity-80">· {descriptor}</span>
      )}
    </span>
  );
}
