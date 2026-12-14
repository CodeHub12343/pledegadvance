'use client';

import Link from 'next/link';
import { useState } from 'react';
import styled from 'styled-components';
import { CapitalColumnChart } from '@/components/charts/Curves';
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
import { Hint } from '@/components/ui/Form';
import { Aside, Fill, Row, Stack } from '@/components/ui/Layout';
import { Metric, MetricRail } from '@/components/ui/Metric';
import { Legend, LegendItem, Swatch } from '@/components/ui/Progress';
import { EmptyState, Notice } from '@/components/ui/States';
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
import {
  adminMetrics,
  alerts,
  auditLog,
  capitalColumnLabels,
  capitalColumns,
  financialControls,
  queues,
  type QueueKey,
} from '@/data/admin';
import type { OverviewSummary } from '@/server/admin-platform';
import { adminNavigation } from '@/data/admin-nav';
import { withActive } from '@/lib/nav';
import { riskCopy } from '@/data/platform';

const ControlGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: ${({ theme }) => theme.space[4]};
  margin-top: ${({ theme }) => theme.space[4]};
`;

const Control = styled.div`
  border-top: 2px solid ${({ theme }) => theme.color.line};
  padding-top: ${({ theme }) => theme.space[3]};
`;

const queueOrder: QueueKey[] = ['campaigns', 'funding', 'partnerships', 'blueprints'];

export function AdminView({ summary }: { summary?: OverviewSummary } = {}) {
  const [queue, setQueue] = useState<QueueKey>('campaigns');
  const shown = summary?.queues ?? queues;
  const controlRows = summary ? summary.controls : financialControls;
  const auditRows = summary
    ? summary.recentAudit.map((a) => ({
        when: a.when,
        actor: a.who,
        action: a.target ? `${a.action} · ${a.target}` : a.action,
        ref: a.ref,
      }))
    : auditLog;
  const alertRows = summary ? summary.alerts : alerts;
  const active = shown[queue];

  return (
    <PortalShell
      accountName="Admin"
      accountRole="Platform administrator"
      accountColor="#2E1065"
      crumbs={['Administration', 'Overview']}
      nav={withActive(adminNavigation, 'Overview')}
      notifications={9}
      widget={
        <>
          <Caption $onDark>REVIEW QUEUE</Caption>
          <div style={{ marginTop: 8 }}>
            <Figure $size="xl" $tone="onDark" $display>
              25
            </Figure>
          </div>
          <Caption $onDark>items awaiting a decision</Caption>
          <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #332A50' }}>
            <Row $justify="between" $gap="sm">
              <Caption $onDark>Past target</Caption>
              <Badge $tone="danger">2</Badge>
            </Row>
          </div>
        </>
      }
    >
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Eyebrow $tone="royal">Operations</Eyebrow>
          <PortalTitle>
            {summary?.headline ?? 'Twenty-five items are waiting on an'}{' '}
            <Serif $tone="royal">administrator</Serif>.
          </PortalTitle>
          <PortalLede>
            {summary?.lede ??
              'Two campaign submissions are past the five-day review target, and one tranche is held pending a revised breakdown.'}
          </PortalLede>
        </Fill>
        <Row $gap="sm">
          <Button type="button" $variant="secondary">
            Export report
          </Button>
          <Button type="button" $variant="primary">
            Open review queue
          </Button>
        </Row>
      </Row>

      {/* ---------- METRICS ---------- */}
      <div style={{ marginTop: 28 }}>
        <MetricRail>
          {(summary ? summary.metrics : adminMetrics).map((m) => (
            <Metric key={m.label} {...m} />
          ))}
        </MetricRail>
        <Hint>
          Committed, deployed, outstanding principal and recorded earnings are distinct figures and
          are never summed. All values illustrative.
        </Hint>
      </div>

      <Row $gap="lg" $align="start" style={{ marginTop: 8 }}>
        <Fill $grow={999} $basis="560px">
          {/* ---------- QUEUES ---------- */}
          <SectionLabel>
            <SectionLabelTitle>Review queues</SectionLabelTitle>
            <Caption>{active.rows.length} items in this queue</Caption>
          </SectionLabel>

          <PillRow style={{ marginBottom: 18 }}>
            {queueOrder.map((k) => (
              <Pill
                key={k}
                type="button"
                $active={queue === k}
                aria-pressed={queue === k}
                onClick={() => setQueue(k)}
              >
                {shown[k].label}
              </Pill>
            ))}
          </PillRow>

          <Card $pad="md">
            <DataTable labels={[...active.columns, 'Action']} min="720px">
              <Table>
                <thead>
                  <tr>
                    {active.columns.map((c, i) => (
                      <Th key={c} $align={i === active.columns.length - 2 ? 'right' : 'left'}>
                        {c}
                      </Th>
                    ))}
                    <Th $align="right">Action</Th>
                  </tr>
                </thead>
                <tbody>
                  {active.rows.map((r) => (
                    <tr key={r.cells.join('-')}>
                      {r.cells.map((cell, i) => (
                        <Td
                          key={`${cell}-${i}`}
                          $strong={i === 0}
                          $numeric={cell.startsWith('$')}
                          $align={i === r.cells.length - 1 ? 'right' : 'left'}
                          $tone={i === 0 ? 'ink' : cell.startsWith('$') ? 'gold' : 'muted'}
                        >
                          {cell}
                        </Td>
                      ))}
                      <Td>
                        <Badge $tone={r.badge.tone}>{r.badge.text}</Badge>
                      </Td>
                      <Td $align="right">
                        <Button type="button" $variant="ghost" $size="sm">
                          Review
                        </Button>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </DataTable>
            <TableFoot>
              <span>Approve, decline or request more information · internal notes recorded</span>
              <ArrowLink as="button" type="button">
                Open the full queue
              </ArrowLink>
            </TableFoot>
          </Card>

          {/* ---------- CHART ---------- */}
          <SectionLabel>
            <SectionLabelTitle>Capital under administration</SectionLabelTitle>
            <Caption>MONTHLY · ILLUSTRATIVE</Caption>
          </SectionLabel>
          <Card $pad="md">
            <CapitalColumnChart data={capitalColumns} labels={capitalColumnLabels} />
            <Legend>
              <LegendItem>
                <Swatch $color="#D8CCF0" /> Committed
              </LegendItem>
              <LegendItem>
                <Swatch $color="#5B21B6" /> Deployed
              </LegendItem>
              <LegendItem>
                <Swatch $color="#C9961B" /> Earnings recorded
              </LegendItem>
            </Legend>
          </Card>

          {/* ---------- CONTROLS ---------- */}
          <SectionLabel>
            <SectionLabelTitle>Financial controls</SectionLabelTitle>
            <Badge $tone="warning">Configurable</Badge>
          </SectionLabel>
          <Card $pad="md">
            <Body $size="sm">{riskCopy.configurable}</Body>
            <ControlGrid>
              {controlRows.map((c) => (
                <Control key={c.label}>
                  <Caption>{c.label.toUpperCase()}</Caption>
                  <div style={{ marginTop: 6 }}>
                    <Figure $size="lg" $display>
                      {c.value}
                    </Figure>
                  </div>
                  <Caption>{c.note}</Caption>
                </Control>
              ))}
            </ControlGrid>
            <Row $gap="sm" style={{ marginTop: 22 }}>
              <ButtonLink as={Link} href="/admin/settings" $variant="primary" $size="sm">
                Edit settings
              </ButtonLink>
              <ButtonLink as={Link} href="/admin/audit" $variant="ghost" $size="sm">
                View change history
              </ButtonLink>
            </Row>
          </Card>

          {/* ---------- AUDIT ---------- */}
          <SectionLabel>
            <SectionLabelTitle>Audit log</SectionLabelTitle>
            <Caption>Every financial action is attributable</Caption>
          </SectionLabel>
          <Card $pad="md">
            <DataTable labels={['When', 'Actor', 'Action', 'Reference']} min="640px">
              <Table>
                <thead>
                  <tr>
                    <Th>When</Th>
                    <Th>Actor</Th>
                    <Th>Action</Th>
                    <Th $align="right">Reference</Th>
                  </tr>
                </thead>
                <tbody>
                  {auditRows.map((a) => (
                    <tr key={a.ref}>
                      <Td $numeric $tone="muted">
                        {a.when}
                      </Td>
                      <Td $mono>
                        <Mono>{a.actor}</Mono>
                      </Td>
                      <Td>{a.action}</Td>
                      <Td $align="right" $mono $tone="muted">
                        <Mono>{a.ref}</Mono>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </DataTable>
            {!auditRows.length && (
              <EmptyState
                title="Nothing recorded yet"
                body="Every administrative decision is written here as it is made."
              />
            )}
          </Card>
        </Fill>

        {/* ---------- RIGHT RAIL ---------- */}
        <Aside $basis="320px">
          <SectionLabel>
            <SectionLabelTitle>Operational alerts</SectionLabelTitle>
            {(() => {
              const urgent = alertRows.filter((a) => a.tone !== 'info').length;
              return (
                <Badge $tone={urgent ? 'danger' : 'success'}>
                  {urgent || 'None'}
                </Badge>
              );
            })()}
          </SectionLabel>
          <Stack $gap="sm">
            {alertRows.map((a) => (
              <Notice key={a.title} tone={a.tone} title={a.title}>
                {a.body}
              </Notice>
            ))}
          </Stack>

          <SectionLabel>
            <SectionLabelTitle>Platform activity</SectionLabelTitle>
            <Caption>Last 24 hours</Caption>
          </SectionLabel>
          <Card $pad="md">
            <ListRow>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>New registrations</span>
              <Figure $size="sm">6</Figure>
            </ListRow>
            <ListRow>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>Documents uploaded</span>
              <Figure $size="sm">11</Figure>
            </ListRow>
            <ListRow>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>Commitments signed</span>
              <Figure $size="sm" $tone="royal">
                2
              </Figure>
            </ListRow>
            <ListRow>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>Capital deployed</span>
              <Figure $size="sm" $tone="gold">
                $16,000
              </Figure>
            </ListRow>
            <ListRow $last>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>Distributions recorded</span>
              <Figure $size="sm" $tone="success">
                $9,240
              </Figure>
            </ListRow>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Verification</SectionLabelTitle>
            <Badge $tone="warning">16 pending</Badge>
          </SectionLabel>
          <Card $pad="md">
            <PanelHeading>Investor verification</PanelHeading>
            <Body $size="sm" style={{ marginTop: 10 }}>
              Unverified accounts cannot access documentation or commit capital. Eligibility gating
              is configurable and awaits counsel-approved requirements.
            </Body>
            <Button type="button" $variant="secondary" $block style={{ marginTop: 16 }}>
              Open verification queue
            </Button>
          </Card>
        </Aside>
      </Row>
    </PortalShell>
  );
}
