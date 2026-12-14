/**
 * PledgeAdvance design tokens.
 *
 * Single source of truth for colour, type, spacing, radii, elevation and
 * breakpoints. Every component reads from the theme rather than hard-coding
 * values, so a brand change happens here and nowhere else.
 */

export const palette = {
  // Brand — purple carries identity and primary action
  royal900: '#2E1065',
  royal800: '#3B1980',
  royal700: '#5B21B6',
  violet500: '#7C3AED',
  violet200: '#D8CCF0',
  violet100: '#EEE8FB',
  violet50: '#F2EEF9',

  // Brand — gold is reserved for capital, milestones and investor moments
  gold700: '#B4720A',
  gold600: '#C9961B',
  gold400: '#E8C77A',
  gold100: '#FBF0DC',
  gold50: '#F5EEDC',

  // Dark surfaces
  midnight: '#0E0B16',
  midnight800: '#14111F',
  midnight700: '#17122A',
  midnight600: '#1C1830',
  midnight500: '#231B3A',
  midnight400: '#241D38',
  midnight300: '#332A50',
  midnight200: '#42386A',

  // Light surfaces
  canvas: '#FAF8F4',
  surface: '#FFFFFF',
  surfaceSunken: '#F4F1EB',
  line: '#E8E2D8',
  lineSoft: '#F0ECE4',
  lineStrong: '#E0DAD0',

  // Text
  ink: '#17131F',
  inkMuted: '#4A4360',
  inkSubtle: '#6B6480',
  inkDisabled: '#B6B0C2',
  onDark: '#FFFFFF',
  onDarkMuted: '#B3ABC9',
  onDarkSubtle: '#8C83A8',
  onDarkFaint: '#7D7498',

  // Semantic
  success: '#157F5B',
  successDark: '#0E5C42',
  successSoft: '#E4F2EC',
  successLine: '#C8E3D7',
  successOnDark: '#7BD3AE',
  warning: '#B4720A',
  warningDark: '#7A4D05',
  warningSoft: '#FBF0DC',
  danger: '#B42318',
  dangerDark: '#93251C',
  dangerSoft: '#FBE9E7',
  dangerLine: '#F2CFC9',
} as const;

export const fonts = {
  display: "var(--font-display), 'Bricolage Grotesque', 'Inter', system-ui, sans-serif",
  body: "var(--font-body), 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif",
  serif: "var(--font-serif), 'Instrument Serif', Georgia, 'Times New Roman', serif",
  mono: "var(--font-mono), 'IBM Plex Mono', ui-monospace, 'SF Mono', Menlo, monospace",
} as const;

/**
 * Fluid display sizes. Marketing headlines must survive 390px without
 * horizontal overflow, so every size above 32px is clamped.
 */
export const fontSize = {
  hero: 'clamp(46px, 7.2vw, 104px)',
  heroSerif: 'clamp(48px, 7.5vw, 108px)',
  display: 'clamp(34px, 4.6vw, 64px)',
  chapter: 'clamp(30px, 3.3vw, 44px)',
  section: 'clamp(26px, 3vw, 40px)',
  portalTitle: 'clamp(28px, 2.6vw, 38px)',
  xxl: '34px',
  xl: '26px',
  lg: '20px',
  md: '18px',
  base: '15px',
  sm: '14px',
  xs: '13px',
  xxs: '12px',
  micro: '11px',
  nano: '10px',
} as const;

export const fontWeight = {
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  heavy: 800,
} as const;

export const lineHeight = {
  tight: 0.94,
  display: 1.04,
  heading: 1.12,
  snug: 1.45,
  body: 1.6,
  relaxed: 1.7,
} as const;

export const letterSpacing = {
  display: '-0.04em',
  heading: '-0.035em',
  tight: '-0.02em',
  normal: '0',
  label: '0.12em',
  eyebrow: '0.14em',
} as const;

/** 4px base scale. */
export const space = {
  0: '0',
  1: '4px',
  2: '8px',
  3: '12px',
  4: '16px',
  5: '20px',
  6: '24px',
  7: '28px',
  8: '32px',
  9: '36px',
  10: '40px',
  12: '48px',
  14: '56px',
  16: '64px',
  18: '72px',
  20: '80px',
  24: '96px',
} as const;

export const radii = {
  xs: '4px',
  sm: '8px',
  md: '10px',
  lg: '14px',
  xl: '18px',
  xxl: '20px',
  pill: '999px',
} as const;

export const shadows = {
  none: 'none',
  sm: '0 1px 2px rgba(23, 19, 31, 0.06)',
  md: '0 4px 16px rgba(23, 19, 31, 0.08)',
  lg: '0 18px 48px rgba(23, 19, 31, 0.14)',
  focus: '0 0 0 3px rgba(124, 58, 237, 0.35)',
} as const;

/** min-width breakpoints, mobile first. */
export const breakpoints = {
  sm: '420px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  xxl: '1536px',
} as const;

export const layout = {
  maxWidth: '1280px',
  gutter: '56px',
  gutterMobile: '20px',
  sidebarWidth: '244px',
  /* the portal's own measure: wider than the marketing page, still a measure */
  portalMax: '1320px',
  columns: 12,
  columnGap: '24px',
} as const;

export const motion = {
  fast: '120ms cubic-bezier(0.2, 0, 0.2, 1)',
  base: '200ms cubic-bezier(0.2, 0, 0.2, 1)',
  slow: '360ms cubic-bezier(0.2, 0, 0.2, 1)',
} as const;

export const zIndex = {
  base: 0,
  sticky: 100,
  header: 200,
  drawer: 300,
  modal: 400,
  toast: 500,
} as const;
