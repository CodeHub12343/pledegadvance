import 'styled-components';
import type {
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
import type { media } from './theme';

declare module 'styled-components' {
  export interface DefaultTheme {
    color: typeof palette;
    font: typeof fonts;
    fontSize: typeof fontSize;
    fontWeight: typeof fontWeight;
    lineHeight: typeof lineHeight;
    letterSpacing: typeof letterSpacing;
    space: typeof space;
    radii: typeof radii;
    shadows: typeof shadows;
    breakpoints: typeof breakpoints;
    layout: typeof layout;
    motion: typeof motion;
    zIndex: typeof zIndex;
    media: typeof media;
  }
}
