'use client';

import Image from 'next/image';
import Link from 'next/link';
import styled from 'styled-components';
import { RepaymentChart } from '@/components/charts/Curves';
import {
  Accordion,
  CtaHeading,
  EditorialRow,
  Masthead,
  RowBody,
  RowMeta,
  RowNumber,
  RowTitle,
} from '@/components/marketing/Editorial';
import { PhotoFigure } from '@/components/marketing/Art';
import { ChapterHead, CompactCampaignCard, Statement } from '@/components/marketing/Shared';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { SiteHeader, Ticker } from '@/components/marketing/SiteHeader';
import { Avatar } from '@/components/ui/Badge';
import { ArrowLink, ButtonLink } from '@/components/ui/Button';
import { Card, ListRow } from '@/components/ui/Card';
import { Aside, Band, Container, Fill, Row, Stack } from '@/components/ui/Layout';
import { StackedBar, Swatch } from '@/components/ui/Progress';
import { Notice, RiskNotice } from '@/components/ui/States';
import {
  Body,
  Caption,
  Figure,
  PanelHeading,
  Serif,
} from '@/components/ui/Typography';
import { campaigns } from '@/data/campaigns';
import { investorBenefits, investorFaq } from '@/data/content';
import {
  capitalStates,
  platformTerms,
  riskCopy,
  syndicateParticipants,
  tranches,
} from '@/data/platform';
import { money } from '@/lib/format';
import { showsIllustrativeData } from '@/lib/mode';

/**
 * The four capital states. Ruled columns at md and up; below md a quadrant
 * of tiles, each capped in the colour that state carries everywhere else, so
 * committed / deployed / repaid / earnings stay four things and not a list.
 */
const StateGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.space[2]};
  margin-top: ${({ theme }) => theme.space[6]};

  > div {
    min-width: 0;
    background: ${({ theme }) => theme.color.surface};
    border: 1px solid ${({ theme }) => theme.color.line};
    border-radius: ${({ theme }) => theme.radii.md};
    padding: ${({ theme }) => theme.space[4]};
  }
  > div:nth-child(1) {
    border-top: 3px solid ${({ theme }) => theme.color.ink};
  }
  > div:nth-child(2) {
    border-top: 3px solid ${({ theme }) => theme.color.gold600};
  }
  > div:nth-child(3) {
    border-top: 3px solid ${({ theme }) => theme.color.success};
  }
  > div:nth-child(4) {
    border-top: 3px solid ${({ theme }) => theme.color.royal700};
  }

  /* the figure, sized to hold a half-width cell */
  > div > div:first-of-type > span {
    font-size: 26px;
  }

  ${({ theme }) => theme.media.md} {
    grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
    gap: 0;
    margin-top: ${({ theme }) => theme.space[8]};

    > div,
    > div:nth-child(1),
    > div:nth-child(2),
    > div:nth-child(3),
    > div:nth-child(4) {
      background: transparent;
      border: 0;
      border-radius: 0;
      padding: ${({ theme }) => `${theme.space[5]} ${theme.space[5]} ${theme.space[5]} 0`};
      border-top: 2px solid ${({ theme }) => theme.color.line};
      border-right: 1px solid ${({ theme }) => theme.color.lineSoft};
    }
    > div:last-child {
      border-right: 0;
    }
    > div > div:first-of-type > span {
      font-size: ${({ theme }) => theme.fontSize.xxl};
    }
  }
`;

const SyndicationFigure = styled(PhotoFigure)`
  margin-top: ${({ theme }) => theme.space[1]};
`;

export function ForInvestorsView() {
  return (
    <>
      <Ticker
        items={[
          'FOR INVESTORS',
          'CAMPAIGN-BY-CAMPAIGN PARTICIPATION',
          'NO GUARANTEED RETURNS',
          ...(showsIllustrativeData ? ['ILLUSTRATIVE DESIGN DATA'] : []),
        ]}
      />
      <SiteHeader active="investors" cta={{ label: 'Register', href: '/register' }} />

      <Masthead
        eyebrow="For investors"
        title={
          <>
            Short cycles.
            <br />
            Real evidence.
            <br />
            <Serif $tone="gold">Stated</Serif> risk.
          </>
        }
        lede="Campaign financing is a short, documented, campaign-specific arrangement — not a fund, not a pool, and not a promise. You choose each campaign and each level of participation."
        stats={[
          { value: platformTerms.earningsBand, label: platformTerms.earningsBandNote, gold: true },
          { value: platformTerms.targetCycle, label: platformTerms.targetCycleNote },
          { value: '9', label: 'Campaigns open for syndication' },
          { value: 'Per campaign', label: 'Every agreement negotiated' },
        ]}
        contents={[
          { href: '#why', label: '01 WHY PARTICIPATE' },
          { href: '#states', label: '02 FOUR STATES' },
          { href: '#syndication', label: '03 SYNDICATION' },
          { href: '#deployment', label: '04 DEPLOYMENT' },
          { href: '#open', label: '05 OPEN NOW' },
          { href: '#risk', label: '06 RISK' },
        ]}
        art={{
          wide: '/editorial/investors-wide.webp',
          tall: '/editorial/investors-tall.webp',
          priority: true,
        }}
      />

      <Band $tone="canvas" $tight>
        <Container>
          <Statement>
            We will tell you what is committed, what is deployed and what came back.{' '}
            <Serif $tone="royal">Nothing else.</Serif>
          </Statement>
        </Container>
      </Band>

      {/* ---------- 01 WHY ---------- */}
      <Band id="why" $tone="surface" $borderTop>
        <Container>
          <Row $justify="between" $align="end" $gap="lg">
            <ChapterHead no="01" title="What the marketplace gives you" />
            <Body style={{ maxWidth: 320 }}>
              Four commitments that shape every screen in the investor portal.
            </Body>
          </Row>
          <div style={{ marginTop: 30 }}>
            {investorBenefits.map((b, i) => (
              <EditorialRow key={b.no} $last={i === investorBenefits.length - 1}>
                <RowNumber $gold={i > 1}>{b.no}</RowNumber>
                <RowTitle>{b.title}</RowTitle>
                <RowBody>
                  <Body>{b.body}</Body>
                </RowBody>
                <RowMeta>
                  <Caption>{b.meta.toUpperCase()}</Caption>
                </RowMeta>
              </EditorialRow>
            ))}
          </div>
        </Container>
      </Band>

      {/* ---------- 02 STATES ---------- */}
      <Band id="states" $tone="canvas" $tight>
        <Container>
          <Row $justify="between" $align="end" $gap="lg">
            <ChapterHead no="02" title="Four states, four meanings" />
            <Body style={{ maxWidth: 340 }}>
              The distinction most platforms lose. Here it survives into every chart, table and
              statement.
            </Body>
          </Row>
          <StateGrid>
            {capitalStates.map((s) => (
              <div key={s.tag}>
                <Caption>{s.tag.toUpperCase()}</Caption>
                <div style={{ marginTop: 10 }}>
                  <Figure $size="xxl" $display $tone={s.tone}>
                    {s.value}
                  </Figure>
                </div>
                <div style={{ fontSize: 15, fontWeight: 600, marginTop: 2 }}>{s.label}</div>
                <Body $size="sm" style={{ marginTop: 8 }}>
                  {s.note}
                </Body>
              </div>
            ))}
          </StateGrid>

          <Card $tone="midnight" $pad="lg" style={{ marginTop: 32 }}>
            <Row $justify="between" $align="baseline" $gap="md">
              <PanelHeading style={{ color: '#FFFFFF' }}>
                Principal and earnings, drawn apart
              </PanelHeading>
              <Row $gap="md">
                <Caption $onDark>
                  <Swatch $color="#7BD3AE" $line /> Principal repaid
                </Caption>
                <Caption $onDark>
                  <Swatch $color="#E8C77A" $line /> Investor earnings
                </Caption>
              </Row>
            </Row>
            <div style={{ marginTop: 20 }}>
              <RepaymentChart />
            </div>
            <Caption $onDark>
              Illustrative. Returning your capital and paying you earnings are different events and
              are never summed into one line.
            </Caption>
          </Card>
        </Container>
      </Band>

      {/* ---------- 03 SYNDICATION ---------- */}
      <Band id="syndication" $tone="royal">
        <Container>
          <Row $gap="xl" $align="start">
            <Fill $grow={999} $basis="480px">
              <ChapterHead no="03" onDark stacked title="One campaign, several investors" />
              <Body $onDark style={{ marginTop: 18, maxWidth: 520, lineHeight: 1.7 }}>
                A campaign can be funded by one participant or by several. Your contribution sets
                your participation percentage, and every call, repayment and distribution is
                recorded against you individually.
              </Body>

              <div style={{ marginTop: 28 }}>
                <StackedBar
                  height={16}
                  onDark
                  segments={syndicateParticipants.map((p) => ({
                    label: p.label,
                    value: p.share,
                    color: p.label === 'Investor D' ? '#E8C77A' : p.color,
                  }))}
                />
              </div>

              <div style={{ marginTop: 22 }}>
                {syndicateParticipants.map((p, i, arr) => (
                  <ListRow key={p.label} $onDark $last={i === arr.length - 1}>
                    <Avatar $bg={p.color} $size={26}>
                      {p.label.slice(-1)}
                    </Avatar>
                    <span style={{ flex: '999 1 auto', color: '#FFFFFF', fontSize: 15 }}>
                      {p.label}
                    </span>
                    <Figure $size="sm" $tone="onDark">
                      {money(p.amount)}
                    </Figure>
                    <Figure $size="sm" $tone="onDark" style={{ color: '#E8C77A', flex: '0 0 56px', textAlign: 'right' }}>
                      {p.share}%
                    </Figure>
                  </ListRow>
                ))}
              </div>
            </Fill>

            <Aside $basis="320px">
              <Stack $gap="sm">
                <Card $tone="midnight" $pad="md">
                  <PanelHeading style={{ color: '#FFFFFF' }}>Expressing interest</PanelHeading>
                  <Body $onDark $size="sm" style={{ marginTop: 10 }}>
                    Creates no obligation. It tells the administration team you want the
                    documentation and the proposed terms.
                  </Body>
                </Card>
                <Card $tone="midnight" $pad="md">
                  <PanelHeading style={{ color: '#FFFFFF' }}>Committing</PanelHeading>
                  <Body $onDark $size="sm" style={{ marginTop: 10 }}>
                    Requires a signed agreement. Capital moves only when a tranche is called against
                    an approved milestone.
                  </Body>
                </Card>
                <SyndicationFigure $ratio="4 / 3" $mobileRatio="16 / 9">
                  <Image
                    src="/editorial/investors-ledger.webp"
                    alt="Campaign paperwork and a calculator on a desk"
                    fill
                    sizes="(max-width: 767px) 100vw, 320px"
                  />
                </SyndicationFigure>
              </Stack>
            </Aside>
          </Row>
        </Container>
      </Band>

      {/* ---------- 04 DEPLOYMENT ---------- */}
      <Band id="deployment" $tone="canvas" $tight>
        <Container>
          <Row $justify="between" $align="end" $gap="lg">
            <ChapterHead no="04" title="Capital leaves in tranches" />
            <ArrowLink as={Link} href="/how-it-works#deployment">
              See the full lifecycle
            </ArrowLink>
          </Row>
          <Row $gap="lg" style={{ marginTop: 28 }}>
            {tranches.map((t) => (
              <Fill key={t.no} $grow={1} $basis="260px">
                <Card $pad="md" $tone={t.status === 'Held' ? 'warning' : 'surface'}>
                  <Row $justify="between" $align="baseline">
                    <Caption>TRANCHE {t.no}</Caption>
                    <Caption>{t.status.toUpperCase()}</Caption>
                  </Row>
                  <div style={{ marginTop: 12 }}>
                    <Figure $size="xxl" $display $tone={t.status === 'Released' ? 'gold' : 'muted'}>
                      {money(t.amount)}
                    </Figure>
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 600, marginTop: 4 }}>{t.name}</div>
                  <Body $size="sm" style={{ marginTop: 6 }}>
                    {t.note}
                  </Body>
                </Card>
              </Fill>
            ))}
          </Row>
          <div style={{ marginTop: 24 }}>
            <Notice tone="warning" title="A held tranche is a feature, not a fault">
              When a condition is not met, capital stays where it is and the reason is recorded.
              You can see what is being withheld and why.
            </Notice>
          </div>
        </Container>
      </Band>

      {/* ---------- 05 OPEN NOW ---------- */}
      <Band id="open" $tone="surface" $borderTop>
        <Container>
          <Row $justify="between" $align="end" $gap="lg">
            <ChapterHead no="05" title="Open for participation now" />
            <ArrowLink as={Link} href="/campaigns">
              Explore all campaigns
            </ArrowLink>
          </Row>
          <Row $gap="lg" style={{ marginTop: 28 }}>
            {campaigns
              .filter((c) => c.status === 'Syndication open')
              .slice(0, 3)
              .map((c) => (
                <Fill key={c.slug} $grow={1} $basis="280px">
                  <CompactCampaignCard campaign={c} />
                </Fill>
              ))}
          </Row>
        </Container>
      </Band>

      {/* ---------- 06 RISK ---------- */}
      <Band id="risk" $tone="canvas" $tight>
        <Container>
          <ChapterHead no="06" title="Questions, answered plainly" />
          <div style={{ marginTop: 28 }}>
            <Accordion items={investorFaq} />
          </div>
          <div style={{ marginTop: 28 }}>
            <RiskNotice label="Investor risk disclosure">{riskCopy.investor}</RiskNotice>
          </div>
        </Container>
      </Band>

      <Band $tone="gold" $tight>
        <Container>
          <Row $gap="xl" $align="center">
            <CtaHeading>
              Participate campaign
              <br />
              by <Serif>campaign</Serif>.
            </CtaHeading>
            <Aside $basis="300px">
              <Stack $gap="sm">
                <ButtonLink as={Link} href="/register" $variant="dark" $size="lg" $block>
                  Register as an investor
                </ButtonLink>
                <ButtonLink as={Link} href="/register" $variant="secondary" $size="lg" $block>
                  Open the investor portal
                </ButtonLink>
                <ArrowLink as={Link} href="/partnerships#founding-investor" style={{ justifyContent: 'center' }}>
                  Or back the platform itself
                </ArrowLink>
              </Stack>
            </Aside>
          </Row>
        </Container>
      </Band>

      <SiteFooter />
    </>
  );
}
