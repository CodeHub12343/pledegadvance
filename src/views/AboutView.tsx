'use client';

import Image from 'next/image';
import Link from 'next/link';
import styled from 'styled-components';
import {
  CtaHeading,
  EditorialRow,
  Masthead,
  RowBody,
  RowNumber,
  RowTitle,
} from '@/components/marketing/Editorial';
import { PhotoFigure } from '@/components/marketing/Art';
import { ChapterHead, Statement } from '@/components/marketing/Shared';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { SiteHeader, Ticker } from '@/components/marketing/SiteHeader';
import { ArrowLink, ButtonLink } from '@/components/ui/Button';
import { Card, ListRow, PictureSlot } from '@/components/ui/Card';
import { Aside, Band, Container, Fill, Row, Stack } from '@/components/ui/Layout';
import { RiskNotice } from '@/components/ui/States';
import {
  Body,
  Caption,
  Eyebrow,
  Figure,
  PanelHeading,
  Serif,
} from '@/components/ui/Typography';
import { aboutPrinciples, aboutTimeline } from '@/data/content';
import { platformTerms, riskCopy } from '@/data/platform';

const Pull = styled.blockquote`
  font-family: ${({ theme }) => theme.font.serif};
  font-style: italic;
  font-size: clamp(26px, 3.4vw, 44px);
  line-height: 1.2;
  color: ${({ theme }) => theme.color.royal900};
  max-width: 900px;
  padding-left: ${({ theme }) => theme.space[7]};
  border-left: 3px solid ${({ theme }) => theme.color.gold600};

  /* 28px of indent is a lot of a 375px screen */
  ${({ theme }) => theme.media.belowMd} {
    padding-left: ${({ theme }) => theme.space[4]};
  }
`;

const Attribution = styled.div`
  margin-top: ${({ theme }) => theme.space[5]};
  padding-left: ${({ theme }) => theme.space[7]};

  ${({ theme }) => theme.media.belowMd} {
    padding-left: ${({ theme }) => theme.space[4]};
  }
  font-size: ${({ theme }) => theme.fontSize.xs};
  color: ${({ theme }) => theme.color.inkSubtle};
`;

/** Below md the timeline is a quadrant of tiles rather than four long rows. */
const TimelineGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.space[2]};
  margin-top: ${({ theme }) => theme.space[6]};

  > div {
    min-width: 0;
    padding: ${({ theme }) => theme.space[4]};
    border-top: 3px solid ${({ theme }) => theme.color.midnight300};
    border-right: 0;
    background: ${({ theme }) => theme.color.midnight700};
    border-radius: ${({ theme }) => `0 0 ${theme.radii.md} ${theme.radii.md}`};
  }

  ${({ theme }) => theme.media.md} {
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 0;
    margin-top: ${({ theme }) => theme.space[8]};

    > div {
      padding: ${({ theme }) => `${theme.space[6]} ${theme.space[6]} ${theme.space[6]} 0`};
      border-right: 1px solid ${({ theme }) => theme.color.midnight400};
      background: transparent;
      border-radius: 0;
    }
  }
  > div:last-child {
    border-right: 0;
    border-top-color: ${({ theme }) => theme.color.gold600};
  }
`;

const AheadFigure = styled(PhotoFigure)`
  margin-top: ${({ theme }) => theme.space[8]};
  border-radius: ${({ theme }) => theme.radii.xl};
`;

export function AboutView() {
  return (
    <>
      <Ticker
        items={[
          'CREATIVE DESIGN NETWORKS',
          'FOUNDED BY JAMES SCOTT BOWSER',
          'REACH YOUR GOAL. RAISE YOUR POTENTIAL.',
        ]}
      />
      <SiteHeader />

      <Masthead
        eyebrow="About PledgeAdvance"
        title={
          <>
            Crowdfunding has
            <br />
            a <Serif $tone="gold">cash-flow</Serif>
            <br />
            problem.
          </>
        }
        lede="PledgeAdvance is a crowdfunding finance marketplace by Creative Design Networks. It exists for one reason: the money a campaign has already earned arrives after the moment it was needed."
        stats={[
          { value: 'Creative', label: 'Design Networks' },
          { value: '2026', label: 'Platform formation' },
          { value: platformTerms.fundraisingTarget, label: 'Proposed raise', gold: true },
          { value: '10', label: 'Partnership tracks' },
        ]}
        contents={[
          { href: '#vision', label: '01 VISION' },
          { href: '#model', label: '02 THE MODEL' },
          { href: '#principles', label: '03 PRINCIPLES' },
          { href: '#company', label: '04 THE COMPANY' },
          { href: '#ahead', label: '05 WHAT IS AHEAD' },
        ]}
        art={{
          wide: '/editorial/about-wide.webp',
          tall: '/editorial/about-tall.webp',
          priority: true,
        }}
      />

      {/* ---------- 01 VISION ---------- */}
      <Band id="vision" $tone="canvas" $tight>
        <Container>
          <Pull>
            &ldquo;A creator should not need a credit card to finish a campaign the market has
            already said yes to.&rdquo;
          </Pull>
          <Attribution>
            James Scott Bowser · Founder, Creative Design Networks
          </Attribution>
        </Container>
      </Band>

      {/* ---------- 02 MODEL ---------- */}
      <Band id="model" $tone="surface" $borderTop $borderBottom>
        <Container>
          <Row $gap="xl" $align="start">
            <Fill $grow={999} $basis="520px">
              <ChapterHead no="02" title="What we actually do" stacked />
              <Body style={{ marginTop: 20, fontSize: 17, lineHeight: 1.75, maxWidth: 600 }}>
                PledgeAdvance connects campaign creators with investors, financing partners and
                strategic organizations that can supply capital for marketing during a live
                campaign. Creators present the campaign, apply for financing, and upload the
                documentation that makes the case underwritable. Investors review it, participate at
                their own level, and follow their capital through deployment, repayment and
                settlement.
              </Body>
              <Body style={{ marginTop: 16, fontSize: 17, lineHeight: 1.75, maxWidth: 600 }}>
                The platform administers the arrangement: review, syndication records, staged
                release against milestones, performance monitoring, repayment calculation,
                distribution records and reconciliation.
              </Body>
            </Fill>

            <Aside $basis="320px">
              <Card $pad="md">
                <PanelHeading>Revenue comes from</PanelHeading>
                <div style={{ marginTop: 14 }}>
                  <ListRow>Campaign marketing financing</ListRow>
                  <ListRow>Investor syndication</ListRow>
                  <ListRow>Campaign-specific advances</ListRow>
                  <ListRow>Administration and settlement</ListRow>
                  <ListRow>Premium creator services</ListRow>
                  <ListRow $last>Financing and agency partnerships</ListRow>
                </div>
                <Caption>
                  Commercial arrangements are negotiated individually and are not published.
                </Caption>
              </Card>
            </Aside>
          </Row>
        </Container>
      </Band>

      {/* ---------- 03 PRINCIPLES ---------- */}
      <Band id="principles" $tone="canvas" $tight>
        <Container>
          <Row $justify="between" $align="end" $gap="lg">
            <ChapterHead no="03" title="Four rules the product obeys" />
            <Body style={{ maxWidth: 320 }}>
              These are design constraints, not marketing copy. They are enforced in the components
              themselves.
            </Body>
          </Row>
          <div style={{ marginTop: 30 }}>
            {aboutPrinciples.map((p, i) => (
              <EditorialRow key={p.no} $last={i === aboutPrinciples.length - 1}>
                <RowNumber $gold={i > 1}>{p.no}</RowNumber>
                <RowTitle>{p.title}</RowTitle>
                <RowBody>
                  <Body>{p.body}</Body>
                </RowBody>
              </EditorialRow>
            ))}
          </div>
          <div style={{ marginTop: 26 }}>
            <ArrowLink as={Link} href="/design-system">
              See how the design system enforces them
            </ArrowLink>
          </div>
        </Container>
      </Band>

      {/* ---------- 04 COMPANY ---------- */}
      <Band id="company" $tone="surface" $borderTop>
        <Container>
          <Row $gap="xl" $align="start">
            <Aside $basis="340px">
              <PictureSlot $ratio="4 / 5" style={{ borderRadius: 14 }}>
                Creative Design Networks · company photography
              </PictureSlot>
            </Aside>
            <Fill $grow={999} $basis="520px">
              <ChapterHead no="04" title="Creative Design Networks" stacked />
              <Body style={{ marginTop: 20, fontSize: 17, lineHeight: 1.75, maxWidth: 600 }}>
                PledgeAdvance is operated by Creative Design Networks, founded by James Scott
                Bowser. The company&rsquo;s background is in product and campaign work, which is
                where the problem was found: good campaigns stalling in their most valuable week
                because the money they had already earned was not yet theirs to spend.
              </Body>
              <Body style={{ marginTop: 16, fontSize: 17, lineHeight: 1.75, maxWidth: 600 }}>
                Sphere of Kings — a strategic royal board game and companion product line — is the
                first campaign on the platform and the case that shaped the funding model. It is a
                starting point, not the identity: the marketplace is built for independent creators,
                crowdfunding agencies and any eligible campaign.
              </Body>
              <Row $gap="sm" style={{ marginTop: 26 }}>
                <ButtonLink as={Link} href="/campaigns/sphere-of-kings" $variant="secondary">
                  See the first campaign
                </ButtonLink>
                <ButtonLink as={Link} href="/partnerships" $variant="primary">
                  Work with us
                </ButtonLink>
              </Row>
            </Fill>
          </Row>
        </Container>
      </Band>

      {/* ---------- 05 AHEAD ---------- */}
      <Band id="ahead" $tone="midnight">
        <Container>
          <Row $justify="between" $align="end" $gap="xl">
            <ChapterHead no="05" onDark stacked title="Where this goes" />
            <Body $onDark style={{ maxWidth: 360 }}>
              A sequence, not a roadmap with dates. Each stage depends on counterparties, counsel
              and capital that are still being assembled.
            </Body>
          </Row>

          <AheadFigure $ratio="21 / 9" $mobileRatio="16 / 10">
            <Image
              src="/editorial/about-space.webp"
              alt="An empty industrial workspace lit from high windows"
              fill
              sizes="(max-width: 767px) 100vw, 1100px"
            />
          </AheadFigure>

          <TimelineGrid>
            {aboutTimeline.map((t) => (
              <div key={t.title}>
                <Caption $onDark>{t.when.toUpperCase()}</Caption>
                <div
                  style={{
                    color: '#FFFFFF',
                    fontSize: 19,
                    fontWeight: 600,
                    marginTop: 10,
                    lineHeight: 1.2,
                  }}
                >
                  {t.title}
                </div>
                <Body $onDark $size="sm" style={{ marginTop: 10 }}>
                  {t.body}
                </Body>
              </div>
            ))}
          </TimelineGrid>

          <div style={{ marginTop: 36 }}>
            <Card $tone="midnight" $pad="lg" style={{ border: '1px solid #332A50' }}>
              <Eyebrow $tone="gold">Regulatory position</Eyebrow>
              <Body $onDark style={{ marginTop: 12, lineHeight: 1.7, maxWidth: 820 }}>
                {riskCopy.regulatory}
              </Body>
            </Card>
          </div>
        </Container>
      </Band>

      <Band $tone="canvas" $tight>
        <Container>
          <Statement>
            Reach your goal. <Serif $tone="royal">Raise your potential.</Serif>
          </Statement>
          <div style={{ marginTop: 28, maxWidth: 820 }}>
            <RiskNotice>{riskCopy.short}</RiskNotice>
          </div>
        </Container>
      </Band>

      <Band $tone="gold" $tight>
        <Container>
          <Row $gap="xl" $align="center">
            <CtaHeading>
              Build the capital layer
              <br />
              with <Serif>us</Serif>.
            </CtaHeading>
            <Aside $basis="300px">
              <Stack $gap="sm">
                <ButtonLink as={Link} href="/partnerships" $variant="dark" $size="lg" $block>
                  Partnership opportunities
                </ButtonLink>
                <ButtonLink as={Link} href="/contact" $variant="secondary" $size="lg" $block>
                  Contact the team
                </ButtonLink>
              </Stack>
            </Aside>
          </Row>
        </Container>
      </Band>

      <SiteFooter />
    </>
  );
}
