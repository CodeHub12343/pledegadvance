'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  PortalLede,
  PortalShell,
  PortalTitle,
  SectionLabel,
  SectionLabelTitle,
} from '@/components/portal/PortalShell';
import { RepaymentChart } from '@/components/charts/Curves';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { ArrowLink, Button, ButtonLink } from '@/components/ui/Button';
import { Card, ListRow, StatRail } from '@/components/ui/Card';
import { Hint, Select } from '@/components/ui/Form';
import { Aside, Fill, Row, Rule, Stack } from '@/components/ui/Layout';
import { Metric, MetricRail } from '@/components/ui/Metric';
import { ProgressMeter, StackedBar } from '@/components/ui/Progress';
import { EmptyState, Notice, RiskNotice } from '@/components/ui/States';
import { DataTable, PageButtons, Table, TableFoot, Td, Th } from '@/components/ui/Table';
import { Pill, PillRow, Segmented, SegmentButton } from '@/components/ui/Tabs';
import {
  Body,
  Caption,
  Eyebrow,
  Figure,
  Mono,
  PanelHeading,
  Serif,
} from '@/components/ui/Typography';
import { capitalStateStrip, distributions, positions } from '@/data/investor';
import type { Position } from '@/server/investor';
import type {
  CommitmentRow,
  DeploymentSummary,
  DistributionSummary,
} from '@/server/records';
import { investorNavigation } from '@/data/investor-nav';
import { platformTerms, riskCopy, tranches } from '@/data/platform';
import { withActive } from '@/lib/nav';
import { money } from '@/lib/format';

const statusTone: Record<string, BadgeTone> = {
  Deploying: 'royal',
  Repaying: 'warning',
  Settled: 'success',
  'Pending decision': 'gold',
};

/* ------------------------------------------------------------------ */
/* Portfolio                                                           */
/* ------------------------------------------------------------------ */

export function PortfolioView({
  holdings,
  capitalStates,
  committed,
  deployed,
}: {
  holdings?: Position[];
  capitalStates?: typeof capitalStateStrip;
  committed?: number;
  deployed?: number;
} = {}) {
  const [group, setGroup] = useState<'active' | 'completed' | 'pending'>('active');
  const all = holdings ?? positions;
  const rows = all.filter((p) => p.group === group);
  const states = capitalStates ?? capitalStateStrip;
  const total = committed ?? 186000;
  const called = deployed ?? 142500;

  return (
    <PortalShell
      accountName="Investor"
      accountRole="Verified investor"
      accountColor="#C9961B"
      crumbs={['Investor portal', 'My investments']}
      nav={withActive(investorNavigation, 'My investments')}
      widget={
        <>
          <Caption $onDark>PORTFOLIO</Caption>
          <div style={{ marginTop: 8 }}>
            <Figure $size="xl" $tone="onDark" $display>
              {money(total)}
            </Figure>
          </div>
          <Caption $onDark>
            committed across {all.filter((p) => p.group !== 'pending').length} position
            {all.filter((p) => p.group !== 'pending').length === 1 ? '' : 's'}
          </Caption>
          <div style={{ marginTop: 12 }}>
            <StackedBar
              onDark
              segments={[
                { label: 'Deployed', value: called, color: '#E8C77A' },
                { label: 'Awaiting call', value: Math.max(0, total - called), color: '#332A50' },
              ]}
            />
          </div>
        </>
      }
    >
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Eyebrow $tone="gold">My investments</Eyebrow>
          <PortalTitle>
            Four capital states, kept <Serif $tone="royal">separate</Serif>.
          </PortalTitle>
          <PortalLede>
            Committed, deployed, principal repaid and investor earnings are never added together.
            Adding them would overstate what you hold.
          </PortalLede>
        </Fill>
        <ButtonLink as={Link} href="/investor/transactions" $variant="secondary">
          Transactions
        </ButtonLink>
      </Row>

      <div style={{ marginTop: 28 }}>
        <StatRail>
          {states.map((c) => (
            <div key={c.state}>
              <Caption>
                {c.state} · {c.label.toUpperCase()}
              </Caption>
              <Figure $size="xxl" $display $tone={c.tone}>
                {c.value}
              </Figure>
              <Caption>{c.note}</Caption>
            </div>
          ))}
        </StatRail>
      </div>

      <Row $gap="lg" $align="start" style={{ marginTop: 8 }}>
        <Fill $grow={999} $basis="540px">
          <SectionLabel>
            <SectionLabelTitle>Principal against earnings</SectionLabelTitle>
            <Caption>Two series, never one total</Caption>
          </SectionLabel>
          <Card $pad="md">
            <RepaymentChart />
            <Hint>
              Illustrative. Principal is repaid before any earnings are distributed, and earnings
              are calculated at settlement rather than accrued.
            </Hint>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Positions</SectionLabelTitle>
            <Segmented role="tablist" aria-label="Position group">
              {(
                [
                  { id: 'active', label: 'Active' },
                  { id: 'completed', label: 'Completed' },
                  { id: 'pending', label: 'Pending' },
                ] as const
              ).map((t) => (
                <SegmentButton
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={group === t.id}
                  $active={group === t.id}
                  onClick={() => setGroup(t.id)}
                >
                  {t.label}
                </SegmentButton>
              ))}
            </Segmented>
          </SectionLabel>

          <Card $pad="md">
            {rows.length === 0 ? (
              <EmptyState
                title="No pending positions"
                body="Commitments you have indicated but not yet signed appear here, with the deadline for each."
                action={
                  <ButtonLink as={Link} href="/investor/opportunities" $variant="primary" $size="sm">
                    Explore opportunities
                  </ButtonLink>
                }
              />
            ) : (
              <>
                <DataTable labels={['Campaign', 'Status', 'Committed', 'Deployed', 'Principal repaid', 'Earnings', 'Share']} min="820px">
                  <Table>
                    <thead>
                      <tr>
                        <Th>Campaign</Th>
                        <Th>Status</Th>
                        <Th $align="right">Committed</Th>
                        <Th $align="right">Deployed</Th>
                        <Th $align="right">Principal repaid</Th>
                        <Th $align="right">Earnings</Th>
                        <Th $align="right">Share</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((p, i) => (
                        <tr key={`${p.campaign}-${i}`}>
                          <Td $strong>
                            {p.campaign}
                            <br />
                            <Caption>{p.category}</Caption>
                          </Td>
                          <Td>
                            <Badge $tone={statusTone[p.status]}>{p.status}</Badge>
                          </Td>
                          <Td $align="right" $numeric>
                            {p.committed}
                          </Td>
                          <Td $align="right" $numeric $tone="gold">
                            {p.deployed}
                          </Td>
                          <Td $align="right" $numeric $tone="success">
                            {p.repaid}
                          </Td>
                          <Td $align="right" $numeric $tone="royal">
                            {p.earnings}
                          </Td>
                          <Td $align="right" $numeric $tone="muted">
                            {p.share}
                          </Td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </DataTable>
                <TableFoot>
                  <span>
                    Showing {rows.length} of {positions.length} · illustrative data
                  </span>
                  <PageButtons>
                    <Button type="button" $variant="ghost" $size="sm" disabled>
                      Previous
                    </Button>
                    <Caption>Page 1 of 1</Caption>
                    <Button type="button" $variant="ghost" $size="sm" disabled>
                      Next
                    </Button>
                  </PageButtons>
                </TableFoot>
              </>
            )}
          </Card>

          <div style={{ marginTop: 28 }}>
            <RiskNotice label="Portfolio risk">{riskCopy.investor}</RiskNotice>
          </div>
        </Fill>

        <Aside $basis="320px">
          <SectionLabel>
            <SectionLabelTitle>Concentration</SectionLabelTitle>
          </SectionLabel>
          <Card $pad="md">
            <StackedBar
              height={14}
              showLegend
              segments={[
                { label: 'Tabletop', value: 48, color: '#2E1065' },
                { label: 'Hardware', value: 33, color: '#7C3AED' },
                { label: 'Design', value: 19, color: '#C9961B' },
              ]}
            />
            <Hint>
              Concentration in one category is a risk to you, not a feature of the platform.
            </Hint>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Verification</SectionLabelTitle>
          </SectionLabel>
          <Card $pad="md">
            <ListRow>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>Identity</span>
              <Badge $tone="success">Current</Badge>
            </ListRow>
            <ListRow>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>Eligibility</span>
              <Badge $tone="warning">Per counsel</Badge>
            </ListRow>
            <ListRow $last>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>Re-verification</span>
              <Caption>14 Mar 2027</Caption>
            </ListRow>
            <Hint>
              Eligibility criteria will follow counsel-approved requirements and are
              administrator-configurable.
            </Hint>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Terms in force</SectionLabelTitle>
          </SectionLabel>
          <Card $tone="midnight" $pad="md">
            <ListRow $onDark>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>Earnings band</span>
              <Figure $size="sm" $tone="onDark" style={{ color: '#E8C77A' }}>
                {platformTerms.earningsBand}
              </Figure>
            </ListRow>
            <ListRow $onDark>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>Target cycle</span>
              <Figure $size="sm" $tone="onDark">
                {platformTerms.targetCycle}
              </Figure>
            </ListRow>
            <ListRow $onDark $last>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>Settlement</span>
              <Caption $onDark>Principal, then earnings</Caption>
            </ListRow>
            <Caption $onDark>
              Per campaign, per agreement. Never a projection of what you will receive.
            </Caption>
          </Card>
        </Aside>
      </Row>
    </PortalShell>
  );
}

/* ------------------------------------------------------------------ */
/* Commitments                                                         */
/* ------------------------------------------------------------------ */

const commitments = [
  {
    campaign: 'Sphere of Kings',
    amount: '$20,000',
    indicated: '21 Nov',
    deadline: 'Signature due 14 Dec',
    state: 'Awaiting signature' as const,
    tone: 'warning' as BadgeTone,
  },
  {
    campaign: '[CAMPAIGN NAME]',
    amount: '$12,000',
    indicated: '05 Dec',
    deadline: 'Terms expected 13 Dec',
    state: 'Terms pending' as const,
    tone: 'neutral' as BadgeTone,
  },
  {
    campaign: '[CAMPAIGN NAME]',
    amount: '$18,500',
    indicated: '01 Dec',
    deadline: 'Signed 03 Dec',
    state: 'Signed' as const,
    tone: 'success' as BadgeTone,
  },
];

export function CommitmentsView({ rows }: { rows?: CommitmentRow[] } = {}) {
  const list = rows ?? commitments;
  const awaiting = list.filter((c) => c.state === 'Awaiting signature');
  const pending = list.filter((c) => c.state !== 'Signed');

  /*
   * The rail showed four literals to every investor. Each figure is summed from
   * the rows themselves, so it cannot disagree with the list beneath it.
   */
  const own = rows ?? [];
  const sum = (f: (r: CommitmentRow) => number) => own.reduce((n, r) => n + f(r), 0);
  const indicated = sum((r) => r.value);
  const awaitingTotal = sum((r) => (r.state === 'Awaiting signature' ? r.value : 0));
  const signed = sum((r) => (r.state === 'Signed' ? r.value : 0));
  const uncalled = Math.max(0, signed - sum((r) => (r.state === 'Signed' ? r.called : 0)));
  const campaignCount = new Set(own.map((r) => r.campaign)).size;
  const awaitingCount = own.filter((r) => r.state === 'Awaiting signature').length;
  const signedCount = own.filter((r) => r.state === 'Signed').length;
  return (
    <PortalShell
      accountName="Investor"
      accountRole="Verified investor"
      accountColor="#C9961B"
      crumbs={['Investor portal', 'Commitments']}
      nav={withActive(investorNavigation, 'Commitments')}
      widget={
        <>
          <Caption $onDark>DECISIONS PENDING</Caption>
          <div style={{ marginTop: 8 }}>
            <Figure $size="xl" $display style={{ color: '#E8C77A' }}>
              {pending.length}
            </Figure>
          </div>
          <Caption $onDark>
            {awaiting.length === 0
              ? 'No signature outstanding'
              : `${awaiting.length} signature${awaiting.length === 1 ? '' : 's'} outstanding`}
          </Caption>
        </>
      }
    >
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Eyebrow $tone="gold">Commitments</Eyebrow>
          <PortalTitle>
            An indication is not a <Serif $tone="royal">commitment</Serif>.
          </PortalTitle>
          <PortalLede>
            Three stages: you indicate interest, an administrator sends participation terms, and
            nothing binds either side until the agreement is signed.
          </PortalLede>
        </Fill>
        <ButtonLink as={Link} href="/investor/opportunities" $variant="secondary">
          Explore more
        </ButtonLink>
      </Row>

      <div style={{ marginTop: 28 }}>
        <MetricRail>
          <Metric
            label="Indicated"
            value={rows ? money(indicated) : money(50500)}
            sub={
              rows
                ? `Across ${campaignCount} ${campaignCount === 1 ? 'campaign' : 'campaigns'}`
                : 'Across 3 campaigns'
            }
          />
          <Metric
            label="Awaiting signature"
            value={rows ? money(awaitingTotal) : money(20000)}
            sub={
              rows
                ? awaitingCount
                  ? `${awaitingCount} awaiting`
                  : 'Nothing awaiting'
                : 'Due 14 Dec'
            }
            tone="danger"
          />
          <Metric
            label="Signed"
            value={rows ? money(signed) : money(18500)}
            sub={
              rows
                ? `${signedCount} ${signedCount === 1 ? 'commitment' : 'commitments'}`
                : '1 commitment'
            }
            tone="success"
          />
          <Metric
            label="Capital awaiting call"
            value={rows ? money(uncalled) : money(43500)}
            sub="Not yet deployed"
            tone="royal"
          />
        </MetricRail>
      </div>

      <SectionLabel>
        <SectionLabelTitle>Open commitments</SectionLabelTitle>
        <Caption>Newest first</Caption>
      </SectionLabel>
      <Card $pad="md">
        <DataTable labels={['Campaign', 'Indicated', 'Amount', 'Next step', 'Status']} min="720px">
          <Table>
            <thead>
              <tr>
                <Th>Campaign</Th>
                <Th>Indicated</Th>
                <Th $align="right">Amount</Th>
                <Th>Next step</Th>
                <Th $align="right">Status</Th>
              </tr>
            </thead>
            <tbody>
              {list.map((c) => (
                <tr key={('ref' in c ? c.ref : '') + c.campaign + c.indicated}>
                  <Td $strong>{c.campaign}</Td>
                  <Td $tone="muted">{c.indicated}</Td>
                  <Td $align="right" $numeric>
                    {c.amount}
                  </Td>
                  <Td $tone="muted">{c.deadline}</Td>
                  <Td $align="right">
                    <Badge $tone={c.tone}>{c.state}</Badge>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </DataTable>
        <TableFoot>
          <span>
            {rows
              ? 'Nothing here binds either side until the agreement is signed.'
              : 'Illustrative. No commitment here is binding on either side.'}
          </span>
          <ArrowLink as={Link} href="/investor/documents">
            See agreements
          </ArrowLink>
        </TableFoot>
      </Card>

      <Row $gap="lg" $align="start" style={{ marginTop: 28 }}>
        <Fill $grow={999} $basis="420px">
          <Notice
            tone="warning"
            title="Signature due for Sphere of Kings"
            action={
              <Button type="button" $variant="primary" $size="sm">
                Review the agreement
              </Button>
            }
          >
            Participation terms were issued on 07 Dec. An unsigned commitment lapses after the
            deadline, and the allocation returns to the open syndicate.
          </Notice>

          <div style={{ marginTop: 20 }}>
            <Notice tone="info" title="E-signature is not connected">
              No signature provider is configured in this build. Agreements are issued and executed
              outside the platform, and an administrator records the result here.
            </Notice>
          </div>
        </Fill>
        <Aside $basis="320px">
          <Stack $gap="sm">
            <Card $tone="violet" $pad="md">
              <PanelHeading>The three stages</PanelHeading>
              <div style={{ marginTop: 12 }}>
                <ListRow>Indication of interest — not binding</ListRow>
                <ListRow>Participation terms issued per campaign</ListRow>
                <ListRow $last>Signed agreement — binding on both sides</ListRow>
              </div>
            </Card>
            <Card $pad="md">
              <PanelHeading>Then capital is called</PanelHeading>
              <Body $size="sm" style={{ marginTop: 10 }}>
                Only after signature, and only in proportion to your share as each tranche is
                released.
              </Body>
              <ArrowLink as={Link} href="/investor/deployment" style={{ marginTop: 12 }}>
                See capital deployment
              </ArrowLink>
            </Card>
          </Stack>
        </Aside>
      </Row>
    </PortalShell>
  );
}

/* ------------------------------------------------------------------ */
/* Capital deployment                                                  */
/* ------------------------------------------------------------------ */

export function DeploymentView({ summary }: { summary?: DeploymentSummary } = {}) {
  const committed = summary?.committed ?? 186000;
  const deployed = summary?.deployed ?? 142500;
  const awaiting = summary?.awaiting ?? 43500;
  const pct = committed ? Math.round((deployed / committed) * 100) : 0;
  const calls = summary?.calls;
  const metrics = summary?.metrics;
  const heldTranche = summary?.schedule?.rows.find((r) => r.status === 'Held') ?? null;
  const schedule = summary?.schedule;
  return (
    <PortalShell
      accountName="Investor"
      accountRole="Verified investor"
      accountColor="#C9961B"
      crumbs={['Investor portal', 'Capital deployment']}
      nav={withActive(investorNavigation, 'Capital deployment')}
      widget={
        <>
          <Caption $onDark>DEPLOYED</Caption>
          <div style={{ marginTop: 8 }}>
            <Figure $size="xl" $display style={{ color: '#E8C77A' }}>
              {money(deployed)}
            </Figure>
          </div>
          <Caption $onDark>of {money(committed)} committed</Caption>
          <div style={{ marginTop: 12 }}>
            <ProgressMeter value={pct} color="#E8C77A" onDark />
          </div>
        </>
      }
    >
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Eyebrow $tone="gold">Capital deployment</Eyebrow>
          <PortalTitle>
            Committed is not <Serif $tone="royal">deployed</Serif>.
          </PortalTitle>
          <PortalLede>
            {money(awaiting)} of your committed capital has not been called. It is released in
            stages against approved milestones, and a held tranche means it stays with you.
          </PortalLede>
        </Fill>
        <Badge $tone="royal">{pct}% deployed</Badge>
      </Row>

      <div style={{ marginTop: 28 }}>
        <MetricRail>
          {metrics ? (
            metrics.map((m) => (
              <Metric key={m.label} label={m.label} value={m.value} sub={m.sub} tone={m.tone} />
            ))
          ) : (
            <>
              <Metric label="Committed" value={money(186000)} sub="Signed commitments" />
              <Metric label="Called and deployed" value={money(142500)} sub="Released to campaigns" tone="gold" />
              <Metric label="Awaiting call" value={money(43500)} sub="Still with you" tone="royal" />
              <Metric label="Held by control" value={money(21000)} sub="1 tranche, 1 campaign" tone="danger" />
            </>
          )}
        </MetricRail>
      </div>

      <Row $gap="lg" $align="start" style={{ marginTop: 8 }}>
        <Fill $grow={999} $basis="540px">
          <SectionLabel>
            <SectionLabelTitle>
              Tranche schedule{schedule ? ` · ${schedule.campaign}` : ' · Sphere of Kings'}
            </SectionLabelTitle>
            <Caption>Your share {schedule ? schedule.share : '38.5%'}</Caption>
          </SectionLabel>
          <Card $pad="md">
            {summary && !schedule ? (
              <EmptyState
                title="No schedule yet"
                body="This campaign has no approved funding application, so no tranches have been set. Capital is not called until there is a schedule to call it against."
              />
            ) : (
              (
                schedule?.rows ??
                tranches.map((t) => ({
                  no: t.no,
                  name: t.name,
                  note: t.note,
                  amount: t.amount,
                  yours: Math.round(t.amount * 0.385),
                  status: t.status,
                }))
              ).map((t, i, arr) => (
                <ListRow key={t.no} $last={i === arr.length - 1}>
                  <Figure $size="lg" $tone="muted" $display style={{ flex: '0 0 46px' }}>
                    {t.no}
                  </Figure>
                  <span style={{ flex: '999 1 auto', minWidth: 0 }}>
                    <span style={{ fontSize: 15, fontWeight: 600 }}>{t.name}</span>
                    <br />
                    <Caption>{t.note}</Caption>
                  </span>
                  <span style={{ textAlign: 'right' }}>
                    <Figure $size="sm">{money(t.amount)}</Figure>
                    <br />
                    <Caption>you {money(t.yours)}</Caption>
                  </span>
                  <Badge $tone={t.status === 'Released' ? 'success' : t.status === 'Held' ? 'danger' : 'warning'}>
                    {t.status}
                  </Badge>
                </ListRow>
              ))
            )}
            <Rule style={{ marginBlock: 18 }} />
            <Caption>DEPLOYMENT BASIS</Caption>
            <Body $size="sm" style={{ marginTop: 8 }}>
              {platformTerms.deploymentTrigger}. Configurable per campaign by an administrator and
              fixed in the governing agreement — not a platform-wide rule.
            </Body>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Capital calls</SectionLabelTitle>
            <Caption>Pro rata by share</Caption>
          </SectionLabel>
          <Card $pad="md">
            <DataTable labels={['Date', 'Campaign', 'Tranche', 'Reference', 'Called from you']} min="680px">
              <Table>
                <thead>
                  <tr>
                    <Th>Date</Th>
                    <Th>Campaign</Th>
                    <Th>Tranche</Th>
                    <Th>Reference</Th>
                    <Th $align="right">Called from you</Th>
                  </tr>
                </thead>
                <tbody>
                  {(
                    calls ?? [
                      { date: '09 Dec', campaign: 'Sphere of Kings', tranche: '2 · paid acquisition', ref: 'CAL-3164-DEP', amount: money(6160), status: 'Settled' },
                      { date: '02 Dec', campaign: 'Sphere of Kings', tranche: '1 · agency retainer', ref: 'CAL-3131-DEP', amount: money(5775), status: 'Settled' },
                    ]
                  ).map((c) => (
                    <tr key={c.ref}>
                      <Td $tone="muted">{c.date}</Td>
                      <Td $strong>{c.campaign}</Td>
                      <Td $tone="muted">{c.tranche}</Td>
                      <Td $mono $tone="muted">
                        <Mono>{c.ref}</Mono>
                      </Td>
                      <Td $align="right" $numeric $tone="gold">
                        {c.amount}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </DataTable>
            <Hint>
              A call is a request against your signed commitment. It is not a new commitment and
              cannot exceed your agreed amount.
            </Hint>
          </Card>
        </Fill>

        <Aside $basis="320px">
          <SectionLabel>
            <SectionLabelTitle>Why a tranche is held</SectionLabelTitle>
          </SectionLabel>
          <Card $tone="midnight" $pad="md">
            <PanelHeading style={{ color: '#FFFFFF' }}>The control is the point</PanelHeading>
            <Body $onDark $size="sm" style={{ marginTop: 10 }}>
              {/*
                This named one campaign's held tranche and a fixed $8,085 to
                every investor. It now reports the investor's own held share, or
                says plainly that nothing is held.
              */}
              {heldTranche ? (
                <>
                  Tranche {heldTranche.no} on {summary?.schedule?.campaign} is held pending a
                  condition from the creator. Until it clears, {money(heldTranche.yours)} of your
                  capital is not called.
                </>
              ) : summary ? (
                <>
                  Nothing is being held. Capital is called tranche by tranche as each condition is
                  met, never in one payment on approval.
                </>
              ) : (
                <>
                  Tranche 3 on Sphere of Kings is held pending a revised spend breakdown from the
                  creator. Until it clears, {money(8085)} of your capital is not called.
                </>
              )}
            </Body>
            <div style={{ marginTop: 16 }}>
              <ListRow $onDark>
                <span style={{ flex: '999 1 auto', fontSize: 14 }}>Requested</span>
                <Caption $onDark>07 Dec</Caption>
              </ListRow>
              <ListRow $onDark $last>
                <span style={{ flex: '999 1 auto', fontSize: 14 }}>Your exposure</span>
                <Figure $size="sm" $tone="onDark">
                  unchanged
                </Figure>
              </ListRow>
            </div>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Where it goes next</SectionLabelTitle>
          </SectionLabel>
          <Card $pad="md">
            <Body $size="sm">
              Deployed capital is spent by the creator on the approved plan. It returns to you as
              principal on collection, before any earnings are distributed.
            </Body>
            <ArrowLink as={Link} href="/investor/distributions" style={{ marginTop: 12 }}>
              See returns and distributions
            </ArrowLink>
          </Card>
        </Aside>
      </Row>
    </PortalShell>
  );
}

/* ------------------------------------------------------------------ */
/* Distributions / returns                                             */
/* ------------------------------------------------------------------ */

export function DistributionsView({ summary }: { summary?: DistributionSummary } = {}) {
  const rows = summary?.rows ?? distributions;
  const metrics = summary?.metrics;
  return (
    <PortalShell
      accountName="Investor"
      accountRole="Verified investor"
      accountColor="#C9961B"
      crumbs={['Investor portal', 'Returns & distributions']}
      nav={withActive(investorNavigation, 'Returns & distributions')}
      widget={
        <>
          <Caption $onDark>PRINCIPAL REPAID</Caption>
          <div style={{ marginTop: 8 }}>
            <Figure $size="xl" $tone="onDark" $display>
              {money(summary?.repaid ?? 96400)}
            </Figure>
          </div>
          <Caption $onDark>
            earnings {money(summary?.earnings ?? 8240)}, recorded separately
          </Caption>
        </>
      }
    >
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Eyebrow $tone="gold">Returns and distributions</Eyebrow>
          <PortalTitle>
            Principal first. <Serif $tone="royal">Earnings</Serif> after, if any.
          </PortalTitle>
          <PortalLede>
            Two separate things, never combined into a single return figure. Earnings are recorded
            as distributed, not projected or accrued.
          </PortalLede>
        </Fill>
        <ButtonLink as={Link} href="/investor/transactions" $variant="secondary">
          Full transactions
        </ButtonLink>
      </Row>

      <div style={{ marginTop: 28 }}>
        <MetricRail>
          {metrics ? (
            metrics.map((m) => (
              <Metric key={m.label} label={m.label} value={m.value} sub={m.sub} tone={m.tone} />
            ))
          ) : (
            <>
              <Metric label="Principal repaid" value={money(96400)} sub="From collections" tone="success" />
              <Metric label="Investor earnings" value={money(8240)} sub="Distributed to date" tone="gold" />
              <Metric label="Principal outstanding" value={money(46100)} sub="Deployed, not yet returned" tone="royal" />
              <Metric label="Settled positions" value="2" sub="Fully reconciled" />
            </>
          )}
        </MetricRail>
      </div>

      <Row $gap="lg" $align="start" style={{ marginTop: 8 }}>
        <Fill $grow={999} $basis="540px">
          <SectionLabel>
            <SectionLabelTitle>Repayment against earnings</SectionLabelTitle>
            <Caption>Illustrative</Caption>
          </SectionLabel>
          <Card $pad="md">
            <RepaymentChart />
            <Hint>
              The two lines are deliberately not stacked. Principal returning is capital you already
              had; earnings are the only part that is a return.
            </Hint>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Distribution history</SectionLabelTitle>
            <Caption>Newest first</Caption>
          </SectionLabel>
          <Card $pad="md">
            <DataTable labels={['Date', 'Campaign', 'Type', 'Reference', 'Amount']} min="700px">
              <Table>
                <thead>
                  <tr>
                    <Th>Date</Th>
                    <Th>Campaign</Th>
                    <Th>Type</Th>
                    <Th>Reference</Th>
                    <Th $align="right">Amount</Th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((d) => (
                    <tr key={d.ref}>
                      <Td $tone="muted">{d.date}</Td>
                      <Td $strong>{d.campaign}</Td>
                      <Td $tone="muted">{d.kind}</Td>
                      <Td $mono $tone="muted">
                        <Mono>{d.ref}</Mono>
                      </Td>
                      <Td $align="right" $numeric $tone={d.tone}>
                        {d.amount}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </DataTable>
            <TableFoot>
              <span>A capital call appears as a negative. It is deployment, not a loss.</span>
              <ArrowLink as="button" type="button">
                Download statement
              </ArrowLink>
            </TableFoot>
          </Card>
        </Fill>

        <Aside $basis="320px">
          <SectionLabel>
            <SectionLabelTitle>How earnings are set</SectionLabelTitle>
          </SectionLabel>
          <Card $pad="md">
            <ListRow>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>Band in agreement</span>
              <Figure $size="sm" $tone="gold">
                {platformTerms.earningsBand}
              </Figure>
            </ListRow>
            <ListRow>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>Basis</span>
              <Caption>Graduated, per agreement</Caption>
            </ListRow>
            <ListRow $last>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>Calculated</span>
              <Caption>At settlement only</Caption>
            </ListRow>
            <Hint>
              A band is a maximum structure, not an expected return. Collections may cover principal
              only, or less.
            </Hint>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Statements</SectionLabelTitle>
          </SectionLabel>
          <Card $pad="md">
            <Select defaultValue="2026" aria-label="Statement period" style={{ maxWidth: 200 }}>
              <option value="2026">2026 · full year</option>
              <option value="q4">2026 · Q4</option>
              <option value="q3">2026 · Q3</option>
            </Select>
            <Stack $gap="sm" style={{ marginTop: 14 }}>
              <Button type="button" $variant="secondary" $block>
                Download PDF statement
              </Button>
              <Button type="button" $variant="ghost" $block>
                Export CSV
              </Button>
            </Stack>
            <Hint>
              Statements are a record of what happened, not a tax document. Tax treatment depends on
              your jurisdiction.
            </Hint>
          </Card>

          <div style={{ marginTop: 18 }}>
            <RiskNotice label="No guaranteed return">{riskCopy.short}</RiskNotice>
          </div>
        </Aside>
      </Row>
    </PortalShell>
  );
}
