'use client';

import styled from 'styled-components';

export const Track = styled.div<{ $height?: number; $onDark?: boolean }>`
  height: ${({ $height = 8 }) => `${$height}px`};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme, $onDark }) => ($onDark ? theme.color.midnight400 : theme.color.lineSoft)};
  display: flex;
  overflow: hidden;
`;

export const Segment = styled.div<{ $width: string; $color: string }>`
  width: ${({ $width }) => $width};
  background: ${({ $color }) => $color};
`;

export type BarSegment = {
  label: string;
  value: number; // percentage of the whole
  color: string;
};

/**
 * Stacked capital bar. Committed, deployed and repaid are different states of
 * money and are always drawn as separate segments, never summed.
 */
export function StackedBar({
  segments,
  height = 10,
  onDark = false,
  showLegend = false,
}: {
  segments: BarSegment[];
  height?: number;
  onDark?: boolean;
  showLegend?: boolean;
}) {
  return (
    <div>
      <Track $height={height} $onDark={onDark} role="img" aria-label={segments
        .map((s) => `${s.label} ${s.value}%`)
        .join(', ')}>
        {segments.map((s) => (
          <Segment key={s.label} $width={`${s.value}%`} $color={s.color} />
        ))}
      </Track>
      {showLegend ? (
        <Legend $onDark={onDark}>
          {segments.map((s) => (
            <LegendItem key={s.label}>
              <Swatch $color={s.color} />
              {s.label} {s.value}%
            </LegendItem>
          ))}
        </Legend>
      ) : null}
    </div>
  );
}

export const Legend = styled.div<{ $onDark?: boolean }>`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[6]};
  margin-top: ${({ theme }) => theme.space[3]};
  font-size: ${({ theme }) => theme.fontSize.xxs};
  color: ${({ theme, $onDark }) => ($onDark ? theme.color.onDarkMuted : theme.color.inkMuted)};
`;

export const LegendItem = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[2]};
`;

export const Swatch = styled.span<{ $color: string; $line?: boolean }>`
  display: inline-block;
  background: ${({ $color }) => $color};
  ${({ $line }) =>
    $line
      ? 'width: 16px; height: 3px;'
      : 'width: 10px; height: 10px; border-radius: 3px;'}
`;

/** Progress meter with a caption pair above it. */
export function ProgressMeter({
  value,
  caption,
  rightCaption,
  color,
  onDark,
}: {
  value: number;
  caption?: string;
  rightCaption?: string;
  color?: string;
  onDark?: boolean;
}) {
  return (
    <div>
      <Track $height={8} $onDark={onDark}>
        <Segment $width={`${Math.min(100, Math.max(0, value))}%`} $color={color ?? '#5B21B6'} />
      </Track>
      {caption || rightCaption ? (
        <MeterCaptions $onDark={onDark}>
          <span className="tabular">{caption}</span>
          <span className="tabular">{rightCaption}</span>
        </MeterCaptions>
      ) : null}
    </div>
  );
}

export const MeterCaptions = styled.div<{ $onDark?: boolean }>`
  display: flex;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space[3]};
  margin-top: ${({ theme }) => theme.space[3]};
  font-size: ${({ theme }) => theme.fontSize.xs};
  color: ${({ theme, $onDark }) => ($onDark ? theme.color.onDarkSubtle : theme.color.inkSubtle)};

  > span:first-child {
    font-weight: ${({ theme }) => theme.fontWeight.bold};
    color: ${({ theme, $onDark }) => ($onDark ? theme.color.onDark : theme.color.ink)};
    font-size: ${({ theme }) => theme.fontSize.sm};
  }
`;
