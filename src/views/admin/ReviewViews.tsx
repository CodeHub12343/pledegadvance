'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type {
  AdminApplicationSummary,
  AdminBlueprint,
  AdminPartnerApp,
  ReviewRow,
  ReviewSummary,
} from '@/server/admin';
import styled from 'styled-components';
import { AdminScreen } from '@/components/portal/AdminScreen';
import { SectionLabel, SectionLabelTitle } from '@/components/portal/PortalShell';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { ArrowLink, Button, ButtonLink } from '@/components/ui/Button';
import { Card, ListRow } from '@/components/ui/Card';
import { Overlay } from '@/components/ui/Drawer';
import { Field, Hint, Input, Select, Textarea } from '@/components/ui/Form';
import { Aside, Fill, Row, Rule, Stack } from '@/components/ui/Layout';
import { Metric, MetricRail } from '@/components/ui/Metric';
import { ProgressMeter } from '@/components/ui/Progress';
import { EmptyState, Notice } from '@/components/ui/States';
import { DataTable, Table, TableFoot, Td, Th } from '@/components/ui/Table';
import { Pill, PillRow } from '@/components/ui/Tabs';
import { StepTimeline } from '@/components/ui/Timeline';
import {
  Body,
  Caption,
  FieldLabel,
  Figure,
  Mono,
  PanelHeading,
  Serif,
} from '@/components/ui/Typography';
import { campaigns } from '@/data/campaigns';
import { partnershipTracks } from '@/data/partnerships';
import { platformTerms } from '@/data/platform';
import { money } from '@/lib/format';

const Decide = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[2]};
  margin-top: ${({ theme }) => theme.space[5]};
`;

/* ------------------------------------------------------------------ */
/* Campaign management                                                 */
/* ------------------------------------------------------------------ */

type Queue = 'Submitted' | 'In review' | 'Information requested' | 'Approved';

const campaignQueue: {
  name: string;
  creator: string;
  submitted: string;
  sought: number;
  docs: number;
  queue: Queue;
  ref: string;
}[] = [
  { name: 'Sphere of Kings', creator: 'Creator', submitted: '18 Nov', sought: 85000, docs: 75, queue: 'Approved', ref: 'CMP-1994' },
  { name: '[CAMPAIGN NAME]', creator: '[CREATOR NAME]', submitted: '05 Dec', sought: 52000, docs: 50, queue: 'In review', ref: 'CMP-2041' },
  { name: '[CAMPAIGN NAME]', creator: '[CREATOR NAME]', submitted: '07 Dec', sought: 120000, docs: 25, queue: 'Information requested', ref: 'CMP-2048' },
  { name: '[CAMPAIGN NAME]', creator: '[CREATOR NAME]', submitted: '09 Dec', sought: 38000, docs: 100, queue: 'Submitted', ref: 'CMP-2056' },
  { name: '[CAMPAIGN NAME]', creator: '[CREATOR NAME]', submitted: '10 Dec', sought: 64000, docs: 75, queue: 'Submitted', ref: 'CMP-2061' },
];

const queueTone: Record<Queue | 'Declined', BadgeTone> = {
  Submitted: 'neutral',
  'In review': 'warning',
  'Information requested': 'danger',
  Approved: 'success',
  Declined: 'danger',
};

const queues: (Queue | 'All')[] = ['All', 'Submitted', 'In review', 'Information requested', 'Approved'];

export function AdminCampaignsView({ summary }: { summary?: ReviewSummary } = {}) {
  const [queue, setQueue] = useState<Queue | 'All'>('All');
  const [open, setOpen] = useState<ReviewRow | (typeof campaignQueue)[number] | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const router = useRouter();

  const all = summary?.rows ?? campaignQueue;
  const rows = all.filter((c) => queue === 'All' || c.queue === queue);

  /*
   * One handler for all four decisions, because the difference between them
   * is a word the server validates, not a different request.
   */
  async function decide(decision: 'start' | 'approve' | 'request' | 'decline') {
    if (!summary || !open || !('slug' in open) || saving) return;
    setSaving(decision);
    setError(null);
    const r = await fetch('/api/admin/campaigns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slug: open.slug,
        decision,
        approvedAmount: (document.getElementById('rev-amount') as HTMLInputElement | null)?.value,
        tranches: (document.getElementById('rev-structure') as HTMLSelectElement | null)?.value,
        notes: (document.getElementById('rev-notes') as HTMLTextAreaElement | null)?.value ?? '',
        message: (document.getElementById('rev-creator') as HTMLTextAreaElement | null)?.value ?? '',
      }),
    }).catch(() => null);
    const payload = await r?.json().catch(() => null);
    setSaving(null);
    if (r?.ok) {
      setOpen(null);
      setFields({});
      router.refresh();
    } else {
      setFields(payload?.error?.fields ?? {});
      setError(payload?.error?.message ?? 'That decision could not be recorded.');
    }
  }

  return (
    <AdminScreen
      active="Campaign management"
      crumbs={['Campaign management']}
      eyebrow="Campaign review"
      title={
        <>
          {summary ? all.length : 'Five'} campaign{summary && all.length === 1 ? '' : 's'} in the
          queue,{' '}
          <Serif $tone="royal">
            {summary ? all.filter((c) => c.queue === 'Submitted').length : 'two'}
          </Serif>{' '}
          untouched.
        </>
      }
      lede="A campaign is assessed on its record, its documentation and the plan the capital would fund. Thin documentation is a reason to request more, not to decline."
      widgetLabel="In queue"
      widgetValue={String(summary ? summary.inQueue : 4)}
      widgetNote="review target 5 business days"
      actions={
        <ButtonLink as={Link} href="/admin/applications" $variant="secondary">
          Funding applications
        </ButtonLink>
      }
    >
      <div style={{ marginTop: 28 }}>
        <MetricRail>
          {summary ? (
            summary.metrics.map((m) => (
              <Metric key={m.label} label={m.label} value={m.value} sub={m.sub} tone={m.tone} />
            ))
          ) : (
            <>
              <Metric label="Awaiting first review" value="2" sub="Oldest 09 Dec" tone="danger" />
              <Metric label="In review" value="1" sub="Due 12 Dec" tone="gold" />
              <Metric label="Information requested" value="1" sub="Waiting on creator" />
              <Metric label="Capital sought, queue" value={money(274000)} sub="Illustrative" tone="gold" />
            </>
          )}
        </MetricRail>
      </div>

      <SectionLabel>
        <SectionLabelTitle>Submission queue</SectionLabelTitle>
        <PillRow>
          {queues.map((q) => (
            <Pill
              key={q}
              type="button"
              $active={queue === q}
              aria-pressed={queue === q}
              onClick={() => setQueue(q)}
            >
              {q}
            </Pill>
          ))}
        </PillRow>
      </SectionLabel>

      <Card $pad="md">
        {rows.length === 0 ? (
          <EmptyState
            title="Queue is empty"
            body="No campaigns are in this state. Switch the filter to see the rest of the queue."
            action={
              <Button type="button" $variant="secondary" $size="sm" onClick={() => setQueue('All')}>
                Show all
              </Button>
            }
          />
        ) : (
          <>
            <DataTable labels={['Campaign', 'Creator', 'Submitted', 'Sought', 'Docs', 'Reference', 'State', 'Action']} min="860px">
              <Table>
                <thead>
                  <tr>
                    <Th>Campaign</Th>
                    <Th>Creator</Th>
                    <Th>Submitted</Th>
                    <Th $align="right">Sought</Th>
                    <Th $align="right">Docs</Th>
                    <Th>Reference</Th>
                    <Th $align="right">State</Th>
                    <Th $align="right">Action</Th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((c) => (
                    <tr key={c.ref}>
                      <Td $strong>{c.name}</Td>
                      <Td $tone="muted">{c.creator}</Td>
                      <Td $tone="muted">{c.submitted}</Td>
                      <Td $align="right" $numeric $tone="gold">
                        {money(c.sought)}
                      </Td>
                      <Td $align="right" $numeric $tone={c.docs === 100 ? 'success' : 'muted'}>
                        {c.docs}%
                      </Td>
                      <Td $mono $tone="muted">
                        <Mono>{c.ref}</Mono>
                      </Td>
                      <Td $align="right">
                        <Badge $tone={queueTone[c.queue]}>{c.queue}</Badge>
                      </Td>
                      <Td $align="right">
                        <Button
                          type="button"
                          $variant="ghost"
                          $size="sm"
                          onClick={() => setOpen(c)}
                        >
                          Review
                        </Button>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </DataTable>
            <TableFoot>
              <span>
                Showing {rows.length} of {campaignQueue.length} · review decisions are logged
              </span>
              <ArrowLink as={Link} href="/admin/audit">
                Audit log
              </ArrowLink>
            </TableFoot>
          </>
        )}
      </Card>

      <Row $gap="lg" $align="start" style={{ marginTop: 28 }}>
        <Fill $grow={999} $basis="420px">
          <SectionLabel>
            <SectionLabelTitle>Live campaigns</SectionLabelTitle>
            <Caption>Approved and listed</Caption>
          </SectionLabel>
          <Card $pad="md">
            {summary && !summary.live.length && (
              <EmptyState
                title="Nothing is listed yet"
                body="A campaign appears here once it has been approved and opened for syndication."
              />
            )}
            {(summary ? summary.live : campaigns.slice(0, 4)).map((c, i, arr) => (
              <ListRow key={c.slug} $last={i === arr.length - 1}>
                <span style={{ flex: '999 1 auto', minWidth: 0, fontSize: 15 }}>
                  {c.name}
                  <br />
                  <Caption>
                    {c.category} · {c.closesLabel}
                  </Caption>
                </span>
                <span style={{ textAlign: 'right' }}>
                  <Figure $size="sm">{money(c.pledged)}</Figure>
                  <br />
                  <Caption>pledged</Caption>
                </span>
                <ButtonLink as={Link} href={`/campaigns/${c.slug}`} $variant="ghost" $size="sm">
                  View
                </ButtonLink>
              </ListRow>
            ))}
          </Card>
        </Fill>
        <Aside $basis="320px">
          <SectionLabel>
            <SectionLabelTitle>Review criteria</SectionLabelTitle>
          </SectionLabel>
          <Card $tone="violet" $pad="md">
            <div>
              <ListRow>Campaign record complete and verifiable</ListRow>
              <ListRow>Marketing plan matches the capital sought</ListRow>
              <ListRow>Reward economics documented</ListRow>
              <ListRow>Creator delivery record checked</ListRow>
              <ListRow $last>Risks stated, not omitted</ListRow>
            </div>
            <Hint>
              Criteria are operational guidance, not an approval standard that binds the platform.
            </Hint>
          </Card>
        </Aside>
      </Row>

      <Overlay
        open={open !== null}
        onClose={() => setOpen(null)}
        title="Campaign review"
        variant="drawer"
        footer={
          summary ? (
            <Stack $gap="sm">
              <Button
                type="button"
                $variant="primary"
                $block
                disabled={saving !== null}
                onClick={() => decide('approve')}
              >
                {saving === 'approve' ? 'Recording…' : 'Approve for syndication'}
              </Button>
              <Row $gap="sm">
                <Button
                  type="button"
                  $variant="secondary"
                  $block
                  disabled={saving !== null}
                  onClick={() => decide('request')}
                >
                  {saving === 'request' ? 'Recording…' : 'Request information'}
                </Button>
                <Button
                  type="button"
                  $variant="danger"
                  $block
                  disabled={saving !== null}
                  onClick={() => decide('decline')}
                >
                  {saving === 'decline' ? 'Recording…' : 'Decline'}
                </Button>
              </Row>
              {open && 'queue' in open && open.queue === 'Submitted' ? (
                <Button
                  type="button"
                  $variant="ghost"
                  $block
                  disabled={saving !== null}
                  onClick={() => decide('start')}
                >
                  {saving === 'start' ? 'Recording…' : 'Take it into review'}
                </Button>
              ) : null}
            </Stack>
          ) : (
            <Stack $gap="sm">
              <Button type="button" $variant="primary" $block onClick={() => setOpen(null)}>
                Approve for syndication
              </Button>
              <Row $gap="sm">
                <Button type="button" $variant="secondary" $block onClick={() => setOpen(null)}>
                  Request information
                </Button>
                <Button type="button" $variant="danger" $block onClick={() => setOpen(null)}>
                  Decline
                </Button>
              </Row>
            </Stack>
          )
        }
      >
        {open ? (
          <>
            <PanelHeading style={{ fontSize: 24 }}>{open.name}</PanelHeading>
            <Caption>
              {open.creator} · <Mono>{open.ref}</Mono> · submitted {open.submitted}
            </Caption>

            <div style={{ marginTop: 20 }}>
              <ProgressMeter
                value={open.docs}
                caption="Documentation"
                rightCaption={`${open.docs}% complete`}
              />
            </div>

            <Rule style={{ marginBlock: 20 }} />

            <Caption>CAPITAL REQUEST</Caption>
            <div style={{ marginTop: 10 }}>
              <ListRow>
                <span style={{ flex: '999 1 auto', fontSize: 14 }}>Sought</span>
                <Figure $size="sm" $tone="gold">
                  {money(open.sought)}
                </Figure>
              </ListRow>
              <ListRow>
                <span style={{ flex: '999 1 auto', fontSize: 14 }}>Ceiling in force</span>
                <Figure $size="sm">{platformTerms.advanceCeiling}</Figure>
              </ListRow>
              <ListRow $last>
                <span style={{ flex: '999 1 auto', fontSize: 14 }}>Within ceiling?</span>
                <Badge $tone={open.sought <= 100000 ? 'success' : 'danger'}>
                  {open.sought <= 100000 ? 'Yes' : 'Exceeds'}
                </Badge>
              </ListRow>
            </div>

            <div style={{ marginTop: 20 }}>
              <Caption>DOCUMENTS RECEIVED</Caption>
              <div style={{ marginTop: 10 }}>
                <ListRow>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Marketing plan</span>
                  <Badge $tone="success">Received</Badge>
                </ListRow>
                <ListRow>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Financial summary</span>
                  <Badge $tone={open.docs >= 75 ? 'success' : 'danger'}>
                    {open.docs >= 75 ? 'Received' : 'Missing'}
                  </Badge>
                </ListRow>
                <ListRow $last>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Shark Ready blueprint</span>
                  <Badge $tone={open.docs === 100 ? 'success' : 'neutral'}>
                    {open.docs === 100 ? 'Received' : 'Not provided'}
                  </Badge>
                </ListRow>
              </div>
            </div>

            <div style={{ marginTop: 20 }}>
              <Field>
                <FieldLabel htmlFor="rev-amount">Approve capital at</FieldLabel>
                <Input
                  id="rev-amount"
                  key={open.ref}
                  defaultValue={money(
                    'approved' in open && open.approved ? open.approved : open.sought,
                  )}
                  $emphasis
                  aria-invalid={Boolean(fields.approvedAmount)}
                />
                <Hint>
                  {fields.approvedAmount ??
                    'May be approved below the amount sought. The agreed figure governs, not the request.'}
                </Hint>
              </Field>
            </div>

            <div style={{ marginTop: 18 }}>
              <Field>
                <FieldLabel htmlFor="rev-structure">Deployment structure</FieldLabel>
                <Select id="rev-structure" defaultValue="3">
                  <option value="1">Single release on approval</option>
                  <option value="2">Two tranches</option>
                  <option value="3">Three tranches</option>
                </Select>
              </Field>
            </div>

            <div style={{ marginTop: 18 }}>
              <Field>
                <FieldLabel htmlFor="rev-notes">Internal review notes</FieldLabel>
                <Textarea
                  id="rev-notes"
                  key={`${open.ref}-notes`}
                  defaultValue={'notes' in open ? open.notes : ''}
                  placeholder="Visible to administrators only."
                  aria-invalid={Boolean(fields.notes)}
                />
                {fields.notes ? <Hint>{fields.notes}</Hint> : null}
              </Field>
            </div>

            <div style={{ marginTop: 18 }}>
              <Field>
                <FieldLabel htmlFor="rev-creator">Message to the creator</FieldLabel>
                <Textarea
                  id="rev-creator"
                  key={`${open.ref}-message`}
                  placeholder="What is missing, or what the approval covers."
                />
                <Hint>Sent to the creator. The internal notes above are not.</Hint>
              </Field>
            </div>

            {error ? (
              <div style={{ marginTop: 18 }}>
                <Notice tone="danger" title="Not recorded">
                  {error}
                </Notice>
              </div>
            ) : null}
          </>
        ) : null}
      </Overlay>
    </AdminScreen>
  );
}

/* ------------------------------------------------------------------ */
/* Funding applications                                               */
/* ------------------------------------------------------------------ */

const applications = [
  { campaign: 'Sphere of Kings', requested: 85000, approved: 85000, committed: 52000, state: 'Syndicating', ref: 'APP-1994', tone: 'warning' as BadgeTone },
  { campaign: '[CAMPAIGN NAME]', requested: 145000, approved: 145000, committed: 145000, state: 'Fully committed', ref: 'APP-1902', tone: 'success' as BadgeTone },
  { campaign: '[CAMPAIGN NAME]', requested: 52000, approved: 0, committed: 0, state: 'In review', ref: 'APP-2041', tone: 'neutral' as BadgeTone },
  { campaign: '[CAMPAIGN NAME]', requested: 120000, approved: 0, committed: 0, state: 'Information requested', ref: 'APP-2048', tone: 'danger' as BadgeTone },
  { campaign: '[CAMPAIGN NAME]', requested: 38000, approved: 0, committed: 0, state: 'Submitted', ref: 'APP-2056', tone: 'neutral' as BadgeTone },
  { campaign: '[CAMPAIGN NAME]', requested: 64000, approved: 0, committed: 0, state: 'Submitted', ref: 'APP-2061', tone: 'neutral' as BadgeTone },
];

export function AdminApplicationsView({ summary }: { summary?: AdminApplicationSummary } = {}) {
  const all = summary?.rows ?? applications;
  const requested = all.reduce((n, a) => n + a.requested, 0);
  return (
    <AdminScreen
      active="Funding applications"
      crumbs={['Funding applications']}
      eyebrow="Funding applications"
      title={
        <>
          {summary ? all.length : 'Six'} application{summary && all.length === 1 ? '' : 's'},{' '}
          <Serif $tone="royal">{money(summary ? requested : 504000)}</Serif> requested.
        </>
      }
      lede="Requested, approved and committed are three different numbers. An application can be approved in full and still fail to attract a syndicate."
      widgetLabel="Applications"
      widgetValue={String(all.length)}
      widgetNote={
        summary
          ? `${all.filter((a) => a.approved !== null).length} decided, ${all.filter((a) => a.approved === null).length} in process`
          : '2 approved, 4 in process'
      }
      actions={
        <ButtonLink as={Link} href="/admin/campaigns" $variant="secondary">
          Campaign queue
        </ButtonLink>
      }
    >
      <div style={{ marginTop: 28 }}>
        <MetricRail>
          {summary ? (
            summary.metrics.map((m) => (
              <Metric key={m.label} label={m.label} value={m.value} sub={m.sub} tone={m.tone} />
            ))
          ) : (
            <>
              <Metric label="Requested" value={money(504000)} sub="All applications" />
              <Metric label="Approved" value={money(230000)} sub="2 applications" tone="royal" />
              <Metric label="Committed by investors" value={money(197000)} sub="86% of approved" tone="gold" />
              <Metric label="Deployed" value={money(176000)} sub="1 tranche held" tone="success" />
            </>
          )}
        </MetricRail>
      </div>

      <SectionLabel>
        <SectionLabelTitle>Application register</SectionLabelTitle>
        <Caption>All states</Caption>
      </SectionLabel>
      <Card $pad="md">
        <DataTable labels={['Campaign', 'Reference', 'Requested', 'Approved', 'Committed', 'State']} min="820px">
          <Table>
            <thead>
              <tr>
                <Th>Campaign</Th>
                <Th>Reference</Th>
                <Th $align="right">Requested</Th>
                <Th $align="right">Approved</Th>
                <Th $align="right">Committed</Th>
                <Th $align="right">State</Th>
              </tr>
            </thead>
            <tbody>
              {all.map((a) => (
                <tr key={a.ref}>
                  <Td $strong>{a.campaign}</Td>
                  <Td $mono $tone="muted">
                    <Mono>{a.ref}</Mono>
                  </Td>
                  <Td $align="right" $numeric>
                    {money(a.requested)}
                  </Td>
                  <Td $align="right" $numeric $tone={a.approved ? 'royal' : 'muted'}>
                    {a.approved ? money(a.approved) : '—'}
                  </Td>
                  <Td $align="right" $numeric $tone={a.committed ? 'gold' : 'muted'}>
                    {a.committed ? money(a.committed) : '—'}
                  </Td>
                  <Td $align="right">
                    <Badge $tone={a.tone}>{a.state}</Badge>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </DataTable>
        <TableFoot>
          <span>Illustrative. Approval is not a promise that a syndicate will form.</span>
          <ArrowLink as={Link} href="/admin/funding">
            Funding administration
          </ArrowLink>
        </TableFoot>
      </Card>

      <Row $gap="lg" $align="start" style={{ marginTop: 28 }}>
        <Fill $grow={999} $basis="420px">
          <SectionLabel>
            <SectionLabelTitle>Open item · Sphere of Kings</SectionLabelTitle>
            <Badge $tone="danger">Holding a release</Badge>
          </SectionLabel>
          <Card $pad="md">
            <StepTimeline
              steps={[
                { label: 'Approved at $85,000', when: '26 Nov', state: 'done' },
                { label: 'Tranche 1 released', when: '02 Dec', state: 'done' },
                { label: 'Tranche 2 released', when: '09 Dec', state: 'done' },
                { label: 'Tranche 3 held', when: 'Since 07 Dec', state: 'current' },
                { label: 'Settlement', when: 'Pending', state: 'upcoming' },
              ]}
            />
            <Decide>
              <Button type="button" $variant="primary" $size="sm">
                Release tranche 3
              </Button>
              <Button type="button" $variant="secondary" $size="sm">
                Keep held
              </Button>
              <Button type="button" $variant="ghost" $size="sm">
                Message the creator
              </Button>
            </Decide>
            <Hint>
              Releasing before the revised breakdown arrives is possible but should be recorded with
              a reason — the audit log captures who decided and why.
            </Hint>
          </Card>
        </Fill>
        <Aside $basis="320px">
          <Notice tone="warning" title="Terms are per application">
            Ceiling, earnings band, deployment basis and cycle are configured per campaign. Nothing
            in this build applies a platform-wide financial rule.
          </Notice>
          <div style={{ marginTop: 18 }}>
            <Card $pad="md">
              <PanelHeading>Defaults in force</PanelHeading>
              <div style={{ marginTop: 12 }}>
                <ListRow>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Ceiling</span>
                  <Figure $size="sm">{platformTerms.advanceCeiling}</Figure>
                </ListRow>
                <ListRow>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Earnings band</span>
                  <Figure $size="sm" $tone="gold">
                    {platformTerms.earningsBand}
                  </Figure>
                </ListRow>
                <ListRow $last>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Deployment</span>
                  <Caption>{platformTerms.deploymentTrigger}</Caption>
                </ListRow>
              </div>
              <ArrowLink as={Link} href="/admin/settings" style={{ marginTop: 14 }}>
                Change the defaults
              </ArrowLink>
            </Card>
          </div>
        </Aside>
      </Row>
    </AdminScreen>
  );
}

/* ------------------------------------------------------------------ */
/* Partnership applications                                            */
/* ------------------------------------------------------------------ */

const partnerApps = [
  { applicant: '[ORGANIZATION]', track: 'Founding investor', received: '02 Dec', capacity: '$2M indicative', state: 'In review', tone: 'warning' as BadgeTone, ref: 'PRT-3012' },
  { applicant: '[ORGANIZATION]', track: 'Licensed lending partner', received: '03 Dec', capacity: 'Licensed, 3 states', state: 'In review', tone: 'warning' as BadgeTone, ref: 'PRT-3018' },
  { applicant: '[ORGANIZATION]', track: 'Marketing partner', received: '05 Dec', capacity: '12 campaigns/yr', state: 'Qualified', tone: 'success' as BadgeTone, ref: 'PRT-3024' },
  { applicant: '[ORGANIZATION]', track: 'Technology partner', received: '06 Dec', capacity: 'Payments, KYC', state: 'Submitted', tone: 'neutral' as BadgeTone, ref: 'PRT-3031' },
  { applicant: '[INDIVIDUAL]', track: 'Advisory board member', received: '08 Dec', capacity: 'Crowdfunding ops', state: 'Submitted', tone: 'neutral' as BadgeTone, ref: 'PRT-3040' },
  { applicant: '[ORGANIZATION]', track: 'White-label partner', received: '09 Dec', capacity: 'EU marketplace', state: 'Declined', tone: 'danger' as BadgeTone, ref: 'PRT-3044' },
];

export function AdminPartnershipsView({
  list,
  enquiries,
}: { list?: AdminPartnerApp[]; enquiries?: number } = {}) {
  const [track, setTrack] = useState('All');
  const all = list ?? partnerApps;
  const rows = all.filter((p) => track === 'All' || p.track === track);
  const inState = (st: string) => all.filter((p) => p.state === st).length;

  return (
    <AdminScreen
      active="Partnership applications"
      crumbs={['Partnership applications']}
      eyebrow="Partnership management"
      title={
        <>
          {list ? all.length : 'Twelve'} application{list && all.length === 1 ? '' : 's'} across{' '}
          <Serif $tone="royal">
            {list ? new Set(all.map((p) => p.track)).size : 'ten'}
          </Serif>{' '}
          track{list && new Set(all.map((p) => p.track)).size === 1 ? '' : 's'}.
        </>
      }
      lede="Each track has its own qualification criteria and document requirements, but one review workflow. Commercial terms are negotiated individually, never offered from a template."
      widgetLabel="Applications"
      widgetValue={String(all.length)}
      widgetNote={
        list ? `${inState('Submitted')} awaiting first review` : '3 awaiting first review'
      }
      actions={
        <ButtonLink as={Link} href="/partnerships" $variant="secondary">
          Public tracks
        </ButtonLink>
      }
    >
      <div style={{ marginTop: 28 }}>
        <MetricRail>
          {list ? (
            <>
              <Metric
                label="Awaiting review"
                value={String(inState('Submitted'))}
                sub={
                  inState('Submitted')
                    ? `Oldest ${all.filter((p) => p.state === 'Submitted').slice(-1)[0]?.received}`
                    : 'Nothing waiting'
                }
                tone="danger"
              />
              <Metric label="In review" value={String(inState('In review'))} sub="Target 5 days" tone="gold" />
              <Metric
                label="Approved"
                value={String(inState('Approved'))}
                sub="Terms in negotiation"
                tone="success"
              />
              <Metric
                label="Declined"
                value={String(inState('Declined'))}
                sub={inState('Declined') ? 'Reason recorded' : 'None declined'}
              />
            </>
          ) : (
            <>
              <Metric label="Awaiting review" value="3" sub="Oldest 06 Dec" tone="danger" />
              <Metric label="In review" value="2" sub="Target 5 days" tone="gold" />
              <Metric label="Qualified" value="1" sub="Terms in negotiation" tone="success" />
              <Metric label="Declined" value="1" sub="Reason recorded" />
            </>
          )}
        </MetricRail>
      </div>

      <SectionLabel>
        <SectionLabelTitle>Application queue</SectionLabelTitle>
        <Select
          value={track}
          onChange={(e) => setTrack(e.target.value)}
          aria-label="Filter by track"
          style={{ maxWidth: 250 }}
        >
          <option value="All">All ten tracks</option>
          {partnershipTracks.map((t) => (
            <option key={t.slug} value={t.name}>
              {t.no} · {t.name}
            </option>
          ))}
        </Select>
      </SectionLabel>

      <Card $pad="md">
        {rows.length === 0 ? (
          <EmptyState
            title="No applications on this track"
            body="Nothing has been received for this partnership track yet. Its public page is live and accepting applications."
            action={
              <ButtonLink as={Link} href="/partnerships" $variant="secondary" $size="sm">
                See the track
              </ButtonLink>
            }
          />
        ) : (
          <>
            <DataTable labels={['Applicant', 'Track', 'Received', 'Capacity', 'Reference', 'State', 'Action']} min="860px">
              <Table>
                <thead>
                  <tr>
                    <Th>Applicant</Th>
                    <Th>Track</Th>
                    <Th>Received</Th>
                    <Th>Capacity</Th>
                    <Th>Reference</Th>
                    <Th $align="right">State</Th>
                    <Th $align="right">Action</Th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((p) => (
                    <tr key={p.ref}>
                      <Td $strong>{p.applicant}</Td>
                      <Td $tone="muted">{p.track}</Td>
                      <Td $tone="muted">{p.received}</Td>
                      <Td $tone="muted">{p.capacity}</Td>
                      <Td $mono $tone="muted">
                        <Mono>{p.ref}</Mono>
                      </Td>
                      <Td $align="right">
                        <Badge $tone={p.tone}>{p.state}</Badge>
                      </Td>
                      <Td $align="right">
                        <Button type="button" $variant="ghost" $size="sm">
                          Open
                        </Button>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </DataTable>
            <TableFoot>
              <span>
                Showing {rows.length} of {partnerApps.length} · decisions and reasons are logged
              </span>
              <ArrowLink as={Link} href="/admin/audit">
                Audit log
              </ArrowLink>
            </TableFoot>
          </>
        )}
      </Card>

      <Row $gap="lg" $align="start" style={{ marginTop: 28 }}>
        <Fill $grow={999} $basis="420px">
          <SectionLabel>
            <SectionLabelTitle>Applications by track</SectionLabelTitle>
          </SectionLabel>
          <Card $pad="md">
            {partnershipTracks.slice(0, 6).map((t, i, arr) => (
              <ListRow key={t.slug} $last={i === arr.length - 1}>
                <Figure $size="sm" $tone="muted" style={{ flex: '0 0 30px' }}>
                  {t.no}
                </Figure>
                <span style={{ flex: '999 1 auto', minWidth: 0, fontSize: 15 }}>
                  {t.name}
                  <br />
                  <Caption>{t.audience}</Caption>
                </span>
                <Badge $tone={i < 3 ? 'warning' : 'neutral'}>{[3, 2, 2, 2, 1, 1][i]} received</Badge>
              </ListRow>
            ))}
            <ArrowLink as={Link} href="/partnerships" style={{ marginTop: 14 }}>
              See all ten tracks
            </ArrowLink>
          </Card>
        </Fill>
        <Aside $basis="320px">
          <Card $tone="midnight" $pad="md">
            <PanelHeading style={{ color: '#FFFFFF' }}>What a decision is not</PanelHeading>
            <Body $onDark $size="sm" style={{ marginTop: 10 }}>
              Marking an applicant qualified records that they meet the track criteria. It is not an
              offer, a mandate or an agreement, and the commercial terms follow separately.
            </Body>
          </Card>
          <div style={{ marginTop: 18 }}>
            <Notice tone="info" title="Partner records">
              Approved partners become relationship records with their own documents and
              correspondence history, held against the track they applied on.
            </Notice>
          </div>
        </Aside>
      </Row>
    </AdminScreen>
  );
}

/* ------------------------------------------------------------------ */
/* Shark Ready requests                                                */
/* ------------------------------------------------------------------ */

const blueprintRequests = [
  { creator: 'Creator', campaign: 'Sphere of Kings', requested: '19 Nov', payment: 'Paid', service: 'Delivered', ref: 'SRB-0291', tone: 'success' as BadgeTone },
  { creator: '[CREATOR NAME]', campaign: '[CAMPAIGN NAME]', requested: '04 Dec', payment: 'Paid', service: 'In preparation', ref: 'SRB-0309', tone: 'warning' as BadgeTone },
  { creator: '[CREATOR NAME]', campaign: '[CAMPAIGN NAME]', requested: '09 Dec', payment: 'Awaiting payment', service: 'Not started', ref: 'SRB-0318', tone: 'danger' as BadgeTone },
];

export function AdminSharkReadyView({ list }: { list?: AdminBlueprint[] } = {}) {
  const all = list ?? blueprintRequests;
  const inService = (st: string) => all.filter((r) => r.service === st).length;
  const paid = all.filter((r) => r.payment === 'Paid').length;
  return (
    <AdminScreen
      active="Shark Ready requests"
      crumbs={['Shark Ready requests']}
      eyebrow="Shark Ready administration"
      title={
        <>
          {list ? all.length : 'Three'} request{list && all.length === 1 ? '' : 's'},{' '}
          <Serif $tone="royal">administered</Serif> by hand.
        </>
      }
      lede="The $500 blueprint is a third-party service from Rabbit Capital. There is no provider integration: payment and service status are recorded here manually."
      widgetLabel="Requests"
      widgetValue={String(all.length)}
      widgetNote={
        list
          ? `${all.filter((r) => r.payment !== 'Paid').length} awaiting payment`
          : '1 awaiting payment'
      }
      actions={
        <ButtonLink as={Link} href="/creator/shark-ready" $variant="secondary">
          Creator-facing page
        </ButtonLink>
      }
    >
      <div style={{ marginTop: 28 }}>
        <MetricRail>
          {list ? (
            <>
              <Metric
                label="Requests"
                value={String(all.length)}
                sub={`${inService('Delivered')} delivered`}
              />
              <Metric
                label="Fees recorded"
                value={money(paid * 500)}
                sub={`${paid} payment${paid === 1 ? '' : 's'} at $500, confirmed by hand`}
                tone="gold"
              />
              <Metric
                label="Awaiting payment"
                value={String(all.length - paid)}
                sub="No payment is taken here"
                tone="danger"
              />
              <Metric
                label="In preparation"
                value={String(inService('In preparation'))}
                sub="Produced outside the platform"
                tone="gold"
              />
            </>
          ) : (
            <>
              <Metric label="Requests this month" value="2" sub="1 delivered" />
              <Metric label="Fees recorded" value={money(1000)} sub="2 payments at $500" tone="gold" />
              <Metric label="Awaiting payment" value="1" sub="Invoiced 09 Dec" tone="danger" />
              <Metric label="In preparation" value="1" sub="With Rabbit Capital" tone="gold" />
            </>
          )}
        </MetricRail>
      </div>

      <SectionLabel>
        <SectionLabelTitle>Request register</SectionLabelTitle>
        <Caption>$500 per campaign</Caption>
      </SectionLabel>
      <Card $pad="md">
        <DataTable labels={['Creator', 'Campaign', 'Requested', 'Payment', 'Reference', 'Service', 'Action']} min="820px">
          <Table>
            <thead>
              <tr>
                <Th>Creator</Th>
                <Th>Campaign</Th>
                <Th>Requested</Th>
                <Th>Payment</Th>
                <Th>Reference</Th>
                <Th $align="right">Service</Th>
                <Th $align="right">Action</Th>
              </tr>
            </thead>
            <tbody>
              {all.map((r) => (
                <tr key={r.ref}>
                  <Td $strong>{r.creator}</Td>
                  <Td $tone="muted">{r.campaign}</Td>
                  <Td $tone="muted">{r.requested}</Td>
                  <Td>
                    <Badge $tone={r.payment === 'Paid' ? 'success' : 'danger'}>{r.payment}</Badge>
                  </Td>
                  <Td $mono $tone="muted">
                    <Mono>{r.ref}</Mono>
                  </Td>
                  <Td $align="right">
                    <Badge $tone={r.tone}>{r.service}</Badge>
                  </Td>
                  <Td $align="right">
                    <Button type="button" $variant="ghost" $size="sm">
                      Update
                    </Button>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </DataTable>
        <TableFoot>
          <span>Payment and service status are set by an administrator, not by a provider.</span>
          <ArrowLink as={Link} href="/admin/transactions">
            Transactions
          </ArrowLink>
        </TableFoot>
      </Card>

      <Row $gap="lg" $align="start" style={{ marginTop: 28 }}>
        <Fill $grow={999} $basis="420px">
          <SectionLabel>
            <SectionLabelTitle>Update a request</SectionLabelTitle>
            <Mono>SRB-0318</Mono>
          </SectionLabel>
          <Card $pad="lg">
            <Field>
              <FieldLabel htmlFor="srb-payment">Payment status</FieldLabel>
              <Select id="srb-payment" defaultValue="awaiting">
                <option value="awaiting">Awaiting payment</option>
                <option value="paid">Paid · recorded manually</option>
                <option value="refunded">Refunded</option>
              </Select>
              <Hint>
                No payment provider is connected. Recording payment here is a bookkeeping entry, not
                a charge.
              </Hint>
            </Field>
            <div style={{ marginTop: 20 }}>
              <Field>
                <FieldLabel htmlFor="srb-service">Service status</FieldLabel>
                <Select id="srb-service" defaultValue="not-started">
                  <option value="not-started">Not started</option>
                  <option value="briefed">Briefed to Rabbit Capital</option>
                  <option value="preparing">In preparation</option>
                  <option value="delivered">Delivered to creator</option>
                </Select>
              </Field>
            </div>
            <div style={{ marginTop: 20 }}>
              <Field>
                <FieldLabel htmlFor="srb-note">Note</FieldLabel>
                <Textarea id="srb-note" placeholder="Visible to administrators only." />
              </Field>
            </div>
            <Row $gap="sm" style={{ marginTop: 22 }}>
              <Button type="button" $variant="primary">
                Save status
              </Button>
              <Button type="button" $variant="ghost">
                Cancel
              </Button>
            </Row>
          </Card>
        </Fill>
        <Aside $basis="320px">
          <Notice tone="warning" title="Do not claim provider integration">
            The blueprint is prepared and delivered outside this platform. Status here reflects what
            an administrator has been told, not a live feed from Rabbit Capital.
          </Notice>
          <div style={{ marginTop: 18 }}>
            <Card $pad="md">
              <PanelHeading>The manual workflow</PanelHeading>
              <div style={{ marginTop: 12 }}>
                <ListRow>Creator requests the service</ListRow>
                <ListRow>Invoice issued, payment recorded here</ListRow>
                <ListRow>Brief passed to Rabbit Capital</ListRow>
                <ListRow>Blueprint delivered to the creator</ListRow>
                <ListRow $last>Creator uploads and releases it</ListRow>
              </div>
            </Card>
          </div>
        </Aside>
      </Row>
    </AdminScreen>
  );
}
