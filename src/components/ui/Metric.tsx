'use client';

import styled from 'styled-components';
import { Figure } from './Typography';

export type MetricTone = 'ink' | 'royal' | 'gold' | 'success' | 'danger' | 'onDark';

/*
 * Two up below md. One column turned four figures into four full-width
 * bands and pushed everything else off the first screen.
 */
export const MetricRail = styled.div<{ $onDark?: boolean }>`
  display: grid;
  grid-template-columns: 1fr 1fr;

  /*
   * 220px in the tablet band so four metrics fall as 2 x 2 rather than
   * three across and one orphan beside an empty cell.
   */
  ${({ theme }) => theme.media.md} {
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  }

  ${({ theme }) => theme.media.lg} {
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  }
  background: ${({ theme, $onDark }) => ($onDark ? 'transparent' : theme.color.surface)};
  border: 1px solid ${({ theme, $onDark }) => ($onDark ? theme.color.midnight400 : theme.color.line)};
  border-radius: ${({ theme }) => theme.radii.lg};
  overflow: hidden;
`;

export const MetricCell = styled.div<{ $onDark?: boolean }>`
  padding: ${({ theme }) => theme.space[5]};

  ${({ theme }) => theme.media.belowMd} {
    padding: ${({ theme }) => theme.space[4]};

    /* a 34px figure does not fit a half-width cell. Size the figure
       itself — a structural selector also caught the sub-label beside
       the sparkline and set "61% of request" in 23px. */
    ${Figure} {
      font-size: 23px;
      line-height: 1.1;
    }
  }
  border-right: 1px solid
    ${({ theme, $onDark }) => ($onDark ? theme.color.midnight400 : theme.color.lineSoft)};
  border-bottom: 1px solid
    ${({ theme, $onDark }) => ($onDark ? theme.color.midnight400 : theme.color.lineSoft)};
  min-width: 0;
`;

export const MetricLabel = styled.div<{ $onDark?: boolean }>`
  font-size: ${({ theme }) => theme.fontSize.xxs};
  color: ${({ theme, $onDark }) => ($onDark ? theme.color.onDarkSubtle : theme.color.inkSubtle)};
`;

export const MetricSub = styled.div<{ $onDark?: boolean }>`
  font-size: ${({ theme }) => theme.fontSize.xxs};
  color: ${({ theme, $onDark }) => ($onDark ? theme.color.onDarkSubtle : theme.color.inkSubtle)};
  margin-top: ${({ theme }) => theme.space[1]};
`;

const MetricValue = styled.div`
  margin-top: ${({ theme }) => theme.space[2]};
`;

const SparkRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space[3]};
  margin-top: ${({ theme }) => theme.space[3]};
`;

/**
 * Sparkline. Values are normalised to the box, so any series can be passed
 * without pre-scaling. Decorative: the figure beside it carries the meaning.
 */
export function Sparkline({
  values,
  color = '#5B21B6',
  width = 72,
  height = 22,
}: {
  values: number[];
  color?: string;
  width?: number;
  height?: number;
}) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const step = (width - 4) / (values.length - 1);
  const d = values
    .map((v, i) => {
      const x = 2 + i * step;
      const y = height - 2 - ((v - min) / span) * (height - 4);
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      aria-hidden="true"
      style={{ flex: '0 0 auto' }}
    >
      <path d={d} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export type MetricProps = {
  label: string;
  value: string;
  sub?: string;
  tone?: MetricTone;
  spark?: number[];
  onDark?: boolean;
};

const toneToColor: Record<MetricTone, string> = {
  ink: '#17131F',
  royal: '#5B21B6',
  gold: '#B4720A',
  success: '#157F5B',
  danger: '#B42318',
  onDark: '#E8C77A',
};

export function Metric({ label, value, sub, tone = 'ink', spark, onDark }: MetricProps) {
  return (
    <MetricCell $onDark={onDark}>
      <MetricLabel $onDark={onDark}>{label}</MetricLabel>
      <MetricValue>
        <Figure $size="xxl" $display $tone={onDark && tone === 'ink' ? 'onDark' : tone}>
          {value}
        </Figure>
      </MetricValue>
      {spark ? (
        <SparkRow>
          {sub ? <MetricLabel $onDark={onDark}>{sub}</MetricLabel> : <span />}
          <Sparkline values={spark} color={toneToColor[tone]} />
        </SparkRow>
      ) : sub ? (
        <MetricSub $onDark={onDark}>{sub}</MetricSub>
      ) : null}
    </MetricCell>
  );
}
