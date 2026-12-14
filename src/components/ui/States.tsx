'use client';

import type { ReactNode } from 'react';
import styled, { keyframes } from 'styled-components';
import { Card } from './Card';

/* ---------- Empty ---------- */

const EmptyWrap = styled.div`
  padding: ${({ theme }) => `${theme.space[12]} ${theme.space[5]}`};
  text-align: center;
  border-top: 1px solid ${({ theme }) => theme.color.lineSoft};
`;

const EmptyTitle = styled.h3`
  font-size: ${({ theme }) => theme.fontSize.lg};
`;

const EmptyBody = styled.p`
  margin: ${({ theme }) => `${theme.space[2]} auto ${theme.space[5]}`};
  font-size: ${({ theme }) => theme.fontSize.sm};
  color: ${({ theme }) => theme.color.inkSubtle};
  max-width: 400px;
  line-height: ${({ theme }) => theme.lineHeight.body};
`;

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <EmptyWrap>
      <EmptyTitle>{title}</EmptyTitle>
      <EmptyBody>{body}</EmptyBody>
      {action}
    </EmptyWrap>
  );
}

/* ---------- Loading ---------- */

const shimmer = keyframes`
  0% { opacity: 0.55; }
  50% { opacity: 1; }
  100% { opacity: 0.55; }
`;

export const SkeletonLine = styled.div<{ $w?: string; $h?: number }>`
  width: ${({ $w = '100%' }) => $w};
  height: ${({ $h = 10 }) => `${$h}px`};
  border-radius: 6px;
  background: ${({ theme }) => theme.color.lineSoft};
  animation: ${shimmer} 1.4s ease-in-out infinite;

  & + & {
    margin-top: ${({ theme }) => theme.space[2]};
  }
`;

export function LoadingCard({ label = 'Loading…' }: { label?: string }) {
  return (
    <Card $pad="sm" aria-busy="true" aria-live="polite">
      <SkeletonLine $w="45%" $h={12} />
      <SkeletonLine $w="70%" $h={26} />
      <SkeletonLine />
      <SkeletonLine $w="80%" />
      <StateCaption>{label}</StateCaption>
    </Card>
  );
}

const StateCaption = styled.div`
  margin-top: ${({ theme }) => theme.space[4]};
  font-size: ${({ theme }) => theme.fontSize.xxs};
  color: ${({ theme }) => theme.color.inkSubtle};
`;

/* ---------- Inline notice ---------- */

export type NoticeTone = 'warning' | 'danger' | 'success' | 'info';

const NoticeWrap = styled.div<{ $tone: NoticeTone }>`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[3]};
  align-items: center;
  padding: ${({ theme }) => theme.space[4]};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme, $tone }) =>
    ({
      warning: theme.color.warningSoft,
      danger: theme.color.dangerSoft,
      success: theme.color.successSoft,
      info: theme.color.violet50,
    })[$tone]};
  color: ${({ theme, $tone }) =>
    ({
      warning: theme.color.warningDark,
      danger: theme.color.dangerDark,
      success: theme.color.successDark,
      info: theme.color.royal900,
    })[$tone]};
`;

const NoticeBody = styled.div`
  flex: 999 1 260px;
  min-width: 0;
`;

const NoticeTitle = styled.div`
  font-size: ${({ theme }) => theme.fontSize.sm};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
`;

const NoticeText = styled.div`
  font-size: ${({ theme }) => theme.fontSize.xs};
  line-height: ${({ theme }) => theme.lineHeight.snug};
  margin-top: 3px;
`;

export function AlertIcon({ tone }: { tone: NoticeTone }) {
  const stroke =
    tone === 'danger' ? '#B42318' : tone === 'success' ? '#0E5C42' : tone === 'info' ? '#2E1065' : '#B4720A';
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true" style={{ flex: '0 0 auto' }}>
      <circle cx="8" cy="8" r="7" fill="none" stroke={stroke} strokeWidth="1.6" />
      <path d="M8 4.5v4.2M8 11.2v.6" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function Notice({
  tone = 'warning',
  title,
  children,
  action,
}: {
  tone?: NoticeTone;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <NoticeWrap $tone={tone} role={tone === 'danger' ? 'alert' : 'status'}>
      <AlertIcon tone={tone} />
      <NoticeBody>
        <NoticeTitle>{title}</NoticeTitle>
        {children ? <NoticeText>{children}</NoticeText> : null}
      </NoticeBody>
      {action}
    </NoticeWrap>
  );
}

/* ---------- Risk disclosure ---------- */

const RiskWrap = styled.div`
  background: ${({ theme }) => theme.color.dangerSoft};
  border: 1px solid ${({ theme }) => theme.color.dangerLine};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: ${({ theme }) => `${theme.space[5]} ${theme.space[6]}`};
`;

const RiskLabel = styled.div`
  font-size: ${({ theme }) => theme.fontSize.micro};
  font-weight: ${({ theme }) => theme.fontWeight.bold};
  letter-spacing: ${({ theme }) => theme.letterSpacing.label};
  text-transform: uppercase;
  color: ${({ theme }) => theme.color.dangerDark};
`;

const RiskBody = styled.p`
  margin-top: ${({ theme }) => theme.space[2]};
  font-size: ${({ theme }) => theme.fontSize.xs};
  line-height: ${({ theme }) => theme.lineHeight.relaxed};
  color: ${({ theme }) => theme.color.dangerDark};
  max-width: 940px;
`;

/**
 * Risk disclosure block. Required wherever capital, returns or
 * participation terms are shown.
 */
export function RiskNotice({
  label = 'Risk disclosure',
  children,
}: {
  label?: string;
  children: ReactNode;
}) {
  return (
    <RiskWrap>
      <RiskLabel>{label}</RiskLabel>
      <RiskBody>{children}</RiskBody>
    </RiskWrap>
  );
}
