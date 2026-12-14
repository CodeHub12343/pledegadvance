'use client';

import { createGlobalStyle } from 'styled-components';

export const GlobalStyle = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }

  html { -webkit-text-size-adjust: 100%; }

  body {
    margin: 0;
    background: ${({ theme }) => theme.color.canvas};
    color: ${({ theme }) => theme.color.ink};
    font-family: ${({ theme }) => theme.font.body};
    font-size: ${({ theme }) => theme.fontSize.base};
    line-height: ${({ theme }) => theme.lineHeight.body};
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    /* No horizontal overflow at any width — a hard requirement of the design. */
    overflow-x: hidden;
  }

  h1, h2, h3, h4 {
    margin: 0;
    font-family: ${({ theme }) => theme.font.display};
    font-weight: ${({ theme }) => theme.fontWeight.bold};
    letter-spacing: ${({ theme }) => theme.letterSpacing.heading};
    line-height: ${({ theme }) => theme.lineHeight.heading};
  }

  p { margin: 0; }
  ul, ol { margin: 0; padding: 0; list-style: none; }

  a {
    color: ${({ theme }) => theme.color.royal700};
    text-decoration: none;
    transition: color ${({ theme }) => theme.motion.fast};
  }
  a:hover { color: ${({ theme }) => theme.color.royal900}; }

  button, input, select, textarea { font: inherit; color: inherit; }

  table { border-collapse: collapse; width: 100%; }

  img, svg { display: block; max-width: 100%; }

  /* Financial figures always align in columns. */
  .tabular { font-variant-numeric: tabular-nums; letter-spacing: ${({ theme }) =>
    theme.letterSpacing.tight}; }

  :focus-visible {
    outline: 2px solid ${({ theme }) => theme.color.violet500};
    outline-offset: 2px;
    border-radius: ${({ theme }) => theme.radii.xs};
  }

  ::selection {
    background: ${({ theme }) => theme.color.gold400};
    color: ${({ theme }) => theme.color.ink};
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
`;
