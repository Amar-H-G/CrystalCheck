import { SCORE_LABELS } from '../../utils/reviews/scoreUtils';

const SCORE_VALUES = [1, 2, 3, 4, 5];

/**
 * Accessible 1–5 segmented score picker for Output Quality, Attendance, and Teamwork.
 */
export function ScoreSelector({ label, description, value, onChange, error }) {
  const activeDescriptor = SCORE_LABELS[value] || 'Select rating';

  return (
    <div className="rounded-xl border border-slate-200/90 bg-slate-50/60 p-3.5 transition-colors hover:border-slate-300/90">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
        <div>
          <span className="text-sm font-semibold text-slate-800">{label}</span>
          {description && (
            <p className="text-xs text-slate-500 mt-0.5">{description}</p>
          )}
        </div>
        <span className="text-xs font-semibold text-crystal-700 bg-crystal-50 border border-crystal-200/70 px-2 py-0.5 rounded-full shrink-0">
          {value}/5 · {activeDescriptor}
        </span>
      </div>

      <div
        className="grid grid-cols-5 gap-1.5"
        role="radiogroup"
        aria-label={label}
      >
        {SCORE_VALUES.map((num) => {
          const isSelected = Number(value) === num;
          return (
            <button
              key={num}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChange(num)}
              className={`group flex flex-col items-center justify-center rounded-lg py-2 px-1 text-center transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-crystal-500 ${
                isSelected
                  ? 'bg-crystal-600 text-white shadow-sm ring-1 ring-crystal-700'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-crystal-300 hover:bg-crystal-50/50'
              }`}
            >
              <span className="text-sm font-bold tabular-nums leading-none">
                {num}
              </span>
              <span
                className={`mt-1 text-[10px] leading-none truncate max-w-full px-0.5 ${
                  isSelected
                    ? 'text-crystal-100'
                    : 'text-slate-400 group-hover:text-slate-600'
                }`}
              >
                {SCORE_LABELS[num].split(' ')[0]}
              </span>
            </button>
          );
        })}
      </div>

      {error && <p className="mt-1.5 text-xs text-rose-600">{error}</p>}
    </div>
  );
}
