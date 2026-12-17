import { useId } from 'react';

const SIZE_MAP = {
  sm: {
    icon: 28,
    title: 'text-sm font-bold tracking-tight',
    badge: 'text-[9px] px-1.5 py-0.5',
    subtitle: 'text-[11px]',
    gap: 'gap-2.5',
  },
  md: {
    icon: 36,
    title: 'text-sm sm:text-base font-bold tracking-tight',
    badge: 'text-[10px] px-1.5 py-0.5',
    subtitle: 'text-xs',
    gap: 'gap-3',
  },
  lg: {
    icon: 48,
    title: 'text-xl sm:text-2xl font-bold tracking-tight',
    badge: 'text-[11px] px-2 py-0.5',
    subtitle: 'text-xs sm:text-sm',
    gap: 'gap-3.5',
  },
};

/**
 * Crystal People (Lite) brand mark & wordmark.
 * Combines a faceted geometric crystal prism with an upward growth pulse.
 */
export function BrandLogo({
  iconOnly = false,
  size = 'md',
  theme = 'light',
  showSubtitle = false,
  subtitle = 'Monthly Performance Check-Ins · 20-Person Team',
  className = '',
}) {
  const gradId = useId();
  const facetId = `${gradId}-facet`;
  const scale = SIZE_MAP[size] || SIZE_MAP.md;
  const isDark = theme === 'dark';

  return (
    <div className={`inline-flex items-center ${scale.gap} min-w-0 ${className}`}>
      <svg
        width={scale.icon}
        height={scale.icon}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-sm"
      >
        <defs>
          <linearGradient
            id={gradId}
            x1="2"
            y1="2"
            x2="34"
            y2="34"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
          <linearGradient
            id={facetId}
            x1="18"
            y1="6"
            x2="18"
            y2="30"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.06" />
          </linearGradient>
        </defs>

        {/* Rounded geometric badge */}
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="9.5"
          fill={`url(#${gradId})`}
        />
        <rect
          x="1.5"
          y="1.5"
          width="33"
          height="33"
          rx="9"
          stroke={isDark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.18)'}
          strokeWidth="1"
        />

        {/* Faceted hexagonal crystal prism */}
        <path
          d="M18 5.75L27.75 11.4V24.6L18 30.25L8.25 24.6V11.4L18 5.75Z"
          fill={`url(#${facetId})`}
          stroke="rgba(255,255,255,0.34)"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M8.5 11.5L18 16.9L27.5 11.5"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M18 6V16.9"
          stroke="rgba(255,255,255,0.26)"
          strokeWidth="1"
          strokeLinecap="round"
        />

        {/* Upward growth pulse motif */}
        <path
          d="M11.25 22L15.65 17.6L19.05 20.4L24.5 13.75"
          stroke="#ffffff"
          strokeWidth="2.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M20.6 13.75H24.5V17.65"
          stroke="#ffffff"
          strokeWidth="2.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {!iconOnly && (
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`${scale.title} truncate ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              Crystal People
            </span>
            <span
              className={`rounded-md font-semibold uppercase tracking-wider shrink-0 ${scale.badge} ${
                isDark
                  ? 'bg-sky-500/20 text-sky-200 ring-1 ring-inset ring-sky-400/30'
                  : 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/20'
              }`}
            >
              Lite
            </span>
          </div>
          {showSubtitle && (
            <p
              className={`hidden sm:block truncate ${scale.subtitle} ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              {subtitle}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
