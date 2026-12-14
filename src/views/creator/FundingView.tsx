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
import { VelocityChart } from '@/components/charts/Curves';
import { Badge } from '@/components/ui/Badge';
import { ArrowLink, Button, ButtonLink } from '@/components/ui/Button';
import { Card, ListRow } from '@/components/ui/Card';
import { Hint } from '@/components/ui/Form';
import { Aside, Fill, Row, Stack } from '@/components/ui/Layout';
import { Metric, MetricRail } from '@/components/ui/Metric';
import { ProgressMeter, StackedBar } from '@/components/ui/Progress';
import { EmptyState, Notice, RiskNotice } from '@/components/ui/States';
import { DataTable, Table, TableFoot, Td, Th } from '@/components/ui/Table';
import { Segmented, SegmentButton } from '@/components/ui/Tabs';
import {
  Body,
  Caption,
  Eyebrow,
  Figure,
  Mono,
  PanelHeading,
  Serif,
} from '@/components/ui/Typography';
import { creatorNavigation } from '@/data/creator-nav';
import { fundingActivity } from '@/data/creator';
import {
  platformTerms,
  riskCopy,
  settlementOrder,
  syndicateParticipants,
  tranches,
} from '@/data/platform';
import type { FundingSummary } from '@/server/funding';
import { withActive } from '@/lib/nav';
import { money, percent } from '@/lib/format';
import { showsIllustrativeData } from '@/lib/mode';

const obligations = [
  { label: 'Principal received', value: 31000, tone: 'ink' as const, note: '2 tranches released' },
  { label: 'Principal repaid', value: 0, tone: 'ink' as const, note: 'Due on collection' },
  { label: 'Investor earnings due', value: 0, tone: 'gold' as const, note: 'Calculated at settlement' },
  { label: 'Outstanding', value: 31000, tone: 'danger' as const, note: 'Plus earnings per agreement' },
];

export function FundingView({ funding }: { funding?: FundingSummary } = {}) {
  const [view, setView] = useState<'all' | 'releases' | 'repayments'>('all');

  /*
   * A creator with no movements used to read the illustrative ledger — four
   * releases and commitments on a campaign they do not own.
   */
  const all = funding?.activity.length
    ? funding.activity
    : showsIllustrativeData
      ? fundingActivity
      : [];

  // Named apart from the design `tranches` further down this file.
  const realTranches = funding?.applications.flatMap((a) => a.tranches) ?? [];
  const trancheCount = realTranches.length;
  const releasedCount = realTranches.filter((t) => t.state === 'Released').length;
  const heldCount = realTranches.filter((t) => t.state === 'Held').length;
  const releasedValue = realTranches
    .filter((t) => t.state === 'Released')
    .reduce((n, t) => n + t.amount, 0);
  const repaidValue = realTranches
    .filter((t) => t.state === 'Repaid')
    .reduce((n, t) => n + t.amount, 0);
  const firstHeld = realTranches.find((t) => t.state === 'Held') ?? null;
  const people = funding ? funding.syndicate : syndicateParticipants;
  const waterfall = funding ? funding.settlement : settlementOrder;

  /*
   * The four obligation figures were a fixed list — $31,000 received, $31,000
   * outstanding — shown to every creator. Principal received is what has been
   * released; outstanding is received minus repaid, never a stored total.
   */
  const obligationRows = funding
    ? [
        {
          label: 'Principal received',
          value: releasedValue,
          tone: 'ink' as const,
          note: `${releasedCount} ${releasedCount === 1 ? 'tranche' : 'tranches'} released`,
        },
        {
          label: 'Principal repaid',
          value: repaidValue,
          tone: 'ink' as const,
          note: 'Due on collection',
        },
        {
          label: 'Investor earnings due',
          value: 0,
          tone: 'gold' as const,
          note: 'Calculated at settlement',
        },
        {
          label: 'Outstanding',
          value: Math.max(0, releasedValue - repaidValue),
          tone: 'danger' as const,
          note: 'Plus earnings per agreement',
        },
      ]
    : obligations;

  const rows =
    view === 'all'
      ? all
      : all.filter((a) =>
          view === 'releases'
            ? ('kind' in a ? a.kind === 'release' : a.event.includes('Tranche'))
            : 'kind' in a
              ? a.kind === 'repayment' || a.kind === 'commitment'
              : a.event.includes('committed'),
        );

  return (
    <PortalShell
      accountName="Creator"
      accountRole="Campaign creator"
      crumbs={['Creator portal', 'Funding activity']}
      nav={withActive(creatorNavigation, 'Funding activity')}
      widget={
        <>
          <Caption $onDark>RELEASED TO YOU</Caption>
          <div style={{ marginTop: 8 }}>
            <Figure $size="xl" $display style={{ color: '#E8C77A' }}>
              {funding?.released ?? money(31000)}
            </Figure>
          </div>
          <Caption $onDark>
            {funding?.approved ? `of ${funding.approved} approved` : `of ${money(52000)} committed`}
          </Caption>
          <div style={{ marginTop: 12 }}>
            <ProgressMeter value={funding?.releasedShare ?? 60} color="#E8C77A" onDark />
          </div>
        </>
      }
    >
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Eyebrow $tone="royal">Funding activity</Eyebrow>
          <PortalTitle>
            What came in, what it <Serif $tone="royal">cost</Serif>, what you owe.
          </PortalTitle>
          <PortalLede>
            Capital received and repayment obligations are tracked separately. Earnings are
            calculated at settlement under the governing agreement, never accrued here as a
            promise.
          </PortalLede>
        </Fill>
        <Badge $tone="royal">{funding?.current?.campaignName ?? 'Sphere of Kings'}</Badge>
      </Row>

      <div style={{ marginTop: 28 }}>
        <MetricRail>
          {/*
            Four literals until now, so a creator with no funding read another
            campaign's figures as their own.
          */}
          <Metric
            label="Committed by investors"
            value={funding?.committed ?? money(52000)}
            sub={
              funding
                ? `${funding.participants} ${funding.participants === 1 ? 'participant' : 'participants'}`
                : '4 participants'
            }
            tone="royal"
          />
          <Metric
            label="Released to you"
            value={funding?.released ?? money(31000)}
            sub={
              funding
                ? `${releasedCount} of ${trancheCount} ${trancheCount === 1 ? 'tranche' : 'tranches'}`
                : '2 of 3 tranches'
            }
            tone="gold"
          />
          <Metric
            label="Held"
            value={funding?.held ?? money(21000)}
            sub={funding ? (heldCount ? 'Pending a condition' : 'Nothing held') : 'Pending a document'}
            tone="danger"
          />
          <Metric
            label="Repaid to date"
            value={funding?.repaid ?? money(0)}
            sub="Due on collection"
          />
        </MetricRail>
      </div>

      <Row $gap="lg" $align="start" style={{ marginTop: 8 }}>
        <Fill $grow={999} $basis="540px">
          <SectionLabel>
            <SectionLabelTitle>Pledge velocity against deployment</SectionLabelTitle>
            <Caption>Illustrative</Caption>
          </SectionLabel>
          <Card $pad="md">
            <VelocityChart />
            <Hint>
              Releases are marked on the curve. Correlation is not attribution — a release is not
              proof that the pledges following it were caused by the spend.
            </Hint>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Transaction record</SectionLabelTitle>
            <Segmented role="tablist" aria-label="Activity filter">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'releases', label: 'Releases' },
                  { id: 'repayments', label: 'Commitments' },
                ] as const
              ).map((t) => (
                <SegmentButton
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={view === t.id}
                  $active={view === t.id}
                  onClick={() => setView(t.id)}
                >
                  {t.label}
                </SegmentButton>
              ))}
            </Segmented>
          </SectionLabel>
          <Card $pad="md">
            <DataTable labels={['Date', 'Event', 'Detail', 'Reference', 'Amount']} min="700px">
              <Table>
                <thead>
                  <tr>
                    <Th>Date</Th>
                    <Th>Event</Th>
                    <Th>Detail</Th>
                    <Th>Reference</Th>
                    <Th $align="right">Amount</Th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((a) => (
                    <tr key={a.ref}>
                      <Td $tone="muted">{a.date}</Td>
                      <Td $strong>{a.event}</Td>
                      <Td $tone="muted">{a.detail}</Td>
                      <Td $mono $tone="muted">
                        <Mono>{a.ref}</Mono>
                      </Td>
                      <Td $align="right" $numeric $tone={a.tone === 'muted' ? 'muted' : a.tone}>
                        {a.amount}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </DataTable>
            <TableFoot>
              <span>
                {funding?.activity.length
                  ? 'Every entry is auditable and cannot be edited.'
                  : 'Illustrative records. Every entry is auditable and cannot be edited.'}
              </span>
              <ArrowLink as="button" type="button">
                Download statement
              </ArrowLink>
            </TableFoot>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Who funded this campaign</SectionLabelTitle>
            <Caption>
              {people.length} {people.length === 1 ? 'participant' : 'participants'}
            </Caption>
          </SectionLabel>
          <Card $pad="md">
            <StackedBar
              height={14}
              showLegend
              segments={people.map((p) => ({
                label: p.label,
                value: p.share,
                color: p.color,
              }))}
            />
            <div style={{ marginTop: 18 }}>
              {!people.length && (
                <EmptyState
                  title="No syndicate yet"
                  body="Investors appear here as they commit. Nothing is committed to this campaign."
                />
              )}
              {people.map((p, i, arr) => (
                <ListRow key={p.label} $last={i === arr.length - 1}>
                  <span style={{ flex: '999 1 auto', minWidth: 0, fontSize: 15 }}>
                    {p.label}
                    <br />
                    <Caption>{p.when}</Caption>
                  </span>
                  <span style={{ textAlign: 'right' }}>
                    <Figure $size="sm">{money(p.amount)}</Figure>
                    <br />
                    <Caption>{percent(p.share)} of syndicate</Caption>
                  </span>
                </ListRow>
              ))}
            </div>
            <Hint>
              Participation percentages describe each investor&rsquo;s share of this
              campaign&rsquo;s syndicate, not a share of your business.
            </Hint>
          </Card>

          <div style={{ marginTop: 28 }}>
            <RiskNotice label="Your obligations">{riskCopy.campaign}</RiskNotice>
          </div>
        </Fill>

        <Aside $basis="320px">
          <SectionLabel>
            <SectionLabelTitle>Obligation summary</SectionLabelTitle>
          </SectionLabel>
          <Card $pad="md">
            {obligationRows.map((o, i, arr) => (
              <ListRow key={o.label} $last={i === arr.length - 1}>
                <span style={{ flex: '999 1 auto', minWidth: 0, fontSize: 14 }}>
                  {o.label}
                  <br />
                  <Caption>{o.note}</Caption>
                </span>
                <Figure $size="sm" $tone={o.tone}>
                  {money(o.value)}
                </Figure>
              </ListRow>
            ))}
            <Hint>
              Principal and earnings are distinct. Neither figure above includes a guaranteed
              return, because none exists.
            </Hint>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Tranches</SectionLabelTitle>
          </SectionLabel>
          <Card $pad="md">
            {funding && !realTranches.length && (
              <EmptyState
                title="No tranches scheduled"
                body="A schedule is set when an application is approved."
              />
            )}
            {(funding ? realTranches : tranches).map((t, i, arr) => {
              const no = 'state' in t ? String(t.no).padStart(2, '0') : t.no;
              const name = 'state' in t ? t.label : t.name;
              const note =
                'state' in t
                  ? t.releasedAt
                    ? `${t.condition} · released ${t.releasedAt}`
                    : t.condition
                  : t.note;
              const state = 'state' in t ? t.state : t.status;
              return (
                <ListRow key={no} $last={i === arr.length - 1}>
                  <Figure $size="sm" $tone="muted" style={{ flex: '0 0 26px' }}>
                    {no}
                  </Figure>
                  <span style={{ flex: '999 1 auto', minWidth: 0, fontSize: 14 }}>
                    {name}
                    <br />
                    <Caption>{note}</Caption>
                  </span>
                  <span style={{ textAlign: 'right' }}>
                    <Figure $size="sm">{money(t.amount)}</Figure>
                    <br />
                    <Badge $tone={state === 'Released' ? 'success' : 'warning'}>{state}</Badge>
                  </span>
                </ListRow>
              );
            })}
          </Card>

          <div style={{ marginTop: 18 }}>
            {funding && !firstHeld ? (
              <Notice tone="info" title="Nothing held">
                No tranche is being held. Releases follow the schedule above.
              </Notice>
            ) : (
              <Notice
                tone="warning"
                title={firstHeld ? `Tranche ${firstHeld.no} is held` : 'Tranche 3 is held'}
                action={
                  <ButtonLink as={Link} href="/creator/documents" $variant="primary" $size="sm">
                    Upload the document
                  </ButtonLink>
                }
              >
                {firstHeld
                  ? firstHeld.holdReason ||
                    'An administrator is holding this tranche until a condition is met.'
                  : 'A revised final-week spend breakdown was requested on 07 Dec.'}
              </Notice>
            )}
          </div>

          <SectionLabel>
            <SectionLabelTitle>Settlement order</SectionLabelTitle>
          </SectionLabel>
          <Card $tone="midnight" $pad="md">
            <Body $onDark $size="sm">
              When the campaign collects, proceeds are applied in this order under the governing
              agreement.
            </Body>
            <div style={{ marginTop: 14 }}>
              {waterfall.map((s, i, arr) => (
                <ListRow key={s.label} $onDark $last={i === arr.length - 1}>
                  <Figure $size="sm" $tone="onDark" style={{ flex: '0 0 26px' }}>
                    {s.step}
                  </Figure>
                  <span style={{ flex: '999 1 auto', minWidth: 0 }}>
                    <span style={{ color: '#FFFFFF', fontSize: 14 }}>{s.label}</span>
                  </span>
                  <Figure $size="sm" $tone={s.tone}>
                    {s.amount}
                  </Figure>
                </ListRow>
              ))}
            </div>
            <Caption $onDark>
              Target cycle {platformTerms.targetCycle}, subject to collections and settlement
              terms.
            </Caption>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Need the whole picture?</SectionLabelTitle>
          </SectionLabel>
          <Card $pad="md">
            <PanelHeading>The funding lifecycle</PanelHeading>
            <Body $size="sm" style={{ marginTop: 10 }}>
              Ten stages from application to reconciliation, with the capital states kept separate
              throughout.
            </Body>
            <ArrowLink as={Link} href="/how-it-works" style={{ marginTop: 12 }}>
              See the lifecycle
            </ArrowLink>
          </Card>
        </Aside>
      </Row>
    </PortalShell>
  );
}
