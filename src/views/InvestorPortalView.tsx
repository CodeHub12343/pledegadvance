'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import styled from 'styled-components';
import { RepaymentChart } from '@/components/charts/Curves';
import {
  PortalLede,
  PortalShell,
  PortalTitle,
  SectionLabel,
  SectionLabelTitle,
} from '@/components/portal/PortalShell';
import { Avatar, Badge } from '@/components/ui/Badge';
import { ArrowLink, Button, ButtonLink } from '@/components/ui/Button';
import { Card, ListRow } from '@/components/ui/Card';
import { InlineDrawer, Overlay } from '@/components/ui/Drawer';
import { CheckboxRow, Hint, Input, Select } from '@/components/ui/Form';
import { Aside, Fill, Row, Stack } from '@/components/ui/Layout';
import { Metric, MetricRail } from '@/components/ui/Metric';
import { Legend, LegendItem, StackedBar, Swatch } from '@/components/ui/Progress';
import { EmptyState, Notice, RiskNotice } from '@/components/ui/States';
import { DataTable, PageButtons, Table, TableFoot, Td, Th } from '@/components/ui/Table';
import { Segmented, SegmentButton } from '@/components/ui/Tabs';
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
import { campaigns } from '@/data/campaigns';
import {
  capitalStateStrip,
  distributions,
  investorMetrics,
  pendingDecisions,
  positions,
} from '@/data/investor';
import { investorNavigation } from '@/data/investor-nav';
import type { InvestorOverview, Position } from '@/server/investor';
import { withActive } from '@/lib/nav';
import { platformTerms, riskCopy, syndicateParticipants } from '@/data/platform';
import { money } from '@/lib/format';

const StateStrip = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  border: 1px solid ${({ theme }) => theme.color.line};
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.color.surface};
  overflow: hidden;
  margin-top: ${({ theme }) => theme.space[4]};
`;

const StateCell = styled.div`
  padding: ${({ theme }) => theme.space[5]};
  border-right: 1px solid ${({ theme }) => theme.color.lineSoft};
  border-bottom: 1px solid ${({ theme }) => theme.color.lineSoft};
  min-width: 0;
`;

const PAGE_SIZE = 3;

export function InvestorPortalView({
  overview,
  holdings,
}: { overview?: InvestorOverview; holdings?: Position[] } = {}) {
  const [tab, setTab] = useState<'active' | 'completed' | 'pending'>('active');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [committed, setCommitted] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const all = holdings ?? positions;
  const metrics = overview?.metrics ?? investorMetrics;
  const states = overview?.capitalStates ?? capitalStateStrip;
  const decisions = overview?.decisions ?? pendingDecisions;
  const people = overview ? overview.syndicate : syndicateParticipants;
  const payments = overview ? overview.recentDistributions : distributions;
  const verification =
    metrics.find((m) => m.label === 'Verification') ??
    ({ value: 'Current', sub: 'Re-verify by 14 Mar 2027' } as const);

  const rows = useMemo(() => all.filter((p) => p.group === tab), [tab, all]);
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const visible = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  /*
   * On a new deployment there is no campaign to illustrate the drawer with.
   * These sections demonstrate the commitment flow rather than reporting a
   * holding, so they name a campaign when there is one and stay generic when
   * there is not — they must not crash the whole overview.
   */
  const featured = campaigns[0];
  const featuredName = featured?.name ?? 'an open campaign';

  return (
    <PortalShell
      accountName="Investor"
      accountRole="Verified investor"
      accountColor="#C9961B"
      crumbs={['Investor portal', 'Overview']}
      nav={withActive(investorNavigation, 'Investor overview')}
      notifications={4}
      widget={
        <>
          <Caption $onDark>PORTFOLIO</Caption>
          <div style={{ marginTop: 8 }}>
            <Figure $size="xl" $tone="onDark" $display>
              {overview ? money(overview.committed) : '$186,000'}
            </Figure>
          </div>
          <Caption $onDark>
            committed across {overview ? overview.positions : 7} position
            {(overview ? overview.positions : 7) === 1 ? '' : 's'}
          </Caption>
          <div
            style={{
              marginTop: 14,
              paddingTop: 12,
              borderTop: '1px solid #332A50',
            }}
          >
            <Row $justify="between" $gap="sm">
              <Caption $onDark>Verification</Caption>
              <Badge $tone={verification.value === 'Current' ? 'success' : 'warning'}>
                {verification.value}
              </Badge>
            </Row>
            <Caption $onDark>{verification.sub}</Caption>
          </div>
        </>
      }
    >
      {/* ---------- HEADER ---------- */}
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Eyebrow $tone="gold">Investor overview</Eyebrow>
          <PortalTitle>
            {!overview ? (
              <>
                Three commitments need your <Serif $tone="royal">decision</Serif> this week.
              </>
            ) : decisions.length ? (
              <>
                {decisions.length} syndicate{decisions.length === 1 ? '' : 's'} open to your{' '}
                <Serif $tone="royal">decision</Serif>.
              </>
            ) : (
              <>
                {overview.positions} position{overview.positions === 1 ? '' : 's'} running,{' '}
                <Serif $tone="royal">nothing</Serif> awaiting you.
              </>
            )}
          </PortalTitle>
          <PortalLede>
            {overview && !decisions.length
              ? 'Every syndicate you could join is filled. Nothing is committed until you sign, and expressing interest creates no obligation.'
              : 'Nothing is committed until you sign, and expressing interest creates no obligation.'}
          </PortalLede>
        </Fill>
        <Row $gap="sm">
          <ButtonLink as={Link} href="/campaigns" $variant="secondary">
            Explore opportunities
          </ButtonLink>
          <Button type="button" $variant="primary" onClick={() => setOpen(true)}>
            Review a commitment
          </Button>
        </Row>
      </Row>

      <div style={{ marginTop: 28 }}>
        <MetricRail>
          {metrics.map((m) => (
            <Metric key={m.label} {...m} />
          ))}
        </MetricRail>
      </div>

      <Row $gap="lg" $align="start" style={{ marginTop: 8 }}>
        <Fill $grow={999} $basis="540px">
          {/* ---------- PORTFOLIO PANEL ---------- */}
          <SectionLabel>
            <SectionLabelTitle>Portfolio</SectionLabelTitle>
            <Caption>
              {overview ? '' : 'Illustrative · '}principal and earnings kept separate
            </Caption>
          </SectionLabel>
          <Card $tone="midnight" $pad="lg">
            <Row $justify="between" $align="end" $gap="lg">
              <div>
                <Caption $onDark>COMMITTED</Caption>
                <Figure $size="xxl" $display $tone="onDark">
                  {overview ? money(overview.committed) : '$186,000'}
                </Figure>
              </div>
              <div>
                <Caption $onDark>DEPLOYED</Caption>
                <Figure $size="xxl" $display $tone="onDark" style={{ color: '#E8C77A' }}>
                  {overview ? money(overview.deployed) : '$142,500'}
                </Figure>
              </div>
              <div>
                <Caption $onDark>PRINCIPAL REPAID</Caption>
                <Figure $size="xxl" $display $tone="onDark" style={{ color: '#7BD3AE' }}>
                  {overview ? money(overview.repaid) : '$96,400'}
                </Figure>
              </div>
            </Row>

            <div style={{ marginTop: 22 }}>
              <StackedBar
                onDark
                height={12}
                segments={[
                  { label: 'Deployed', value: 77, color: '#E8C77A' },
                  { label: 'Committed, not called', value: 23, color: '#7C3AED' },
                ]}
              />
              <Legend $onDark>
                <LegendItem>
                  <Swatch $color="#E8C77A" /> Deployed 77%
                </LegendItem>
                <LegendItem>
                  <Swatch $color="#7C3AED" /> Committed, not called 23%
                </LegendItem>
              </Legend>
            </div>

            <div style={{ marginTop: 28 }}>
              <Row $justify="between" $align="baseline" $gap="md">
                <Caption $onDark>PRINCIPAL REPAID VS INVESTOR EARNINGS · CUMULATIVE</Caption>
                <Row $gap="md">
                  <Caption $onDark>
                    <Swatch $color="#7BD3AE" $line /> Principal
                  </Caption>
                  <Caption $onDark>
                    <Swatch $color="#E8C77A" $line /> Earnings
                  </Caption>
                </Row>
              </Row>
              <div style={{ marginTop: 14 }}>
                <RepaymentChart />
              </div>
              <Caption $onDark>
                Two separate series, never summed into a single return figure.
              </Caption>
            </div>
          </Card>

          {/* ---------- CAPITAL STATES ---------- */}
          <SectionLabel>
            <SectionLabelTitle>Where your capital sits</SectionLabelTitle>
            <Caption>Four states, four meanings</Caption>
          </SectionLabel>
          <StateStrip>
            {states.map((s) => (
              <StateCell key={s.state}>
                <Caption>STATE {s.state}</Caption>
                <div style={{ marginTop: 8 }}>
                  <Figure $size="xl" $display $tone={s.tone}>
                    {s.value}
                  </Figure>
                </div>
                <div style={{ fontSize: 14, fontWeight: 600, marginTop: 2 }}>{s.label}</div>
                <Body $size="sm" style={{ marginTop: 6 }}>
                  {s.note}
                </Body>
              </StateCell>
            ))}
          </StateStrip>

          {/* ---------- POSITIONS ---------- */}
          <SectionLabel>
            <SectionLabelTitle>Positions</SectionLabelTitle>
            <Segmented role="tablist" aria-label="Position view">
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
                  aria-selected={tab === t.id}
                  $active={tab === t.id}
                  onClick={() => {
                    setTab(t.id);
                    setPage(1);
                  }}
                >
                  {t.label}
                </SegmentButton>
              ))}
            </Segmented>
          </SectionLabel>

          <Card $pad="md">
            {visible.length === 0 ? (
              <EmptyState
                title="No pending commitments"
                body="Expressions of interest you submit appear here with their review status until terms are issued."
                action={
                  <ButtonLink as={Link} href="/campaigns" $variant="primary" $size="sm">
                    Explore opportunities
                  </ButtonLink>
                }
              />
            ) : (
              <>
                <DataTable labels={['Campaign', 'Status', 'Committed', 'Deployed', 'Principal repaid', 'Earnings', 'Share']} min="760px">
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
                      {visible.map((p) => (
                        <tr key={`${p.campaign}-${p.share}`}>
                          <Td $strong>
                            {p.campaign}
                            <br />
                            <Caption>{p.category}</Caption>
                          </Td>
                          <Td>
                            <Badge
                              $tone={
                                p.status === 'Settled'
                                  ? 'neutral'
                                  : p.status === 'Repaying'
                                    ? 'success'
                                    : p.status === 'Deploying'
                                      ? 'royal'
                                      : 'warning'
                              }
                            >
                              {p.status}
                            </Badge>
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
                          <Td $align="right" $numeric $tone="gold" $strong>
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
                  <span className="tabular">
                    Showing {visible.length} of {rows.length} · page {current} of {pageCount}
                  </span>
                  <PageButtons>
                    <Button
                      type="button"
                      $variant="secondary"
                      $size="sm"
                      disabled={current === 1}
                      onClick={() => setPage(current - 1)}
                    >
                      Previous
                    </Button>
                    <Button
                      type="button"
                      $variant="secondary"
                      $size="sm"
                      disabled={current === pageCount}
                      onClick={() => setPage(current + 1)}
                    >
                      Next
                    </Button>
                  </PageButtons>
                </TableFoot>
              </>
            )}
          </Card>

          {/* ---------- COMMITMENT DRAWER, SHOWN IN PLACE ---------- */}
          <SectionLabel>
            <SectionLabelTitle>Making a commitment</SectionLabelTitle>
            <Caption>The drawer, drawn in place for review</Caption>
          </SectionLabel>
          <InlineDrawer>
            <Row $justify="between" $align="start" $gap="md">
              <div>
                <PanelHeading>Commit to {featuredName}</PanelHeading>
                <Caption>
                  {featured
                    ? `Syndicate ${Math.min(
                        100,
                        Math.round((featured.committed / (featured.capitalRequested || 1)) * 100),
                      )}% filled · closes in ${featured.daysToClose} days`
                    : 'Shown with no campaign selected'}
                </Caption>
              </div>
              <Badge $tone="success">Open</Badge>
            </Row>

            <div style={{ marginTop: 22 }}>
              <FieldLabel htmlFor="commit-amount">Participation amount</FieldLabel>
              <Input
                id="commit-amount"
                placeholder="Amount"
                defaultValue={overview ? '' : '$20,000'}
                $emphasis
              />
              <Hint>
                Minimum and maximum participation are configurable per campaign and per agreement.
              </Hint>
            </div>

            <div style={{ marginTop: 20 }}>
              <ListRow>
                <span style={{ flex: '999 1 auto' }}>Your share of the syndicate</span>
                <Figure $size="sm">38.5%</Figure>
              </ListRow>
              <ListRow>
                <span style={{ flex: '999 1 auto' }}>Deployment basis</span>
                <Figure $size="sm" $tone="muted">
                  {platformTerms.deploymentTrigger}
                </Figure>
              </ListRow>
              <ListRow>
                <span style={{ flex: '999 1 auto' }}>Earnings band</span>
                <Figure $size="sm" $tone="gold">
                  {platformTerms.earningsBand}
                </Figure>
              </ListRow>
              <ListRow $last>
                <span style={{ flex: '999 1 auto' }}>Target cycle</span>
                <Figure $size="sm" $tone="muted">
                  {platformTerms.targetCycle}
                </Figure>
              </ListRow>
            </div>

            <div style={{ marginTop: 20 }}>
              <CheckboxRow>
                <input
                  id="commit-risk"
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                />
                <label htmlFor="commit-risk">
                  I acknowledge that capital may be lost in whole or in part, that earnings are not
                  guaranteed, and that this participation is governed by a separate signed
                  agreement.
                </label>
              </CheckboxRow>
            </div>

            <Stack $gap="sm" style={{ marginTop: 22 }}>
              <Button
                type="button"
                $variant="primary"
                $size="lg"
                $block
                disabled={!agreed}
                onClick={() => setCommitted(true)}
              >
                {overview ? 'Commit' : 'Commit $20,000'}
              </Button>
              <Caption>
                Signature required. No capital moves until the agreement is executed and the
                administrator calls the tranche.
              </Caption>
            </Stack>

            {committed ? (
              <div style={{ marginTop: 18 }}>
                <Notice tone="success" title="Commitment recorded">
                  Your commitment is pending signature. You will be notified when the agreement is
                  issued and again when capital is first called.
                </Notice>
              </div>
            ) : null}
          </InlineDrawer>

          <div style={{ marginTop: 28 }}>
            <RiskNotice label="Investor risk disclosure">{riskCopy.investor}</RiskNotice>
          </div>
        </Fill>

        {/* ---------- RIGHT RAIL ---------- */}
        <Aside $basis="320px">
          <SectionLabel>
            <SectionLabelTitle>Decisions pending</SectionLabelTitle>
            <Badge $tone="warning">{decisions.length}</Badge>
          </SectionLabel>
          <Card $pad="md">
            {decisions.map((d, i, arr) => (
              <ListRow key={`${d.campaign}-${d.closes}`} $last={i === arr.length - 1}>
                <span style={{ flex: '999 1 auto', minWidth: 0 }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{d.campaign}</span>
                  <br />
                  <Caption>
                    Closes {d.closes} · {d.sought}
                  </Caption>
                </span>
                <Button type="button" $variant="ghost" $size="sm" onClick={() => setOpen(true)}>
                  Review
                </Button>
              </ListRow>
            ))}
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Syndicate you are in</SectionLabelTitle>
            <Caption>{overview ? (overview.syndicateName ?? 'None') : featuredName}</Caption>
          </SectionLabel>
          <Card $pad="md">
            {!people.length && (
              <EmptyState
                title="You are not in a syndicate yet"
                body="Express interest in a documented opportunity to take a position."
              />
            )}
            {people.map((p, i, arr) => (
              <ListRow key={p.label} $last={i === arr.length - 1}>
                <Avatar $bg={p.color} $size={26}>
                  {p.label.slice(-1)}
                </Avatar>
                <span style={{ flex: '999 1 auto', minWidth: 0, fontSize: 14 }}>
                  {('you' in p ? p.you : p.label === 'Investor A') ? 'You' : p.label}
                  <br />
                  <Caption>{p.when}</Caption>
                </span>
                <span style={{ textAlign: 'right' }}>
                  <Figure $size="sm">{money(p.amount)}</Figure>
                  <br />
                  <Caption>{p.share}%</Caption>
                </span>
              </ListRow>
            ))}
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Recent distributions</SectionLabelTitle>
            <ArrowLink as="button" type="button">
              Statements
            </ArrowLink>
          </SectionLabel>
          <Card $pad="md">
            {!payments.length && (
              <EmptyState
                title="No distributions yet"
                body="Principal and earnings appear here once a campaign collects and settles."
              />
            )}
            {payments.map((d, i, arr) => (
              <ListRow key={d.ref} $last={i === arr.length - 1}>
                <span style={{ flex: '999 1 auto', minWidth: 0 }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{d.kind}</span>
                  <br />
                  <Caption>
                    {d.date} · {d.campaign}
                  </Caption>
                  <br />
                  <Mono>{d.ref}</Mono>
                </span>
                <Figure $size="sm" $tone={d.tone}>
                  {d.amount}
                </Figure>
              </ListRow>
            ))}
            <Hint>
              A capital call is shown as a negative movement. It is deployment, not a loss.
            </Hint>
          </Card>

          <div style={{ marginTop: 20 }}>
            <Notice tone="info" title="Eligibility is gated">
              Participation requires a verified account and may be limited by counsel-approved
              eligibility requirements.
            </Notice>
          </div>
        </Aside>
      </Row>

      {/* ---------- COMMITMENT MODAL ---------- */}
      <Overlay
        open={open}
        onClose={() => setOpen(false)}
        title="Review commitment"
        variant="modal"
        footer={
          <Stack $gap="sm">
            <Button type="button" $variant="primary" $block onClick={() => setOpen(false)}>
              Continue to the agreement
            </Button>
            <Caption>
              The agreement sets the deployment schedule, repayment order and earnings calculation
              for this campaign.
            </Caption>
          </Stack>
        }
      >
        <Body $size="sm">
          You are reviewing a participation in <strong>{featuredName}</strong>. Nothing is binding
          until the agreement is signed.
        </Body>
        <div style={{ marginTop: 20 }}>
          <FieldLabel htmlFor="modal-amount">Participation amount</FieldLabel>
          <Input
            id="modal-amount"
            placeholder="Amount"
            defaultValue={overview ? '' : '$20,000'}
            $emphasis
          />
        </div>
        <div style={{ marginTop: 16 }}>
          <FieldLabel htmlFor="modal-funding">Funding preference</FieldLabel>
          <Select id="modal-funding" defaultValue="staged">
            <option value="staged">Staged against milestones</option>
            <option value="single">Single release on approval</option>
          </Select>
          <Hint>Subject to the deployment rules configured for this campaign.</Hint>
        </div>
      </Overlay>
    </PortalShell>
  );
}
