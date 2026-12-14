'use client';

import Link from 'next/link';
import { useState } from 'react';
import styled from 'styled-components';
import {
  PortalLede,
  PortalShell,
  PortalTitle,
  SectionLabel,
  SectionLabelTitle,
} from '@/components/portal/PortalShell';
import { Badge } from '@/components/ui/Badge';
import { ArrowLink, Button, ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/States';
import { Card, ListRow } from '@/components/ui/Card';
import { Hint } from '@/components/ui/Form';
import { Aside, Fill, Row, Rule, Stack } from '@/components/ui/Layout';
import { Metric, MetricRail } from '@/components/ui/Metric';
import { ProgressMeter, StackedBar } from '@/components/ui/Progress';
import { Notice, RiskNotice } from '@/components/ui/States';
import { DataTable, Table, TableFoot, Td, Th } from '@/components/ui/Table';
import { Pill, PillRow } from '@/components/ui/Tabs';
import {
  Body,
  Caption,
  Eyebrow,
  Figure,
  Mono,
  PanelHeading,
  Serif,
} from '@/components/ui/Typography';
import { investorNavigation } from '@/data/investor-nav';
import { riskCopy, syndicateParticipants, tranches } from '@/data/platform';
import type { Participant, Syndicate } from '@/server/investor';
import { withActive } from '@/lib/nav';
import { money, percent } from '@/lib/format';

const Allocation = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: ${({ theme }) => theme.space[5]};
  margin-top: ${({ theme }) => theme.space[6]};

  > div {
    border-top: 2px solid ${({ theme }) => theme.color.line};
    padding-top: ${({ theme }) => theme.space[4]};
  }
  > div:first-child {
    border-top-color: ${({ theme }) => theme.color.royal900};
  }
`;

const syndicates = [
  {
    id: 'sphere-of-kings',
    name: 'Sphere of Kings',
    sought: 85000,
    committed: 52000,
    participants: 4,
    status: 'Open' as const,
    mine: 20000,
  },
  {
    id: 'atlas',
    name: '[CAMPAIGN NAME]',
    sought: 145000,
    committed: 145000,
    participants: 6,
    status: 'Closed' as const,
    mine: 35000,
  },
  {
    id: 'orbit',
    name: '[CAMPAIGN NAME]',
    sought: 52000,
    committed: 18500,
    participants: 2,
    status: 'Open' as const,
    mine: 18500,
  },
];

export function SyndicationView({
  mine,
  participants,
}: {
  mine?: Syndicate[];
  participants?: Record<string, Participant[]>;
} = {}) {
  const list = mine ? mine.map((x) => ({ ...x, id: x.slug })) : syndicates;
  const [active, setActive] = useState(list[0]?.id ?? '');
  const s = list.find((x) => x.id === active) ?? list[0];
  const remaining = s ? s.sought - s.committed : 0;
  const mineTotal = list.reduce((n, x) => n + x.mine, 0);
  const syndicatedTotal = list.reduce((n, x) => n + x.committed, 0);
  const averageShare = list.length
    ? list.reduce((n, x) => n + (x.committed ? (x.mine / x.committed) * 100 : 0), 0) / list.length
    : 0;

  const people = participants
    ? (participants[s?.id ?? ''] ?? [])
    : syndicateParticipants.map((p) => ({
        ...p,
        you: false,
        called: Math.round(p.amount * 0.6),
        status: 'Signed',
      }));

  return (
    <PortalShell
      accountName="Investor"
      accountRole="Verified investor"
      accountColor="#C9961B"
      crumbs={['Investor portal', 'Investment syndication']}
      nav={withActive(investorNavigation, 'Investment syndication')}
      widget={
        <>
          <Caption $onDark>SYNDICATES</Caption>
          <div style={{ marginTop: 8 }}>
            <Figure $size="xl" $tone="onDark" $display>
              {list.length}
            </Figure>
          </div>
          <Caption $onDark>
            {mine
              ? `${list.filter((x) => x.status === 'Open').length} open · ${
                  list.filter((x) => x.status === 'Closed').length
                } fully committed`
              : '2 open · 1 fully committed'}
          </Caption>
        </>
      }
    >
      {mine && list.length === 0 ? (
        <>
          <Eyebrow $tone="gold">Investment syndication</Eyebrow>
          <PortalTitle>
            You are not in a <Serif $tone="royal">syndicate</Serif> yet.
          </PortalTitle>
          <PortalLede>
            Participation records, allocations and capital calls appear here once you hold a signed
            position. Co-participants are shown only to the people in the same syndicate.
          </PortalLede>
          <div style={{ marginTop: 24 }}>
            <EmptyState
              title="No syndicates"
              body="Express interest in an open campaign, and an administrator will send participation terms."
              action={
                <ButtonLink as={Link} href="/investor/opportunities" $variant="primary" $size="sm">
                  Explore opportunities
                </ButtonLink>
              }
            />
          </div>
        </>
      ) : (
      <>
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Eyebrow $tone="gold">Investment syndication</Eyebrow>
          <PortalTitle>
            Several investors, <Serif $tone="royal">one</Serif> campaign.
          </PortalTitle>
          <PortalLede>
            A syndicate funds one campaign under one agreement. Each participant&rsquo;s share
            determines their portion of principal repayment and of any earnings — not a share of the
            creator&rsquo;s business.
          </PortalLede>
        </Fill>
        <ButtonLink as={Link} href="/investor/opportunities" $variant="secondary">
          Find a syndicate
        </ButtonLink>
      </Row>

      <div style={{ marginTop: 28 }}>
        <MetricRail>
          {/*
            * Mine and the whole are different figures and are kept apart: my
            * committed capital is my own signed positions, total syndicated
            * is every participant's.
            */}
          <Metric
            label="Syndicates joined"
            value={String(list.length)}
            sub={`${list.filter((x) => x.status === 'Open').length} still open`}
          />
          <Metric
            label="My committed capital"
            value={money(mineTotal)}
            sub={`Across ${list.length} syndicate${list.length === 1 ? '' : 's'}`}
            tone="royal"
          />
          <Metric
            label="Total syndicated"
            value={money(syndicatedTotal)}
            sub="All participants"
            tone="gold"
          />
          <Metric
            label="Average share"
            value={`${averageShare.toFixed(1)}%`}
            sub="Of each syndicate"
          />
        </MetricRail>
      </div>

      <SectionLabel>
        <SectionLabelTitle>Choose a syndicate</SectionLabelTitle>
        <PillRow>
          {list.map((x) => (
            <Pill
              key={x.id}
              type="button"
              $active={x.id === active}
              aria-pressed={x.id === active}
              onClick={() => setActive(x.id)}
            >
              {x.name}
            </Pill>
          ))}
        </PillRow>
      </SectionLabel>

      <Row $gap="lg" $align="start">
        <Fill $grow={999} $basis="540px">
          <Card $pad="lg">
            <Row $justify="between" $align="start" $gap="lg">
              <span>
                <PanelHeading style={{ fontSize: 26 }}>{s.name}</PanelHeading>
                <Caption>
                  {s.participants} participants · {s.status === 'Open' ? 'open' : 'fully committed'}
                </Caption>
              </span>
              <Badge $tone={s.status === 'Open' ? 'warning' : 'success'}>{s.status}</Badge>
            </Row>

            <div style={{ marginTop: 22 }}>
              <ProgressMeter
                value={Math.round((s.committed / s.sought) * 100)}
                caption={`${money(s.committed)} committed`}
                rightCaption={`${money(s.sought)} sought`}
                color="#C9961B"
              />
            </div>

            <Allocation>
              <div>
                <Caption>CAPITAL SOUGHT</Caption>
                <Figure $size="xxl" $display>
                  {money(s.sought)}
                </Figure>
              </div>
              <div>
                <Caption>COMMITTED</Caption>
                <Figure $size="xxl" $display $tone="royal">
                  {money(s.committed)}
                </Figure>
              </div>
              <div>
                <Caption>STILL OPEN</Caption>
                <Figure $size="xxl" $display $tone={remaining > 0 ? 'gold' : 'muted'}>
                  {money(remaining)}
                </Figure>
              </div>
              <div>
                <Caption>MY PARTICIPATION</Caption>
                <Figure $size="xxl" $display $tone="success">
                  {money(s.mine)}
                </Figure>
              </div>
            </Allocation>

            <Rule style={{ marginBlock: 24 }} />

            <Caption>ALLOCATION BY PARTICIPANT</Caption>
            <div style={{ marginTop: 12 }}>
              <StackedBar
                height={16}
                showLegend
                segments={people.map((p) => ({
                  label: p.label,
                  value: p.share,
                  color: p.color,
                }))}
              />
            </div>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Participation records</SectionLabelTitle>
            <Caption>Identities are shown to co-participants only</Caption>
          </SectionLabel>
          <Card $pad="md">
            <DataTable labels={['Participant', 'Committed', 'Amount', 'Share', 'Called', 'Status']} min="680px">
              <Table>
                <thead>
                  <tr>
                    <Th>Participant</Th>
                    <Th>Committed</Th>
                    <Th $align="right">Amount</Th>
                    <Th $align="right">Share</Th>
                    <Th $align="right">Called</Th>
                    <Th $align="right">Status</Th>
                  </tr>
                </thead>
                <tbody>
                  {people.map((p) => (
                    <tr key={p.label}>
                      <Td $strong>
                        {p.label}
                        {p.you ? ' · you' : ''}
                      </Td>
                      <Td $tone="muted">{p.when}</Td>
                      <Td $align="right" $numeric>
                        {money(p.amount)}
                      </Td>
                      <Td $align="right" $numeric $tone="royal">
                        {percent(p.share)}
                      </Td>
                      <Td $align="right" $numeric $tone="gold">
                        {money(p.called)}
                      </Td>
                      <Td $align="right">
                        <Badge $tone={p.status === 'Settled' ? 'neutral' : 'success'}>
                          {p.status}
                        </Badge>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </DataTable>
            <TableFoot>
              <span>
                Total syndicated {money(mine ? (s?.committed ?? 0) : 52000)} ·{' '}
                {mine ? 'each record auditable' : 'illustrative records, each auditable'}
              </span>
              <ArrowLink as={Link} href="/investor/transactions">
                See transactions
              </ArrowLink>
            </TableFoot>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>How the capital is called</SectionLabelTitle>
            <Caption>Pro rata, by share</Caption>
          </SectionLabel>
          <Card $pad="md">
            <Body $size="sm">
              Capital is called from every participant in proportion to their share when a tranche
              is released, not committed in full up front. Your {percent(38.5)} share of this
              syndicate means {percent(38.5)} of each call.
            </Body>
            <div style={{ marginTop: 18 }}>
              {tranches.map((t, i, arr) => (
                <ListRow key={t.no} $last={i === arr.length - 1}>
                  <Figure $size="sm" $tone="muted" style={{ flex: '0 0 26px' }}>
                    {t.no}
                  </Figure>
                  <span style={{ flex: '999 1 auto', minWidth: 0, fontSize: 14 }}>
                    {t.name}
                    <br />
                    <Caption>{t.note}</Caption>
                  </span>
                  <span style={{ textAlign: 'right' }}>
                    <Figure $size="sm">{money(t.amount)}</Figure>
                    <br />
                    <Caption>your share {money(Math.round(t.amount * 0.385))}</Caption>
                  </span>
                  <Badge $tone={t.status === 'Released' ? 'success' : 'warning'}>{t.status}</Badge>
                </ListRow>
              ))}
            </div>
            <Hint>
              A held tranche means capital is not called. That is a control working, not a delay to
              be fixed.
            </Hint>
          </Card>

          <div style={{ marginTop: 28 }}>
            <RiskNotice label="Syndication risk">{riskCopy.investor}</RiskNotice>
          </div>
        </Fill>

        <Aside $basis="320px">
          <SectionLabel>
            <SectionLabelTitle>Syndication status</SectionLabelTitle>
          </SectionLabel>
          <Card $pad="md">
            {list.map((x, i, arr) => (
              <ListRow key={x.id} $last={i === arr.length - 1}>
                <span style={{ flex: '999 1 auto', minWidth: 0, fontSize: 14 }}>
                  {x.name}
                  <br />
                  <Caption>
                    {x.participants} participants · {money(x.mine)} mine
                  </Caption>
                </span>
                <Badge $tone={x.status === 'Open' ? 'warning' : 'success'}>{x.status}</Badge>
              </ListRow>
            ))}
          </Card>

          <div style={{ marginTop: 18 }}>
            <Notice
              tone="warning"
              title="One syndicate still needs $33,000"
              action={
                <ButtonLink
                  as={Link}
                  href="/investor/opportunities/sphere-of-kings"
                  $variant="primary"
                  $size="sm"
                >
                  Review it
                </ButtonLink>
              }
            >
              Sphere of Kings closes in 11 days. An under-committed syndicate may not proceed at
              all.
            </Notice>
          </div>

          <SectionLabel>
            <SectionLabelTitle>What a share is not</SectionLabelTitle>
          </SectionLabel>
          <Stack $gap="sm">
            <Card $tone="violet" $pad="md">
              <PanelHeading>Not equity</PanelHeading>
              <Body $size="sm" style={{ marginTop: 10 }}>
                A participation share is a proportion of one campaign&rsquo;s financing
                arrangement. It confers no ownership of the creator&rsquo;s company or product.
              </Body>
            </Card>
            <Card $pad="md">
              <PanelHeading>Not a yield</PanelHeading>
              <Body $size="sm" style={{ marginTop: 10 }}>
                The earnings band in an agreement is a maximum structure, not an expected return.
                Principal is repaid before any earnings, and collections may fall short of both.
              </Body>
              <ArrowLink as={Link} href="/how-it-works" style={{ marginTop: 12 }}>
                See the settlement order
              </ArrowLink>
            </Card>
          </Stack>
        </Aside>
      </Row>
      </>
      )}
    </PortalShell>
  );
}
