import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(__dirname, '..', 'public');

const ICON_SVG = `<svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="cp-bg-grad" x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0284c7" />
      <stop offset="100%" stop-color="#1d4ed8" />
    </linearGradient>
    <linearGradient id="cp-facet-grad" x1="18" y1="6" x2="18" y2="30" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.28" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.06" />
    </linearGradient>
  </defs>
  <rect x="1" y="1" width="34" height="34" rx="9.5" fill="url(#cp-bg-grad)" />
  <rect x="1.5" y="1.5" width="33" height="33" rx="9" stroke="rgba(255,255,255,0.18)" stroke-width="1" />
  <path d="M18 5.75L27.75 11.4V24.6L18 30.25L8.25 24.6V11.4L18 5.75Z" fill="url(#cp-facet-grad)" stroke="rgba(255,255,255,0.34)" stroke-width="1.15" stroke-linejoin="round" />
  <path d="M8.5 11.5L18 16.9L27.5 11.5" stroke="rgba(255,255,255,0.28)" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" />
  <path d="M18 6V16.9" stroke="rgba(255,255,255,0.26)" stroke-width="1" stroke-linecap="round" />
  <path d="M11.25 22L15.65 17.6L19.05 20.4L24.5 13.75" stroke="#ffffff" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round" />
  <path d="M20.6 13.75H24.5V17.65" stroke="#ffffff" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round" />
</svg>
`;

const LOCKUP_SVG = `<svg width="248" height="44" viewBox="0 0 248 44" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="cp-lockup-bg" x1="6" y1="6" x2="38" y2="38" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0284c7" />
      <stop offset="100%" stop-color="#1d4ed8" />
    </linearGradient>
    <linearGradient id="cp-lockup-facet" x1="22" y1="10" x2="22" y2="34" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.28" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.06" />
    </linearGradient>
  </defs>
  <g transform="translate(4, 4)">
    <rect x="1" y="1" width="34" height="34" rx="9.5" fill="url(#cp-lockup-bg)" />
    <path d="M18 5.75L27.75 11.4V24.6L18 30.25L8.25 24.6V11.4L18 5.75Z" fill="url(#cp-lockup-facet)" stroke="rgba(255,255,255,0.34)" stroke-width="1.15" stroke-linejoin="round" />
    <path d="M8.5 11.5L18 16.9L27.5 11.5" stroke="rgba(255,255,255,0.28)" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M18 6V16.9" stroke="rgba(255,255,255,0.26)" stroke-width="1" stroke-linecap="round" />
    <path d="M11.25 22L15.65 17.6L19.05 20.4L24.5 13.75" stroke="#ffffff" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M20.6 13.75H24.5V17.65" stroke="#ffffff" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round" />
  </g>
  <text x="50" y="27" fill="#0f172a" font-family="Inter, ui-sans-serif, system-ui, -apple-system, sans-serif" font-size="17" font-weight="700" letter-spacing="-0.02em">Crystal People</text>
  <rect x="180" y="12.5" width="38" height="19" rx="5" fill="#f0f9ff" stroke="#bae6fd" stroke-width="1" />
  <text x="199" y="25.5" fill="#0369a1" font-family="Inter, ui-sans-serif, system-ui, -apple-system, sans-serif" font-size="10" font-weight="700" letter-spacing="0.06em" text-anchor="middle">LITE</text>
</svg>
`;

mkdirSync(publicDir, { recursive: true });
writeFileSync(resolve(publicDir, 'favicon.svg'), ICON_SVG, 'utf8');
writeFileSync(resolve(publicDir, 'crystal-people-logo.svg'), LOCKUP_SVG, 'utf8');

console.log('Generated public/favicon.svg and public/crystal-people-logo.svg');
