import type { DefaultTheme } from 'styled-components';
import {
  breakpoints,
  fontSize,
  fontWeight,
  fonts,
  layout,
  letterSpacing,
  lineHeight,
  motion,
  palette,
  radii,
  shadows,
  space,
  zIndex,
} from './tokens';

/** Media query helpers: `${({ theme }) => theme.media.md} { ... }` */
export const media = {
  sm: `@media (min-width: ${breakpoints.sm})`,
  md: `@media (min-width: ${breakpoints.md})`,
  lg: `@media (min-width: ${breakpoints.lg})`,
  xl: `@media (min-width: ${breakpoints.xl})`,
  xxl: `@media (min-width: ${breakpoints.xxl})`,
  /** max-width queries, for the few places a desktop rule must be undone */
  belowMd: `@media (max-width: calc(${breakpoints.md} - 1px))`,
  belowLg: `@media (max-width: calc(${breakpoints.lg} - 1px))`,
} as const;

export const theme: DefaultTheme = {
  color: palette,
  font: fonts,
  fontSize,
  fontWeight,
  lineHeight,
  letterSpacing,
  space,
  radii,
  shadows,
  breakpoints,
  layout,
  motion,
  zIndex,
  media,
};

export type AppTheme = typeof theme;
