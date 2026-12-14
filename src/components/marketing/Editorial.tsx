'use client';

import { useState, type ReactNode } from 'react';
import styled from 'styled-components';
import { Band, Container, Fill, Row } from '@/components/ui/Layout';
import { Caption, Eyebrow, EyebrowRule, Hero, Lead, Serif } from '@/components/ui/Typography';
import { StatRail } from '@/components/ui/Card';
import { Figure } from '@/components/ui/Typography';
import { PhotoGround, type PhotoGroundProps } from './Art';
import { ContentsRail } from './Shared';

/**
 * The masthead opens eight editorial pages, so a page gets its photographic
 * ground by passing `art` here rather than reimplementing the band.
 */
const ArtBand = styled(Band)`
  position: relative;
  isolation: isolate;
`;

/* ---------- Page masthead: the shared opening of every editorial page ---------- */

export function Masthead({
  eyebrow,
  title,
  lede,
  stats,
  contents,
  aside,
  art,
}: {
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  stats?: { value: string; label: string; gold?: boolean }[];
  contents?: { href: string; label: string }[];
  aside?: ReactNode;
  art?: PhotoGroundProps;
}) {
  const Frame = art ? ArtBand : Band;
  return (
    <Frame $tone="midnight" $tight>
      {art ? <PhotoGround {...art} /> : null}
      <Container>
        <Row $gap="xl" $align="end">
          <Fill $grow={999} $basis="520px">
            <Eyebrow $tone="onDark">
              <EyebrowRule />
              {eyebrow}
            </Eyebrow>
            <Hero style={{ fontSize: 'clamp(38px, 5.4vw, 78px)', marginTop: 22 }}>{title}</Hero>
          </Fill>
          {lede || aside ? (
            <Fill $grow={1} $basis="330px">
              {aside ?? <Lead $onDark>{lede}</Lead>}
            </Fill>
          ) : null}
        </Row>

        {stats ? (
          <div style={{ marginTop: 44 }}>
            <StatRail $onDark>
              {stats.map((s) => (
                <div key={s.label}>
                  <Figure
                    $size="xxl"
                    $display
                    $tone="onDark"
                    style={s.gold ? { color: '#E8C77A' } : undefined}
                  >
                    {s.value}
                  </Figure>
                  <Caption $onDark>{s.label}</Caption>
                </div>
              ))}
            </StatRail>
          </div>
        ) : null}
      </Container>
      {contents ? <ContentsRail items={contents} /> : null}
    </Frame>
  );
}

/* ---------- Numbered editorial row: the house alternative to feature cards ---------- */

/**
 * Below md the row is a ledger entry rather than four stacked blocks: a mono
 * index with a short rule, the title at display scale, the body beneath, and
 * the meta as a pill. Used on five editorial pages, so the mobile reading
 * rhythm is set once here.
 */
export const EditorialRow = styled.div<{ $last?: boolean }>`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[9]};
  align-items: flex-start;
  padding-block: ${({ theme }) => theme.space[7]};
  border-top: 1px solid ${({ theme }) => theme.color.lineStrong};
  ${({ $last, theme }) => $last && `border-bottom: 1px solid ${theme.color.lineStrong};`}
  scroll-margin-top: 24px;

  ${({ theme }) => theme.media.belowMd} {
    display: block;
    padding-block: ${({ theme }) => theme.space[6]};
  }
`;

export const RowNumber = styled.span<{ $gold?: boolean }>`
  flex: 0 0 64px;
  font-family: ${({ theme }) => theme.font.display};
  font-variant-numeric: tabular-nums;
  font-size: ${({ theme }) => theme.fontSize.md};
  font-weight: ${({ theme }) => theme.fontWeight.bold};
  color: ${({ theme, $gold }) => ($gold ? theme.color.gold600 : theme.color.royal700)};

  ${({ theme }) => theme.media.belowMd} {
    display: inline-flex;
    align-items: center;
    gap: ${({ theme }) => theme.space[2]};
    font-family: ${({ theme }) => theme.font.mono};
    font-size: ${({ theme }) => theme.fontSize.micro};
    letter-spacing: ${({ theme }) => theme.letterSpacing.eyebrow};

    /* the rule that turns the index into a marker */
    &::after {
      content: '';
      display: block;
      width: 26px;
      height: 2px;
      background: currentColor;
    }
  }
`;

export const RowTitle = styled.h3`
  flex: 1 1 250px;
  min-width: 0;
  font-size: clamp(22px, 2.4vw, 30px);
  line-height: 1.14;

  ${({ theme }) => theme.media.belowMd} {
    font-size: 23px;
    margin-top: ${({ theme }) => theme.space[3]};
    letter-spacing: ${({ theme }) => theme.letterSpacing.heading};
  }
`;

export const RowBody = styled.div`
  flex: 999 1 320px;
  min-width: 0;

  ${({ theme }) => theme.media.belowMd} {
    margin-top: ${({ theme }) => theme.space[3]};

    p {
      font-size: ${({ theme }) => theme.fontSize.sm};
    }
  }
`;

export const RowMeta = styled.div`
  flex: 0 1 190px;

  /* a pill rather than a fourth line of text; currentColor keeps it legible
     on light and dark bands alike */
  ${({ theme }) => theme.media.belowMd} {
    margin-top: ${({ theme }) => theme.space[4]};

    > span {
      display: inline-block;
      border: 1px solid currentColor;
      border-radius: ${({ theme }) => theme.radii.pill};
      padding: 5px 11px;
      opacity: 0.75;
    }
  }
`;

/* ---------- Accordion, for FAQ ---------- */

const AccItem = styled.div`
  border-top: 1px solid ${({ theme }) => theme.color.lineStrong};

  &:last-child {
    border-bottom: 1px solid ${({ theme }) => theme.color.lineStrong};
  }
`;

const AccButton = styled.button`
  display: flex;
  align-items: baseline;
  gap: ${({ theme }) => theme.space[5]};
  width: 100%;
  padding-block: ${({ theme }) => theme.space[5]};
  background: none;
  border: 0;
  text-align: left;
  cursor: pointer;
  color: inherit;

  &:hover h3 {
    color: ${({ theme }) => theme.color.royal700};
  }
`;

const AccNo = styled.span`
  flex: 0 0 44px;
  font-variant-numeric: tabular-nums;
  font-size: ${({ theme }) => theme.fontSize.xxs};
  font-weight: ${({ theme }) => theme.fontWeight.bold};
  color: ${({ theme }) => theme.color.gold600};
`;

const AccTitle = styled.h3`
  flex: 999 1 auto;
  min-width: 0;
  font-size: clamp(18px, 1.9vw, 23px);
  line-height: 1.2;
`;

const Sign = styled.span<{ $open: boolean }>`
  flex: 0 0 auto;
  font-size: 20px;
  line-height: 1;
  color: ${({ theme, $open }) => ($open ? theme.color.royal700 : theme.color.inkSubtle)};
`;

const AccBody = styled.div`
  padding: 0 0 ${({ theme }) => theme.space[6]} 108px;
  max-width: 760px;
  font-size: ${({ theme }) => theme.fontSize.base};
  line-height: ${({ theme }) => theme.lineHeight.body};
  color: ${({ theme }) => theme.color.inkMuted};

  @media (max-width: 560px) {
    padding-left: 44px;
  }
`;

export function Accordion({
  items,
  startOpen = 0,
}: {
  items: { q: string; a: ReactNode }[];
  startOpen?: number | null;
}) {
  const [open, setOpen] = useState<number | null>(startOpen);

  return (
    <div>
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <AccItem key={item.q}>
            <AccButton
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : i)}
            >
              <AccNo>{String(i + 1).padStart(2, '0')}</AccNo>
              <AccTitle>{item.q}</AccTitle>
              <Sign $open={isOpen} aria-hidden="true">
                {isOpen ? '−' : '+'}
              </Sign>
            </AccButton>
            {isOpen ? <AccBody>{item.a}</AccBody> : null}
          </AccItem>
        );
      })}
    </div>
  );
}

/* ---------- Closing CTA band ---------- */

export const CtaHeading = styled.h2`
  flex: 999 1 420px;
  min-width: 0;
  font-family: ${({ theme }) => theme.font.display};
  font-size: clamp(30px, 3.8vw, 52px);
  line-height: 1.02;
  letter-spacing: ${({ theme }) => theme.letterSpacing.display};
`;

export { Serif };
