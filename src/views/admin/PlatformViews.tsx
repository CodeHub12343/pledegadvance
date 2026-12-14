'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import styled from 'styled-components';
import { AdminScreen } from '@/components/portal/AdminScreen';
import { SectionLabel, SectionLabelTitle } from '@/components/portal/PortalShell';
import { CapitalColumnChart, VelocityChart } from '@/components/charts/Curves';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { ArrowLink, Button, ButtonLink } from '@/components/ui/Button';
import { Card, ListRow } from '@/components/ui/Card';
import {
  CheckboxRow,
  Field,
  FieldGrid,
  Hint,
  Input,
  SearchInput,
  Select,
} from '@/components/ui/Form';
import { Aside, Fill, Row, Rule, Stack } from '@/components/ui/Layout';
import { Metric, MetricRail } from '@/components/ui/Metric';
import { StackedBar } from '@/components/ui/Progress';
import { EmptyState, Notice, RiskNotice } from '@/components/ui/States';
import { DataTable, Table, TableFoot, Td, Th } from '@/components/ui/Table';
import { Pill, PillRow, Segmented, SegmentButton } from '@/components/ui/Tabs';
import {
  Body,
  Caption,
  FieldLabel,
  Figure,
  Mono,
  PanelHeading,
  Serif,
} from '@/components/ui/Typography';
import { platformTerms, riskCopy } from '@/data/platform';
import { capitalColumnLabels, capitalColumns } from '@/data/admin';
import type { AuditSummary, ReportSummary, SettingsSummary } from '@/server/admin-platform';
import { money } from '@/lib/format';

/* ------------------------------------------------------------------ */
/* Reports and analytics                                               */
/* ------------------------------------------------------------------ */

const reportPacks = [
  { name: 'Campaign performance', detail: 'Pledge progress, closure rates and category mix', ref: 'RPT-01' },
  { name: 'Funding activity', detail: 'Requested, approved, committed and deployed by period', ref: 'RPT-02' },
  { name: 'Investor participation', detail: 'Commitments, concentration and verification status', ref: 'RPT-03' },
  { name: 'Capital deployment', detail: 'Tranche releases, holds and reasons', ref: 'RPT-04' },
  { name: 'Repayment performance', detail: 'Collections against principal, shortfalls recorded', ref: 'RPT-05' },
  { name: 'Partnership acquisition', detail: 'Applications, qualification and decline reasons by track', ref: 'RPT-06' },
  { name: 'Platform activity', detail: 'Sign-ins, submissions and administrative actions', ref: 'RPT-07' },
];

export function AdminReportsView({ summary }: { summary?: ReportSummary } = {}) {
  const router = useRouter();
  const [period, setPeriod] = useState<'30d' | 'quarter' | 'year'>(summary?.period ?? 'quarter');
  const packs = summary?.packs ?? reportPacks.map((r) => ({ ...r, rows: 0 }));

  return (
    <AdminScreen
      active="Reports & analytics"
      crumbs={['Reports & analytics']}
      eyebrow="Reports and analytics"
      title={
        <>
          Seven packs, <Serif $tone="royal">one</Serif> set of definitions.
        </>
      }
      lede="Every report uses the same four capital states, so figures reconcile across packs. Nothing aggregates committed and repaid capital into a single total."
      widgetLabel="Report packs"
      widgetValue={String(packs.length)}
      widgetNote="downloadable, illustrative"
      actions={
        <Segmented role="tablist" aria-label="Reporting period">
          {(
            [
              { id: '30d', label: '30 days' },
              { id: 'quarter', label: 'Quarter' },
              { id: 'year', label: 'Year' },
            ] as const
          ).map((t) => (
            <SegmentButton
              key={t.id}
              type="button"
              role="tab"
              aria-selected={period === t.id}
              $active={period === t.id}
              onClick={() => {
                setPeriod(t.id);
                /* The figures are counted on the server, so the period is a request. */
                if (summary) router.push(`/admin/reports?period=${t.id}`);
              }}
            >
              {t.label}
            </SegmentButton>
          ))}
        </Segmented>
      }
    >
      <div style={{ marginTop: 28 }}>
        <MetricRail>
          <Metric
            label="Campaigns listed"
            value={summary ? String(summary.campaigns) : period === '30d' ? '6' : '24'}
            sub={summary ? 'Listed in this period' : 'Approved and public'}
          />
          <Metric
            label="Capital committed"
            value={money(summary ? summary.committed : period === '30d' ? 72000 : 322000)}
            sub="Signed commitments"
            tone="royal"
          />
          <Metric
            label="Capital deployed"
            value={money(summary ? summary.deployed : period === '30d' ? 31000 : 241500)}
            sub="Released against milestones"
            tone="gold"
          />
          <Metric
            label="Principal returned"
            value={money(summary ? summary.repaid : period === '30d' ? 19800 : 167400)}
            sub="From collections"
            tone="success"
          />
        </MetricRail>
      </div>

      <Row $gap="lg" $align="start" style={{ marginTop: 8 }}>
        <Fill $grow={999} $basis="540px">
          <SectionLabel>
            <SectionLabelTitle>Capital states over time</SectionLabelTitle>
            <Caption>Illustrative</Caption>
          </SectionLabel>
          <Card $pad="md">
            <CapitalColumnChart data={capitalColumns} labels={capitalColumnLabels} />
            <Hint>
              Committed and deployed are separate columns in every report. The gap is uncalled
              capital, not a shortfall.
            </Hint>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Pledge velocity across funded campaigns</SectionLabelTitle>
            <Caption>Illustrative</Caption>
          </SectionLabel>
          <Card $pad="md">
            <VelocityChart />
            <Hint>
              Deployment points are marked. The platform does not claim the spend caused the pledges
              that followed it.
            </Hint>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Category mix</SectionLabelTitle>
            <Caption>By capital committed</Caption>
          </SectionLabel>
          <Card $pad="md">
            <StackedBar
              height={16}
              showLegend
              segments={[
                { label: 'Tabletop', value: 48, color: '#2E1065' },
                { label: 'Hardware', value: 33, color: '#7C3AED' },
                { label: 'Design', value: 19, color: '#C9961B' },
              ]}
            />
          </Card>
        </Fill>

        <Aside $basis="330px">
          <SectionLabel>
            <SectionLabelTitle>Report packs</SectionLabelTitle>
          </SectionLabel>
          <Card $pad="md">
            {packs.map((r, i, arr) => (
              <ListRow key={r.ref} $last={i === arr.length - 1}>
                <span style={{ flex: '999 1 auto', minWidth: 0, fontSize: 14 }}>
                  {r.name}
                  <br />
                  <Caption>
                    {summary
                      ? `${r.rows} record${r.rows === 1 ? '' : 's'} · ${r.detail}`
                      : r.detail}
                  </Caption>
                </span>
                {summary ? (
                  /*
                   * No file is generated anywhere yet, so the row states what
                   * the pack covers instead of offering a download that would
                   * produce nothing.
                   */
                  <Caption>{r.rows ? 'Not generated' : 'No records'}</Caption>
                ) : (
                  <Button type="button" $variant="ghost" $size="sm">
                    CSV
                  </Button>
                )}
              </ListRow>
            ))}
            <Hint>
              Reports are generated from the same ledger the portals read, so a figure in a report
              can always be traced to its entries.
            </Hint>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Definitions</SectionLabelTitle>
          </SectionLabel>
          <Card $tone="midnight" $pad="md">
            <div>
              <ListRow $onDark>Committed — signed, including uncalled</ListRow>
              <ListRow $onDark>Deployed — released to a campaign</ListRow>
              <ListRow $onDark>Principal repaid — returned from collection</ListRow>
              <ListRow $onDark>Earnings — distributed per agreement</ListRow>
              <ListRow $onDark $last>Platform revenue — fees only, never investor capital</ListRow>
            </div>
          </Card>

          <div style={{ marginTop: 18 }}>
            <RiskNotice label="Illustrative data">{riskCopy.short}</RiskNotice>
          </div>
        </Aside>
      </Row>
    </AdminScreen>
  );
}

/* ------------------------------------------------------------------ */
/* Platform settings                                                   */
/* ------------------------------------------------------------------ */

const settingSections = ['Financial controls', 'Eligibility', 'Services', 'Integrations'] as const;

const Decisions = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: ${({ theme }) => theme.space[5]};
  margin-top: ${({ theme }) => theme.space[5]};

  > div {
    border-top: 2px solid ${({ theme }) => theme.color.warningSoft};
    padding-top: ${({ theme }) => theme.space[4]};
  }
`;

const openDecisions = [
  { q: 'Advance ceiling', state: `${platformTerms.advanceCeiling} discussed, not approved` },
  { q: 'Investor earnings band', state: `${platformTerms.earningsBand} in the latest blueprint` },
  { q: 'Deployment trigger', state: platformTerms.deploymentTrigger },
  { q: 'Target cycle', state: `${platformTerms.targetCycle}, subject to collections` },
  { q: 'Repayment waterfall', state: 'Principal, earnings, fees — per agreement' },
  { q: 'Raise target', state: `${platformTerms.fundraisingTarget} proposed` },
  { q: 'Eligibility gating', state: 'Awaiting counsel-approved criteria' },
];

/** One stored term by key, where the screen is showing real settings. */
function byKey(summary: SettingsSummary | undefined, key: string) {
  return summary?.rows.find((r) => r.key === key);
}

export function AdminSettingsView({ summary }: { summary?: SettingsSummary } = {}) {
  const router = useRouter();
  const [section, setSection] = useState<(typeof settingSections)[number]>('Financial controls');
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  /* The edited values, keyed by setting key; untouched terms are absent. */
  const [edits, setEdits] = useState<Record<string, string>>({});
  const value = (key: string, fallback: string) => edits[key] ?? byKey(summary, key)?.value ?? fallback;
  const set = (key: string, v: string) => setEdits((e) => ({ ...e, [key]: v }));

  /**
   * Saving writes the terms an administrator changed, and nothing else.
   *
   * These are defaults for new agreements. A signed agreement prevails over
   * anything recorded here, which is why saving deliberately does not touch a
   * campaign that has already been approved — and why the notice says so.
   */
  async function save() {
    if (pending || !summary) return;
    const values = Object.fromEntries(
      Object.entries(edits).filter(([k, v]) => v !== byKey(summary, k)?.value),
    );
    if (!Object.keys(values).length) {
      setError('Nothing has been changed yet.');
      return;
    }

    setPending(true);
    setError('');
    setSaved(false);
    const r = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ values }),
    }).catch(() => null);
    const b = await r?.json().catch(() => null);
    setPending(false);
    if (r?.ok) {
      setSaved(true);
      setEdits({});
      router.refresh();
    } else {
      setError(b?.error?.message ?? 'The settings were not saved.');
    }
  }

  return (
    <AdminScreen
      active="Platform settings"
      crumbs={['Platform settings', section]}
      eyebrow="Platform settings"
      title={
        <>
          Nothing financial is <Serif $tone="royal">hardcoded</Serif>.
        </>
      }
      lede="Ceilings, bands, triggers and cycles are configured here, with a change history. Seven commercial decisions remain open, and each is shown as a default rather than an approved value."
      widgetLabel="Open decisions"
      widgetValue={String(summary ? summary.pendingApproval : 7)}
      widgetNote="defaults, not approvals"
      actions={
        <ButtonLink as={Link} href="/admin/audit" $variant="secondary">
          Change history
        </ButtonLink>
      }
    >
      {saved ? (
        <div style={{ marginTop: 24 }}>
          <Notice tone="success" title="Settings saved">
            The change is recorded in the audit log with your account, the previous value and the
            time. Existing agreements are unaffected.
          </Notice>
        </div>
      ) : null}

      <SectionLabel>
        <SectionLabelTitle>{section}</SectionLabelTitle>
        <PillRow>
          {settingSections.map((s) => (
            <Pill
              key={s}
              type="button"
              $active={section === s}
              aria-pressed={section === s}
              onClick={() => setSection(s)}
            >
              {s}
            </Pill>
          ))}
        </PillRow>
      </SectionLabel>

      <Row $gap="lg" $align="start">
        <Fill $grow={999} $basis="520px">
          <Card $pad="lg">
            {section === 'Financial controls' ? (
              <>
                <PanelHeading>Financial controls</PanelHeading>
                <Caption>Defaults for new applications. Existing agreements are unaffected.</Caption>
                <FieldGrid style={{ marginTop: 22 }}>
                  <Field>
                    <FieldLabel htmlFor="ps-ceiling">Advance ceiling</FieldLabel>
                    <Input
                      id="ps-ceiling"
                      value={value('advanceCeiling', platformTerms.advanceCeiling)}
                      onChange={(e) => set('advanceCeiling', e.target.value)}
                      $emphasis
                    />
                    <Hint>Preliminary discussion figure, not an approved product limit.</Hint>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="ps-band">Investor earnings band</FieldLabel>
                    <Input
                      id="ps-band"
                      value={value('earningsBand', platformTerms.earningsBand)}
                      onChange={(e) => set('earningsBand', e.target.value)}
                      $emphasis
                    />
                    <Hint>A maximum structure. Never presented to investors as expected.</Hint>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="ps-trigger">Deployment trigger</FieldLabel>
                    <Input
                      id="ps-trigger"
                      value={value('deploymentTrigger', platformTerms.deploymentTrigger)}
                      onChange={(e) => set('deploymentTrigger', e.target.value)}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="ps-cycle">Target cycle</FieldLabel>
                    <Input
                      id="ps-cycle"
                      value={value('targetCycle', platformTerms.targetCycle)}
                      onChange={(e) => set('targetCycle', e.target.value)}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="ps-min">Minimum participation</FieldLabel>
                    <Input id="ps-min" defaultValue={money(5000)} />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="ps-waterfall">Settlement order</FieldLabel>
                    <Select id="ps-waterfall" defaultValue="pef">
                      <option value="pef">Principal, earnings, fees</option>
                      <option value="pfe">Principal, fees, earnings</option>
                    </Select>
                    <Hint>Per-agreement in practice; this is the default proposal.</Hint>
                  </Field>
                </FieldGrid>

                <div style={{ marginTop: 22 }}>
                  <Notice tone="warning" title="These are business context, not approved settings">
                    Each value here comes from a preliminary discussion or the investor blueprint.
                    None has been approved as a product term, and changing one does not alter any
                    signed agreement.
                  </Notice>
                </div>
              </>
            ) : null}

            {section === 'Eligibility' ? (
              <>
                <PanelHeading>Eligibility and access</PanelHeading>
                <Caption>Gating that will follow counsel-approved requirements</Caption>

                <div style={{ marginTop: 22 }}>
                  <CheckboxRow>
                    <input id="ps-verify" type="checkbox" defaultChecked />
                    <label htmlFor="ps-verify">
                      Require identity verification before an investor can commit capital.
                    </label>
                  </CheckboxRow>
                </div>
                <div style={{ marginTop: 14 }}>
                  <CheckboxRow>
                    <input id="ps-elig" type="checkbox" defaultChecked />
                    <label htmlFor="ps-elig">
                      Require an eligibility classification before a commitment is accepted.
                    </label>
                  </CheckboxRow>
                </div>
                <div style={{ marginTop: 14 }}>
                  <CheckboxRow>
                    <input id="ps-browse" type="checkbox" defaultChecked />
                    <label htmlFor="ps-browse">
                      Allow unverified investors to browse documented opportunities.
                    </label>
                  </CheckboxRow>
                </div>
                <div style={{ marginTop: 14 }}>
                  <CheckboxRow>
                    <input id="ps-docs" type="checkbox" defaultChecked />
                    <label htmlFor="ps-docs">
                      Restrict campaign documentation to verified investors only.
                    </label>
                  </CheckboxRow>
                </div>

                <Rule style={{ marginBlock: 24 }} />

                <FieldGrid>
                  <Field>
                    <FieldLabel htmlFor="ps-reverify">Re-verification interval</FieldLabel>
                    <Select id="ps-reverify" defaultValue="12">
                      <option value="12">Every 12 months</option>
                      <option value="24">Every 24 months</option>
                    </Select>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="ps-juris">Jurisdictions accepted</FieldLabel>
                    <Input id="ps-juris" defaultValue="US, UK, EU" />
                    <Hint>Subject to legal review before any launch.</Hint>
                  </Field>
                </FieldGrid>

                <div style={{ marginTop: 22 }}>
                  <Notice tone="danger" title="Not a statement of regulatory authorization">
                    Securities, broker-dealer, funding-portal and money-transmission questions
                    require legal review. These controls exist so the final workflow can follow
                    counsel-approved requirements, not to represent compliance.
                  </Notice>
                </div>
              </>
            ) : null}

            {section === 'Services' ? (
              <>
                <PanelHeading>Services</PanelHeading>
                <Caption>Third-party and premium creator services</Caption>
                <FieldGrid style={{ marginTop: 22 }}>
                  <Field>
                    <FieldLabel htmlFor="ps-srb-price">Shark Ready blueprint fee</FieldLabel>
                    <Input
                      id="ps-srb-price"
                      value={value('blueprintPrice', '$500')}
                      onChange={(e) => set('blueprintPrice', e.target.value)}
                      $emphasis
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="ps-srb-provider">Provider</FieldLabel>
                    <Input id="ps-srb-provider" defaultValue="Shark Ready via Rabbit Capital" />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="ps-srb-turn">Stated turnaround</FieldLabel>
                    <Input id="ps-srb-turn" defaultValue="7–10 business days" />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="ps-srb-mode">Administration</FieldLabel>
                    <Select id="ps-srb-mode" defaultValue="manual">
                      <option value="manual">Manual · recorded by an administrator</option>
                      <option value="api" disabled>
                        Provider API · not available
                      </option>
                    </Select>
                    <Hint>No provider integration exists, so manual is the only mode.</Hint>
                  </Field>
                </FieldGrid>

                <div style={{ marginTop: 22 }}>
                  <CheckboxRow>
                    <input id="ps-srb-required" type="checkbox" />
                    <label htmlFor="ps-srb-required">
                      Require a blueprint before a campaign can open for syndication.
                    </label>
                  </CheckboxRow>
                  <Hint>
                    Off by default. Requiring a paid third-party service to access financing is a
                    commercial decision that has not been made.
                  </Hint>
                </div>
              </>
            ) : null}

            {section === 'Integrations' ? (
              <>
                <PanelHeading>Integrations</PanelHeading>
                <Caption>What is connected, and what is not</Caption>
                <div style={{ marginTop: 20 }}>
                  {(summary
                    ? summary.integrations
                    : [
                        { name: 'Authentication and session management', state: 'Not connected' },
                        { name: 'Payment processing', state: 'Not connected' },
                        { name: 'Bank verification and payouts', state: 'Not connected' },
                        { name: 'Identity verification (KYC)', state: 'Not connected' },
                        { name: 'E-signature', state: 'Not connected' },
                        { name: 'Email and notification delivery', state: 'Not connected' },
                        { name: 'Document storage and scanning', state: 'Not connected' },
                      ]
                  ).map((i, idx, arr) => (
                    <ListRow key={i.name} $last={idx === arr.length - 1}>
                      <span style={{ flex: '999 1 auto', minWidth: 0, fontSize: 15 }}>{i.name}</span>
                      <Badge
                        $tone={
                          i.state === 'Connected'
                            ? 'success'
                            : i.state === 'Not connected'
                              ? 'neutral'
                              : /* Working, but not through a provider. */ 'warning'
                        }
                      >
                        {i.state}
                      </Badge>
                    </ListRow>
                  ))}
                </div>
                <Hint>
                  Each is documented as a backend contract rather than simulated. A fabricated
                  integration in a financial product is worse than an honest gap.
                </Hint>
              </>
            ) : null}

            <Row $gap="sm" style={{ marginTop: 28 }}>
              <Button
                type="button"
                $variant="primary"
                onClick={summary ? save : () => setSaved(true)}
                disabled={summary ? pending : false}
              >
                {pending ? 'Saving…' : 'Save settings'}
              </Button>
              <Button type="button" $variant="ghost">
                Discard
              </Button>
            </Row>
          </Card>
        </Fill>

        <Aside $basis="320px">
          <SectionLabel>
            <SectionLabelTitle>Open business decisions</SectionLabelTitle>
            <Badge $tone="gold">7</Badge>
          </SectionLabel>
          <Card $tone="warning" $pad="md">
            <Body $size="sm">
              Each of these is unresolved. They appear in the product as configurable defaults, never
              as promises.
            </Body>
            <Decisions>
              {(summary
                ? summary.rows
                    .filter((r) => !r.approved)
                    .map((r) => ({ q: r.label, state: `${r.value} — ${r.note}` }))
                : openDecisions
              ).map((d) => (
                <div key={d.q}>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{d.q}</div>
                  <Caption>{d.state}</Caption>
                </div>
              ))}
            </Decisions>
          </Card>
        </Aside>
      </Row>
    </AdminScreen>
  );
}

/* ------------------------------------------------------------------ */
/* Audit log                                                           */
/* ------------------------------------------------------------------ */

type Entry = {
  when: string;
  who: string;
  action: string;
  target: string;
  kind: 'Decision' | 'Release' | 'Setting' | 'Access' | 'Account';
  ref: string;
  tone: BadgeTone;
};

const audit: Entry[] = [
  { when: '11 Dec · 09:14', who: 'Operations', action: 'Released tranche 2', target: 'Sphere of Kings', kind: 'Release', ref: 'TRN-2049-DEP', tone: 'gold' },
  { when: '10 Dec · 16:42', who: 'Operations', action: 'Recorded collection', target: '[CAMPAIGN NAME]', kind: 'Release', ref: 'COL-3180-RCV', tone: 'gold' },
  { when: '10 Dec · 16:50', who: 'Operations', action: 'Executed distribution run', target: '[CAMPAIGN NAME]', kind: 'Release', ref: 'DST-3182-ERN', tone: 'gold' },
  { when: '09 Dec · 11:08', who: 'Investor A', action: 'Downloaded blueprint v2', target: 'Sphere of Kings', kind: 'Access', ref: 'DOC-4412', tone: 'neutral' },
  { when: '07 Dec · 14:20', who: 'Operations', action: 'Held tranche 3, requested document', target: 'Sphere of Kings', kind: 'Decision', ref: 'APP-1994', tone: 'danger' },
  { when: '05 Dec · 10:33', who: 'Operations', action: 'Changed earnings band default', target: 'Platform settings', kind: 'Setting', ref: 'SET-0118', tone: 'royal' },
  { when: '02 Dec · 09:55', who: 'Operations', action: 'Released tranche 1', target: 'Sphere of Kings', kind: 'Release', ref: 'TRN-2031-DEP', tone: 'gold' },
  { when: '26 Nov · 15:12', who: 'Operations', action: 'Approved application at $85,000', target: 'Sphere of Kings', kind: 'Decision', ref: 'APP-1994', tone: 'success' },
  { when: '20 Nov · 08:40', who: 'Operations', action: 'Marked investor verified', target: 'Investor A', kind: 'Account', ref: 'USR-1082', tone: 'warning' },
];

const auditFilters = ['All', 'Decision', 'Release', 'Setting', 'Access', 'Account'] as const;

export function AdminAuditView({ summary }: { summary?: AuditSummary } = {}) {
  const [filter, setFilter] = useState<(typeof auditFilters)[number]>('All');
  const [query, setQuery] = useState('');

  const all = summary?.rows ?? audit;
  const rows = all.filter(
    (e) =>
      (filter === 'All' || e.kind === filter) &&
      (!query.trim() ||
        e.ref.toLowerCase().includes(query.trim().toLowerCase()) ||
        e.target.toLowerCase().includes(query.trim().toLowerCase())),
  );

  return (
    <AdminScreen
      active="Audit logs"
      crumbs={['Audit logs']}
      eyebrow="Audit log"
      title={
        <>
          Who decided, when, and <Serif $tone="royal">why</Serif>.
        </>
      }
      lede="Every decision, release, setting change and document access is recorded with an account and a timestamp. Entries cannot be edited or removed."
      widgetLabel="Entries"
      widgetValue={String(all.length)}
      widgetNote={summary ? 'every recorded action' : 'last 30 days'}
      actions={
        summary ? (
          /* No export exists, so none is offered. */
          undefined
        ) : (
          <Button type="button" $variant="secondary">
          Export log
        </Button>
        )
      }
    >
      <div style={{ marginTop: 28 }}>
        <MetricRail>
          {summary ? (
            <>
              <Metric
                label="Review decisions"
                value={String(summary.decisions)}
                sub="Approvals, holds and declines"
                tone="royal"
              />
              <Metric
                label="Capital releases"
                value={String(summary.releases)}
                sub="Tranches, collections and runs"
                tone="gold"
              />
              <Metric
                label="Setting changes"
                value={String(summary.settings)}
                sub={summary.settings ? 'Platform defaults' : 'None changed'}
                tone="gold"
              />
              <Metric
                label="Document accesses"
                value={String(summary.accesses)}
                sub={summary.accesses ? 'Downloads recorded' : 'None recorded'}
              />
            </>
          ) : (
            <>
              <Metric label="Review decisions" value="2" sub="1 approval, 1 hold" tone="royal" />
              <Metric label="Capital releases" value="4" sub="Tranches and distributions" tone="gold" />
              <Metric label="Setting changes" value="1" sub="Earnings band default" tone="gold" />
              <Metric label="Document accesses" value="1" sub="By a verified investor" />
            </>
          )}
        </MetricRail>
      </div>

      <SectionLabel>
        <SectionLabelTitle>Log</SectionLabelTitle>
        <Row $gap="sm" $align="center">
          <SearchInput
            type="search"
            placeholder="Search reference or target"
            aria-label="Search audit log"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ maxWidth: 220 }}
          />
          <PillRow>
            {auditFilters.map((f) => (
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
            body="Clear the filter or the search to see the whole log."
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
            <DataTable labels={['When', 'Account', 'Action', 'Target', 'Reference', 'Kind']} min="880px">
              <Table>
                <thead>
                  <tr>
                    <Th>When</Th>
                    <Th>Account</Th>
                    <Th>Action</Th>
                    <Th>Target</Th>
                    <Th>Reference</Th>
                    <Th $align="right">Kind</Th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((e) => (
                    <tr key={e.when + e.ref}>
                      <Td $tone="muted">{e.when}</Td>
                      <Td $strong>{e.who}</Td>
                      <Td>{e.action}</Td>
                      <Td $tone="muted">{e.target}</Td>
                      <Td $mono $tone="muted">
                        <Mono>{e.ref}</Mono>
                      </Td>
                      <Td $align="right">
                        <Badge $tone={e.tone}>{e.kind}</Badge>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </DataTable>
            <TableFoot>
              <span>
                Showing {rows.length} of {audit.length} · append-only, illustrative
              </span>
              <ArrowLink as={Link} href="/admin/settings">
                Platform settings
              </ArrowLink>
            </TableFoot>
          </>
        )}
      </Card>

      <Row $gap="lg" $align="start" style={{ marginTop: 28 }}>
        <Fill $grow={999} $basis="420px">
          <Notice tone="info" title="Why a hold is logged with a reason">
            A held tranche affects a creator&rsquo;s cash flow and an investor&rsquo;s exposure. The
            reason is recorded so the decision can be reviewed later by someone who was not there.
          </Notice>
        </Fill>
        <Aside $basis="320px">
          <Stack $gap="sm">
            <Card $pad="md">
              <PanelHeading>Retention</PanelHeading>
              <div style={{ marginTop: 12 }}>
                <ListRow>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Decisions and releases</span>
                  <Caption>Indefinite</Caption>
                </ListRow>
                <ListRow>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Document access</span>
                  <Caption>24 months</Caption>
                </ListRow>
                <ListRow $last>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Sign-in events</span>
                  <Caption>12 months</Caption>
                </ListRow>
              </div>
              <Hint>Retention is a policy decision that has not been confirmed.</Hint>
            </Card>
            <Card $tone="midnight" $pad="md">
              <PanelHeading style={{ color: '#FFFFFF' }}>Append-only</PanelHeading>
              <Body $onDark $size="sm" style={{ marginTop: 10 }}>
                The log cannot be edited from any interface, including this one. A correction is a
                new entry that references the original.
              </Body>
            </Card>
          </Stack>
        </Aside>
      </Row>
    </AdminScreen>
  );
}
