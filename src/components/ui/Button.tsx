'use client';

import styled, { css } from 'styled-components';

export type ButtonVariant =
  | 'primary' // royal purple — the platform's main action
  | 'gold' // capital / investor moments only
  | 'secondary' // outlined on light
  | 'ghost' // low emphasis
  | 'dark' // solid ink on light bands
  | 'onDark' // outlined on dark bands
  | 'danger';

export type ButtonSize = 'sm' | 'md' | 'lg';

const variants = {
  primary: css`
    background: ${({ theme }) => theme.color.royal700};
    color: ${({ theme }) => theme.color.onDark};
    border-color: ${({ theme }) => theme.color.royal700};
    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.color.royal900};
      border-color: ${({ theme }) => theme.color.royal900};
    }
  `,
  gold: css`
    background: ${({ theme }) => theme.color.gold400};
    color: ${({ theme }) => theme.color.ink};
    border-color: ${({ theme }) => theme.color.gold400};
    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.color.gold600};
      border-color: ${({ theme }) => theme.color.gold600};
    }
  `,
  secondary: css`
    background: ${({ theme }) => theme.color.surface};
    color: ${({ theme }) => theme.color.royal700};
    border-color: ${({ theme }) => theme.color.violet200};
    &:hover:not(:disabled) {
      border-color: ${({ theme }) => theme.color.royal700};
    }
  `,
  ghost: css`
    background: ${({ theme }) => theme.color.surfaceSunken};
    color: ${({ theme }) => theme.color.inkMuted};
    border-color: transparent;
    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.color.lineSoft};
    }
  `,
  dark: css`
    background: ${({ theme }) => theme.color.ink};
    color: ${({ theme }) => theme.color.onDark};
    border-color: ${({ theme }) => theme.color.ink};
    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.color.midnight};
    }
  `,
  onDark: css`
    background: transparent;
    color: ${({ theme }) => theme.color.onDark};
    border-color: ${({ theme }) => theme.color.midnight200};
    &:hover:not(:disabled) {
      border-color: ${({ theme }) => theme.color.gold400};
      color: ${({ theme }) => theme.color.gold400};
    }
  `,
  danger: css`
    background: ${({ theme }) => theme.color.danger};
    color: ${({ theme }) => theme.color.onDark};
    border-color: ${({ theme }) => theme.color.danger};
    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.color.dangerDark};
    }
  `,
} as const;

const sizes = {
  sm: css`
    font-size: ${({ theme }) => theme.fontSize.xs};
    padding: 10px 16px;
  `,
  md: css`
    font-size: ${({ theme }) => theme.fontSize.sm};
    padding: 12px 20px;
  `,
  lg: css`
    font-size: ${({ theme }) => theme.fontSize.base};
    padding: 16px 26px;
  `,
} as const;

const buttonBase = css<{ $variant?: ButtonVariant; $size?: ButtonSize; $block?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space[2]};
  width: ${({ $block }) => ($block ? '100%' : 'auto')};
  /* 44px minimum touch target at every size. */
  min-height: 44px;
  border-radius: ${({ theme }) => theme.radii.pill};
  border: 1.5px solid transparent;
  font-family: ${({ theme }) => theme.font.body};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  text-align: center;
  cursor: pointer;
  transition:
    background ${({ theme }) => theme.motion.fast},
    border-color ${({ theme }) => theme.motion.fast},
    color ${({ theme }) => theme.motion.fast};
  ${({ $size = 'md' }) => sizes[$size]};
  ${({ $variant = 'primary' }) => variants[$variant]};

  &:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }
`;

export const Button = styled.button<{
  $variant?: ButtonVariant;
  $size?: ButtonSize;
  $block?: boolean;
}>`
  ${buttonBase};
`;

/** Same styling for anchors, so a link can carry a primary action. */
export const ButtonLink = styled.a<{
  $variant?: ButtonVariant;
  $size?: ButtonSize;
  $block?: boolean;
}>`
  ${buttonBase};
  text-decoration: none;

  &:hover {
    color: ${({ $variant = 'primary', theme }) =>
      $variant === 'gold' || $variant === 'secondary' ? theme.color.ink : undefined};
  }
`;

/** Icon-only control. Always needs an aria-label. */
export const IconButton = styled.button`
  position: relative;
  width: 44px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: ${({ theme }) => theme.radii.pill};
  border: 1px solid ${({ theme }) => theme.color.lineStrong};
  background: ${({ theme }) => theme.color.surface};
  cursor: pointer;
  transition: border-color ${({ theme }) => theme.motion.fast};

  &:hover {
    border-color: ${({ theme }) => theme.color.royal700};
  }
`;

export const Dot = styled.span`
  position: absolute;
  top: 6px;
  right: 7px;
  width: 8px;
  height: 8px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.color.danger};
`;

/** Text link with a trailing arrow, used to end marketing sections. */
export const ArrowLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[2]};
  font-size: ${({ theme }) => theme.fontSize.base};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};

  &::after {
    content: '→';
    transition: transform ${({ theme }) => theme.motion.fast};
  }
  &:hover::after {
    transform: translateX(3px);
  }
`;
