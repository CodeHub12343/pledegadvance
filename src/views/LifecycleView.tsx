'use client';

import Link from 'next/link';
import styled from 'styled-components';
import { ChapterHead, ContentsRail } from '@/components/marketing/Shared';
import { PhotoGround } from '@/components/marketing/Art';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { SiteHeader, Ticker } from '@/components/marketing/SiteHeader';
import { Avatar, Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { Card, ListRow, StatRail } from '@/components/ui/Card';
import { Aside, Band, Container, Fill, Row, Stack } from '@/components/ui/Layout';
import { StackedBar } from '@/components/ui/Progress';
import { Notice, RiskNotice } from '@/components/ui/States';
import { ProcessBody, ProcessList, ProcessStep, ProcessTitle } from '@/components/ui/Timeline';
import {
  Body,
  Caption,
  Eyebrow,
  EyebrowRule,
  Figure,
  Hero,
  Lead,
  PanelHeading,
  Serif,
} from '@/components/ui/Typography';
import {
  lifecycleStages,
  platformTerms,
  riskCopy,
  settlementOrder,
  syndicateParticipants,
  tranches,
} from '@/data/platform';
import { money } from '@/lib/format';
import { showsIllustrativeData } from '@/lib/mode';

/**
 * Ten-stage rail. Ruled columns at md and up; below md the ten stages run
 * down a single spine, each with a ruled badge that changes from royal to
 * gold at the point the campaign moves from review into capital — so the
 * phase change is visible rather than stated.
 */
const StageRail = styled.ol`
  display: block;
  margin: 0;
  padding: 0;
  margin-top: ${({ theme }) => theme.space[6]};

  ${({ theme }) => theme.media.md} {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
    gap: 0;
    margin-top: ${({ theme }) => theme.space[8]};
  }
`;

const Stage = styled.li<{ $phase: 'review' | 'capital' }>`
  position: relative;
  min-width: 0;
  display: grid;
  grid-template-columns: 34px 1fr;
  column-gap: ${({ theme }) => theme.space[4]};
  row-gap: 2px;
  padding: 0 0 ${({ theme }) => theme.space[6]};

  /* the spine, running from under one badge to the next */
  &::before {
    content: '';
    position: absolute;
    left: 16px;
    top: 38px;
    bottom: 2px;
    width: 1px;
    background: ${({ theme }) => theme.color.lineStrong};
  }
  &:last-child {
    padding-bottom: 0;
  }
  &:last-child::before {
    display: none;
  }

  > p {
    grid-column: 2;
  }

  ${({ theme }) => theme.media.md} {
    display: block;
    padding: ${({ theme }) => `${theme.space[5]} ${theme.space[5]} ${theme.space[6]} 0`};
    border-top: 3px solid
      ${({ theme, $phase }) => ($phase === 'capital' ? theme.color.gold600 : theme.color.royal700)};
    border-right: 1px solid ${({ theme }) => theme.color.lineSoft};

    &::before {
      display: none;
    }
  }
`;

const StageNo = styled.span<{ $phase: 'review' | 'capital' }>`
  font-family: ${({ theme }) => theme.font.display};
  font-variant-numeric: tabular-nums;
  font-size: ${({ theme }) => theme.fontSize.xxs};
  font-weight: ${({ theme }) => theme.fontWeight.bold};
  color: ${({ theme, $phase }) =>
    $phase === 'capital' ? theme.color.gold700 : theme.color.royal700};

  grid-column: 1;
  grid-row: 1;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  box-sizing: border-box;
  border-radius: ${({ theme }) => theme.radii.pill};
  border: 1.5px solid
    ${({ theme, $phase }) => ($phase === 'capital' ? theme.color.gold600 : theme.color.royal700)};
  background: ${({ theme }) => theme.color.canvas};

  ${({ theme }) => theme.media.md} {
    display: inline;
    width: auto;
    height: auto;
    border: 0;
    border-radius: 0;
    background: transparent;
    font-size: ${({ theme }) => theme.fontSize.sm};
  }
`;

const StageTitle = styled.h3`
  font-size: ${({ theme }) => theme.fontSize.md};
  line-height: ${({ theme }) => theme.lineHeight.snug};
  grid-column: 2;
  align-self: center;

  ${({ theme }) => theme.media.md} {
    font-size: ${({ theme }) => theme.fontSize.base};
    margin-top: ${({ theme }) => theme.space[2]};
  }
`;

const SettlementRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[4]};
  align-items: center;
  padding-block: ${({ theme }) => theme.space[4]};
  border-top: 1px solid ${({ theme }) => theme.color.midnight400};
`;

const Step = styled.span`
  flex: 0 0 auto;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ theme }) => theme.color.midnight400};
  color: ${({ theme }) => theme.color.onDark};
  font-size: ${({ theme }) => theme.fontSize.xxs};
  font-weight: ${({ theme }) => theme.fontWeight.bold};
`;

const LifecycleHeroBand = styled(Band)`
  position: relative;
  isolation: isolate;
`;

export function LifecycleView() {
  return (
    <>
      <Ticker
        items={[
          'FUNDING LIFECYCLE',
          '10 STAGES',
          'CONFIGURABLE PER AGREEMENT',
          ...(showsIllustrativeData ? ['ILLUSTRATIVE DESIGN DATA'] : []),
        ]}
      />
      <SiteHeader active="how-it-works" />

      <LifecycleHeroBand $tone="midnight" $tight>
        <PhotoGround
          wide="/editorial/lifecycle-wide.webp"
          tall="/editorial/lifecycle-tall.webp"
          priority
        />
        <Container>
          <Row $gap="xl" $align="end">
            <Fill $grow={999} $basis="520px">
              <Eyebrow $tone="onDark">
                <EyebrowRule />
                How it works
              </Eyebrow>
              <Hero style={{ fontSize: 'clamp(38px, 5.2vw, 76px)', marginTop: 22 }}>
                From application
                <br />
                to <Serif $tone="gold">settlement</Serif>.
              </Hero>
            </Fill>
            <Aside $basis="340px">
              <Lead $onDark>
                Ten stages, two phases. Review decides whether a campaign is financeable; capital
                decides when money moves. The rules at every stage are set by the agreement signed
                for that campaign.
              </Lead>
            </Aside>
          </Row>

          <div style={{ marginTop: 40 }}>
            <StatRail $onDark>
              <div>
                <Figure $size="xxl" $display $tone="onDark">
                  10
                </Figure>
                <Caption $onDark>Lifecycle stages</Caption>
              </div>
              <div>
                <Figure $size="xxl" $display $tone="onDark" style={{ color: '#E8C77A' }}>
                  {platformTerms.targetCycle}
                </Figure>
                <Caption $onDark>{platformTerms.targetCycleNote}</Caption>
              </div>
              <div>
                <Figure $size="xxl" $display $tone="onDark">
                  {platformTerms.deploymentTrigger}
                </Figure>
                <Caption $onDark>{platformTerms.deploymentTriggerNote}</Caption>
              </div>
              <div>
                <Figure $size="xxl" $display $tone="onDark">
                  Per agreement
                </Figure>
                <Caption $onDark>Repayment and earnings calculation</Caption>
              </div>
            </StatRail>
          </div>
        </Container>
        <ContentsRail
          items={[
            { href: '#stages', label: '01 THE TEN STAGES' },
            { href: '#syndication', label: '02 SYNDICATION' },
            { href: '#deployment', label: '03 STAGED DEPLOYMENT' },
            { href: '#settlement', label: '04 SETTLEMENT ORDER' },
            { href: '#risk', label: '05 RISK' },
          ]}
        />
      </LifecycleHeroBand>

      {/* ---------- 01 STAGES ---------- */}
      <Band id="stages" $tone="canvas" $tight>
        <Container>
          <Row $justify="between" $align="end" $gap="lg">
            <ChapterHead no="01" title="The ten stages" />
            <Row $gap="md">
              <Caption>
                <Badge $tone="royal">Review phase</Badge>
              </Caption>
              <Caption>
                <Badge $tone="gold">Capital phase</Badge>
              </Caption>
            </Row>
          </Row>

          <StageRail>
            {lifecycleStages.map((s) => (
              <Stage key={s.no} $phase={s.phase}>
                <StageNo $phase={s.phase}>{s.no}</StageNo>
                <StageTitle>{s.title}</StageTitle>
                <Body $size="sm" style={{ marginTop: 6 }}>
                  {s.body}
                </Body>
              </Stage>
            ))}
          </StageRail>

          <div style={{ marginTop: 28 }}>
            <Notice tone="warning" title="No two campaigns are financed identically">
              {riskCopy.configurable}
            </Notice>
          </div>
        </Container>
      </Band>

      {/* ---------- 02 SYNDICATION ---------- */}
      <Band id="syndication" $tone="surface" $borderTop $borderBottom>
        <Container>
          <ChapterHead no="02" title="One campaign, several investors" />
          <Row $gap="xl" $align="start" style={{ marginTop: 30 }}>
            <Fill $grow={999} $basis="480px">
              <Card $pad="lg">
                <Row $justify="between" $align="end" $gap="md">
                  <div>
                    <PanelHeading>Sphere of Kings syndicate</PanelHeading>
                    <Caption>4 participants · illustrative</Caption>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <Figure $size="xxl" $display>
                      {money(52000)}
                    </Figure>
                    <Caption>total syndicated</Caption>
                  </div>
                </Row>

                <div style={{ marginTop: 22 }}>
                  <StackedBar
                    height={16}
                    showLegend
                    segments={syndicateParticipants.map((p) => ({
                      label: p.label,
                      value: p.share,
                      color: p.color,
                    }))}
                  />
                </div>

                <div style={{ marginTop: 22 }}>
                  {syndicateParticipants.map((p, i, arr) => (
                    <ListRow key={p.label} $last={i === arr.length - 1}>
                      <Avatar $bg={p.color} $size={28}>
                        {p.label.slice(-1)}
                      </Avatar>
                      <span style={{ flex: '999 1 160px', minWidth: 0, fontSize: 15 }}>
                        {p.label}
                        <br />
                        <Caption>{p.when}</Caption>
                      </span>
                      <Figure $size="sm">{money(p.amount)}</Figure>
                      <Figure $size="sm" $tone="royal" style={{ flex: '0 0 60px', textAlign: 'right' }}>
                        {p.share}%
                      </Figure>
                    </ListRow>
                  ))}
                </div>
              </Card>
            </Fill>

            <Aside $basis="320px">
              <Stack $gap="sm">
                <Card $tone="violet" $pad="md">
                  <PanelHeading>Recorded per investor</PanelHeading>
                  <Body $size="sm" style={{ marginTop: 10 }}>
                    Each contribution, participation percentage, capital call, repayment and
                    distribution is held against the individual investor — not pooled into a single
                    campaign total.
                  </Body>
                </Card>
                <Card $pad="md">
                  <PanelHeading>Configurable limits</PanelHeading>
                  <div style={{ marginTop: 14 }}>
                    <ListRow>
                      <span style={{ flex: '999 1 auto', fontSize: 14 }}>Advance ceiling</span>
                      <Figure $size="sm">{platformTerms.advanceCeiling}</Figure>
                    </ListRow>
                    <ListRow>
                      <span style={{ flex: '999 1 auto', fontSize: 14 }}>Earnings band</span>
                      <Figure $size="sm" $tone="gold">
                        {platformTerms.earningsBand}
                      </Figure>
                    </ListRow>
                    <ListRow $last>
                      <span style={{ flex: '999 1 auto', fontSize: 14 }}>Historical term</span>
                      <Figure $size="sm" $tone="muted">
                        {platformTerms.advanceTerm}
                      </Figure>
                    </ListRow>
                  </div>
                  <Caption>{platformTerms.advanceCeilingNote}</Caption>
                </Card>
              </Stack>
            </Aside>
          </Row>
        </Container>
      </Band>

      {/* ---------- 03 DEPLOYMENT ---------- */}
      <Band id="deployment" $tone="canvas" $tight>
        <Container>
          <ChapterHead no="03" title="Capital leaves in tranches" />
          <ProcessList style={{ marginTop: 28 }}>
            {tranches.map((t, i) => (
              <ProcessStep key={t.no} $last={i === tranches.length - 1}>
                <Figure $size="lg" $display $tone={t.status === 'Released' ? 'gold' : 'muted'} style={{ flex: '0 0 80px' }}>
                  {t.no}
                </Figure>
                <ProcessTitle>{t.name}</ProcessTitle>
                <ProcessBody>
                  {t.note}. {t.status === 'Held'
                    ? 'Held pending an administrator decision — the condition has not been met.'
                    : 'Released against the approved milestone and recorded in the audit trail.'}
                </ProcessBody>
                <div style={{ flex: '0 0 150px', textAlign: 'right' }}>
                  <Badge $tone={t.status === 'Released' ? 'success' : 'warning'}>{t.status}</Badge>
                  <div style={{ marginTop: 8 }}>
                    <Figure $size="xl" $display>
                      {money(t.amount)}
                    </Figure>
                  </div>
                </div>
              </ProcessStep>
            ))}
          </ProcessList>
        </Container>
      </Band>

      {/* ---------- 04 SETTLEMENT ---------- */}
      <Band id="settlement" $tone="midnight">
        <Container>
          <Row $justify="between" $align="end" $gap="xl">
            <ChapterHead
              no="04"
              onDark
              stacked
              title={
                <>
                  The order money is
                  <br />
                  paid out in
                </>
              }
            />
            <Body $onDark style={{ maxWidth: 360 }}>
              Principal before earnings, always. The waterfall itself is configurable per agreement,
              but the distinction between returning capital and paying earnings never collapses.
            </Body>
          </Row>

          <div style={{ marginTop: 32 }}>
            {settlementOrder.map((s) => (
              <SettlementRow key={s.step}>
                <Step>{s.step}</Step>
                <span style={{ flex: '999 1 240px', minWidth: 0, color: '#FFFFFF', fontSize: 17 }}>
                  {s.label}
                </span>
                <Figure
                  $size="xl"
                  $display
                  $tone="onDark"
                  style={{
                    color:
                      s.tone === 'success' ? '#7BD3AE' : s.tone === 'gold' ? '#E8C77A' : '#FFFFFF',
                  }}
                >
                  {s.amount}
                </Figure>
              </SettlementRow>
            ))}
          </div>
          <Caption $onDark>
            Illustrative settlement for one campaign. Fees, order and earnings calculation follow
            the governing agreement.
          </Caption>
        </Container>
      </Band>

      {/* ---------- 05 RISK ---------- */}
      <Band id="risk" $tone="canvas" $tight>
        <Container>
          <ChapterHead no="05" title="Risk, stated plainly" />
          <Row $gap="lg" style={{ marginTop: 28 }}>
            <Fill $grow={1} $basis="420px">
              <RiskNotice>{riskCopy.investor}</RiskNotice>
            </Fill>
            <Fill $grow={1} $basis="420px">
              <Notice tone="warning" title="Regulatory position">
                {riskCopy.regulatory}
              </Notice>
            </Fill>
          </Row>
        </Container>
      </Band>

      <Band $tone="gold" $tight>
        <Container>
          <Row $justify="between" $align="center" $gap="lg">
            <Hero style={{ fontSize: 'clamp(28px, 3.4vw, 46px)', flex: '999 1 400px' }}>
              Ready to see a
              <br />
              real listing?
            </Hero>
            <Row $gap="sm">
              <ButtonLink as={Link} href="/campaigns" $variant="dark" $size="lg">
                Explore campaigns
              </ButtonLink>
              <ButtonLink as={Link} href="/register" $variant="secondary" $size="lg">
                Apply for financing
              </ButtonLink>
            </Row>
          </Row>
        </Container>
      </Band>

      <SiteFooter />
    </>
  );
}
