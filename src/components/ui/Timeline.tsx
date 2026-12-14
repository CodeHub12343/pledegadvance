'use client';

import styled from 'styled-components';

export type TimelineStep = {
  label: string;
  when: string;
  state: 'done' | 'current' | 'upcoming';
};

const Wrap = styled.ol`
  display: flex;
  flex-wrap: wrap;
  margin: 0;
  padding: 0;
`;

const Step = styled.li`
  flex: 1 1 130px;
  min-width: 0;
  padding-right: ${({ theme }) => theme.space[3]};
`;

const Marker = styled.div`
  display: flex;
  align-items: center;
`;

const Dot = styled.span<{ $state: TimelineStep['state'] }>`
  flex: 0 0 auto;
  width: 14px;
  height: 14px;
  border-radius: ${({ theme }) => theme.radii.pill};
  box-sizing: border-box;
  background: ${({ theme, $state }) =>
    $state === 'done' ? theme.color.success : theme.color.surface};
  border: 3px solid
    ${({ theme, $state }) =>
      $state === 'done'
        ? theme.color.success
        : $state === 'current'
          ? theme.color.royal700
          : '#D8D2C6'};
`;

const Bar = styled.span<{ $state: TimelineStep['state']; $last?: boolean }>`
  flex: 1 1 auto;
  height: 2px;
  background: ${({ theme, $state, $last }) =>
    $last
      ? 'transparent'
      : $state === 'done'
        ? theme.color.success
        : $state === 'current'
          ? theme.color.line
          : theme.color.line};
`;

const StepLabel = styled.div<{ $state: TimelineStep['state'] }>`
  font-size: ${({ theme }) => theme.fontSize.xs};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  margin-top: ${({ theme }) => theme.space[3]};
  color: ${({ theme, $state }) =>
    $state === 'upcoming'
      ? theme.color.inkSubtle
      : $state === 'current'
        ? theme.color.royal700
        : theme.color.ink};
`;

const StepWhen = styled.div`
  font-variant-numeric: tabular-nums;
  font-size: ${({ theme }) => theme.fontSize.xxs};
  color: ${({ theme }) => theme.color.inkSubtle};
  margin-top: 2px;
`;

/** Horizontal application progress rail. */
export function StepTimeline({ steps }: { steps: TimelineStep[] }) {
  return (
    <Wrap>
      {steps.map((s, i) => (
        <Step key={s.label}>
          <Marker>
            <Dot $state={s.state} />
            <Bar $state={s.state} $last={i === steps.length - 1} />
          </Marker>
          <StepLabel $state={s.state}>{s.label}</StepLabel>
          <StepWhen>{s.when}</StepWhen>
        </Step>
      ))}
    </Wrap>
  );
}

/* ---------- Vertical numbered process (application review) ---------- */

export const ProcessList = styled.ol`
  margin: 0;
  padding: 0;
`;

export const ProcessStep = styled.li<{ $last?: boolean }>`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[9]};
  align-items: flex-start;
  padding-block: ${({ theme }) => theme.space[7]};
  border-top: 1px solid ${({ theme }) => theme.color.lineStrong};
  ${({ $last, theme }) => $last && `border-bottom: 1px solid ${theme.color.lineStrong};`}
`;

export const ProcessNumber = styled.span<{ $tone?: 'royal' | 'gold' }>`
  flex: 0 0 80px;
  font-family: ${({ theme }) => theme.font.display};
  font-variant-numeric: tabular-nums;
  font-size: ${({ theme }) => theme.fontSize.md};
  font-weight: ${({ theme }) => theme.fontWeight.bold};
  color: ${({ theme, $tone = 'royal' }) =>
    $tone === 'gold' ? theme.color.gold600 : theme.color.royal700};
`;

export const ProcessTitle = styled.h3`
  flex: 1 1 240px;
  min-width: 0;
  font-size: ${({ theme }) => theme.fontSize.xl};
  line-height: ${({ theme }) => theme.lineHeight.heading};
`;

export const ProcessBody = styled.p`
  flex: 999 1 320px;
  min-width: 0;
  font-size: ${({ theme }) => theme.fontSize.base};
  line-height: ${({ theme }) => theme.lineHeight.body};
  color: ${({ theme }) => theme.color.inkMuted};
`;

export const ProcessVisual = styled.div`
  flex: 0 0 160px;
  display: flex;
  align-items: flex-end;
  gap: ${({ theme }) => theme.space[1]};
  height: 64px;
`;

/* ---------- Status checklist (application / partner status) ---------- */

export const StatusList = styled.ol`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[4]};
`;

export const StatusItem = styled.li`
  display: flex;
  gap: ${({ theme }) => theme.space[3]};
  align-items: flex-start;
`;

export const StatusNumber = styled.span<{ $state: 'done' | 'current' | 'upcoming' }>`
  flex: 0 0 auto;
  width: 24px;
  height: 24px;
  border-radius: ${({ theme }) => theme.radii.pill};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: ${({ theme }) => theme.fontSize.xxs};
  font-weight: ${({ theme }) => theme.fontWeight.bold};
  background: ${({ theme, $state }) =>
    $state === 'done'
      ? theme.color.success
      : $state === 'current'
        ? theme.color.violet500
        : theme.color.midnight400};
  color: ${({ theme, $state }) =>
    $state === 'upcoming' ? theme.color.onDarkSubtle : theme.color.onDark};
`;
