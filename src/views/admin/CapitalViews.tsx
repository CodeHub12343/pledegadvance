'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AdminScreen } from '@/components/portal/AdminScreen';
import { SectionLabel, SectionLabelTitle } from '@/components/portal/PortalShell';
import { CapitalColumnChart, RepaymentChart } from '@/components/charts/Curves';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { ArrowLink, Button, ButtonLink } from '@/components/ui/Button';
import { Card, ListRow, StatRail } from '@/components/ui/Card';
import { Field, Hint, Input, SearchInput, Select, Textarea } from '@/components/ui/Form';
import { Aside, Fill, Row, Rule, Stack } from '@/components/ui/Layout';
import { Metric, MetricRail } from '@/components/ui/Metric';
import { ProgressMeter, StackedBar } from '@/components/ui/Progress';
import { EmptyState, Notice, RiskNotice } from '@/components/ui/States';
import { DataTable, Table, TableFoot, Td, Th } from '@/components/ui/Table';
import { Pill, PillRow } from '@/components/ui/Tabs';
import {
  Body,
  Caption,
  FieldLabel,
  Figure,
  Mono,
  PanelHeading,
  Serif,
} from '@/components/ui/Typography';
import {
  platformTerms,
  riskCopy,
  settlementOrder,
  syndicateParticipants,
  tranches,
} from '@/data/platform';
import { capitalColumnLabels, capitalColumns } from '@/data/admin';
import type {
  AdminDocSummary,
  AdminLedgerSummary,
  DistributionSummary,
  FundingSummary,
  RepaymentSummary,
} from '@/server/admin-capital';
import { money, percent } from '@/lib/format';

/* ------------------------------------------------------------------ */
/* Funding administration                                              */
/* ------------------------------------------------------------------ */

export function AdminFundingView({ summary }: { summary?: FundingSummary } = {}) {
  const router = useRouter();
  const detail = summary?.detail ?? null;
  const [campaign, setCampaign] = useState(detail?.slug ?? 'sphere');
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState('');

  const capital = summary?.capital;
  const shown = detail;

  /*
   * The waterfall was five fixed strings — $214,800 collected, $181,320
   * retained — on whichever campaign was selected. Each step is this
   * campaign's own figure now.
   */
  const waterfall = shown
    ? [
        { step: 1, label: 'Campaign proceeds collected', amount: money(shown.collected ?? 0), tone: 'onDark' as const },
        { step: 2, label: 'Principal returned to investors', amount: money(shown.repaid ?? 0), tone: 'success' as const },
        { step: 3, label: 'Investor earnings distributed', amount: money(shown.earnings ?? 0), tone: 'gold' as const },
        { step: 4, label: 'Platform fees recorded', amount: 'Per agreement', tone: 'onDark' as const },
        {
          step: 5,
          label: 'Balance retained by creator',
          amount: money(
            Math.max(0, (shown.collected ?? 0) - (shown.repaid ?? 0) - (shown.earnings ?? 0)),
          ),
          tone: 'onDark' as const,
        },
      ]
    : settlementOrder;

  /*
   * The design data numbers its tranches '01', the records number them 1.
   * Normalised to one shape here so the table and the release handler below
   * never have to ask which they are looking at.
   */
  const trancheRows = shown
    ? shown.tranches
    : tranches.map((t) => ({
        no: Number(t.no),
        name: t.name,
        note: t.note,
        amount: t.amount,
        status: t.status as string,
        releasable: t.status !== 'Released',
      }));

  /**
   * Releasing a tranche issues capital calls to every participant. It is not
   * reversible, so the button asks first and says what it will do.
   */
  async function release(no: number, amount: number, participants: number) {
    if (busy !== null) return;
    const confirmed = window.confirm(
      `Release tranche ${no} at ${money(amount)}?\n\nThis issues capital calls to ` +
        `${participants} participant${participants === 1 ? '' : 's'} pro rata and cannot be undone.`,
    );
    if (!confirmed) return;

    setBusy(no);
    setError('');
    const r = await fetch('/api/admin/funding', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug: shown?.slug, tranche: no, action: 'release' }),
    }).catch(() => null);
    const b = await r?.json().catch(() => null);
    setBusy(null);
    if (r?.ok) router.refresh();
    else setError(b?.error?.message ?? 'The release was not recorded.');
  }

  return (
    <AdminScreen
      active="Funding administration"
      crumbs={['Funding administration']}
      eyebrow="Funding administration"
      title={
        <>
          Capital under administration, <Serif $tone="royal">state</Serif> by state.
        </>
      }
      lede="Committed, deployed, repaid and distributed are tracked as four separate ledgers. They are never summed into a single balance, because that figure would mean nothing."
      widgetLabel="Under administration"
      widgetValue={money(capital ? capital.committed : 322000)}
      widgetNote={
        capital
          ? `across ${capital.campaigns} campaign${capital.campaigns === 1 ? '' : 's'}`
          : 'across 4 campaigns'
      }
      actions={
        <ButtonLink as={Link} href="/admin/applications" $variant="secondary">
          Applications
        </ButtonLink>
      }
    >
      <div style={{ marginTop: 28 }}>
        <StatRail>
          <div>
            <Caption>01 · COMMITTED</Caption>
            <Figure $size="xxl" $display>
              {money(capital ? capital.committed : 322000)}
            </Figure>
            <Caption>Signed commitments, including capital not yet called</Caption>
          </div>
          <div>
            <Caption>02 · DEPLOYED</Caption>
            <Figure $size="xxl" $display $tone="gold">
              {money(capital ? capital.deployed : 241500)}
            </Figure>
            <Caption>Released to campaigns against approved milestones</Caption>
          </div>
          <div>
            <Caption>03 · PRINCIPAL REPAID</Caption>
            <Figure $size="xxl" $display $tone="success">
              {money(capital ? capital.repaid : 96400)}
            </Figure>
            <Caption>Returned from collections, before any earnings</Caption>
          </div>
          <div>
            <Caption>04 · EARNINGS DISTRIBUTED</Caption>
            <Figure $size="xxl" $display $tone="royal">
              {money(capital ? capital.earnings : 8240)}
            </Figure>
            <Caption>Recorded per agreement, never guaranteed</Caption>
          </div>
        </StatRail>
      </div>

      <Row $gap="lg" $align="start" style={{ marginTop: 8 }}>
        <Fill $grow={999} $basis="540px">
          <SectionLabel>
            <SectionLabelTitle>Capital under administration</SectionLabelTitle>
            <Caption>Illustrative, by month</Caption>
          </SectionLabel>
          <Card $pad="md">
            <CapitalColumnChart data={capitalColumns} labels={capitalColumnLabels} />
            <Hint>
              Committed and deployed are shown as separate columns. A gap between them is normal —
              it is capital that has not been called.
            </Hint>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Campaign funding detail</SectionLabelTitle>
            <Select
              value={campaign}
              onChange={(e) => {
                setCampaign(e.target.value);
                if (summary) router.push(`/admin/funding?campaign=${e.target.value}`);
              }}
              aria-label="Select campaign"
              style={{ maxWidth: 230 }}
            >
              {summary ? (
                summary.choices.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))
              ) : (
                <>
                  <option value="sphere">Sphere of Kings</option>
                  <option value="atlas">[CAMPAIGN NAME]</option>
                </>
              )}
            </Select>
          </SectionLabel>
          {summary && !shown ? (
            <Card $pad="md">
              <EmptyState
                title="No campaign to detail"
                body="Approve a funding application and this panel reports that campaign's approved, committed, deployed and held capital."
              />
            </Card>
          ) : (
          <Card $pad="md">
            <Row $gap="lg" $wrap>
              <Fill $basis="140px">
                <Caption>APPROVED</Caption>
                <Figure $size="xl" $display>
                  {money(shown ? shown.approved : 85000)}
                </Figure>
              </Fill>
              <Fill $basis="140px">
                <Caption>COMMITTED</Caption>
                <Figure $size="xl" $display $tone="royal">
                  {money(shown ? shown.committed : 52000)}
                </Figure>
              </Fill>
              <Fill $basis="140px">
                <Caption>DEPLOYED</Caption>
                <Figure $size="xl" $display $tone="gold">
                  {money(shown ? shown.deployed : 31000)}
                </Figure>
              </Fill>
              <Fill $basis="140px">
                <Caption>HELD</Caption>
                <Figure $size="xl" $display $tone="danger">
                  {money(shown ? shown.held : 21000)}
                </Figure>
              </Fill>
            </Row>

            <Rule style={{ marginBlock: 20 }} />

            <Caption>SYNDICATE</Caption>
            <div style={{ marginTop: 12 }}>
              <StackedBar
                height={16}
                showLegend
                segments={(shown ? shown.participants : syndicateParticipants).map((p) => ({
                  label: p.label,
                  value: p.share,
                  color: p.color,
                }))}
              />
            </div>

            <div style={{ marginTop: 20 }}>
              <DataTable labels={['Tranche', 'Condition', 'Amount', 'Status', 'Action']} min="640px">
                <Table>
                  <thead>
                    <tr>
                      <Th>Tranche</Th>
                      <Th>Condition</Th>
                      <Th $align="right">Amount</Th>
                      <Th $align="right">Status</Th>
                      <Th $align="right">Action</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {trancheRows.map((t) => {
                      const releasable = t.releasable;
                      return (
                        <tr key={t.no}>
                          <Td $strong>
                            {t.no} · {t.name}
                          </Td>
                          <Td $tone="muted">{t.note}</Td>
                          <Td $align="right" $numeric>
                            {money(t.amount)}
                          </Td>
                          <Td $align="right">
                            <Badge
                              $tone={
                                t.status === 'Released'
                                  ? 'success'
                                  : t.status === 'Held'
                                    ? 'danger'
                                    : 'warning'
                              }
                            >
                              {t.status}
                            </Badge>
                          </Td>
                          <Td $align="right">
                            <Button
                              type="button"
                              $variant={releasable ? 'primary' : 'ghost'}
                              $size="sm"
                              disabled={shown ? !releasable || busy !== null : false}
                              onClick={
                                shown && releasable
                                  ? () => release(t.no, t.amount, shown.participants.length)
                                  : undefined
                              }
                            >
                              {busy === t.no
                                ? 'Releasing…'
                                : releasable
                                  ? 'Release'
                                  : 'Released'}
                            </Button>
                          </Td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              </DataTable>
            </div>
            <Hint>
              Releasing a tranche issues capital calls to every participant pro rata. It cannot be
              undone — a mistaken release is corrected by a separate adjusting entry.
            </Hint>
            {error ? (
              <div style={{ marginTop: 14 }}>
                <Notice tone="danger" title="Not released">
                  {error}
                </Notice>
              </div>
            ) : null}
          </Card>
          )}
        </Fill>

        <Aside $basis="320px">
          <SectionLabel>
            <SectionLabelTitle>{shown ? 'Terms that applied' : 'Terms for this campaign'}</SectionLabelTitle>
          </SectionLabel>
          <Card $pad="md">
            {shown ? (
              <>
                <Field>
                  <FieldLabel htmlFor="fa-ceiling">Approved amount</FieldLabel>
                  <Input id="fa-ceiling" value={money(shown.approved)} readOnly $emphasis />
                </Field>
                {shown.terms.map((t) => (
                  <div key={t.label} style={{ marginTop: 16 }}>
                    <Field>
                      <FieldLabel htmlFor={`fa-${t.label}`}>{t.label}</FieldLabel>
                      <Input id={`fa-${t.label}`} value={t.value} readOnly />
                      {t.approved ? null : <Hint>A default under discussion, not an approved term.</Hint>}
                    </Field>
                  </div>
                ))}
                <Hint>
                  {/*
                   * No per-campaign terms are recorded anywhere, so these are
                   * the platform defaults shown read-only. A field that looked
                   * editable here would save nothing, and the signed agreement
                   * prevails over all of it in any case.
                   */}
                  These are the platform defaults, not terms stored against this campaign — there is
                  no per-campaign override to edit yet. Change the defaults in{' '}
                  <Link href="/admin/settings">platform settings</Link>. The signed agreement
                  prevails over anything recorded here.
                </Hint>
              </>
            ) : (
              <>
                <Field>
                  <FieldLabel htmlFor="fa-ceiling">Approved amount</FieldLabel>
                  {/*
                    A pre-filled $85,000 is an approval figure nobody chose. The
                    field opens empty so an administrator types the amount.
                  */}
                  <Input
                    id="fa-ceiling"
                    placeholder="Amount to approve"
                    defaultValue={summary ? '' : money(85000)}
                    $emphasis
                  />
                </Field>
                <div style={{ marginTop: 16 }}>
                  <Field>
                    <FieldLabel htmlFor="fa-band">Investor earnings band</FieldLabel>
                    <Input id="fa-band" defaultValue={platformTerms.earningsBand} />
                  </Field>
                </div>
                <div style={{ marginTop: 16 }}>
                  <Field>
                    <FieldLabel htmlFor="fa-trigger">Deployment basis</FieldLabel>
                    <Input id="fa-trigger" defaultValue={platformTerms.deploymentTrigger} />
                  </Field>
                </div>
                <div style={{ marginTop: 16 }}>
                  <Field>
                    <FieldLabel htmlFor="fa-cycle">Target cycle</FieldLabel>
                    <Input id="fa-cycle" defaultValue={platformTerms.targetCycle} />
                  </Field>
                </div>
                <Button type="button" $variant="primary" $block style={{ marginTop: 18 }}>
                  Save campaign terms
                </Button>
                <Hint>
                  These govern this campaign only. The signed agreement prevails over anything
                  recorded here.
                </Hint>
              </>
            )}
          </Card>

          {(!summary || shown) && (
          <>
          <SectionLabel>
            <SectionLabelTitle>Settlement order</SectionLabelTitle>
          </SectionLabel>
          <Card $tone="midnight" $pad="md">
            {(summary ? waterfall : settlementOrder).map((s, i, arr) => (
              <ListRow key={s.label} $onDark $last={i === arr.length - 1}>
                <Figure $size="sm" $tone="onDark" style={{ flex: '0 0 24px' }}>
                  {s.step}
                </Figure>
                <span style={{ flex: '999 1 auto', minWidth: 0, fontSize: 14 }}>{s.label}</span>
                <Figure $size="sm" $tone={s.tone}>
                  {s.amount}
                </Figure>
              </ListRow>
            ))}
            <Caption $onDark>
              {summary ? '' : 'Illustrative. '}The waterfall is fixed per agreement.
            </Caption>
          </Card>
          </>
          )}
        </Aside>
      </Row>

      <div style={{ marginTop: 28 }}>
        <RiskNotice label="Configurable terms">{riskCopy.configurable}</RiskNotice>
      </div>
    </AdminScreen>
  );
}

/* ------------------------------------------------------------------ */
/* Repayments                                                          */
/* ------------------------------------------------------------------ */

const repayments = [
  { campaign: '[CAMPAIGN NAME]', collected: 214800, principal: 96400, outstanding: 0, due: 'Settled 10 Dec', state: 'Reconciled', tone: 'success' as BadgeTone, ref: 'RPY-3182' },
  { campaign: 'Sphere of Kings', collected: 0, principal: 0, outstanding: 31000, due: 'On collection', state: 'Awaiting collection', tone: 'warning' as BadgeTone, ref: 'RPY-3201' },
  { campaign: '[CAMPAIGN NAME]', collected: 148200, principal: 71000, outstanding: 23000, due: 'Due 22 Dec', state: 'Part repaid', tone: 'royal' as BadgeTone, ref: 'RPY-3167' },
];

export function AdminRepaymentsView({ summary }: { summary?: RepaymentSummary } = {}) {
  /*
   * The campaign the aside speaks about: the one with the most principal still
   * outstanding. `principal` on a row is the repaid figure, so deployed is it
   * plus what is still owed.
   */
  const watched = summary
    ? ([...summary.rows]
        .sort((a, b) => b.outstanding - a.outstanding)
        .map((r) => ({
          campaign: r.campaign,
          repaidValue: r.principal,
          deployedValue: r.principal + r.outstanding,
        }))
        .find((r) => r.deployedValue > 0) ?? null)
    : null;
  const router = useRouter();
  /*
   * One shape for the table. The design rows carry no slug, and the campaign
   * selector below needs one, so the fallback is given the same fields rather
   * than every use having to ask which kind of row it holds.
   */
  const rows =
    summary?.rows ??
    repayments.map((r, i) => ({ ...r, id: String(i), slug: '', distributable: 0 }));
  const [slug, setSlug] = useState(summary?.rows[0]?.slug ?? 'sphere');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [fields, setFields] = useState<Record<string, string>>({});

  /**
   * Recording a collection is not distributing it: the response says so and
   * the notice repeats it, because an administrator who assumes otherwise
   * would wait for money that nothing has been told to move.
   */
  async function record() {
    if (pending) return;
    setPending(true);
    setError('');
    setFields({});
    setResult('');
    const r = await fetch('/api/admin/repayments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug, amount, note }),
    }).catch(() => null);
    const b = await r?.json().catch(() => null);
    setPending(false);
    if (r?.ok) {
      setResult(
        `Collection ${b.data.ref} recorded at ${money(b.data.amount)}. ` +
          `${money(b.data.awaitingDistribution)} is now awaiting a distribution run.`,
      );
      setAmount('');
      setNote('');
      router.refresh();
    } else {
      setError(b?.error?.message ?? 'The collection was not recorded.');
      setFields(b?.error?.fields ?? {});
    }
  }

  return (
    <AdminScreen
      active="Repayments"
      crumbs={['Repayments']}
      eyebrow="Repayment administration"
      title={
        <>
          {money(summary ? summary.outstanding : 54000)} outstanding,{' '}
          <Serif $tone="royal">{summary ? (summary.shortfall ? 'with a' : 'none') : 'none'}</Serif>{' '}
          {summary && summary.shortfall ? 'shortfall recorded' : 'overdue'}.
        </>
      }
      lede="Repayment obligations are calculated from each governing agreement at settlement, not accrued daily. Collections may fall short of principal."
      widgetLabel="Outstanding"
      widgetValue={money(summary ? summary.outstanding : 54000)}
      widgetNote={
        summary
          ? `across ${rows.filter((r) => r.outstanding > 0).length} campaign${rows.filter((r) => r.outstanding > 0).length === 1 ? '' : 's'}`
          : 'across 2 campaigns'
      }
      actions={
        <Button type="button" $variant="secondary">
          Export register
        </Button>
      }
    >
      <div style={{ marginTop: 28 }}>
        <MetricRail>
          {summary ? (
            <>
              <Metric
                label="Principal deployed"
                value={money(summary.deployed)}
                sub="All campaigns"
                tone="gold"
              />
              <Metric
                label="Principal repaid"
                value={money(summary.repaid)}
                sub={
                  summary.deployed
                    ? `${percent(summary.repaid / summary.deployed)} returned`
                    : 'Nothing deployed yet'
                }
                tone="success"
              />
              <Metric
                label="Outstanding"
                value={money(summary.outstanding)}
                sub="Awaiting collection"
                tone="royal"
              />
              <Metric
                label="Shortfall recorded"
                value={money(summary.shortfall)}
                sub={summary.shortfall ? 'On settled campaigns' : 'None on settled campaigns'}
                tone="danger"
              />
            </>
          ) : (
            <>
              <Metric label="Principal deployed" value={money(241500)} sub="All campaigns" tone="gold" />
              <Metric label="Principal repaid" value={money(167400)} sub="69% returned" tone="success" />
              <Metric label="Outstanding" value={money(54000)} sub="Awaiting collection" tone="royal" />
              <Metric label="Shortfall recorded" value={money(200)} sub="1 campaign, settled" tone="danger" />
            </>
          )}
        </MetricRail>
      </div>

      <Row $gap="lg" $align="start" style={{ marginTop: 8 }}>
        <Fill $grow={999} $basis="540px">
          <SectionLabel>
            <SectionLabelTitle>Repayment register</SectionLabelTitle>
            <Caption>By campaign</Caption>
          </SectionLabel>
          <Card $pad="md">
            <DataTable labels={['Campaign', 'Collected', 'Principal repaid', 'Outstanding', 'Due', 'Reference', 'State']} min="840px">
              <Table>
                <thead>
                  <tr>
                    <Th>Campaign</Th>
                    <Th $align="right">Collected</Th>
                    <Th $align="right">Principal repaid</Th>
                    <Th $align="right">Outstanding</Th>
                    <Th>Due</Th>
                    <Th>Reference</Th>
                    <Th $align="right">State</Th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.ref}>
                      <Td $strong>{r.campaign}</Td>
                      <Td $align="right" $numeric $tone="muted">
                        {r.collected ? money(r.collected) : '—'}
                      </Td>
                      <Td $align="right" $numeric $tone="success">
                        {money(r.principal)}
                      </Td>
                      <Td $align="right" $numeric $tone={r.outstanding ? 'royal' : 'muted'}>
                        {r.outstanding ? money(r.outstanding) : '—'}
                      </Td>
                      <Td $tone="muted">{r.due}</Td>
                      <Td $mono $tone="muted">
                        <Mono>{r.ref}</Mono>
                      </Td>
                      <Td $align="right">
                        <Badge $tone={r.tone}>{r.state}</Badge>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </DataTable>
            <TableFoot>
              <span>A shortfall is recorded, never hidden by netting it against earnings.</span>
              <ArrowLink as={Link} href="/admin/distributions">
                Distributions
              </ArrowLink>
            </TableFoot>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Record a repayment</SectionLabelTitle>
            <Caption>Manual entry</Caption>
          </SectionLabel>
          <Card $pad="lg">
            <Row $gap="md" $wrap>
              <Fill $basis="200px">
                <Field>
                  <FieldLabel htmlFor="rp-campaign">Campaign</FieldLabel>
                  <Select
                    id="rp-campaign"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                  >
                    {summary ? (
                      rows.map((r) => (
                        <option key={r.slug} value={r.slug}>
                          {r.campaign}
                        </option>
                      ))
                    ) : (
                      <>
                        <option value="sphere">Sphere of Kings</option>
                        <option value="atlas">[CAMPAIGN NAME]</option>
                      </>
                    )}
                  </Select>
                </Field>
              </Fill>
              <Fill $basis="160px">
                <Field>
                  <FieldLabel htmlFor="rp-amount">Amount collected</FieldLabel>
                  <Input
                    id="rp-amount"
                    placeholder="$0"
                    $emphasis
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    aria-invalid={fields.amount ? true : undefined}
                  />
                  {fields.amount ? <Hint>{fields.amount}</Hint> : null}
                </Field>
              </Fill>
              <Fill $basis="160px">
                <Field>
                  <FieldLabel htmlFor="rp-date">Date</FieldLabel>
                  <Input id="rp-date" type="date" />
                </Field>
              </Fill>
            </Row>
            <div style={{ marginTop: 18 }}>
              <Field>
                <FieldLabel htmlFor="rp-note">Note</FieldLabel>
                <Textarea
                  id="rp-note"
                  placeholder="Source of collection, and anything unusual."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </Field>
            </div>
            <Row $gap="sm" style={{ marginTop: 20 }}>
              <Button
                type="button"
                $variant="primary"
                onClick={summary ? record : undefined}
                disabled={summary ? pending : false}
              >
                {pending ? 'Recording…' : 'Record collection'}
              </Button>
              <Button type="button" $variant="secondary">
                Calculate waterfall
              </Button>
            </Row>
            <Hint>
              Recording a collection does not distribute it. The waterfall is calculated, reviewed,
              then executed as separate steps.
            </Hint>
            {result ? (
              <div style={{ marginTop: 14 }}>
                <Notice tone="success" title="Collection recorded">
                  {result}
                </Notice>
              </div>
            ) : null}
            {error ? (
              <div style={{ marginTop: 14 }}>
                <Notice tone="danger" title="Not recorded">
                  {error}
                </Notice>
              </div>
            ) : null}
          </Card>
        </Fill>

        <Aside $basis="320px">
          <Notice tone="warning" title="No payment provider connected">
            Collections and repayments are recorded manually. Settlement execution and reconciliation
            with a payment provider are listed as outstanding integrations.
          </Notice>
          <div style={{ marginTop: 18 }}>
            <Card $pad="md">
              {/*
                This named one campaign and a fixed $31,000 of principal. It now
                reports whichever campaign has the most outstanding, and the
                aside is hidden when nothing is owed.
              */}
              <PanelHeading>{watched ? watched.campaign : 'Sphere of Kings'}</PanelHeading>
              <div style={{ marginTop: 14 }}>
                <ProgressMeter
                  value={
                    watched && watched.deployedValue
                      ? Math.round((watched.repaidValue / watched.deployedValue) * 100)
                      : 0
                  }
                  caption="Principal repaid"
                  rightCaption={
                    watched
                      ? `${money(watched.repaidValue)} of ${money(watched.deployedValue)}`
                      : `${money(0)} of ${money(31000)}`
                  }
                />
              </div>
              <Body $size="sm" style={{ marginTop: 14 }}>
                The campaign closes in 11 days. Collection follows, then the waterfall. Nothing is
                due before then.
              </Body>
              <ArrowLink as={Link} href="/admin/funding" style={{ marginTop: 12 }}>
                Funding detail
              </ArrowLink>
            </Card>
          </div>
        </Aside>
      </Row>
    </AdminScreen>
  );
}

/* ------------------------------------------------------------------ */
/* Distributions                                                       */
/* ------------------------------------------------------------------ */

export function AdminDistributionsView({ summary }: { summary?: DistributionSummary } = {}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const participants = summary?.participants ?? syndicateParticipants;

  /**
   * A run pays principal to everyone before any earnings are calculated, so
   * the confirmation says what will move and from which collections. It
   * cannot be undone, and the button is absent when nothing is available.
   */
  async function run() {
    if (pending || !summary?.campaign) return;
    const confirmed = window.confirm(
      `Distribute ${money(summary.undistributed)} collected on ${summary.campaign.name}?\n\n` +
        'Principal is paid to every participant first; anything above the outstanding ' +
        'principal is recorded as earnings. This cannot be undone.',
    );
    if (!confirmed) return;

    setPending(true);
    setError('');
    setResult('');
    const r = await fetch('/api/admin/distributions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug: summary.campaign.slug }),
    }).catch(() => null);
    const b = await r?.json().catch(() => null);
    setPending(false);
    if (r?.ok) {
      setResult(
        `${money(b.data.collected)} distributed as ${money(b.data.principal)} principal and ` +
          `${money(b.data.earnings)} earnings across ${b.data.entries} entries. ${b.data.feeNote}`,
      );
      router.refresh();
    } else {
      setError(b?.error?.message ?? 'The run was not executed.');
    }
  }

  return (
    <AdminScreen
      active="Distributions"
      crumbs={['Distributions']}
      eyebrow="Distribution administration"
      title={
        <>
          Principal first. <Serif $tone="royal">Earnings</Serif> only after.
        </>
      }
      lede="A distribution run pays principal to every participant before any earnings are calculated. The order is fixed by the agreement, not by the operator."
      widgetLabel="Distributed"
      widgetValue={money(summary ? summary.earnings : 8240)}
      widgetNote={
        summary
          ? `earnings, ${summary.choices.length} campaign${summary.choices.length === 1 ? '' : 's'}`
          : 'earnings, 2 campaigns'
      }
      actions={
        summary ? (
          summary.undistributed > 0 ? (
            <Button type="button" $variant="primary" onClick={run} disabled={pending}>
              {pending ? 'Running…' : `Distribute ${money(summary.undistributed)}`}
            </Button>
          ) : (
            /* Nothing is awaiting distribution, so there is no run to start. */
            <Button type="button" $variant="secondary" disabled>
              Nothing to distribute
            </Button>
          )
        ) : (
          <Button type="button" $variant="primary">
            Start a distribution run
          </Button>
        )
      }
    >
      <div style={{ marginTop: 28 }}>
        <MetricRail>
          {summary ? (
            <>
              <Metric
                label="Principal distributed"
                value={money(summary.principal)}
                sub="To investors"
                tone="success"
              />
              <Metric
                label="Earnings distributed"
                value={money(summary.earnings)}
                sub="Per agreements"
                tone="gold"
              />
              <Metric
                label="Platform fees recorded"
                value={money(summary.fees)}
                sub={summary.fees ? 'Per agreement' : 'None recorded'}
                tone="royal"
              />
              <Metric
                label="Awaiting distribution"
                value={money(summary.undistributed)}
                sub={
                  summary.pending
                    ? `${summary.pending} campaign${summary.pending === 1 ? '' : 's'} collected`
                    : 'Nothing collected'
                }
                tone="gold"
              />
            </>
          ) : (
            <>
              <Metric label="Principal distributed" value={money(167400)} sub="To investors" tone="success" />
              <Metric label="Earnings distributed" value={money(8240)} sub="Per agreements" tone="gold" />
              <Metric label="Platform fees recorded" value={money(4100)} sub="Per agreement" tone="royal" />
              <Metric label="Pending runs" value="1" sub="Awaiting collection" tone="gold" />
            </>
          )}
        </MetricRail>
      </div>

      <Row $gap="lg" $align="start" style={{ marginTop: 8 }}>
        <Fill $grow={999} $basis="540px">
          <SectionLabel>
            <SectionLabelTitle>Principal against earnings</SectionLabelTitle>
            <Caption>Illustrative, platform-wide</Caption>
          </SectionLabel>
          <Card $pad="md">
            <RepaymentChart />
            <Hint>
              The lines are never stacked in platform reporting either. Principal returning is not
              revenue, and earnings are not a yield the platform promises.
            </Hint>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Distribution by participant</SectionLabelTitle>
            <Caption>[CAMPAIGN NAME] · settled 10 Dec</Caption>
          </SectionLabel>
          <Card $pad="md">
            <DataTable labels={['Participant', 'Share', 'Deployed', 'Principal', 'Earnings', 'Status']} min="780px">
              <Table>
                <thead>
                  <tr>
                    <Th>Participant</Th>
                    <Th $align="right">Share</Th>
                    <Th $align="right">Deployed</Th>
                    <Th $align="right">Principal</Th>
                    <Th $align="right">Earnings</Th>
                    <Th $align="right">Status</Th>
                  </tr>
                </thead>
                <tbody>
                  {(summary
                    ? summary.participants
                    : syndicateParticipants.map((p) => ({
                        label: p.label,
                        share: p.share,
                        deployed: p.amount,
                        principal: p.amount,
                        earnings: Math.round(p.amount * 0.048),
                        status: 'Distributed',
                        tone: 'success' as const,
                      }))
                  ).map((p) => (
                    <tr key={p.label}>
                      <Td $strong>{p.label}</Td>
                      <Td $align="right" $numeric $tone="muted">
                        {percent(p.share)}
                      </Td>
                      <Td $align="right" $numeric $tone="gold">
                        {money(p.deployed)}
                      </Td>
                      <Td $align="right" $numeric $tone="success">
                        {money(p.principal)}
                      </Td>
                      <Td $align="right" $numeric $tone="royal">
                        {money(p.earnings)}
                      </Td>
                      <Td $align="right">
                        <Badge $tone={p.tone}>{p.status}</Badge>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </DataTable>
            {result ? (
              <div style={{ marginTop: 14 }}>
                <Notice tone="success" title="Run executed">
                  {result}
                </Notice>
              </div>
            ) : null}
            {error ? (
              <div style={{ marginTop: 14 }}>
                <Notice tone="danger" title="Not executed">
                  {error}
                </Notice>
              </div>
            ) : null}
            <TableFoot>
              <span>
                {summary
                  ? `Principal ${money(summary.principal)} · earnings ${money(summary.earnings)} · per agreement`
                  : `Principal ${money(52000)} · earnings ${money(2480)} · illustrative, per agreement`}
              </span>
              <ArrowLink as={Link} href="/admin/transactions">
                Transactions
              </ArrowLink>
            </TableFoot>
          </Card>
        </Fill>

        <Aside $basis="320px">
          <SectionLabel>
            <SectionLabelTitle>Run order</SectionLabelTitle>
          </SectionLabel>
          <Card $tone="midnight" $pad="md">
            {settlementOrder.map((s, i, arr) => (
              <ListRow key={s.label} $onDark $last={i === arr.length - 1}>
                <Figure $size="sm" $tone="onDark" style={{ flex: '0 0 24px' }}>
                  {s.step}
                </Figure>
                <span style={{ flex: '999 1 auto', minWidth: 0, fontSize: 14 }}>{s.label}</span>
              </ListRow>
            ))}
            <Caption $onDark>
              A run cannot be executed out of order, and a shortfall stops it at the principal step.
            </Caption>
          </Card>

          <div style={{ marginTop: 18 }}>
            <Notice tone="warning" title="Execution is manual">
              Distribution runs are calculated here and executed outside the platform. No payment
              rail is connected.
            </Notice>
          </div>

          <SectionLabel>
            <SectionLabelTitle>Earnings calculation</SectionLabelTitle>
          </SectionLabel>
          <Card $pad="md">
            <div>
              <ListRow>
                <span style={{ flex: '999 1 auto', fontSize: 14 }}>Band</span>
                <Figure $size="sm" $tone="gold">
                  {platformTerms.earningsBand}
                </Figure>
              </ListRow>
              <ListRow>
                <span style={{ flex: '999 1 auto', fontSize: 14 }}>Basis</span>
                <Caption>Graduated, per agreement</Caption>
              </ListRow>
              <ListRow $last>
                <span style={{ flex: '999 1 auto', fontSize: 14 }}>Timing</span>
                <Caption>At settlement only</Caption>
              </ListRow>
            </div>
            <Hint>
              The band is a maximum structure. An actual distribution may be at the bottom of it, or
              nothing at all.
            </Hint>
          </Card>
        </Aside>
      </Row>
    </AdminScreen>
  );
}

/* ------------------------------------------------------------------ */
/* Transactions                                                        */
/* ------------------------------------------------------------------ */

type Kind = 'Capital call' | 'Deployment' | 'Collection' | 'Principal' | 'Earnings' | 'Service fee';

const ledger: { date: string; kind: Kind; party: string; campaign: string; amount: string; ref: string; tone: 'gold' | 'success' | 'royal' | 'danger' | 'muted' }[] = [
  { date: '10 Dec', kind: 'Earnings', party: 'Investor A', campaign: '[CAMPAIGN NAME]', amount: '$640', ref: 'DST-3182-ERN', tone: 'royal' },
  { date: '10 Dec', kind: 'Principal', party: 'Investor A', campaign: '[CAMPAIGN NAME]', amount: '$8,600', ref: 'RPY-3182-PRN', tone: 'success' },
  { date: '10 Dec', kind: 'Collection', party: 'Creator', campaign: '[CAMPAIGN NAME]', amount: '$214,800', ref: 'COL-3180-RCV', tone: 'muted' },
  { date: '09 Dec', kind: 'Deployment', party: 'Creator', campaign: 'Sphere of Kings', amount: '$16,000', ref: 'TRN-2049-DEP', tone: 'gold' },
  { date: '09 Dec', kind: 'Capital call', party: 'Investor A', campaign: 'Sphere of Kings', amount: '$6,160', ref: 'CAL-3164-DEP', tone: 'danger' },
  { date: '04 Dec', kind: 'Service fee', party: '[CREATOR NAME]', campaign: '[CAMPAIGN NAME]', amount: '$500', ref: 'SRB-0309-FEE', tone: 'royal' },
  { date: '02 Dec', kind: 'Deployment', party: 'Creator', campaign: 'Sphere of Kings', amount: '$15,000', ref: 'TRN-2031-DEP', tone: 'gold' },
];

const ledgerFilters = ['All', 'Capital call', 'Deployment', 'Collection', 'Principal', 'Earnings', 'Service fee'] as const;

export function AdminTransactionsView({ summary }: { summary?: AdminLedgerSummary } = {}) {
  const [filter, setFilter] = useState<(typeof ledgerFilters)[number]>('All');
  const [query, setQuery] = useState('');

  const all = summary?.rows ?? ledger;
  const rows = all.filter(
    (t) =>
      (filter === 'All' || t.kind === filter) &&
      (!query.trim() ||
        t.ref.toLowerCase().includes(query.trim().toLowerCase()) ||
        t.party.toLowerCase().includes(query.trim().toLowerCase()) ||
        t.campaign.toLowerCase().includes(query.trim().toLowerCase())),
  );

  return (
    <AdminScreen
      active="Transactions"
      crumbs={['Transactions']}
      eyebrow="Transaction ledger"
      title={
        <>
          Every movement, <Serif $tone="royal">immutable</Serif>.
        </>
      }
      lede="Six record types across creators, investors and service providers. Entries cannot be edited or deleted — a mistake is corrected by an adjusting entry that is itself recorded."
      widgetLabel="Entries"
      widgetValue={String(all.length)}
      widgetNote={summary ? 'all auditable' : 'this month · all auditable'}
      actions={
        summary ? (
          /* No export exists yet, so the button is absent rather than inert. */
          undefined
        ) : (
          <Button type="button" $variant="secondary">
            Export CSV
          </Button>
        )
      }
    >
      <div style={{ marginTop: 28 }}>
        <MetricRail>
          {summary ? (
            <>
              <Metric
                label="Calls issued"
                value={money(summary.calls)}
                sub={`${summary.callCount} call${summary.callCount === 1 ? '' : 's'}`}
                tone="danger"
              />
              <Metric
                label="Deployed to creators"
                value={money(summary.deployed)}
                sub={`${summary.deployedCount} tranche${summary.deployedCount === 1 ? '' : 's'}`}
                tone="gold"
              />
              <Metric
                label="Collections received"
                value={money(summary.collections)}
                sub={
                  summary.collectionCount
                    ? `${summary.collectionCount} receipt${summary.collectionCount === 1 ? '' : 's'}`
                    : 'None received'
                }
              />
            </>
          ) : (
            <>
              <Metric label="Calls issued" value={money(11935)} sub="2 calls" tone="danger" />
              <Metric label="Deployed to creators" value={money(31000)} sub="2 tranches" tone="gold" />
              <Metric label="Collections received" value={money(214800)} sub="1 campaign" />
            </>
          )}
          <Metric
            label="Service fees"
            value={money(summary ? summary.fees : 500)}
            sub={
              summary
                ? summary.feeCount
                  ? `${summary.feeCount} blueprint${summary.feeCount === 1 ? '' : 's'}`
                  : 'None recorded'
                : '1 blueprint'
            }
            tone="royal"
          />
        </MetricRail>
      </div>

      <SectionLabel>
        <SectionLabelTitle>Ledger</SectionLabelTitle>
        <Row $gap="sm" $align="center">
          <SearchInput
            type="search"
            placeholder="Search reference"
            aria-label="Search ledger"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ maxWidth: 190 }}
          />
          <PillRow>
            {ledgerFilters.map((f) => (
              <Pill
                key={f}
                type="button"
                $active={filter === f}
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {f}
              </Pill>
            ))}
          </PillRow>
        </Row>
      </SectionLabel>

      <Card $pad="md">
        {rows.length === 0 ? (
          <EmptyState
            title="No entries match"
            body="Clear the filter or the search to see the whole ledger."
            action={
              <Button
                type="button"
                $variant="secondary"
                $size="sm"
                onClick={() => {
                  setFilter('All');
                  setQuery('');
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <>
            <DataTable labels={['Date', 'Type', 'Party', 'Campaign', 'Reference', 'Amount']} min="880px">
              <Table>
                <thead>
                  <tr>
                    <Th>Date</Th>
                    <Th>Type</Th>
                    <Th>Party</Th>
                    <Th>Campaign</Th>
                    <Th>Reference</Th>
                    <Th $align="right">Amount</Th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((t) => (
                    <tr key={t.ref}>
                      <Td $tone="muted">{t.date}</Td>
                      <Td $strong>{t.kind}</Td>
                      <Td $tone="muted">{t.party}</Td>
                      <Td $tone="muted">{t.campaign}</Td>
                      <Td $mono $tone="muted">
                        <Mono>{t.ref}</Mono>
                      </Td>
                      <Td $align="right" $numeric $tone={t.tone}>
                        {t.amount}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </DataTable>
            <TableFoot>
              <span>
                Showing {rows.length} of {ledger.length} · references name the capital state
              </span>
              <ArrowLink as={Link} href="/admin/audit">
                Audit log
              </ArrowLink>
            </TableFoot>
          </>
        )}
      </Card>

      <div style={{ marginTop: 24 }}>
        <Notice tone="info" title="Reference convention">
          CAL calls · TRN deployments · COL collections · RPY principal · DST earnings · SRB service
          fees. The suffix names the capital state the entry touched, so a reference alone is
          unambiguous in correspondence.
        </Notice>
      </div>
    </AdminScreen>
  );
}

/* ------------------------------------------------------------------ */
/* Documents                                                           */
/* ------------------------------------------------------------------ */

const allDocs: { name: string; owner: string; campaign: string; kind: string; ref: string; state: string; tone: BadgeTone }[] = [
  { name: 'Shark Ready blueprint · v2', owner: 'Creator', campaign: 'Sphere of Kings', kind: 'Blueprint', ref: 'DOC-4412', state: 'Released', tone: 'success' },
  { name: 'Marketing plan · v3', owner: 'Creator', campaign: 'Sphere of Kings', kind: 'Plan', ref: 'DOC-4418', state: 'Released', tone: 'success' },
  { name: 'Financial summary · v1', owner: 'Creator', campaign: 'Sphere of Kings', kind: 'Financial', ref: 'DOC-4457', state: 'In review', tone: 'warning' },
  { name: 'Revised spend breakdown', owner: 'Creator', campaign: 'Sphere of Kings', kind: 'Financial', ref: 'DOC-4460', state: 'Requested', tone: 'danger' },
  { name: 'Participation agreement', owner: 'Administration', campaign: 'Sphere of Kings', kind: 'Agreement', ref: 'AGR-2211', state: 'Issued', tone: 'royal' },
  { name: 'Settlement statement', owner: 'Administration', campaign: '[CAMPAIGN NAME]', kind: 'Statement', ref: 'STM-1904', state: 'Issued', tone: 'royal' },
  { name: 'Licensing evidence', owner: '[ORGANIZATION]', campaign: '—', kind: 'Partnership', ref: 'PDC-0912', state: 'In review', tone: 'warning' },
];

export function AdminDocumentsView({ summary }: { summary?: AdminDocSummary } = {}) {
  const router = useRouter();
  const [kind, setKind] = useState('All');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const kinds = ['All', 'Blueprint', 'Plan', 'Financial', 'Agreement', 'Statement', 'Partnership'];
  const all = summary?.rows ?? allDocs.map((d) => ({ ...d, id: '', hasFile: false, action: 'release' as const }));
  const rows = all.filter((d) => kind === 'All' || d.kind === kind);
  const inReview = all.filter((d) => d.state === 'In review').length;

  /**
   * Releasing is what makes a creator's file readable by investors, and
   * withholding takes it back. Both go through the same call because the only
   * difference is which direction the state moves.
   */
  async function decide(id: string, action: 'release' | 'withhold') {
    if (busy) return;
    setBusy(id);
    setError('');
    const r = await fetch('/api/admin/documents', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action }),
    }).catch(() => null);
    const b = await r?.json().catch(() => null);
    setBusy('');
    if (r?.ok) router.refresh();
    else setError(b?.error?.message ?? 'The document was not changed.');
  }

  return (
    <AdminScreen
      active="Documents"
      crumbs={['Documents']}
      eyebrow="Document administration"
      title={
        <>
          Everything on file, <Serif $tone="royal">versioned</Serif>.
        </>
      }
      lede="Creators upload, administration releases. A new version never replaces the investor-facing copy until it is reviewed, and every access is logged."
      widgetLabel="Documents"
      widgetValue={String(all.length)}
      widgetNote={
        summary
          ? `${summary.inReview} in review, ${summary.requested} rejected`
          : '2 in review, 1 requested'
      }
      actions={
        summary ? (
          /* No index export exists, so no button offers one. */
          undefined
        ) : (
          <Button type="button" $variant="secondary">
            Export index
          </Button>
        )
      }
    >
      <div style={{ marginTop: 28 }}>
        <MetricRail>
          {summary ? (
            <>
              <Metric
                label="Released to investors"
                value={String(summary.released)}
                sub="Current versions"
                tone="success"
              />
              <Metric
                label="In review"
                value={String(summary.inReview)}
                sub="Target 5 days"
                tone="gold"
              />
              <Metric
                label="Rejected, with the creator"
                value={String(summary.requested)}
                sub={summary.requested ? 'Holding a release' : 'None rejected'}
                tone="danger"
              />
              <Metric
                label="Issued by administration"
                value={String(summary.issued)}
                sub="Agreements and statements"
                tone="royal"
              />
            </>
          ) : (
            <>
              <Metric label="Released to investors" value="2" sub="Current versions" tone="success" />
              <Metric label="In review" value="2" sub="Target 5 days" tone="gold" />
              <Metric label="Requested, outstanding" value="1" sub="Holding a release" tone="danger" />
              <Metric label="Issued by administration" value="2" sub="Agreements and statements" tone="royal" />
            </>
          )}
        </MetricRail>
      </div>

      <SectionLabel>
        <SectionLabelTitle>Document index</SectionLabelTitle>
        <PillRow>
          {kinds.map((k) => (
            <Pill
              key={k}
              type="button"
              $active={kind === k}
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
            >
              {k}
            </Pill>
          ))}
        </PillRow>
      </SectionLabel>

      <Card $pad="md">
        <DataTable labels={['Document', 'Owner', 'Campaign', 'Kind', 'Reference', 'State', 'Action']} min="860px">
          <Table>
            <thead>
              <tr>
                <Th>Document</Th>
                <Th>Owner</Th>
                <Th>Campaign</Th>
                <Th>Kind</Th>
                <Th>Reference</Th>
                <Th $align="right">State</Th>
                <Th $align="right">Action</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.ref}>
                  <Td $strong>{d.name}</Td>
                  <Td $tone="muted">{d.owner}</Td>
                  <Td $tone="muted">{d.campaign}</Td>
                  <Td $tone="muted">{d.kind}</Td>
                  <Td $mono $tone="muted">
                    <Mono>{d.ref}</Mono>
                  </Td>
                  <Td $align="right">
                    <Badge $tone={d.tone}>{d.state}</Badge>
                  </Td>
                  <Td $align="right">
                    {summary ? (
                      <Button
                        type="button"
                        $variant={d.action === 'release' ? 'primary' : 'ghost'}
                        $size="sm"
                        disabled={busy !== '' || (d.action === 'release' && !d.hasFile)}
                        onClick={() => decide(d.id, d.action)}
                        title={
                          d.hasFile ? undefined : 'No file is attached, so there is nothing to release.'
                        }
                      >
                        {busy === d.id
                          ? 'Saving…'
                          : d.action === 'release'
                            ? 'Release'
                            : 'Withhold'}
                      </Button>
                    ) : (
                      <Button type="button" $variant="ghost" $size="sm">
                        {d.state === 'In review' ? 'Review' : 'Open'}
                      </Button>
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </DataTable>
        <TableFoot>
          <span>
            Showing {rows.length} of {allDocs.length} · access is logged per user and per version
          </span>
          <ArrowLink as={Link} href="/admin/audit">
            Access log
          </ArrowLink>
        </TableFoot>
      </Card>

      <Row $gap="lg" $align="start" style={{ marginTop: 28 }}>
        <Fill $grow={999} $basis="420px">
          {/*
            This named one campaign's document and a fixed $21,000 held, on every
            deployment. It reports the real count of documents in review, and
            says so plainly when none is holding anything.
          */}
          {summary ? (
            inReview ? (
              <Notice
                tone="warning"
                title={`${inReview} document${inReview === 1 ? ' is' : 's are'} in review`}
              >
                A release stays held while the document supporting it is being assessed. Each is
                listed above with the campaign it belongs to.
              </Notice>
            ) : (
              <Notice tone="info" title="No document is holding a release">
                Nothing is awaiting assessment. Releases follow each campaign&rsquo;s schedule.
              </Notice>
            )
          ) : (
            <Notice tone="warning" title="One document is holding a release">
              A revised spend breakdown for Sphere of Kings was requested on 07 Dec. Tranche 3 of
              {' '}{money(21000)} stays held until it arrives and is reviewed.
            </Notice>
          )}
        </Fill>
        <Aside $basis="320px">
          <Stack $gap="sm">
            <Card $tone="violet" $pad="md">
              {error ? (
                <div style={{ marginBottom: 14 }}>
                  <Notice tone="danger" title="Not changed">
                    {error}
                  </Notice>
                </div>
              ) : null}
              <PanelHeading>Release is deliberate</PanelHeading>
              <Body $size="sm" style={{ marginTop: 10 }}>
                Uploading does not publish. An administrator releases a version to verified
                investors, and that act is recorded against the document.
              </Body>
            </Card>
            <Card $pad="md">
              <PanelHeading>Secure storage</PanelHeading>
              <Body $size="sm" style={{ marginTop: 10 }}>
                Document storage, virus scanning and signed-URL access are listed as outstanding
                integrations. This build models access control but does not enforce it.
              </Body>
            </Card>
          </Stack>
        </Aside>
      </Row>
    </AdminScreen>
  );
}
