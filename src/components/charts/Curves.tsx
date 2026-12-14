'use client';

import styled from 'styled-components';

const ChartSvg = styled.svg`
  width: 100%;
  height: auto;
  display: block;
`;

const Axis = styled.div<{ $onDark?: boolean }>`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[4]};
  justify-content: space-between;
  margin-top: ${({ theme }) => theme.space[3]};
  font-size: ${({ theme }) => theme.fontSize.xxs};
  color: ${({ theme, $onDark }) => ($onDark ? theme.color.onDarkSubtle : theme.color.inkSubtle)};
`;

/**
 * The financed-vs-paused pledge curve: the core argument of the product,
 * drawn rather than asserted.
 */
export function PledgeGapChart() {
  return (
    <>
      <ChartSvg
        viewBox="0 0 640 240"
        role="img"
        aria-label="Two pledge curves over twenty-four days: with financed marketing spend pledges keep compounding, while a paused-spend curve flattens from day twelve"
      >
        <path d="M0 232H640" stroke="#E0DAD0" strokeWidth="1" />
        <path d="M0 174H640M0 116H640M0 58H640" stroke="#EFEAE2" strokeWidth="1" />
        <path
          d="M0 226 C 90 220, 150 206, 210 184 C 280 158, 330 120, 400 86 C 470 54, 540 32, 640 14"
          fill="none"
          stroke="#C9961B"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M0 226 C 90 220, 150 206, 210 184 C 280 166, 340 160, 410 156 C 490 152, 560 150, 640 148"
          fill="none"
          stroke="#9B93B0"
          strokeWidth="3"
          strokeDasharray="7 7"
          strokeLinecap="round"
        />
        <path d="M210 184V232" stroke="#9B93B0" strokeWidth="1" strokeDasharray="4 5" />
        <circle cx="210" cy="184" r="5" fill="#17131F" />
      </ChartSvg>
      <Axis>
        <span>Day 1</span>
        <span>Day 12 · working capital runs out</span>
        <span>Day 24 · close</span>
      </Axis>
    </>
  );
}

/** Campaign pledge performance with the deployment marker. */
export function PledgePerformanceChart() {
  return (
    <>
      <ChartSvg
        viewBox="0 0 640 200"
        role="img"
        aria-label="Cumulative pledges across twenty-four days, with capital deployed from day fourteen and the curve steepening after it"
      >
        <path d="M0 192H640" stroke="#E0DAD0" strokeWidth="1" />
        <path d="M0 144H640M0 96H640M0 48H640" stroke="#EFEAE2" strokeWidth="1" />
        <path
          d="M0 186 C 80 180, 140 170, 200 156 C 260 142, 300 130, 360 104 C 430 74, 520 44, 640 20"
          fill="none"
          stroke="#5B21B6"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path d="M360 104V192" stroke="#C9961B" strokeWidth="1.5" strokeDasharray="5 5" />
        <circle cx="360" cy="104" r="5" fill="#C9961B" />
      </ChartSvg>
      <Axis>
        <span>Day 1</span>
        <span style={{ color: '#B4720A', fontWeight: 600 }}>Day 14 · first tranche deployed</span>
        <span>Day 24 · close</span>
      </Axis>
    </>
  );
}

/** Creator view: pledge velocity against tranche releases. */
export function VelocityChart() {
  return (
    <>
      <ChartSvg
        viewBox="0 0 640 180"
        role="img"
        aria-label="Cumulative pledges over twenty-four days with tranche releases marked on day two and day nine"
      >
        <path d="M0 172H640" stroke="#E8E2D8" strokeWidth="1" />
        <path d="M0 128H640M0 84H640M0 40H640" stroke="#F0ECE4" strokeWidth="1" />
        <path
          d="M0 166 C 80 160, 130 150, 190 136 C 250 122, 300 104, 360 80 C 430 54, 520 34, 640 16"
          fill="none"
          stroke="#5B21B6"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path d="M190 136V172" stroke="#C9961B" strokeWidth="1.5" strokeDasharray="4 5" />
        <path d="M360 80V172" stroke="#C9961B" strokeWidth="1.5" strokeDasharray="4 5" />
        <circle cx="190" cy="136" r="5" fill="#C9961B" />
        <circle cx="360" cy="80" r="5" fill="#C9961B" />
      </ChartSvg>
      <Axis>
        <span>Day 1</span>
        <span>Tranche 1 · 02 Dec</span>
        <span>Tranche 2 · 09 Dec</span>
        <span>Day 24</span>
      </Axis>
    </>
  );
}

/**
 * Investor view: principal repaid and investor earnings as two separate
 * series. They are never summed into a single "return" line.
 */
export function RepaymentChart() {
  return (
    <>
      <ChartSvg
        viewBox="0 0 640 170"
        role="img"
        aria-label="Monthly cumulative principal repaid rising to one hundred forty-six thousand, with investor earnings recorded as a smaller separate line beneath it"
      >
        <path d="M0 162H640" stroke="#241D38" strokeWidth="1" />
        <path d="M0 110H640M0 58H640" stroke="#1C1730" strokeWidth="1" />
        <path
          d="M0 156 C 90 150, 150 138, 220 120 C 300 100, 360 78, 440 58 C 520 38, 570 28, 640 20"
          fill="none"
          stroke="#7BD3AE"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M0 160 C 90 158, 150 154, 220 148 C 300 141, 360 134, 440 126 C 520 118, 570 114, 640 108"
          fill="none"
          stroke="#E8C77A"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </ChartSvg>
    </>
  );
}

/* ---------- Column chart (admin) ---------- */

const Columns = styled.div`
  display: flex;
  align-items: flex-end;
  gap: ${({ theme }) => theme.space[2]};
  height: 150px;
`;

const Column = styled.div`
  flex: 1 1 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  height: 100%;
  gap: 3px;
`;

const Seg = styled.div<{ $h: number; $color: string; $top?: boolean; $bottom?: boolean }>`
  height: ${({ $h }) => `${$h}%`};
  background: ${({ $color }) => $color};
  border-radius: ${({ $top, $bottom }) =>
    $top ? '3px 3px 0 0' : $bottom ? '0 0 3px 3px' : '0'};
`;

export type StackedColumn = { committed: number; deployed: number; earnings: number };

/** Capital under administration: committed / deployed / earnings by month. */
export function CapitalColumnChart({
  data,
  labels,
}: {
  data: StackedColumn[];
  labels: string[];
}) {
  return (
    <>
      <Columns
        role="img"
        aria-label="Stacked monthly columns showing committed, deployed and recorded investor earnings growing from May to December"
      >
        {data.map((d, i) => (
          <Column key={labels[i] ?? i}>
            <Seg $h={d.earnings} $color="#C9961B" $top />
            <Seg $h={d.deployed} $color="#5B21B6" />
            <Seg $h={d.committed} $color="#D8CCF0" $bottom />
          </Column>
        ))}
      </Columns>
      <Axis>
        {labels.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </Axis>
    </>
  );
}
