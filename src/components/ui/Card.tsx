'use client';

import Image from 'next/image';
import type { CSSProperties, ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { Figure } from './Typography';

export type CardTone = 'surface' | 'canvas' | 'midnight' | 'royal' | 'violet' | 'warning' | 'danger' | 'success';

const cardTones = {
  surface: css`
    background: ${({ theme }) => theme.color.surface};
    border: 1px solid ${({ theme }) => theme.color.line};
    color: ${({ theme }) => theme.color.ink};
  `,
  canvas: css`
    background: ${({ theme }) => theme.color.canvas};
    border: 1px solid ${({ theme }) => theme.color.line};
    color: ${({ theme }) => theme.color.ink};
  `,
  midnight: css`
    background: ${({ theme }) => theme.color.midnight};
    border: 1px solid transparent;
    color: ${({ theme }) => theme.color.onDark};
  `,
  royal: css`
    background: ${({ theme }) => theme.color.royal900};
    border: 1px solid transparent;
    color: ${({ theme }) => theme.color.onDark};
  `,
  violet: css`
    background: ${({ theme }) => theme.color.violet50};
    border: 1px solid #ded3f4;
    color: ${({ theme }) => theme.color.ink};
  `,
  warning: css`
    background: ${({ theme }) => theme.color.warningSoft};
    border: 1px solid #f0dcb4;
    color: ${({ theme }) => theme.color.warningDark};
  `,
  danger: css`
    background: ${({ theme }) => theme.color.dangerSoft};
    border: 1px solid ${({ theme }) => theme.color.dangerLine};
    color: ${({ theme }) => theme.color.dangerDark};
  `,
  success: css`
    background: ${({ theme }) => theme.color.successSoft};
    border: 1px solid ${({ theme }) => theme.color.successLine};
    color: ${({ theme }) => theme.color.successDark};
  `,
} as const;

export const Card = styled.div<{
  $tone?: CardTone;
  $pad?: 'sm' | 'md' | 'lg';
  $radius?: 'lg' | 'xl' | 'xxl';
  $interactive?: boolean;
}>`
  ${({ $tone = 'surface' }) => cardTones[$tone]};
  border-radius: ${({ theme, $radius = 'lg' }) => theme.radii[$radius]};
  padding: ${({ theme, $pad = 'md' }) =>
    $pad === 'sm' ? theme.space[5] : $pad === 'lg' ? theme.space[9] : theme.space[6]};
  min-width: 0;

  ${({ $interactive, theme }) =>
    $interactive &&
    css`
      display: block;
      color: inherit;
      transition:
        border-color ${theme.motion.fast},
        transform ${theme.motion.fast};
      &:hover {
        border-color: ${theme.color.violet200};
        transform: translateY(-2px);
      }
    `}
`;

/** Card with no padding, for media-led cards that bleed to the edge. */
export const MediaCard = styled.a<{ $tone?: CardTone }>`
  ${({ $tone = 'surface' }) => cardTones[$tone]};
  display: block;
  color: inherit;
  border-radius: ${({ theme }) => theme.radii.xl};
  overflow: hidden;
  min-width: 0;
  transition: transform ${({ theme }) => theme.motion.fast};

  &:hover {
    transform: translateY(-2px);
    color: inherit;
  }
`;

export const CardHeader = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[3]};
  align-items: baseline;
  justify-content: space-between;
`;

/**
 * A ruled list row — the house alternative to nesting another card.
 * Rows are separated by hairlines, never by boxes inside boxes.
 */
export const ListRow = styled.div<{ $last?: boolean; $onDark?: boolean }>`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[3]};
  align-items: center;
  padding-block: ${({ theme }) => theme.space[3]};
  border-top: 1px solid
    ${({ theme, $onDark }) => ($onDark ? theme.color.midnight400 : theme.color.lineSoft)};
  ${({ $last, theme, $onDark }) =>
    $last &&
    `border-bottom: 1px solid ${$onDark ? theme.color.midnight400 : theme.color.lineSoft};`}
`;

/**
 * Divided statistic rail: several figures separated by vertical rules.
 *
 * Below md the rail is a two-up plate rather than one column — a single
 * column put each figure and its caption on the same line, so figures read
 * as "$214,800Pledged". The figure and caption are forced onto their own
 * lines and the cells keep a hairline between them.
 */
export const StatRail = styled.div<{ $onDark?: boolean }>`
  display: grid;
  grid-template-columns: 1fr 1fr;
  border-top: 1px solid
    ${({ theme, $onDark }) => ($onDark ? theme.color.midnight400 : theme.color.line)};

  > * {
    min-width: 0;
    padding: ${({ theme }) => `${theme.space[4]} ${theme.space[4]} ${theme.space[4]} 0`};
    /* half-width cells also carry email addresses and other unbreakable
       strings, which would otherwise push the page wider. break-word, not
       anywhere: anywhere also lets the cell shrink below its longest word,
       which broke "COMMITTED" across two lines. */
    overflow-wrap: break-word;
  }
  > *:nth-child(odd) {
    padding-right: ${({ theme }) => theme.space[4]};
    border-right: 1px solid
      ${({ theme, $onDark }) => ($onDark ? theme.color.midnight400 : theme.color.lineSoft)};
  }
  > *:nth-child(even) {
    padding-left: ${({ theme }) => theme.space[4]};
  }
  > *:not(:nth-last-child(-n + 2)) {
    border-bottom: 1px solid
      ${({ theme, $onDark }) => ($onDark ? theme.color.midnight400 : theme.color.lineSoft)};
  }

  /*
   * Figure over caption at every width. Both are spans, so by default they
   * ran together — "$214,800Pledged" on a page masthead, and the four
   * capital states reading "04 · INVESTOR EARNINGS$8,240Recorded per…".
   */
  > * > span,
  > * > div > span {
    display: block;
  }

  /*
   * Below md the figure is sized down to fit a half-width cell. Size the
   * figure itself rather than the first span — a rail cell may lead with
   * its caption, as the four capital states do, and sizing by position
   * set a caption in 26px and broke the word across two lines.
   */
  ${({ theme }) => theme.media.belowMd} {
    ${Figure} {
      font-size: 26px;
      line-height: 1.1;
    }
  }

  ${({ theme }) => theme.media.md} {
    grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));

    > * {
      padding: ${({ theme }) => `${theme.space[6]} ${theme.space[5]} ${theme.space[6]} 0`};
      border-right: 1px solid
        ${({ theme, $onDark }) => ($onDark ? theme.color.midnight400 : theme.color.lineSoft)};
      border-bottom: 0;
    }
    > *:nth-child(even) {
      padding-left: 0;
    }
    > *:last-child {
      border-right: 0;
    }
  }
`;

type PictureSlotProps = {
  $ratio?: string;
  $tint?: string;
  $fg?: string;
  $minHeight?: string;
};

/** Image placeholder that a real asset replaces 1:1. */
export const PictureSlot = styled.div<PictureSlotProps>`
  width: 100%;
  aspect-ratio: ${({ $ratio = '16 / 9' }) => $ratio};
  ${({ $minHeight }) => $minHeight && `min-height: ${$minHeight};`}
  background: ${({ theme, $tint }) => $tint ?? theme.color.violet100};
  color: ${({ theme, $fg }) => $fg ?? theme.color.royal700};
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: ${({ theme }) => theme.space[4]};
  font-size: ${({ theme }) => theme.fontSize.xxs};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
`;

/**
 * Picture frame. Renders the real photograph when a campaign has one and falls
 * back to the labelled placeholder when it does not, so a campaign without
 * artwork still lays out at the same size instead of collapsing.
 */
export function Picture({
  src,
  alt,
  children,
  className,
  ...slot
}: {
  src?: string;
  alt?: string;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
} & PictureSlotProps) {
  if (!src) {
    return (
      <PictureSlot className={className} {...slot}>
        {children}
      </PictureSlot>
    );
  }
  return (
    <PictureFrame className={className} {...slot}>
      <Image src={src} alt={alt ?? ''} fill sizes="(max-width: 767px) 50vw, 640px" />
    </PictureFrame>
  );
}

const PictureFrame = styled(PictureSlot)`
  position: relative;
  overflow: hidden;
  padding: 0;

  > img {
    object-fit: cover;
  }
`;

