'use client';

import styled, { css } from 'styled-components';

/** Page gutter container, capped at the 1280px grid. */
export const Container = styled.div<{ $narrow?: boolean }>`
  width: 100%;
  max-width: ${({ theme, $narrow }) => ($narrow ? '960px' : theme.layout.maxWidth)};
  margin: 0 auto;
  padding-inline: ${({ theme }) => theme.layout.gutterMobile};

  ${({ theme }) => theme.media.md} {
    padding-inline: ${({ theme }) => theme.layout.gutter};
  }
`;

type Tone = 'canvas' | 'surface' | 'midnight' | 'royal' | 'gold' | 'violet';

const toneStyles = {
  canvas: css`
    background: ${({ theme }) => theme.color.canvas};
    color: ${({ theme }) => theme.color.ink};
  `,
  surface: css`
    background: ${({ theme }) => theme.color.surface};
    color: ${({ theme }) => theme.color.ink};
  `,
  midnight: css`
    background: ${({ theme }) => theme.color.midnight};
    color: ${({ theme }) => theme.color.onDark};
  `,
  royal: css`
    background: ${({ theme }) => theme.color.royal900};
    color: ${({ theme }) => theme.color.onDark};
  `,
  gold: css`
    background: ${({ theme }) => theme.color.gold400};
    color: ${({ theme }) => theme.color.ink};
  `,
  violet: css`
    background: ${({ theme }) => theme.color.violet50};
    color: ${({ theme }) => theme.color.ink};
  `,
} as const;

/** Full-bleed band. Bands alternate tone so no two sections look alike. */
export const Band = styled.section<{
  $tone?: Tone;
  $borderTop?: boolean;
  $borderBottom?: boolean;
  $tight?: boolean;
}>`
  ${({ $tone = 'canvas' }) => toneStyles[$tone]};
  padding-block: ${({ theme, $tight }) => ($tight ? theme.space[10] : theme.space[14])};
  ${({ $borderTop, theme }) =>
    $borderTop && `border-top: 1px solid ${theme.color.lineStrong};`}
  ${({ $borderBottom, theme }) =>
    $borderBottom && `border-bottom: 1px solid ${theme.color.lineStrong};`}

  ${({ theme }) => theme.media.md} {
    padding-block: ${({ theme, $tight }) => ($tight ? theme.space[14] : theme.space[18])};
  }
`;

/** Flex row that wraps instead of overflowing. */
export const Row = styled.div<{
  $gap?: keyof typeof gapScale;
  $align?: 'start' | 'center' | 'end' | 'baseline' | 'stretch';
  $justify?: 'start' | 'center' | 'end' | 'between';
  $wrap?: boolean;
}>`
  display: flex;
  flex-wrap: ${({ $wrap = true }) => ($wrap ? 'wrap' : 'nowrap')};
  gap: ${({ theme, $gap = 'md' }) => theme.space[gapScale[$gap]]};
  align-items: ${({ $align = 'stretch' }) =>
    $align === 'start' ? 'flex-start' : $align === 'end' ? 'flex-end' : $align};
  justify-content: ${({ $justify = 'start' }) =>
    $justify === 'between'
      ? 'space-between'
      : $justify === 'start'
        ? 'flex-start'
        : $justify === 'end'
          ? 'flex-end'
          : 'center'};
`;

const gapScale = { none: 0, xs: 2, sm: 3, md: 5, lg: 8, xl: 12 } as const;

export const Stack = styled.div<{ $gap?: keyof typeof gapScale }>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme, $gap = 'md' }) => theme.space[gapScale[$gap]]};
  min-width: 0;
`;

/**
 * Auto-fitting grid. Columns collapse at narrow widths rather than
 * squeezing, which is what a fixed `repeat(n, 1fr)` would do.
 */
export const Grid = styled.div<{ $min?: string; $gap?: keyof typeof gapScale }>`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(${({ $min = '260px' }) => $min}, 1fr));
  gap: ${({ theme, $gap = 'md' }) => theme.space[gapScale[$gap]]};
`;

/** A flex child that takes the remaining width and may shrink to 0. */
export const Fill = styled.div<{ $basis?: string; $grow?: number }>`
  flex: ${({ $grow = 999, $basis = '520px' }) => `${$grow} 1 ${$basis}`};
  min-width: 0;
`;

export const Aside = styled.div<{ $basis?: string }>`
  flex: 1 1 ${({ $basis = '320px' }) => $basis};
  min-width: 0;
`;

export const Rule = styled.hr<{ $strong?: boolean }>`
  border: 0;
  border-top: 1px solid
    ${({ theme, $strong }) => ($strong ? theme.color.ink : theme.color.lineStrong)};
  margin: 0;
`;

/** Vertical rhythm helper for one-off spacing. */
export const Spacer = styled.div<{ $size?: keyof typeof gapScale }>`
  height: ${({ theme, $size = 'md' }) => theme.space[gapScale[$size]]};
`;

/** Wraps a wide table so it scrolls inside its card, never the page. */
export const ScrollX = styled.div<{ $min?: string }>`
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;

  > table {
    min-width: ${({ $min = '640px' }) => $min};
  }
`;

export const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
`;
