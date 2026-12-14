'use client';

import Link from 'next/link';
import { useMemo, useState, type FormEvent } from 'react';
import {
  PortalLede,
  PortalShell,
  PortalTitle,
  SectionLabel,
  SectionLabelTitle,
} from '@/components/portal/PortalShell';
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
import { Aside, Fill, Row, Stack } from '@/components/ui/Layout';
import { Metric, MetricRail } from '@/components/ui/Metric';
import { EmptyState, Notice, RiskNotice } from '@/components/ui/States';
import { DataTable, PageButtons, Table, TableFoot, Td, Th } from '@/components/ui/Table';
import { Pill, PillRow } from '@/components/ui/Tabs';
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
import { investorNavigation } from '@/data/investor-nav';
import { riskCopy } from '@/data/platform';
import { useAccount } from '@/lib/account';
import { withActive } from '@/lib/nav';
import { money } from '@/lib/format';
import type {
  InvestorDoc,
  InvestorNote,
  TransactionSummary,
} from '@/server/records';

/* ------------------------------------------------------------------ */
/* Transactions                                                        */
/* ------------------------------------------------------------------ */

type Txn = {
  date: string;
  campaign: string;
  kind: 'Capital call' | 'Principal repayment' | 'Investor earnings' | 'Commitment';
  amount: string;
  ref: string;
  status: 'Settled' | 'Pending';
  tone: 'gold' | 'success' | 'royal' | 'danger';
};

const transactions: Txn[] = [
  { date: '10 Dec', campaign: '[CAMPAIGN NAME]', kind: 'Principal repayment', amount: '+$8,600', ref: 'RPY-3182-PRN', status: 'Settled', tone: 'success' },
  { date: '10 Dec', campaign: '[CAMPAIGN NAME]', kind: 'Investor earnings', amount: '+$640', ref: 'DST-3182-ERN', status: 'Settled', tone: 'gold' },
  { date: '09 Dec', campaign: 'Sphere of Kings', kind: 'Capital call', amount: '−$6,160', ref: 'CAL-3164-DEP', status: 'Settled', tone: 'danger' },
  { date: '05 Dec', campaign: '[CAMPAIGN NAME]', kind: 'Commitment', amount: '$12,000', ref: 'CMT-3158-IND', status: 'Pending', tone: 'royal' },
  { date: '02 Dec', campaign: 'Sphere of Kings', kind: 'Capital call', amount: '−$5,775', ref: 'CAL-3131-DEP', status: 'Settled', tone: 'danger' },
  { date: '28 Nov', campaign: '[CAMPAIGN NAME]', kind: 'Principal repayment', amount: '+$11,200', ref: 'RPY-3121-PRN', status: 'Settled', tone: 'success' },
  { date: '24 Nov', campaign: '[CAMPAIGN NAME]', kind: 'Investor earnings', amount: '+$980', ref: 'DST-3121-ERN', status: 'Settled', tone: 'gold' },
  { date: '21 Nov', campaign: 'Sphere of Kings', kind: 'Commitment', amount: '$20,000', ref: 'CMT-3098-IND', status: 'Pending', tone: 'royal' },
];

const txnFilters = ['All', 'Capital call', 'Principal repayment', 'Investor earnings', 'Commitment'] as const;
const PER_PAGE = 5;

export function TransactionsView({ summary }: { summary?: TransactionSummary } = {}) {
  const [filter, setFilter] = useState<(typeof txnFilters)[number]>('All');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const all = summary?.rows ?? transactions;
  const metrics = summary?.metrics;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter(
      (t) =>
        (filter === 'All' || t.kind === filter) &&
        (!q || t.campaign.toLowerCase().includes(q) || t.ref.toLowerCase().includes(q)),
    );
  }, [all, filter, query]);

  const pages = Math.max(Math.ceil(rows.length / PER_PAGE), 1);
  const current = Math.min(page, pages);
  const shown = rows.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  return (
    <PortalShell
      accountName="Investor"
      accountRole="Verified investor"
      accountColor="#C9961B"
      crumbs={['Investor portal', 'Transactions']}
      nav={withActive(investorNavigation, 'Transactions')}
      widget={
        <>
          <Caption $onDark>RECORDS</Caption>
          <div style={{ marginTop: 8 }}>
            <Figure $size="xl" $tone="onDark" $display>
              {transactions.length}
            </Figure>
          </div>
          <Caption $onDark>this year · all auditable</Caption>
        </>
      }
    >
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Eyebrow $tone="gold">Transactions</Eyebrow>
          <PortalTitle>
            Every movement, with a <Serif $tone="royal">reference</Serif>.
          </PortalTitle>
          <PortalLede>
            Calls, repayments, earnings and commitments as separate record types. Nothing here is
            editable, and every entry carries a reference you can quote.
          </PortalLede>
        </Fill>
        <Button type="button" $variant="secondary">
          Export CSV
        </Button>
      </Row>

      <div style={{ marginTop: 28 }}>
        <MetricRail>
          {metrics ? (
            metrics.map((m) => (
              <Metric key={m.label} label={m.label} value={m.value} sub={m.sub} tone={m.tone} />
            ))
          ) : (
            <>
              <Metric label="Calls this year" value={money(11935)} sub="2 calls" tone="gold" />
              <Metric label="Principal returned" value={money(19800)} sub="2 repayments" tone="success" />
              <Metric label="Earnings received" value={money(1620)} sub="2 distributions" tone="royal" />
              <Metric label="Pending commitments" value={money(32000)} sub="Awaiting signature" tone="danger" />
            </>
          )}
        </MetricRail>
      </div>

      <SectionLabel>
        <SectionLabelTitle>Record</SectionLabelTitle>
        <Row $gap="sm" $align="center">
          <SearchInput
            type="search"
            placeholder="Search reference"
            aria-label="Search transactions"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            style={{ maxWidth: 190 }}
          />
          <PillRow>
            {txnFilters.map((f) => (
              <Pill
                key={f}
                type="button"
                $active={filter === f}
                aria-pressed={filter === f}
                onClick={() => {
                  setFilter(f);
                  setPage(1);
                }}
              >
                {f}
              </Pill>
            ))}
          </PillRow>
        </Row>
      </SectionLabel>

      <Card $pad="md">
        {shown.length === 0 ? (
          <EmptyState
            title="No transactions match"
            body="Clear the filter or the search to see the full record."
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
            <DataTable labels={['Date', 'Campaign', 'Type', 'Reference', 'Amount', 'Status']} min="740px">
              <Table>
                <thead>
                  <tr>
                    <Th>Date</Th>
                    <Th>Campaign</Th>
                    <Th>Type</Th>
                    <Th>Reference</Th>
                    <Th $align="right">Amount</Th>
                    <Th $align="right">Status</Th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((t) => (
                    <tr key={t.ref}>
                      <Td $tone="muted">{t.date}</Td>
                      <Td $strong>{t.campaign}</Td>
                      <Td $tone="muted">{t.kind}</Td>
                      <Td $mono $tone="muted">
                        <Mono>{t.ref}</Mono>
                      </Td>
                      <Td $align="right" $numeric $tone={t.tone}>
                        {t.amount}
                      </Td>
                      <Td $align="right">
                        <Badge $tone={t.status === 'Settled' ? 'success' : 'warning'}>
                          {t.status}
                        </Badge>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </DataTable>
            <TableFoot>
              <span>
                Showing {shown.length} of {rows.length} · page {current} of {pages}
              </span>
              <PageButtons>
                <Button
                  type="button"
                  $variant="ghost"
                  $size="sm"
                  disabled={current === 1}
                  onClick={() => setPage(current - 1)}
                >
                  Previous
                </Button>
                <Caption>
                  {current} / {pages}
                </Caption>
                <Button
                  type="button"
                  $variant="ghost"
                  $size="sm"
                  disabled={current === pages}
                  onClick={() => setPage(current + 1)}
                >
                  Next
                </Button>
              </PageButtons>
            </TableFoot>
          </>
        )}
      </Card>

      <div style={{ marginTop: 24 }}>
        <Notice tone="info" title="Reference format">
          CAL calls, RPY principal repayments, DST earnings distributions, CMT commitments. The
          suffix names the capital state, so a reference alone tells you which of the four it
          touched.
        </Notice>
      </div>
    </PortalShell>
  );
}

/* ------------------------------------------------------------------ */
/* Documents                                                           */
/* ------------------------------------------------------------------ */

const investorDocs: { name: string; campaign: string; kind: string; ref: string; status: string; tone: BadgeTone }[] = [
  { name: 'Participation agreement', campaign: 'Sphere of Kings', kind: 'Agreement', ref: 'AGR-2211', status: 'Awaiting signature', tone: 'warning' },
  { name: 'Participation agreement', campaign: '[CAMPAIGN NAME]', kind: 'Agreement', ref: 'AGR-2186', status: 'Executed', tone: 'success' },
  { name: 'Shark Ready blueprint', campaign: 'Sphere of Kings', kind: 'Campaign evidence', ref: 'DOC-4412', status: 'Available', tone: 'success' },
  { name: 'Marketing plan · v3', campaign: 'Sphere of Kings', kind: 'Campaign evidence', ref: 'DOC-4418', status: 'Available', tone: 'success' },
  { name: 'Financial summary', campaign: 'Sphere of Kings', kind: 'Campaign evidence', ref: 'DOC-4457', status: 'In review', tone: 'warning' },
  { name: 'Settlement statement', campaign: '[CAMPAIGN NAME]', kind: 'Statement', ref: 'STM-1904', status: 'Available', tone: 'success' },
];

const docFilters = ['All', 'Agreement', 'Campaign evidence', 'Statement'] as const;

export function InvestorDocumentsView({ docs }: { docs?: InvestorDoc[] } = {}) {
  const [filter, setFilter] = useState<(typeof docFilters)[number]>('All');
  const all = docs ?? investorDocs;
  const rows = all.filter((d) => filter === 'All' || d.kind === filter);
  const awaiting = all.filter((d) => d.status === 'Awaiting signature');
  const unsigned = awaiting.length;

  return (
    <PortalShell
      accountName="Investor"
      accountRole="Verified investor"
      accountColor="#C9961B"
      crumbs={['Investor portal', 'Documents']}
      nav={withActive(investorNavigation, 'Documents')}
      widget={
        <>
          <Caption $onDark>DOCUMENTS</Caption>
          <div style={{ marginTop: 8 }}>
            <Figure $size="xl" $tone="onDark" $display>
              {all.length}
            </Figure>
          </div>
          <Caption $onDark>
            {unsigned === 0
              ? 'none awaiting your signature'
              : `${unsigned} awaiting your signature`}
          </Caption>
        </>
      }
    >
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Eyebrow $tone="gold">Documents</Eyebrow>
          <PortalTitle>
            Agreements, evidence and <Serif $tone="royal">statements</Serif>.
          </PortalTitle>
          <PortalLede>
            Campaign evidence is released by creators. Agreements and statements are issued by
            administration. Your access to each is logged.
          </PortalLede>
        </Fill>
        {!docs && (
          <Button type="button" $variant="secondary">
            Download all
          </Button>
        )}
      </Row>

      {awaiting.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <Notice
            tone="warning"
            title={
              awaiting.length === 1
                ? 'Participation agreement awaiting signature'
                : `${awaiting.length} participation agreements awaiting signature`
            }
            action={
              <ButtonLink as={Link} href="/investor/commitments" $variant="primary" $size="sm">
                Review {awaiting.length === 1 ? 'it' : 'them'}
              </ButtonLink>
            }
          >
            {awaiting.map((d) => `${d.campaign} · ${d.ref}`).join(', ')}. Nothing is binding until
            the agreement is signed, and an allocation lapses if the window closes.
          </Notice>
        </div>
      )}

      <SectionLabel>
        <SectionLabelTitle>All documents</SectionLabelTitle>
        <PillRow>
          {docFilters.map((f) => (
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
      </SectionLabel>

      <Card $pad="md">
        <DataTable labels={['Document', 'Campaign', 'Kind', 'Reference', 'Status']} min="760px">
          <Table>
            <thead>
              <tr>
                <Th>Document</Th>
                <Th>Campaign</Th>
                <Th>Kind</Th>
                <Th>Reference</Th>
                <Th $align="right">Status</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.ref}>
                  <Td $strong>
                    {'id' in d && d.id ? (
                      <a href={`/api/documents/${d.id}/file`} style={{ color: 'inherit' }}>
                        {d.name}
                      </a>
                    ) : (
                      d.name
                    )}
                  </Td>
                  <Td $tone="muted">{d.campaign}</Td>
                  <Td $tone="muted">{d.kind}</Td>
                  <Td $mono $tone="muted">
                    <Mono>{d.ref}</Mono>
                  </Td>
                  <Td $align="right">
                    <Badge $tone={d.tone}>{d.status}</Badge>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </DataTable>
        <TableFoot>
          <span>
            {docs
              ? 'Campaign evidence can be opened; access is logged. Agreements and statements have no file yet.'
              : 'Access is logged and visible to creators and administrators.'}
          </span>
          <ArrowLink as={Link} href="/investor/opportunities">
            Explore opportunities
          </ArrowLink>
        </TableFoot>
      </Card>

      <div style={{ marginTop: 28 }}>
        <RiskNotice label="Agreements govern">{riskCopy.configurable}</RiskNotice>
      </div>
    </PortalShell>
  );
}

/* ------------------------------------------------------------------ */
/* Notifications                                                       */
/* ------------------------------------------------------------------ */

const investorNotes: { when: string; title: string; body: string; kind: string; tone: BadgeTone; unread: boolean }[] = [
  { when: '2h ago', title: 'Signature due in 3 days', body: 'Sphere of Kings participation agreement AGR-2211 expires 14 Dec.', kind: 'Agreement', tone: 'danger', unread: true },
  { when: '10 Dec', title: 'Principal repayment received · $8,600', body: 'From collections. Reference RPY-3182-PRN.', kind: 'Repayment', tone: 'success', unread: true },
  { when: '10 Dec', title: 'Earnings distributed · $640', body: 'Recorded per the governing agreement. Reference DST-3182-ERN.', kind: 'Earnings', tone: 'gold', unread: true },
  { when: '09 Dec', title: 'Capital called · $6,160', body: 'Sphere of Kings tranche 2. Reference CAL-3164-DEP.', kind: 'Capital call', tone: 'royal', unread: true },
  { when: '07 Dec', title: 'A tranche was held', body: 'Sphere of Kings tranche 3 held pending a revised spend breakdown. Your capital is not called.', kind: 'Deployment', tone: 'warning', unread: false },
  { when: '05 Dec', title: 'New opportunity in Hardware', body: 'Documentation 75% complete. Closes in 18 days.', kind: 'Marketplace', tone: 'neutral', unread: false },
];

export function InvestorNotificationsView({ notes }: { notes?: InvestorNote[] } = {}) {
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [read, setRead] = useState<string[]>([]);
  const [marking, setMarking] = useState(false);
  const all = (notes ?? investorNotes).map((n) => ({
    ...n,
    unread: n.unread && !read.includes(n.title + n.when),
  }));
  const rows = all.filter((n) => !onlyUnread || n.unread);
  const unread = all.filter((n) => n.unread).length;

  return (
    <PortalShell
      accountName="Investor"
      accountRole="Verified investor"
      accountColor="#C9961B"
      crumbs={['Investor portal', 'Notifications']}
      nav={withActive(investorNavigation, 'Notifications')}
      widget={
        <>
          <Caption $onDark>UNREAD</Caption>
          <div style={{ marginTop: 8 }}>
            <Figure $size="xl" $display style={{ color: '#E8C77A' }}>
              {all.filter((n) => n.unread).length}
            </Figure>
          </div>
          <Caption $onDark>of {all.length} recorded</Caption>
        </>
      }
    >
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Eyebrow $tone="gold">Notifications</Eyebrow>
          <PortalTitle>
            {all.length === 0 ? (
              <>
                Nothing to <Serif $tone="royal">report</Serif> yet.
              </>
            ) : unread ? (
              <>
                {unread === 1 ? 'One notice is' : `${unread} notices are`}{' '}
                <Serif $tone="royal">unread</Serif>.
              </>
            ) : (
              <>
                All <Serif $tone="royal">read</Serif>. {all.length} on record.
              </>
            )}
          </PortalTitle>
          <PortalLede>
            {all.length === 0
              ? 'Capital movements, deployment controls and agreement deadlines arrive here. Nothing has happened on your account yet.'
              : 'Capital movements, deployment controls and agreement deadlines. Marketplace alerts are separate, and can be turned off.'}
          </PortalLede>
        </Fill>
        <Row $gap="sm">
          <Button type="button" $variant="ghost" onClick={() => setOnlyUnread(!onlyUnread)}>
            {onlyUnread ? 'Show all' : 'Unread only'}
          </Button>
          <Button
            type="button"
            $variant="secondary"
            disabled={marking || all.every((n) => !n.unread)}
            onClick={async () => {
              if (marking) return;
              setMarking(true);
              /*
               * The screen is updated from what the server confirms, not
               * before it: a badge that clears on click and comes back on
               * reload is worse than a slower one.
               */
              const r = await fetch('/api/notifications', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ all: true }),
              }).catch(() => null);
              if (r?.ok) setRead(all.map((n) => n.title + n.when));
              setMarking(false);
            }}
          >
            {marking ? 'Marking…' : 'Mark all read'}
          </Button>
        </Row>
      </Row>

      <SectionLabel>
        <SectionLabelTitle>Activity</SectionLabelTitle>
        <Caption>{rows.length} shown</Caption>
      </SectionLabel>

      <Card $pad="md">
        {rows.length === 0 ? (
          <EmptyState
            title="Nothing unread"
            body="You are up to date. Turn the filter off to see the full history."
            action={
              <Button type="button" $variant="secondary" $size="sm" onClick={() => setOnlyUnread(false)}>
                Show all
              </Button>
            }
          />
        ) : (
          rows.map((n, i) => (
            <ListRow key={n.title} $last={i === rows.length - 1}>
              <span style={{ flex: '0 0 86px' }}>
                <Caption>{n.when.toUpperCase()}</Caption>
              </span>
              <span style={{ flex: '999 1 auto', minWidth: 0 }}>
                <Row $gap="sm" $align="center">
                  <span style={{ fontSize: 15, fontWeight: 600 }}>{n.title}</span>
                  {n.unread ? <Badge $tone="danger">New</Badge> : null}
                </Row>
                <Body $size="sm" style={{ marginTop: 4 }}>
                  {n.body}
                </Body>
              </span>
              <Badge $tone={n.tone}>{n.kind}</Badge>
            </ListRow>
          ))
        )}
      </Card>

      <div style={{ marginTop: 24 }}>
        <Notice tone="info" title="Delivery is not yet connected">
          No email or messaging provider is configured in this build. Preferences are stored against
          your account for when delivery is enabled.
        </Notice>
      </div>
    </PortalShell>
  );
}

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

const investorSections = ['Profile', 'Verification', 'Notifications', 'Funding'] as const;

export function InvestorSettingsView() {
  const [section, setSection] = useState<(typeof investorSections)[number]>('Profile');
  const { user, state, setState, saveProfile } = useAccount();
  const saved = state.status === 'saved';

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    await saveProfile(new FormData(e.currentTarget), {
      name: 'name',
      org: 'organisation',
      email: 'email',
      country: 'country',
    });
  }

  return (
    <PortalShell
      accountName="Investor"
      accountRole="Verified investor"
      accountColor="#C9961B"
      crumbs={['Investor portal', 'Settings', section]}
      nav={withActive(investorNavigation, 'Settings')}
      widget={
        <>
          <Caption $onDark>ACCOUNT</Caption>
          <div style={{ color: '#FFFFFF', fontWeight: 600, fontSize: 15, marginTop: 6 }}>
            Verified investor
          </div>
          <Caption $onDark>Re-verification due 14 Mar 2027</Caption>
        </>
      }
    >
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Eyebrow $tone="gold">Account settings</Eyebrow>
          <PortalTitle>
            Your details, and what you are <Serif $tone="royal">eligible</Serif> for.
          </PortalTitle>
          <PortalLede>
            Eligibility gating is configurable and will follow counsel-approved requirements. Nothing
            here represents regulatory authorization.
          </PortalLede>
        </Fill>
        <Badge $tone="success">Verified</Badge>
      </Row>

      {saved ? (
        <div style={{ marginTop: 24 }}>
          <Notice tone="success" title="Settings saved">
            Changes apply immediately. Verification changes are reviewed by an administrator.
          </Notice>
        </div>
      ) : null}

      {state.status === 'error' ? (
        <div style={{ marginTop: 24 }}>
          <Notice tone="danger" title="That did not save">
            {state.message}
          </Notice>
        </div>
      ) : null}

      <SectionLabel>
        <SectionLabelTitle>{section}</SectionLabelTitle>
        <PillRow>
          {investorSections.map((s) => (
            <Pill
              key={s}
              type="button"
              $active={section === s}
              aria-pressed={section === s}
              onClick={() => {
                setSection(s);
                setState({ status: 'idle' });
              }}
            >
              {s}
            </Pill>
          ))}
        </PillRow>
      </SectionLabel>

      <Row $gap="lg" $align="start">
        <Fill $grow={999} $basis="500px">
          <Card $pad="lg">
            <form onSubmit={onSubmit}>
            {section === 'Profile' ? (
              <>
                <PanelHeading>Investor profile</PanelHeading>
                <Caption>Shown to creators and co-participants only</Caption>
                <FieldGrid style={{ marginTop: 22 }}>
                  <Field>
                    <FieldLabel htmlFor="iv-name">Display name</FieldLabel>
                    <Input id="iv-name" name="name" defaultValue={user?.name ?? ''} />
                    {state.fields?.name ? <Hint role="alert">{state.fields.name}</Hint> : null}
                    <Hint>Creators see this name against your participation.</Hint>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="iv-entity">Investing entity</FieldLabel>
                    <Input id="iv-entity" name="organisation" placeholder="Fund, company or individual" />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="iv-email">Email</FieldLabel>
                    <Input id="iv-email" name="email" type="email" defaultValue={user?.email ?? ''} />
                    {state.fields?.email ? <Hint role="alert">{state.fields.email}</Hint> : null}
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="iv-juris">Jurisdiction</FieldLabel>
                    <Select id="iv-juris" name="country" defaultValue="us">
                      <option value="us">United States</option>
                      <option value="uk">United Kingdom</option>
                      <option value="eu">European Union</option>
                    </Select>
                    <Hint>Jurisdiction affects eligibility and documentation.</Hint>
                  </Field>
                </FieldGrid>
              </>
            ) : null}

            {section === 'Verification' ? (
              <>
                <PanelHeading>Verification and eligibility</PanelHeading>
                <Caption>Required before any commitment</Caption>
                <div style={{ marginTop: 20 }}>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', fontSize: 15 }}>
                      Identity
                      <br />
                      <Caption>Verified 18 Nov 2026</Caption>
                    </span>
                    <Badge $tone="success">Current</Badge>
                  </ListRow>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', fontSize: 15 }}>
                      Address
                      <br />
                      <Caption>Verified 18 Nov 2026</Caption>
                    </span>
                    <Badge $tone="success">Current</Badge>
                  </ListRow>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', fontSize: 15 }}>
                      Eligibility classification
                      <br />
                      <Caption>Awaiting counsel-approved criteria</Caption>
                    </span>
                    <Badge $tone="warning">Pending</Badge>
                  </ListRow>
                  <ListRow $last>
                    <span style={{ flex: '999 1 auto', fontSize: 15 }}>
                      Re-verification
                      <br />
                      <Caption>Due 14 Mar 2027</Caption>
                    </span>
                    <Caption>Annual</Caption>
                  </ListRow>
                </div>
                <div style={{ marginTop: 20 }}>
                  <Notice tone="warning" title="Eligibility is gated, deliberately">
                    Participation requirements are administrator-configurable so the final workflow
                    can follow counsel-approved rules. Nothing in this build represents an approved
                    regulatory position.
                  </Notice>
                </div>
              </>
            ) : null}

            {section === 'Notifications' ? (
              <>
                <PanelHeading>Notification preferences</PanelHeading>
                <Caption>Capital events cannot be turned off</Caption>
                <div style={{ marginTop: 20 }}>
                  {[
                    { label: 'Capital calls', locked: true },
                    { label: 'Principal repayments', locked: true },
                    { label: 'Earnings distributions', locked: true },
                    { label: 'Agreement deadlines', locked: true },
                    { label: 'Tranches held or released', locked: false },
                    { label: 'New marketplace opportunities', locked: false },
                    { label: 'Creator messages', locked: false },
                  ].map((n, i, arr) => (
                    <ListRow key={n.label} $last={i === arr.length - 1}>
                      <span style={{ flex: '999 1 auto', minWidth: 0, fontSize: 15 }}>
                        {n.label}
                        {n.locked ? (
                          <>
                            <br />
                            <Caption>Required · affects your capital</Caption>
                          </>
                        ) : null}
                      </span>
                      <Select
                        defaultValue={n.locked ? 'both' : 'portal'}
                        disabled={n.locked}
                        aria-label={`Delivery for ${n.label}`}
                        style={{ maxWidth: 170 }}
                      >
                        <option value="both">Portal and email</option>
                        <option value="portal">Portal only</option>
                        <option value="off">Off</option>
                      </Select>
                    </ListRow>
                  ))}
                </div>
              </>
            ) : null}

            {section === 'Funding' ? (
              <>
                <PanelHeading>Funding source</PanelHeading>
                <Caption>Where called capital comes from, and repayments go</Caption>

                <div style={{ marginTop: 20 }}>
                  <Notice tone="warning" title="Banking details are collected outside this build">
                    No payment provider or bank verification is configured, so account details
                    cannot be entered here. An administrator collects and verifies them before the
                    first capital call.
                  </Notice>
                </div>

                <div style={{ marginTop: 22 }}>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Method</span>
                    <Caption>Bank transfer</Caption>
                  </ListRow>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Verified</span>
                    <Badge $tone="success">Yes · 20 Nov</Badge>
                  </ListRow>
                  <ListRow $last>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Currency</span>
                    <Caption>USD</Caption>
                  </ListRow>
                </div>

                <div style={{ marginTop: 22 }}>
                  <CheckboxRow>
                    <input id="iv-limit" type="checkbox" defaultChecked />
                    <label htmlFor="iv-limit">
                      Warn me when my committed capital in one category exceeds half my portfolio.
                    </label>
                  </CheckboxRow>
                </div>

                <ArrowLink as={Link} href="/contact" style={{ marginTop: 18 }}>
                  Request a change to funding details
                </ArrowLink>
              </>
            ) : null}

            <Row $gap="sm" style={{ marginTop: 28 }}>
              <Button type="submit" $variant="primary" disabled={state.status === 'saving'}>
                {state.status === 'saving' ? 'Saving…' : 'Save changes'}
              </Button>
              <Button type="reset" $variant="ghost" onClick={() => setState({ status: 'idle' })}>
                Discard
              </Button>
            </Row>
            </form>
          </Card>
        </Fill>

        <Aside $basis="300px">
          <Stack $gap="sm">
            <Card $tone="violet" $pad="md">
              <PanelHeading>Participation limits</PanelHeading>
              <div style={{ marginTop: 12 }}>
                <ListRow>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Minimum</span>
                  <Figure $size="sm">{money(5000)}</Figure>
                </ListRow>
                <ListRow $last>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Per-campaign cap</span>
                  <Caption>Set per campaign</Caption>
                </ListRow>
              </div>
              <Hint>Limits are administrator-configurable, not fixed platform values.</Hint>
            </Card>
            <Card $pad="md">
              <PanelHeading>Close your account</PanelHeading>
              <Body $size="sm" style={{ marginTop: 10 }}>
                An account with deployed capital outstanding cannot be closed until those positions
                settle.
              </Body>
              <Button type="button" $variant="secondary" $size="sm" style={{ marginTop: 14 }} disabled>
                Request closure
              </Button>
              <Hint>Unavailable while capital is deployed.</Hint>
            </Card>
          </Stack>
        </Aside>
      </Row>
    </PortalShell>
  );
}
