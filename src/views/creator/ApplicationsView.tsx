'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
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
import { Card, ListRow } from '@/components/ui/Card';
import { Hint, Textarea } from '@/components/ui/Form';
import { Aside, Fill, Row, Stack } from '@/components/ui/Layout';
import { Metric, MetricRail } from '@/components/ui/Metric';
import { StackedBar } from '@/components/ui/Progress';
import { EmptyState, Notice, RiskNotice } from '@/components/ui/States';
import { DataTable, Table, Td, Th } from '@/components/ui/Table';
import { Segmented, SegmentButton } from '@/components/ui/Tabs';
import { StepTimeline } from '@/components/ui/Timeline';
import {
  Body,
  Caption,
  Eyebrow,
  FieldLabel,
  Figure,
  Mono,
  PanelHeading,
  Serif,
} from '@/components/ui/Typography';
import { applicationSteps } from '@/data/creator';
import { creatorNavigation } from '@/data/creator-nav';
import { campaigns } from '@/data/campaigns';
import { platformTerms, riskCopy, tranches } from '@/data/platform';
import type { ApplicationSummary } from '@/server/funding';
import { withActive } from '@/lib/nav';
import { money } from '@/lib/format';
import { showsIllustrativeData } from '@/lib/mode';

const Thread = styled.div`
  border-left: 2px solid ${({ theme }) => theme.color.line};
  padding-left: ${({ theme }) => theme.space[5]};
  margin-top: ${({ theme }) => theme.space[4]};
`;

const Entry = styled.div<{ $admin?: boolean }>`
  padding-block: ${({ theme }) => theme.space[4]};
  border-bottom: 1px solid ${({ theme }) => theme.color.lineSoft};
  position: relative;

  &::before {
    content: '';
    position: absolute;
    left: ${({ theme }) => `calc(-${theme.space[5]} - 5px)`};
    top: 22px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: ${({ theme, $admin }) => ($admin ? theme.color.gold600 : theme.color.royal700)};
  }
`;

const history = [
  {
    who: 'Review team',
    when: '07 Dec · 14:20',
    admin: true,
    text: 'Tranche 3 is held. Please provide a revised final-week spend breakdown with the agency quote attached, then we will release.',
  },
  {
    who: 'You',
    when: '02 Dec · 09:41',
    admin: false,
    text: 'Agency invoice for the retainer uploaded against tranche 1.',
  },
  {
    who: 'Review team',
    when: '26 Nov · 16:05',
    admin: true,
    text: 'Application approved at $85,000 requested, staged across three tranches. Opening for syndication.',
  },
  {
    who: 'You',
    when: '21 Nov · 11:12',
    admin: false,
    text: 'Shark Ready blueprint and marketing plan uploaded. Financial summary to follow.',
  },
];

export function ApplicationsView({
  applications = [],
}: { applications?: ApplicationSummary[] } = {}) {
  const [tab, setTab] = useState<'open' | 'history' | 'closed'>('open');

  const open =
    applications.find((a) => ['Submitted', 'In review', 'Approved'].includes(a.status)) ?? null;
  const closed = applications.filter((a) => ['Declined', 'Withdrawn'].includes(a.status));
  const current = open ?? applications[0] ?? null;

  /*
   * A creator with no application yet is shown their first campaign for
   * context. A creator with no campaign either — the state every new account
   * starts in — has nothing to name, so the screen says so rather than
   * reading a campaign that is not there.
   */
  const campaign = current
    ? { name: current.campaignName, slug: current.campaignSlug }
    : { name: 'No campaign yet', slug: '' };

  // The tranches this application actually carries, and the held one if any.
  const appTranches = current?.tranches ?? [];
  const firstHeld = appTranches.find((t) => t.state === 'Held') ?? null;

  const [entries, setEntries] = useState(current?.thread ?? history);
  const [reply, setReply] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Was 85000 for a creator with no application at all.
  const requested = current?.requested ?? (showsIllustrativeData ? 85000 : 0);
  const approved = current?.approved ?? null;
  const released = (current?.tranches ?? []).filter((t) => t.state === 'Released');
  const held = (current?.tranches ?? []).filter((t) => t.state === 'Held');
  const releasedTotal = released.reduce((n, t) => n + t.amount, 0);
  const heldTotal = held.reduce((n, t) => n + t.amount, 0);
  const trancheCount = current?.tranches.length ?? 3;
  const committedShare = approved
    ? Math.round((releasedTotal / approved) * 100)
    : showsIllustrativeData
      ? 61
      : 0;
  const approvedShare = approved ? Math.round((approved / requested) * 100) : 0;

  async function onReply(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!current) return;
    if (pending) return;

    setPending(true);
    setError(null);

    const res = await fetch(`/api/creator/applications/${current.ref}/reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: reply }),
    });
    const body = await res.json();
    setPending(false);

    if (!body.ok) {
      setError(body.error?.fields?.text ?? body.error?.message ?? 'The reply was not sent.');
      return;
    }
    setError(null);
    setEntries([
      { who: body.data.who, when: 'Just now', admin: false, text: body.data.text },
      ...entries,
    ]);
    setReply('');
  }

  return (
    <PortalShell
      accountName="Creator"
      accountRole="Campaign creator"
      crumbs={['Creator portal', 'Funding applications']}
      nav={withActive(creatorNavigation, 'Funding applications')}
      widget={
        <>
          <Caption $onDark>OPEN APPLICATION</Caption>
          <div style={{ color: '#FFFFFF', fontWeight: 600, fontSize: 15, marginTop: 6 }}>
            {campaign.name}
          </div>
          <Caption $onDark>{current ? `${current.status} · ${current.ref}` : 'No open application'}</Caption>
          <div style={{ marginTop: 12 }}>
            <StackedBar
              onDark
              segments={[
                { label: 'Committed', value: committedShare, color: '#E8C77A' },
                { label: 'Open', value: 100 - committedShare, color: '#332A50' },
              ]}
            />
          </div>
          <Caption $onDark>
            {approved
              ? `${committedShare}% of ${money(approved)} released`
              : current
                ? `${money(requested)} requested, not yet decided`
                : 'Nothing has been requested'}
          </Caption>
        </>
      }
    >
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Eyebrow $tone="royal">Funding applications</Eyebrow>
          <PortalTitle>
            {applications.length === 0 ? (
              <>
                No application <Serif $tone="royal">open</Serif> yet.
              </>
            ) : held.length ? (
              <>
                One application open, <Serif $tone="royal">{held.length}</Serif> item
                {held.length === 1 ? '' : 's'} outstanding.
              </>
            ) : (
              <>
                {applications.length} application{applications.length === 1 ? '' : 's'},{' '}
                <Serif $tone="royal">nothing</Serif> outstanding.
              </>
            )}
          </PortalTitle>
          <PortalLede>
            {!current
              ? 'File an application against a campaign that has passed review, and the review team will assess the capital request.'
              : approved === null
                ? `${money(requested)} requested on ${campaign.name}. Awaiting an administrative decision — approved is never assumed equal to requested.`
                : `Approved at ${money(approved)} of ${money(requested)} requested. ${released.length} tranche${released.length === 1 ? '' : 's'} released${held.length ? `, ${held.length} held` : ''}.`}
          </PortalLede>
        </Fill>
        <ButtonLink as={Link} href="/creator/campaigns/new" $variant="secondary">
          New application
        </ButtonLink>
      </Row>

      <div style={{ marginTop: 28 }}>
        <MetricRail>
          {/*
            * Four states of the same application, never summed: what was
            * asked for, what was approved, what has actually been released,
            * and what is held. Approved is not released.
            */}
          <Metric
            label="Requested"
            value={money(requested)}
            sub={current ? `Filed on ${current.campaignName}` : 'No application open'}
          />
          <Metric
            label="Approved"
            value={approved === null ? 'Pending' : money(approved)}
            sub={
              approved === null
                ? 'Awaiting a decision'
                : approved >= requested
                  ? 'Approved in full'
                  : `${approvedShare}% of request`
            }
            tone="royal"
          />
          <Metric
            label="Released to you"
            value={money(releasedTotal)}
            sub={`${released.length} of ${trancheCount} tranche${trancheCount === 1 ? '' : 's'}`}
            tone="gold"
          />
          <Metric
            label="Held"
            value={money(heldTotal)}
            sub={held.length ? held[0].condition || 'Pending revision' : 'Nothing held'}
            tone={held.length ? 'danger' : 'ink'}
          />
        </MetricRail>
      </div>

      <Row $gap="lg" $align="start" style={{ marginTop: 8 }}>
        <Fill $grow={999} $basis="540px">
          <SectionLabel>
            <SectionLabelTitle>Application progress</SectionLabelTitle>
            <Badge $tone="success">Approved</Badge>
          </SectionLabel>
          <Card $pad="md">
            <StepTimeline steps={applicationSteps} />
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Application detail</SectionLabelTitle>
            <Mono>{current?.ref ?? '—'}</Mono>
          </SectionLabel>
          <Card $pad="md">
            <DataTable labels={['Field', 'Submitted', 'Approved', 'Status']} min="620px">
              <Table>
                <thead>
                  <tr>
                    <Th>Field</Th>
                    <Th>Submitted</Th>
                    <Th>Approved</Th>
                    <Th $align="right">Status</Th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <Td $strong>Capital requested</Td>
                    <Td $numeric>{money(current?.requested ?? 0)}</Td>
                    <Td $numeric $tone="gold">
                      {current?.approved === null || current?.approved === undefined
                        ? '—'
                        : money(current.approved)}
                    </Td>
                    <Td $align="right">
                      <Badge
                        $tone={
                          current?.approved
                            ? 'success'
                            : current
                              ? 'warning'
                              : 'neutral'
                        }
                      >
                        {current?.approved ? 'Approved' : current ? current.status : '—'}
                      </Badge>
                    </Td>
                  </tr>
                  <tr>
                    <Td $strong>Funding structure</Td>
                    <Td $tone="muted">Staged</Td>
                    <Td $tone="muted">3 tranches</Td>
                    <Td $align="right">
                      <Badge $tone="success">Agreed</Badge>
                    </Td>
                  </tr>
                  <tr>
                    <Td $strong>Deployment basis</Td>
                    <Td $tone="muted">Proposed</Td>
                    <Td $tone="muted">{platformTerms.deploymentTrigger}</Td>
                    <Td $align="right">
                      <Badge $tone="success">Agreed</Badge>
                    </Td>
                  </tr>
                  <tr>
                    <Td $strong>Investor earnings band</Td>
                    <Td $tone="muted">—</Td>
                    <Td $tone="gold">{platformTerms.earningsBand}</Td>
                    <Td $align="right">
                      <Badge $tone="warning">Per agreement</Badge>
                    </Td>
                  </tr>
                  <tr>
                    <Td $strong>Target cycle</Td>
                    <Td $tone="muted">—</Td>
                    <Td $tone="muted">{platformTerms.targetCycle}</Td>
                    <Td $align="right">
                      <Badge $tone="warning">Indicative</Badge>
                    </Td>
                  </tr>
                </tbody>
              </Table>
            </DataTable>
            <Hint>
              Approved terms for this campaign only. Every figure is administrator-configurable and
              settled in the governing agreement — none is a guaranteed outcome.
            </Hint>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Review correspondence</SectionLabelTitle>
            <Segmented role="tablist" aria-label="Application view">
              {(
                [
                  { id: 'open', label: 'Open items' },
                  { id: 'history', label: 'Full history' },
                  { id: 'closed', label: 'Closed applications' },
                ] as const
              ).map((t) => (
                <SegmentButton
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  $active={tab === t.id}
                  onClick={() => setTab(t.id)}
                >
                  {t.label}
                </SegmentButton>
              ))}
            </Segmented>
          </SectionLabel>

          <Card $pad="md">
            {tab === 'closed' && closed.length === 0 ? (
              <EmptyState
                title="No closed applications"
                body="Applications appear here once a campaign has settled and its funding has been reconciled."
                action={
                  <ButtonLink as={Link} href="/creator/funding" $variant="secondary" $size="sm">
                    See funding activity
                  </ButtonLink>
                }
              />
            ) : (
              <>
                <Thread>
                  {(tab === 'open' ? entries.slice(0, 1) : entries).map((h, i) => (
                    <Entry key={`${h.when}-${i}`} $admin={h.admin}>
                      <Row $justify="between" $align="baseline" $gap="sm">
                        <span style={{ fontSize: 15, fontWeight: 600 }}>{h.who}</span>
                        <Caption>{h.when}</Caption>
                      </Row>
                      <Body $size="sm" style={{ marginTop: 6 }}>
                        {h.text}
                      </Body>
                    </Entry>
                  ))}
                </Thread>

                <form onSubmit={onReply} style={{ marginTop: 22 }}>
                  <FieldLabel htmlFor="app-reply">Respond to the review team</FieldLabel>
                  <Textarea
                    id="app-reply"
                    name="text"
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    disabled={!current}
                    placeholder="Attach the revised breakdown in the document center, then reply here."
                  />
                  {error ? <Hint role="alert">{error}</Hint> : null}
                  <Row $gap="sm" style={{ marginTop: 14 }}>
                    <Button type="submit" $variant="primary" disabled={!current || pending}>
                      {pending ? 'Sending…' : 'Send reply'}
                    </Button>
                    <ButtonLink as={Link} href="/creator/documents" $variant="secondary">
                      Upload a document
                    </ButtonLink>
                  </Row>
                </form>
              </>
            )}
          </Card>

          <div style={{ marginTop: 28 }}>
            <RiskNotice label="Obligations">{riskCopy.campaign}</RiskNotice>
          </div>
        </Fill>

        <Aside $basis="320px">
          <SectionLabel>
            <SectionLabelTitle>Outstanding</SectionLabelTitle>
            <Badge $tone={firstHeld ? 'danger' : 'success'}>{firstHeld ? 1 : 0}</Badge>
          </SectionLabel>
          {firstHeld ? (
            <Notice
              tone="warning"
              title={firstHeld.holdReason || 'A tranche is held'}
              action={
                <ButtonLink as={Link} href="/creator/documents" $variant="primary" $size="sm">
                  Upload
                </ButtonLink>
              }
            >
              Tranche {firstHeld.no} of {money(firstHeld.amount)} is held until the condition is
              met and approved.
            </Notice>
          ) : (
            <Notice tone="info" title="Nothing outstanding">
              No tranche is being held. Releases follow the schedule below.
            </Notice>
          )}

          <SectionLabel>
            <SectionLabelTitle>Tranche status</SectionLabelTitle>
          </SectionLabel>
          <Card $pad="md">
            {!appTranches.length && (
              <EmptyState
                title="No tranches scheduled"
                body="A schedule is set when an application is approved."
              />
            )}
            {appTranches.map((t, i, arr) => (
              <ListRow key={t.no} $last={i === arr.length - 1}>
                <Figure $size="sm" $tone="muted" style={{ flex: '0 0 28px' }}>
                  {String(t.no).padStart(2, '0')}
                </Figure>
                <span style={{ flex: '999 1 auto', minWidth: 0, fontSize: 14 }}>
                  {t.label}
                  <br />
                  <Caption>
                    {t.releasedAt ? `${t.condition} · released ${t.releasedAt}` : t.condition}
                  </Caption>
                </span>
                <span style={{ textAlign: 'right' }}>
                  <Figure $size="sm">{money(t.amount)}</Figure>
                  <br />
                  <Badge $tone={t.state === 'Released' ? 'success' : 'warning'}>{t.state}</Badge>
                </span>
              </ListRow>
            ))}
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Submission history</SectionLabelTitle>
          </SectionLabel>
          <Card $pad="md">
            <Stack $gap="sm">
              <ListRow>
                <span style={{ flex: '999 1 auto', fontSize: 14 }}>v3 · current</span>
                <Caption>26 Nov · approved</Caption>
              </ListRow>
              <ListRow>
                <span style={{ flex: '999 1 auto', fontSize: 14 }}>v2</span>
                <Caption>24 Nov · info requested</Caption>
              </ListRow>
              <ListRow $last>
                <span style={{ flex: '999 1 auto', fontSize: 14 }}>v1</span>
                <Caption>18 Nov · submitted</Caption>
              </ListRow>
            </Stack>
            <ArrowLink as="button" type="button" style={{ marginTop: 14 }}>
              Compare versions
            </ArrowLink>
          </Card>
        </Aside>
      </Row>
    </PortalShell>
  );
}
