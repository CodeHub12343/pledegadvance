'use client';

import styled from 'styled-components';

/* ---------- Filter pills (marketplace filters) ---------- */

export const PillRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[2]};
`;

export const Pill = styled.button<{ $active?: boolean; $onDark?: boolean }>`
  min-height: 44px;
  padding: 11px 17px;
  border-radius: ${({ theme }) => theme.radii.pill};
  font-size: ${({ theme }) => theme.fontSize.xs};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  cursor: pointer;
  transition: all ${({ theme }) => theme.motion.fast};
  border: 1px solid
    ${({ theme, $active, $onDark }) =>
      $active
        ? $onDark
          ? theme.color.gold400
          : theme.color.royal700
        : $onDark
          ? theme.color.midnight300
          : '#D6D0C6'};
  background: ${({ theme, $active, $onDark }) =>
    $active ? ($onDark ? theme.color.gold400 : theme.color.royal700) : 'transparent'};
  color: ${({ theme, $active, $onDark }) =>
    $active
      ? $onDark
        ? theme.color.ink
        : theme.color.onDark
      : $onDark
        ? theme.color.onDarkMuted
        : theme.color.inkMuted};
`;

/* ---------- Segmented control (portal views) ---------- */

export const Segmented = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.space[1]};
  background: ${({ theme }) => theme.color.surfaceSunken};
  border-radius: ${({ theme }) => theme.radii.pill};
  padding: 4px;
`;

export const SegmentButton = styled.button<{ $active?: boolean }>`
  min-height: 40px;
  padding: 9px 16px;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.pill};
  font-size: ${({ theme }) => theme.fontSize.xs};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  cursor: pointer;
  background: ${({ theme, $active }) => ($active ? theme.color.surface : 'transparent')};
  color: ${({ theme, $active }) => ($active ? theme.color.ink : theme.color.inkSubtle)};
  box-shadow: ${({ theme, $active }) => ($active ? theme.shadows.sm : 'none')};
  transition: background ${({ theme }) => theme.motion.fast};
`;

/* ---------- Contents rail (marketing chapter index) ---------- */

export const ContentsBar = styled.nav`
  background: ${({ theme }) => theme.color.midnight700};
`;

export const ContentsInner = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[2]};
  padding-block: ${({ theme }) => theme.space[3]};
  font-size: ${({ theme }) => theme.fontSize.micro};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  letter-spacing: 0.1em;
  /* below md the index wraps into rows of chips — no sideways scrolling */
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[2]};

  a {
    flex: 0 0 auto;
    color: ${({ theme }) => theme.color.onDarkMuted};
    border: 1px solid ${({ theme }) => theme.color.midnight300};
    border-radius: ${({ theme }) => theme.radii.pill};
    padding: 7px 12px;
  }
  a:hover {
    color: ${({ theme }) => theme.color.gold400};
  }

  ${({ theme }) => theme.media.md} {
    gap: ${({ theme }) => theme.space[7]};
    padding-block: ${({ theme }) => theme.space[4]};
    font-size: ${({ theme }) => theme.fontSize.xxs};

    a {
      border: 0;
      border-radius: 0;
      padding: 0;
    }
  }
`;

export const ContentsLabel = styled.span`
  flex: 0 0 auto;
  color: ${({ theme }) => theme.color.gold400};
  display: none;

  ${({ theme }) => theme.media.md} {
    display: inline;
  }
`;
