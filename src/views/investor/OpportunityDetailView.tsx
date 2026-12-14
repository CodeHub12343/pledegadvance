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
import { PledgePerformanceChart } from '@/components/charts/Curves';
import { statusTone } from '@/components/marketing/Shared';
import { Avatar, Badge } from '@/components/ui/Badge';
import { ArrowLink, Button, ButtonLink } from '@/components/ui/Button';
import { Card, ListRow, Picture } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/States';
import { Overlay } from '@/components/ui/Drawer';
import { CheckboxRow, Field, Hint, Input, Select } from '@/components/ui/Form';
import { Aside, Fill, Row, Rule, Stack } from '@/components/ui/Layout';
import { StackedBar } from '@/components/ui/Progress';
import { Notice, RiskNotice } from '@/components/ui/States';
import { DataTable, Table, Td, Th } from '@/components/ui/Table';
import { Segmented, SegmentButton } from '@/components/ui/Tabs';
import {
  Body,
  Caption,
  Eyebrow,
  FieldLabel,
  Figure,
  Mono,
  PanelHeading,
  SectionHeading,
  Serif,
} from '@/components/ui/Typography';
import type { Campaign } from '@/data/campaigns';
import { fundingPercent } from '@/data/campaigns';
import { investorNavigation } from '@/data/investor-nav';
import {
  platformTerms,
  riskCopy,
  syndicateParticipants,
  tranches,
} from '@/data/platform';
import type { OpportunityDocument, Syndicate } from '@/server/investor';
import { withActive } from '@/lib/nav';
import { money, percent } from '@/lib/format';

const Pull = styled.blockquote`
  margin: 0;
  font-family: var(--font-serif), 'Instrument Serif', Georgia, serif;
  font-style: italic;
  font-size: clamp(22px, 2.4vw, 30px);
  line-height: 1.25;
  color: ${({ theme }) => theme.color.ink};
  border-left: 3px solid ${({ theme }) => theme.color.gold600};
  padding-left: ${({ theme }) => theme.space[5]};
`;

const docs = [
  { name: 'Shark Ready Investor Blueprint', ref: 'DOC-4412', status: 'Available', size: '4.8 MB' },
  { name: 'Marketing plan · v3', ref: 'DOC-4418', status: 'Available', size: '2.4 MB' },
  { name: 'Financial summary', ref: 'DOC-4457', status: 'In review', size: '812 KB' },
  { name: 'Reward fulfilment plan', ref: 'DOC-4471', status: 'Not released', size: '—' },
];

export function OpportunityDetailView({
  campaign,
  syndicate,
  documents,
  interest = null,
}: {
  campaign: Campaign;
  syndicate?: Syndicate;
  documents?: OpportunityDocument[];
  interest?: { ref: string; amount: number; status: string } | null;
}) {
  const creator = campaign.creator ?? 'Campaign creator';
  const [tab, setTab] = useState<'plan' | 'performance' | 'risk'>('plan');
  const [open, setOpen] = useState(false);
  const [ack, setAck] = useState(false);
  const [recorded, setRecorded] = useState(interest);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [amount, setAmount] = useState('');

  const sought = syndicate?.sought ?? campaign.capitalRequested ?? 85000;
  /*
   * What the syndicate holds, counted from signed commitments — not the
   * campaign's own pledge total, which is a different thing entirely.
   */
  const already = syndicate?.committed ?? campaign.committed ?? 0;
  const remaining = Math.max(sought - already, 0);
  const rows = documents ?? docs;

  /** The share this indication would represent, if it were allocated in full. */
  const indicated = Number(amount.replace(/[^0-9.]/g, '')) || 0;
  const share = sought ? ((indicated || 10000) / sought) * 100 : 0;

  async function onExpress(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;

    setPending(true);
    setError(null);

    const form = new FormData(e.currentTarget);
    const res = await fetch('/api/investor/interest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        campaign: campaign.slug,
        amount: String(form.get('amount') ?? ''),
        availability: String(form.get('availability') ?? '7'),
        acknowledged: true,
      }),
    });
    const body = await res.json();
    setPending(false);

    if (!body.ok) {
      setError(
        body.error?.fields?.amount ?? body.error?.message ?? 'Your interest was not recorded.',
      );
      return;
    }

    setRecorded(body.data);
    setOpen(false);
  }

  return (
    <PortalShell
      accountName="Investor"
      accountRole="Verified investor"
      accountColor="#C9961B"
      crumbs={['Investor portal', 'Explore opportunities', campaign.name]}
      nav={withActive(investorNavigation, 'Explore opportunities')}
      widget={
        <>
          <Caption $onDark>SYNDICATE</Caption>
          <div style={{ marginTop: 8 }}>
            <Figure $size="xl" $display style={{ color: '#E8C77A' }}>
              {Math.round((already / sought) * 100)}%
            </Figure>
          </div>
          <Caption $onDark>{money(remaining)} remaining</Caption>
          <div style={{ marginTop: 12 }}>
            <StackedBar
              onDark
              segments={[
                { label: 'Committed', value: already, color: '#E8C77A' },
                { label: 'Open', value: remaining, color: '#332A50' },
              ]}
            />
          </div>
        </>
      }
    >
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Row $gap="sm" $align="center">
            <Badge $tone={statusTone(campaign.status)}>{campaign.status}</Badge>
            <Caption>{campaign.category}</Caption>
            <Caption>
              {campaign.closesLabel === 'Closed' ? 'Closed' : `${campaign.closesLabel} to close`}
            </Caption>
          </Row>
          <PortalTitle>{campaign.name}</PortalTitle>
          <PortalLede>{campaign.blurb}</PortalLede>
        </Fill>
        <Stack $gap="sm">
          <Button
            type="button"
            $variant="primary"
            onClick={() => setOpen(true)}
            disabled={Boolean(recorded) || syndicate?.status === 'Closed'}
          >
            {recorded
              ? 'Interest recorded'
              : syndicate?.status === 'Closed'
                ? 'Syndicate closed'
                : 'Express interest'}
          </Button>
          <ButtonLink as={Link} href={`/campaigns/${campaign.slug}`} $variant="ghost" $size="sm">
            Public listing
          </ButtonLink>
        </Stack>
      </Row>

      {recorded ? (
        <div style={{ marginTop: 24 }}>
          <Notice
            tone="success"
            title={
              recorded.ref
                ? `Interest recorded · ${recorded.ref} · ${money(recorded.amount)}`
                : 'Interest recorded'
            }
          >
            Your indication of interest is logged. It is not a binding commitment: an administrator
            will send the participation terms for this campaign, and nothing is committed until the
            agreement is signed.
          </Notice>
        </div>
      ) : null}

      <div style={{ marginTop: 26 }}>
        <Picture
          $ratio="16 / 9"
          $tint={campaign.tint}
          $fg={campaign.tintText}
          $minHeight="220px"
          style={{ borderRadius: 10 }}
          src={campaign.photo}
          alt={campaign.photoAlt}
        >
          {campaign.photoLabel}
        </Picture>
      </div>

      <Row $gap="lg" $align="start" style={{ marginTop: 28 }}>
        <Fill $grow={999} $basis="540px">
          <Pull>
            &ldquo;{campaign.quote ??
              'We are nine days from close with the audience we need and no cash left to reach it.'}&rdquo;
          </Pull>
          <Caption style={{ display: 'block', marginTop: 12 }}>
            {creator.toUpperCase()} · CAMPAIGN CREATOR
          </Caption>

          <SectionLabel>
            <SectionLabelTitle>Capital requirement</SectionLabelTitle>
            <Figure $size="sm" $tone="gold">
              {money(sought)} sought
            </Figure>
          </SectionLabel>
          <Card $pad="md">
            <Row $gap="lg" $wrap>
              <Fill $basis="150px">
                <Caption>CAPITAL SOUGHT</Caption>
                <Figure $size="xxl" $display>
                  {money(sought)}
                </Figure>
                <Caption>Marketing spend only</Caption>
              </Fill>
              <Fill $basis="150px">
                <Caption>ALREADY COMMITTED</Caption>
                <Figure $size="xxl" $display $tone="royal">
                  {money(already)}
                </Figure>
                <Caption>{syndicateParticipants.length} participants</Caption>
              </Fill>
              <Fill $basis="150px">
                <Caption>OPEN TO YOU</Caption>
                <Figure $size="xxl" $display $tone="gold">
                  {money(remaining)}
                </Figure>
                <Caption>Minimum {money(5000)}</Caption>
              </Fill>
            </Row>
            <Rule style={{ marginBlock: 20 }} />
            <StackedBar
              height={14}
              showLegend
              segments={[
                { label: 'Paid acquisition', value: 54, color: '#2E1065' },
                { label: 'Agency & creative', value: 28, color: '#7C3AED' },
                { label: 'Influencer & PR', value: 18, color: '#C9961B' },
              ]}
            />
            <Hint>
              Allocation from the creator&rsquo;s approved marketing plan. Capital is released
              against milestones, not paid out in advance.
            </Hint>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Assessment</SectionLabelTitle>
            <Segmented role="tablist" aria-label="Assessment view">
              {(
                [
                  { id: 'plan', label: 'Marketing plan' },
                  { id: 'performance', label: 'Performance' },
                  { id: 'risk', label: 'Risk' },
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
            {tab === 'plan' ? (
              <>
                <PanelHeading>What the capital buys</PanelHeading>
                <Body $size="sm" style={{ marginTop: 10 }}>
                  Three phases: a launch burst already funded by the creator, a paid scale-up
                  against creative that has proven conversion, and a closing-week push combining
                  influencer coverage with retargeting.
                </Body>
                <div style={{ marginTop: 18 }}>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Target audience</span>
                    <Caption>Strategy board game buyers, 25–45</Caption>
                  </ListRow>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Primary markets</span>
                    <Caption>US, UK, DE, CA</Caption>
                  </ListRow>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Average pledge</span>
                    <Figure $size="sm">$84</Figure>
                  </ListRow>
                  <ListRow $last>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Backers to date</span>
                    <Figure $size="sm">4,076</Figure>
                  </ListRow>
                </div>
              </>
            ) : null}

            {tab === 'performance' ? (
              <>
                <PanelHeading>Pledge performance</PanelHeading>
                <div style={{ marginTop: 16 }}>
                  <PledgePerformanceChart />
                </div>
                <Hint>
                  Illustrative. Past campaign performance is not an indicator of collection, and the
                  flatline after day 12 is the problem the capital addresses, not evidence it will
                  be solved.
                </Hint>
                <div style={{ marginTop: 18 }}>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Pledged to date</span>
                    <Figure $size="sm">{money(campaign.pledged)}</Figure>
                  </ListRow>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Funding goal</span>
                    <Figure $size="sm">{money(campaign.goal)}</Figure>
                  </ListRow>
                  <ListRow $last>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Progress</span>
                    <Figure $size="sm" $tone="success">
                      {fundingPercent(campaign)}% of goal
                    </Figure>
                  </ListRow>
                </div>
              </>
            ) : null}

            {tab === 'risk' ? (
              <>
                <PanelHeading>Risk register</PanelHeading>
                <div style={{ marginTop: 14 }}>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', minWidth: 0, fontSize: 14 }}>
                      Collection risk
                      <br />
                      <Caption>Pledges may not convert to collected funds in full.</Caption>
                    </span>
                    <Badge $tone="warning">Material</Badge>
                  </ListRow>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', minWidth: 0, fontSize: 14 }}>
                      Fulfilment risk
                      <br />
                      <Caption>Manufacturing or shipping delay affecting settlement timing.</Caption>
                    </span>
                    <Badge $tone="warning">Material</Badge>
                  </ListRow>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', minWidth: 0, fontSize: 14 }}>
                      Marketing efficiency
                      <br />
                      <Caption>Spend may not produce the pledge response in the plan.</Caption>
                    </span>
                    <Badge $tone="danger">High</Badge>
                  </ListRow>
                  <ListRow $last>
                    <span style={{ flex: '999 1 auto', minWidth: 0, fontSize: 14 }}>
                      Creator delivery record
                      <br />
                      <Caption>Two prior campaigns delivered, both late.</Caption>
                    </span>
                    <Badge $tone="warning">Noted</Badge>
                  </ListRow>
                </div>
                <div style={{ marginTop: 18 }}>
                  <RiskNotice label="Risk">{riskCopy.investor}</RiskNotice>
                </div>
              </>
            ) : null}
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Documentation</SectionLabelTitle>
            <Caption>Released versions only</Caption>
          </SectionLabel>
          <Card $pad="md">
            {rows.length === 0 ? (
              <EmptyState
                title="No documentation filed yet"
                body="The creator has not uploaded documentation for this campaign. Nothing is available to read, and nothing is withheld."
              />
            ) : (
            <DataTable labels={['Document', 'Reference', 'Size', 'Status']} min="620px">
              <Table>
                <thead>
                  <tr>
                    <Th>Document</Th>
                    <Th>Reference</Th>
                    <Th $align="right">Size</Th>
                    <Th $align="right">Status</Th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((d) => (
                    <tr key={d.ref}>
                      <Td $strong>{d.name}</Td>
                      <Td $mono $tone="muted">
                        <Mono>{d.ref}</Mono>
                      </Td>
                      <Td $align="right" $numeric $tone="muted">
                        {d.size}
                      </Td>
                      <Td $align="right">
                        <Badge
                          $tone={
                            d.status === 'Available'
                              ? 'success'
                              : d.status === 'In review'
                                ? 'warning'
                                : 'neutral'
                          }
                        >
                          {d.status}
                        </Badge>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </DataTable>
            )}
            <Hint>Document access is logged and visible to the creator and administrators.</Hint>
          </Card>
        </Fill>

        <Aside $basis="330px">
          <SectionLabel>
            <SectionLabelTitle>Creator</SectionLabelTitle>
          </SectionLabel>
          <Card $pad="md">
            <Row $gap="sm" $align="center">
              <Avatar $bg="#2E1065" $size={44} aria-hidden="true">
                {creator.slice(0, 1)}
              </Avatar>
              <span>
                <span style={{ fontSize: 16, fontWeight: 600 }}>{creator}</span>
                <br />
                <Caption>Verified · 2 prior campaigns delivered</Caption>
              </span>
            </Row>
            <div style={{ marginTop: 16 }}>
              <ListRow>
                <span style={{ flex: '999 1 auto', fontSize: 14 }}>Identity</span>
                <Badge $tone="success">Verified</Badge>
              </ListRow>
              <ListRow $last>
                <span style={{ flex: '999 1 auto', fontSize: 14 }}>Prior delivery</span>
                <Caption>2 of 2, both late</Caption>
              </ListRow>
            </div>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Proposed participation</SectionLabelTitle>
          </SectionLabel>
          <Card $tone="midnight" $pad="md">
            <Caption $onDark>INDICATIVE TERMS</Caption>
            <div style={{ marginTop: 14 }}>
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
              <ListRow $onDark>
                <span style={{ flex: '999 1 auto', fontSize: 14 }}>Deployment</span>
                <Caption $onDark>Staged, 3 tranches</Caption>
              </ListRow>
              <ListRow $onDark $last>
                <span style={{ flex: '999 1 auto', fontSize: 14 }}>Settlement</span>
                <Caption $onDark>Principal before earnings</Caption>
              </ListRow>
            </div>
            <Caption $onDark>
              Indicative and configurable per campaign. Nothing is binding until the agreement is
              signed, and no return is guaranteed.
            </Caption>
            <Button
              type="button"
              $variant="gold"
              $block
              style={{ marginTop: 18 }}
              onClick={() => setOpen(true)}
              disabled={Boolean(recorded) || syndicate?.status === 'Closed'}
            >
              {recorded
                ? 'Interest recorded'
                : syndicate?.status === 'Closed'
                  ? 'Syndicate closed'
                  : 'Express interest'}
            </Button>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Other participants</SectionLabelTitle>
          </SectionLabel>
          <Card $pad="md">
            {syndicateParticipants.map((p, i, arr) => (
              <ListRow key={p.label} $last={i === arr.length - 1}>
                <span style={{ flex: '999 1 auto', minWidth: 0, fontSize: 14 }}>
                  {p.label}
                  <br />
                  <Caption>{p.when}</Caption>
                </span>
                <span style={{ textAlign: 'right' }}>
                  <Figure $size="sm">{money(p.amount)}</Figure>
                  <br />
                  <Caption>{percent(p.share)}</Caption>
                </span>
              </ListRow>
            ))}
            <ArrowLink as={Link} href="/investor/syndication" style={{ marginTop: 14 }}>
              How syndication works
            </ArrowLink>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Deployment schedule</SectionLabelTitle>
          </SectionLabel>
          <Card $pad="md">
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
                <Badge $tone={t.status === 'Released' ? 'success' : 'warning'}>{t.status}</Badge>
              </ListRow>
            ))}
          </Card>
        </Aside>
      </Row>

      <Overlay
        open={open}
        onClose={() => setOpen(false)}
        title="Express interest"
        footer={
          <Stack $gap="sm">
            <Button
              type="submit"
              form="express-interest"
              $variant="primary"
              $block
              disabled={!ack || pending}
            >
              {pending ? 'Recording…' : 'Record my interest'}
            </Button>
            <Caption>Not binding. Signature required before any commitment.</Caption>
          </Stack>
        }
      >
        <SectionHeading style={{ fontSize: 24 }}>{campaign.name}</SectionHeading>
        <Caption>
          {money(remaining)} of {money(sought)} still open
        </Caption>

        <form id="express-interest" onSubmit={onExpress}>
          <div style={{ marginTop: 22 }}>
            <Field>
              <FieldLabel htmlFor="ei-amount">Indicative participation</FieldLabel>
              <Input
                id="ei-amount"
                name="amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="$10,000"
                $emphasis
              />
              <Hint>Minimum {money(5000)}. Indicative only — not a capital call.</Hint>
              {error ? <Hint role="alert">{error}</Hint> : null}
            </Field>
          </div>

          <div style={{ marginTop: 18 }}>
            <Field>
              <FieldLabel htmlFor="ei-timing">Capital availability</FieldLabel>
              <Select id="ei-timing" name="availability" defaultValue="7">
                <option value="immediate">Available immediately</option>
                <option value="7">Within 7 days of a call</option>
                <option value="14">Within 14 days of a call</option>
              </Select>
            </Field>
          </div>
        </form>

        <Rule style={{ marginBlock: 22 }} />

        <div>
          <Caption>WHAT YOU ARE INDICATING</Caption>
          <div style={{ marginTop: 10 }}>
            <ListRow>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>Share of syndicate</span>
              <Figure $size="sm">
                {sought ? `~${share.toFixed(1)}%` : '—'}
              </Figure>
            </ListRow>
            <ListRow>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>Earnings band</span>
              <Figure $size="sm" $tone="gold">
                {platformTerms.earningsBand}
              </Figure>
            </ListRow>
            <ListRow $last>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>Settlement order</span>
              <Caption>Principal, then earnings</Caption>
            </ListRow>
          </div>
        </div>

        <div style={{ marginTop: 20 }}>
          <CheckboxRow>
            <input
              id="ei-risk"
              type="checkbox"
              checked={ack}
              onChange={(e) => setAck(e.target.checked)}
            />
            <label htmlFor="ei-risk">
              I understand capital is at risk, that no return is guaranteed, that this indication is
              not binding, and that participation terms are settled in a signed agreement.
            </label>
          </CheckboxRow>
        </div>
      </Overlay>
    </PortalShell>
  );
}
