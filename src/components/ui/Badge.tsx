'use client';

import styled from 'styled-components';
import type { DefaultTheme } from 'styled-components';

export type BadgeTone =
  | 'neutral'
  | 'royal'
  | 'gold'
  | 'success'
  | 'warning'
  | 'danger'
  | 'onDark'
  | 'featured';

const toneColors = (theme: DefaultTheme, tone: BadgeTone) =>
  ({
    neutral: { fg: theme.color.inkMuted, bg: theme.color.surfaceSunken, border: 'transparent' },
    royal: { fg: theme.color.royal700, bg: theme.color.violet100, border: 'transparent' },
    gold: { fg: theme.color.gold700, bg: theme.color.gold100, border: 'transparent' },
    success: { fg: theme.color.success, bg: theme.color.successSoft, border: 'transparent' },
    warning: { fg: theme.color.warning, bg: theme.color.warningSoft, border: 'transparent' },
    danger: { fg: theme.color.danger, bg: theme.color.dangerSoft, border: 'transparent' },
    onDark: { fg: theme.color.gold400, bg: 'transparent', border: theme.color.midnight200 },
    featured: { fg: theme.color.ink, bg: theme.color.gold400, border: 'transparent' },
  })[tone];

/**
 * Status pill. Statuses differ in lightness as well as hue, so they remain
 * distinguishable without relying on colour alone.
 */
export const Badge = styled.span<{ $tone?: BadgeTone }>`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[1]};
  font-size: ${({ theme }) => theme.fontSize.micro};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  line-height: 1.4;
  padding: 4px 10px;
  border-radius: ${({ theme }) => theme.radii.pill};
  white-space: nowrap;
  color: ${({ theme, $tone = 'neutral' }) => toneColors(theme, $tone).fg};
  background: ${({ theme, $tone = 'neutral' }) => toneColors(theme, $tone).bg};
  border: 1px solid ${({ theme, $tone = 'neutral' }) => toneColors(theme, $tone).border};
`;

/** Numeric count used in navigation. */
export const CountBadge = styled.span`
  font-variant-numeric: tabular-nums;
  font-size: ${({ theme }) => theme.fontSize.micro};
  font-weight: ${({ theme }) => theme.fontWeight.bold};
  color: ${({ theme }) => theme.color.ink};
  background: ${({ theme }) => theme.color.gold400};
  border-radius: ${({ theme }) => theme.radii.pill};
  padding: 2px 7px;
`;

export const Avatar = styled.span<{ $bg?: string; $size?: number }>`
  flex: 0 0 auto;
  width: ${({ $size = 34 }) => `${$size}px`};
  height: ${({ $size = 34 }) => `${$size}px`};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme, $bg }) => $bg ?? theme.color.royal700};
  color: ${({ theme }) => theme.color.onDark};
  font-size: ${({ theme }) => theme.fontSize.xxs};
  font-weight: ${({ theme }) => theme.fontWeight.bold};
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

export const AvatarStack = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.space[2]};
  align-items: center;
  flex-wrap: wrap;
`;
