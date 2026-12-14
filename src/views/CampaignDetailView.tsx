'use client';

import Link from 'next/link';
import { useState } from 'react';
import styled from 'styled-components';
import { PledgePerformanceChart } from '@/components/charts/Curves';
import { statusTone } from '@/components/marketing/Shared';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { SiteHeader, Ticker } from '@/components/marketing/SiteHeader';
import { Avatar, Badge } from '@/components/ui/Badge';
import { ArrowLink, Button, ButtonLink } from '@/components/ui/Button';
import { Card, ListRow, Picture, StatRail } from '@/components/ui/Card';
import { Overlay } from '@/components/ui/Drawer';
import { CheckboxRow, FieldGrid, Hint, Input, Select } from '@/components/ui/Form';
import { Aside, Band, Container, Fill, Row, Stack } from '@/components/ui/Layout';
import { ProgressMeter, StackedBar } from '@/components/ui/Progress';
import { Notice, RiskNotice } from '@/components/ui/States';
import {
  Body,
  Caption,
  Eyebrow,
  FieldLabel,
  Figure,
  Hero,
  PanelHeading,
  SectionHeading,
  Serif,
} from '@/components/ui/Typography';
import type { Campaign } from '@/data/campaigns';
import { fundingPercent } from '@/data/campaigns';
import { platformTerms, riskCopy, syndicateParticipants, tranches } from '@/data/platform';
import { money, ratio } from '@/lib/format';
import { showsIllustrativeData } from '@/lib/mode';

const Crumbs = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[2]};
  align-items: center;
  padding-block: ${({ theme }) => theme.space[4]};
  font-size: ${({ theme }) => theme.fontSize.xxs};
  color: ${({ theme }) => theme.color.onDarkSubtle};
  border-bottom: 1px solid ${({ theme }) => theme.color.midnight400};

  a {
    color: ${({ theme }) => theme.color.onDarkMuted};
  }
`;

const Pull = styled.blockquote`
  font-family: ${({ theme }) => theme.font.serif};
  font-style: italic;
  font-size: clamp(24px, 2.8vw, 34px);
  line-height: 1.25;
  color: ${({ theme }) => theme.color.royal900};
  padding-left: ${({ theme }) => theme.space[6]};
  border-left: 3px solid ${({ theme }) => theme.color.gold600};
  margin-block: ${({ theme }) => theme.space[8]};

  ${({ theme }) => theme.media.belowMd} {
    padding-left: ${({ theme }) => theme.space[4]};
    margin-block: ${({ theme }) => theme.space[6]};
  }
`;

/** Paired figures: two up below md, auto-fit above it. */
const SplitFigures = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  margin-top: ${({ theme }) => theme.space[5]};

  > div {
    min-width: 0;
    padding-right: ${({ theme }) => theme.space[4]};
    border-right: 1px solid ${({ theme }) => theme.color.lineSoft};
  }
  > div:nth-child(even) {
    border-right: 0;
    padding-left: ${({ theme }) => theme.space[4]};
  }

  ${({ theme }) => theme.media.md} {
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    margin-top: ${({ theme }) => theme.space[6]};

    > div {
      padding-right: ${({ theme }) => theme.space[5]};
      border-right: 1px solid ${({ theme }) => theme.color.lineSoft};
    }
    > div + div {
      padding-left: ${({ theme }) => theme.space[5]};
    }
    > div:last-child {
      border-right: 0;
    }
  }
`;

const StickyAside = styled(Aside)`
  ${({ theme }) => theme.media.lg} {
    position: sticky;
    top: ${({ theme }) => theme.space[6]};
    align-self: flex-start;
  }
`;

export function CampaignDetailView({ campaign }: { campaign: Campaign }) {
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const pct = fundingPercent(campaign);
  const requested = campaign.capitalRequested ?? 0;
  const committedPct = requested ? ratio(campaign.committed, requested) : 0;
  const deployedPct = requested ? ratio(campaign.deployed, requested) : 0;

  return (
    <>
      <Ticker
        items={[
          `${campaign.name.toUpperCase()} · ${campaign.status.toUpperCase()}`,
          requested ? `SYNDICATE ${committedPct}% FILLED` : 'DOCUMENTATION IN REVIEW',
          ...(showsIllustrativeData ? ['ILLUSTRATIVE DESIGN DATA'] : []),
        ]}
      />
      <SiteHeader active="campaigns" cta={{ label: 'Invest', href: '/investor' }} />

      {/* ---------- OVERVIEW ---------- */}
      <Band $tone="midnight" $tight>
        <Container>
          <Crumbs aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/campaigns">Campaigns</Link>
            <span aria-hidden="true">/</span>
            <span>{campaign.name}</span>
          </Crumbs>

          <Row $gap="xl" style={{ marginTop: 36 }}>
            <Fill $grow={999} $basis="520px">
              <Row $gap="sm">
                <Badge $tone={statusTone(campaign.status)}>{campaign.status}</Badge>
                <Badge $tone="onDark">{campaign.category}</Badge>
                {campaign.featured ? <Badge $tone="featured">Featured</Badge> : null}
              </Row>
              <Hero style={{ fontSize: 'clamp(38px, 5vw, 72px)', marginTop: 20 }}>
                {campaign.name}
              </Hero>
              <Body $onDark style={{ marginTop: 18, maxWidth: 560, fontSize: 18 }}>
                {campaign.blurb}
              </Body>
              <Row $gap="md" $align="center" style={{ marginTop: 26 }}>
                <Avatar $bg="#5B21B6" $size={40}>
                  C
                </Avatar>
                <div>
                  <div style={{ color: '#FFFFFF', fontWeight: 600, fontSize: 15 }}>
                    {campaign.creator ?? '[CREATOR NAME]'}
                  </div>
                  <Caption $onDark>Campaign creator · verified account</Caption>
                </div>
                <ArrowLink
                  as="a"
                  href={campaign.kickstarterUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#E8C77A' }}
                >
                  View on Kickstarter
                </ArrowLink>
              </Row>
            </Fill>

            <Aside $basis="340px">
              <Picture
                $ratio="16 / 9"
                $tint="#241B3E"
                $fg="#B3ABC9"
                style={{ borderRadius: 14 }}
                src={campaign.photo}
                alt={campaign.photoAlt}
              >
                {campaign.photoLabel}
              </Picture>
            </Aside>
          </Row>

          <div style={{ marginTop: 40 }}>
            <StatRail $onDark>
              <div>
                <Figure $size="xxl" $display $tone="onDark">
                  {money(campaign.pledged)}
                </Figure>
                <Caption $onDark>Pledged · {pct}% of {money(campaign.goal)}</Caption>
              </div>
              <div>
                <Figure $size="xxl" $display $tone="onDark" style={{ color: '#E8C77A' }}>
                  {requested ? money(requested) : 'Pending'}
                </Figure>
                <Caption $onDark>Marketing capital requested</Caption>
              </div>
              <div>
                <Figure $size="xxl" $display $tone="onDark">
                  {campaign.investorCount}
                </Figure>
                <Caption $onDark>Investors participating</Caption>
              </div>
              <div>
                <Figure $size="xxl" $display $tone="onDark">
                  {campaign.closesLabel}
                </Figure>
                <Caption $onDark>Campaign close</Caption>
              </div>
            </StatRail>
          </div>
        </Container>
      </Band>

      {/* ---------- BODY ---------- */}
      <Band $tone="canvas">
        <Container>
          <Row $gap="xl" $align="start">
            <Fill $grow={999} $basis="560px">
              <Eyebrow $tone="royal">Campaign story</Eyebrow>
              <SectionHeading style={{ marginTop: 14 }}>
                What the capital <Serif $tone="royal">buys</Serif>
              </SectionHeading>
              <Body style={{ marginTop: 18, fontSize: 17, lineHeight: 1.7 }}>
                {campaign.story}
              </Body>

              {campaign.quote ? <Pull>&ldquo;{campaign.quote}&rdquo;</Pull> : null}

              {/* Capital allocation */}
              <Card $pad="lg" style={{ marginTop: 8 }}>
                <PanelHeading>Capital requirements</PanelHeading>
                <Caption>Allocation proposed by the creator · illustrative</Caption>
                {campaign.spend ? (
                  <>
                    <div style={{ marginTop: 20 }}>
                      <StackedBar
                        height={12}
                        showLegend
                        segments={campaign.spend.map((s, i) => ({
                          label: s.label,
                          value: ratio(s.amount, requested || 1),
                          color: ['#2E1065', '#7C3AED', '#C9961B'][i] ?? '#9B93B0',
                        }))}
                      />
                    </div>
                    <SplitFigures>
                      {campaign.spend.map((s) => (
                        <div key={s.label}>
                          <Figure $size="xl" $display>
                            {money(s.amount)}
                          </Figure>
                          <Caption>{s.label}</Caption>
                        </div>
                      ))}
                    </SplitFigures>
                  </>
                ) : (
                  <Body $size="sm" style={{ marginTop: 16 }}>
                    The capital breakdown is released once administrative review completes.
                  </Body>
                )}
              </Card>

              {/* Performance */}
              <Card $pad="lg" style={{ marginTop: 20 }}>
                <Row $justify="between" $align="baseline" $gap="md">
                  <PanelHeading>Campaign performance</PanelHeading>
                  <Caption>CUMULATIVE PLEDGES · ILLUSTRATIVE</Caption>
                </Row>
                <div style={{ marginTop: 18 }}>
                  <PledgePerformanceChart />
                </div>
              </Card>

              {/* Funding structure */}
              <Card $pad="lg" style={{ marginTop: 20 }}>
                <PanelHeading>Proposed funding structure</PanelHeading>
                <Caption>Subject to the agreement signed for this campaign</Caption>
                <div style={{ marginTop: 18 }}>
                  <ListRow>
                    <span style={{ flex: '1 1 200px' }}>Capital requested</span>
                    <Figure $size="sm">{requested ? money(requested) : 'Pending review'}</Figure>
                  </ListRow>
                  <ListRow>
                    <span style={{ flex: '1 1 200px' }}>Deployment basis</span>
                    <Figure $size="sm" $tone="muted">
                      {platformTerms.deploymentTrigger}
                    </Figure>
                  </ListRow>
                  <ListRow>
                    <span style={{ flex: '1 1 200px' }}>Investor earnings band</span>
                    <Figure $size="sm" $tone="gold">
                      {platformTerms.earningsBand}
                    </Figure>
                  </ListRow>
                  <ListRow $last>
                    <span style={{ flex: '1 1 200px' }}>Target cycle</span>
                    <Figure $size="sm" $tone="muted">
                      {platformTerms.targetCycle}
                    </Figure>
                  </ListRow>
                </div>
                <Hint>
                  Proposed terms, not confirmed terms. Every figure here is administrator-configurable
                  and settled in the governing agreement — never a guaranteed return.
                </Hint>
              </Card>

              {/* Tranches */}
              <Card $pad="lg" style={{ marginTop: 20 }}>
                <PanelHeading>Staged deployment</PanelHeading>
                <Caption>Capital is released against approved milestones</Caption>
                <div style={{ marginTop: 18 }}>
                  {tranches.map((t, i) => (
                    <ListRow key={t.no} $last={i === tranches.length - 1}>
                      <Figure $size="sm" $tone="muted" style={{ flex: '0 0 32px' }}>
                        {t.no}
                      </Figure>
                      <span style={{ flex: '999 1 200px' }}>
                        <span style={{ fontWeight: 600, fontSize: 15 }}>{t.name}</span>
                        <br />
                        <Caption>{t.note}</Caption>
                      </span>
                      <Badge $tone={t.status === 'Released' ? 'success' : 'warning'}>
                        {t.status}
                      </Badge>
                      <Figure $size="sm">{money(t.amount)}</Figure>
                    </ListRow>
                  ))}
                </div>
              </Card>

              <div style={{ marginTop: 26 }}>
                <RiskNotice>{riskCopy.campaign}</RiskNotice>
              </div>
            </Fill>

            {/* ---------- ASIDE ---------- */}
            <StickyAside $basis="340px">
              <Stack $gap="sm">
                <Card $tone="midnight" $pad="md">
                  <Caption $onDark>SYNDICATION</Caption>
                  <Row $justify="between" $align="end" style={{ marginTop: 14 }}>
                    <div>
                      <Figure $size="xxl" $display $tone="onDark">
                        {money(campaign.committed)}
                      </Figure>
                      <Caption $onDark>committed of {money(requested)}</Caption>
                    </div>
                    <Figure $size="sm" $tone="onDark" style={{ color: '#E8C77A' }}>
                      {committedPct}%
                    </Figure>
                  </Row>
                  <div style={{ marginTop: 14 }}>
                    <StackedBar
                      onDark
                      segments={[
                        { label: 'Deployed', value: deployedPct, color: '#E8C77A' },
                        {
                          label: 'Committed, not deployed',
                          value: Math.max(0, committedPct - deployedPct),
                          color: '#7C3AED',
                        },
                      ]}
                    />
                  </div>
                  <div style={{ marginTop: 18 }}>
                    {syndicateParticipants.slice(0, campaign.investorCount).map((p, i, arr) => (
                      <ListRow key={p.label} $onDark $last={i === arr.length - 1}>
                        <Avatar $bg={p.color} $size={26}>
                          {p.label.slice(-1)}
                        </Avatar>
                        <span style={{ flex: '999 1 auto', color: '#FFFFFF', fontSize: 14 }}>
                          {p.label}
                        </span>
                        <Figure $size="sm" $tone="onDark">
                          {p.share}%
                        </Figure>
                      </ListRow>
                    ))}
                  </div>
                  <Button
                    type="button"
                    $variant="gold"
                    $block
                    style={{ marginTop: 20 }}
                    onClick={() => setOpen(true)}
                    disabled={campaign.status === 'In review'}
                  >
                    {campaign.status === 'In review' ? 'Not yet open' : 'Express interest'}
                  </Button>
                  <Caption $onDark>
                    Expressing interest is not a commitment and creates no obligation.
                  </Caption>
                </Card>

                <Card $pad="md">
                  <PanelHeading>Funding progress</PanelHeading>
                  <div style={{ marginTop: 16 }}>
                    <ProgressMeter
                      value={pct}
                      caption={money(campaign.pledged)}
                      rightCaption={`${pct}% of goal`}
                    />
                  </div>
                </Card>

                <Card $pad="md">
                  <PanelHeading>Documentation</PanelHeading>
                  <Caption>Released to verified investors after approval</Caption>
                  <div style={{ marginTop: 14 }}>
                    {(campaign.documents ?? [
                      { name: 'Marketing plan', status: 'Missing' as const },
                      { name: 'Financial summary', status: 'Missing' as const },
                    ]).map((d, i, arr) => (
                      <ListRow key={d.name} $last={i === arr.length - 1}>
                        <span style={{ flex: '999 1 auto', fontSize: 14 }}>{d.name}</span>
                        <Badge
                          $tone={
                            d.status === 'Uploaded'
                              ? 'success'
                              : d.status === 'In review'
                                ? 'warning'
                                : 'neutral'
                          }
                        >
                          {d.status}
                        </Badge>
                      </ListRow>
                    ))}
                  </div>
                </Card>

                <Notice tone="info" title="Verification required">
                  Document access, participation and terms all require a verified investor account.
                </Notice>
              </Stack>
            </StickyAside>
          </Row>
        </Container>
      </Band>

      <SiteFooter compact />

      {/* ---------- EXPRESS INTEREST ---------- */}
      <Overlay
        open={open}
        onClose={() => {
          setOpen(false);
          setSubmitted(false);
        }}
        title={submitted ? 'Interest recorded' : `Express interest · ${campaign.name}`}
        variant="modal"
        footer={
          submitted ? (
            <Button type="button" $variant="secondary" $block onClick={() => setOpen(false)}>
              Close
            </Button>
          ) : (
            <Stack $gap="sm">
              <Button type="button" $variant="primary" $block onClick={() => setSubmitted(true)}>
                Submit expression of interest
              </Button>
              <Caption>
                No capital moves at this step. An administrator reviews every expression of interest
                before terms are discussed.
              </Caption>
            </Stack>
          )
        }
      >
        {submitted ? (
          <>
            <Notice tone="success" title="Sent to the administration team">
              You will see this in your investor portal under Commitments, with its status.
            </Notice>
            <Body $size="sm" style={{ marginTop: 16 }}>
              Nothing is committed and no agreement exists yet. Documentation and proposed terms
              follow verification.
            </Body>
          </>
        ) : (
          <>
            <FieldGrid>
              <div>
                <FieldLabel htmlFor="interest-amount">Indicative participation</FieldLabel>
                <Input id="interest-amount" defaultValue="$10,000" $emphasis />
                <Hint>Indicative only — not a commitment.</Hint>
              </div>
              <div>
                <FieldLabel htmlFor="interest-timing">Earliest availability</FieldLabel>
                <Select id="interest-timing" defaultValue="7">
                  <option value="immediate">Immediately</option>
                  <option value="7">Within 7 days</option>
                  <option value="30">Within 30 days</option>
                </Select>
              </div>
            </FieldGrid>
            <div style={{ marginTop: 20 }}>
              <CheckboxRow>
                <input id="interest-risk" type="checkbox" />
                <label htmlFor="interest-risk">
                  I have read the risk disclosure and understand that capital may be lost in whole
                  or in part, that no return is guaranteed, and that participation is governed by a
                  separate signed agreement.
                </label>
              </CheckboxRow>
            </div>
          </>
        )}
      </Overlay>
    </>
  );
}
