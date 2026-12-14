'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import styled from 'styled-components';
import {
  PortalLede,
  PortalShell,
  PortalTitle,
  SectionLabel,
  SectionLabelTitle,
} from '@/components/portal/PortalShell';
import { statusTone } from '@/components/marketing/Shared';
import { Badge } from '@/components/ui/Badge';
import { ArrowLink, Button, ButtonLink } from '@/components/ui/Button';
import { Card, ListRow, Picture } from '@/components/ui/Card';
import { SearchInput } from '@/components/ui/Form';
import { Aside, Fill, Row, Stack } from '@/components/ui/Layout';
import { Metric, MetricRail } from '@/components/ui/Metric';
import { ProgressMeter } from '@/components/ui/Progress';
import { EmptyState } from '@/components/ui/States';
import { DataTable, Table, TableFoot, Td, Th } from '@/components/ui/Table';
import { Pill, PillRow } from '@/components/ui/Tabs';
import { Body, Caption, Eyebrow, Figure, PanelHeading, Serif } from '@/components/ui/Typography';
import { campaigns as designCampaigns, fundingPercent } from '@/data/campaigns';
import type { CreatorCampaign } from '@/server/creator';
import { creatorNavigation } from '@/data/creator-nav';
import { withActive } from '@/lib/nav';
import { money } from '@/lib/format';

const CardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
  gap: ${({ theme }) => theme.space[5]};
  margin-top: ${({ theme }) => theme.space[4]};
`;

const CampaignTile = styled(Card)`
  display: flex;
  flex-direction: column;
`;

/** Design fallback, used only when no page passes the creator's own records. */
const designMine: CreatorCampaign[] = designCampaigns
  .slice(0, 3)
  .map((c) => ({ ...c, draft: false, submittedAt: null }));

const filters = ['All', 'Live', 'In review', 'Draft'] as const;

export function MyCampaignsView({
  campaigns: mine = designMine,
  metrics,
}: {
  campaigns?: CreatorCampaign[];
  metrics?: { label: string; value: string; sub: string }[];
} = {}) {
  const [filter, setFilter] = useState<(typeof filters)[number]>('All');
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return mine.filter((c) => {
      const inFilter =
        filter === 'All' ||
        (filter === 'Live' && !c.draft && c.status === 'Syndication open') ||
        (filter === 'In review' && !c.draft && c.status === 'In review') ||
        (filter === 'Draft' && c.draft);
      return inFilter && (!q || c.name.toLowerCase().includes(q));
    });
  }, [mine, filter, query]);

  const needing = mine.filter((c) => c.draft || c.status === 'In review').length;
  const rail =
    metrics ??
    [
      { label: 'Total pledged', value: money(mine.reduce((n, c) => n + c.pledged, 0)), sub: `Across ${mine.length} campaign${mine.length === 1 ? '' : 's'}` },
    ];

  return (
    <PortalShell
      accountName="Creator"
      accountRole="Campaign creator"
      crumbs={['Creator portal', 'My campaigns']}
      nav={withActive(creatorNavigation, 'My campaigns')}
      widget={
        <>
          <Caption $onDark>CAMPAIGNS</Caption>
          <div style={{ marginTop: 8 }}>
            <Figure $size="xl" $tone="onDark" $display>
              {mine.length}
            </Figure>
          </div>
          <Caption $onDark>1 live · 1 in review · 1 funded</Caption>
        </>
      }
    >
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Eyebrow $tone="royal">My campaigns</Eyebrow>
          <PortalTitle>
            {mine.length} campaign{mine.length === 1 ? '' : 's'},{' '}
            <Serif $tone="royal">{needing}</Serif> need{needing === 1 ? 's' : ''} you.
          </PortalTitle>
          <PortalLede>
            {needing
              ? 'Drafts and campaigns under review are waiting on you. The rest are progressing without input.'
              : 'Nothing is waiting on you. Every campaign is progressing without input.'}
          </PortalLede>
        </Fill>
        <ButtonLink as={Link} href="/creator/campaigns/new" $variant="primary">
          Add campaign
        </ButtonLink>
      </Row>

      <div style={{ marginTop: 28 }}>
        <MetricRail>
          {rail.map((m, i) => (
            <Metric
              key={m.label}
              label={m.label}
              value={m.value}
              sub={m.sub}
              tone={(['ink', 'royal', 'gold', 'success'] as const)[i] ?? 'ink'}
            />
          ))}
        </MetricRail>
      </div>

      <SectionLabel>
        <SectionLabelTitle>Campaign portfolio</SectionLabelTitle>
        <Row $gap="sm" $align="center">
          <SearchInput
            type="search"
            placeholder="Search"
            aria-label="Search campaigns"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ maxWidth: 180 }}
          />
          <PillRow>
            {filters.map((f) => (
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

      {rows.length === 0 ? (
        <Card $pad="sm">
          <EmptyState
            title="No campaigns match"
            body="Clear the filter, or add a campaign to start a financing application."
            action={
              <Row $gap="sm" $justify="center">
                <Button type="button" $variant="secondary" onClick={() => setFilter('All')}>
                  Clear filter
                </Button>
                <ButtonLink as={Link} href="/creator/campaigns/new" $variant="primary">
                  Add campaign
                </ButtonLink>
              </Row>
            }
          />
        </Card>
      ) : (
        <CardGrid>
          {rows.map((c) => (
            <CampaignTile key={c.slug} $pad="md">
              <Row $justify="between" $align="center" $gap="sm">
                <Badge $tone={statusTone(c.status)}>{c.status}</Badge>
                <Caption>{c.category}</Caption>
              </Row>
              <Picture
                $ratio="16 / 9"
                $tint={c.tint}
                $fg={c.tintText}
                src={c.photo}
                alt={c.photoAlt}
                style={{ borderRadius: 8, marginTop: 14 }}
              >
                {c.photoLabel}
              </Picture>
              <PanelHeading style={{ marginTop: 16 }}>{c.name}</PanelHeading>
              <Caption>
                {c.closesLabel === 'Closed' ? 'Campaign closed' : `${c.closesLabel} to close`}
              </Caption>
              <div style={{ marginTop: 16 }}>
                <ProgressMeter
                  value={fundingPercent(c)}
                  caption={money(c.pledged)}
                  rightCaption={`${fundingPercent(c)}% of goal`}
                />
              </div>
              <div style={{ marginTop: 14 }}>
                <ListRow>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Capital requested</span>
                  <Figure $size="sm" $tone={c.capitalRequested ? 'gold' : 'muted'}>
                    {c.capitalRequested ? money(c.capitalRequested) : '—'}
                  </Figure>
                </ListRow>
                <ListRow $last>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Committed</span>
                  <Figure $size="sm">{c.committed ? money(c.committed) : '—'}</Figure>
                </ListRow>
              </div>
              <Row $gap="sm" style={{ marginTop: 18 }}>
                <ButtonLink as={Link} href="/creator/applications" $variant="secondary" $size="sm">
                  Manage
                </ButtonLink>
                <ButtonLink
                  as={Link}
                  href={`/campaigns/${c.slug}`}
                  $variant="ghost"
                  $size="sm"
                >
                  Public listing
                </ButtonLink>
              </Row>
            </CampaignTile>
          ))}
        </CardGrid>
      )}

      <SectionLabel>
        <SectionLabelTitle>All campaigns, in one table</SectionLabelTitle>
        <Caption>For scanning</Caption>
      </SectionLabel>
      <Card $pad="md">
        <DataTable labels={['Campaign', 'Status', 'Pledged', 'Goal', 'Requested', 'Committed', 'Closes']} min="760px">
          <Table>
            <thead>
              <tr>
                <Th>Campaign</Th>
                <Th>Status</Th>
                <Th $align="right">Pledged</Th>
                <Th $align="right">Goal</Th>
                <Th $align="right">Requested</Th>
                <Th $align="right">Committed</Th>
                <Th $align="right">Closes</Th>
              </tr>
            </thead>
            <tbody>
              {mine.map((c) => (
                <tr key={c.slug}>
                  <Td $strong>
                    <Link href={`/campaigns/${c.slug}`}>{c.name}</Link>
                  </Td>
                  <Td>
                    <Badge $tone={statusTone(c.status)}>{c.status}</Badge>
                  </Td>
                  <Td $align="right" $numeric>
                    {money(c.pledged)}
                  </Td>
                  <Td $align="right" $numeric $tone="muted">
                    {money(c.goal)}
                  </Td>
                  <Td $align="right" $numeric $tone="gold">
                    {c.capitalRequested ? money(c.capitalRequested) : '—'}
                  </Td>
                  <Td $align="right" $numeric>
                    {c.committed ? money(c.committed) : '—'}
                  </Td>
                  <Td $align="right" $numeric $tone="muted">
                    {c.closesLabel}
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </DataTable>
        <TableFoot>
          <span>Illustrative data · figures are not platform transactions</span>
          <ArrowLink as={Link} href="/creator/funding">
            See funding activity
          </ArrowLink>
        </TableFoot>
      </Card>

      <Row $gap="lg" $align="start" style={{ marginTop: 32 }}>
        <Fill $grow={1} $basis="320px">
          <Card $tone="violet" $pad="md">
            <PanelHeading>Before a campaign can be listed</PanelHeading>
            <div style={{ marginTop: 12 }}>
              <ListRow>Campaign record complete, with the Kickstarter link</ListRow>
              <ListRow>Marketing plan uploaded</ListRow>
              <ListRow>Financial summary uploaded</ListRow>
              <ListRow $last>Administrative review passed</ListRow>
            </div>
          </Card>
        </Fill>
        <Aside $basis="320px">
          <Stack $gap="sm">
            <Card $pad="md">
              <PanelHeading>Add another campaign</PanelHeading>
              <Body $size="sm" style={{ marginTop: 10 }}>
                Each campaign is financed separately, under its own agreement. Nothing carries over
                except your verified account.
              </Body>
              <ButtonLink
                as={Link}
                href="/creator/campaigns/new"
                $variant="primary"
                $block
                style={{ marginTop: 16 }}
              >
                Start a campaign record
              </ButtonLink>
            </Card>
          </Stack>
        </Aside>
      </Row>
    </PortalShell>
  );
}
