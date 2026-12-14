'use client';

import styled, { css } from 'styled-components';

/** Small uppercase label with the rule that precedes section eyebrows. */
export const Eyebrow = styled.div<{ $tone?: 'gold' | 'royal' | 'muted' | 'onDark' }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[3]};
  font-size: ${({ theme }) => theme.fontSize.xxs};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  letter-spacing: ${({ theme }) => theme.letterSpacing.eyebrow};
  text-transform: uppercase;
  color: ${({ theme, $tone = 'muted' }) =>
    $tone === 'gold'
      ? theme.color.gold400
      : $tone === 'royal'
        ? theme.color.royal700
        : $tone === 'onDark'
          ? theme.color.onDarkSubtle
          : theme.color.inkSubtle};
`;

export const EyebrowRule = styled.span`
  width: 44px;
  height: 1px;
  background: ${({ theme }) => theme.color.gold600};
  flex: 0 0 auto;
`;

const headingBase = css`
  font-family: ${({ theme }) => theme.font.display};
  letter-spacing: ${({ theme }) => theme.letterSpacing.display};
`;

export const Hero = styled.h1`
  ${headingBase};
  font-size: ${({ theme }) => theme.fontSize.hero};
  line-height: ${({ theme }) => theme.lineHeight.tight};
  font-weight: ${({ theme }) => theme.fontWeight.bold};
`;

export const DisplayHeading = styled.h2`
  ${headingBase};
  font-size: ${({ theme }) => theme.fontSize.display};
  line-height: ${({ theme }) => theme.lineHeight.display};
`;

export const ChapterHeading = styled.h2`
  ${headingBase};
  font-size: ${({ theme }) => theme.fontSize.chapter};
  line-height: ${({ theme }) => theme.lineHeight.display};
`;

export const SectionHeading = styled.h2`
  ${headingBase};
  font-size: ${({ theme }) => theme.fontSize.section};
  line-height: ${({ theme }) => theme.lineHeight.display};
`;

export const PanelHeading = styled.h2`
  ${headingBase};
  font-size: ${({ theme }) => theme.fontSize.lg};
  letter-spacing: ${({ theme }) => theme.letterSpacing.heading};
`;

export const CardHeading = styled.h3`
  ${headingBase};
  font-size: ${({ theme }) => theme.fontSize.xl};
  line-height: ${({ theme }) => theme.lineHeight.heading};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
`;

/**
 * The serif italic accent. Used on one or two words per page — it is the
 * identity, so it loses its force if it appears everywhere.
 */
export const Serif = styled.span<{ $tone?: 'gold' | 'royal' | 'inherit' }>`
  font-family: ${({ theme }) => theme.font.serif};
  font-style: italic;
  font-weight: ${({ theme }) => theme.fontWeight.regular};
  letter-spacing: -0.01em;
  color: ${({ theme, $tone = 'inherit' }) =>
    $tone === 'gold'
      ? theme.color.gold400
      : $tone === 'royal'
        ? theme.color.royal700
        : 'inherit'};
`;

export const Lead = styled.p<{ $onDark?: boolean }>`
  font-size: ${({ theme }) => theme.fontSize.md};
  line-height: ${({ theme }) => theme.lineHeight.body};
  color: ${({ theme, $onDark }) => ($onDark ? theme.color.onDarkMuted : theme.color.inkMuted)};
  max-width: 60ch;
`;

export const Body = styled.p<{ $onDark?: boolean; $size?: 'sm' | 'base' }>`
  font-size: ${({ theme, $size = 'base' }) => theme.fontSize[$size]};
  line-height: ${({ theme }) => theme.lineHeight.body};
  color: ${({ theme, $onDark }) => ($onDark ? theme.color.onDarkMuted : theme.color.inkMuted)};
  max-width: 68ch;
`;

export const Caption = styled.span<{ $onDark?: boolean }>`
  font-size: ${({ theme }) => theme.fontSize.xxs};
  line-height: ${({ theme }) => theme.lineHeight.snug};
  color: ${({ theme, $onDark }) => ($onDark ? theme.color.onDarkSubtle : theme.color.inkSubtle)};
`;

export const FieldLabel = styled.label`
  display: block;
  font-size: ${({ theme }) => theme.fontSize.xs};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  color: ${({ theme }) => theme.color.ink};
  margin-bottom: ${({ theme }) => theme.space[2]};
`;

/** Tabular figure. Every monetary value on the platform uses this. */
export const Figure = styled.span<{
  $size?: 'sm' | 'base' | 'lg' | 'xl' | 'xxl' | 'display';
  $tone?: 'ink' | 'royal' | 'gold' | 'success' | 'danger' | 'onDark' | 'muted';
  $display?: boolean;
}>`
  font-variant-numeric: tabular-nums;
  letter-spacing: ${({ theme }) => theme.letterSpacing.tight};
  font-weight: ${({ theme }) => theme.fontWeight.bold};
  font-family: ${({ theme, $display }) => ($display ? theme.font.display : theme.font.body)};
  font-size: ${({ theme, $size = 'base' }) =>
    $size === 'display'
      ? 'clamp(38px, 4vw, 52px)'
      : $size === 'xxl'
        ? theme.fontSize.xxl
        : $size === 'xl'
          ? theme.fontSize.xl
          : $size === 'lg'
            ? theme.fontSize.lg
            : $size === 'sm'
              ? theme.fontSize.sm
              : theme.fontSize.base};
  color: ${({ theme, $tone = 'ink' }) =>
    ({
      ink: theme.color.ink,
      royal: theme.color.royal700,
      gold: theme.color.gold700,
      success: theme.color.success,
      danger: theme.color.danger,
      onDark: theme.color.onDark,
      muted: theme.color.inkSubtle,
    })[$tone]};
`;

export const Mono = styled.span`
  font-family: ${({ theme }) => theme.font.mono};
  font-size: ${({ theme }) => theme.fontSize.xxs};
  color: ${({ theme }) => theme.color.inkSubtle};
`;

/**
 * Gold outlined chapter numeral — the editorial marker that replaces a
 * repeated eyebrow label on marketing pages.
 */
export const Numeral = styled.span<{ $onDark?: boolean }>`
  font-family: ${({ theme }) => theme.font.display};
  font-weight: ${({ theme }) => theme.fontWeight.heavy};
  font-size: clamp(48px, 5vw, 72px);
  line-height: 0.9;
  color: transparent;
  -webkit-text-stroke: 1.5px
    ${({ theme, $onDark }) => ($onDark ? theme.color.gold400 : theme.color.gold600)};
`;

export const InlineLink = styled.a`
  font-size: ${({ theme }) => theme.fontSize.base};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
`;
