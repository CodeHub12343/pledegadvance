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
import { Hint, SearchInput, Select } from '@/components/ui/Form';
import { Aside, Fill, Row, Stack } from '@/components/ui/Layout';
import { Metric, MetricRail } from '@/components/ui/Metric';
import { ProgressMeter } from '@/components/ui/Progress';
import { EmptyState, RiskNotice } from '@/components/ui/States';
import { DataTable, Table, TableFoot, Td, Th } from '@/components/ui/Table';
import { Pill, PillRow, Segmented, SegmentButton } from '@/components/ui/Tabs';
import {
  Body,
  Caption,
  Eyebrow,
  Figure,
  PanelHeading,
  Serif,
} from '@/components/ui/Typography';
import { campaignFilters, campaigns, fundingPercent } from '@/data/campaigns';
import { investorNavigation } from '@/data/investor-nav';
import { platformTerms, riskCopy } from '@/data/platform';
import type { OpportunityListing } from '@/server/investor';
import { withActive } from '@/lib/nav';
import { money } from '@/lib/format';
import { orDesign } from '@/lib/mode';

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
  gap: ${({ theme }) => theme.space[5]};
  margin-top: ${({ theme }) => theme.space[4]};
`;

/** Documentation completeness, illustrative, per campaign slug. */
const docScore: Record<string, number> = {};
campaigns.forEach((c, i) => {
  docScore[c.slug] = [100, 75, 100, 50, 75, 25][i] ?? 50;
});

export function OpportunitiesView({
  listings,
}: { listings?: OpportunityListing[] } = {}) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'closing' | 'sought' | 'documented'>('closing');
  const [layout, setLayout] = useState<'cards' | 'table'>('cards');

  /*
   * An investor on a platform with nothing listed used to be shown the
   * illustrative campaigns — six names, their figures and their deadlines — as
   * though they were open for participation.
   */
  const source = orDesign(
    listings?.map((l) => l.campaign),
    campaigns,
  );

  /** Documentation completeness, from released documents where we have them. */
  const scores = useMemo(() => {
    if (!listings?.length) return docScore;
    return Object.fromEntries(listings.map((l) => [l.campaign.slug, l.documented]));
  }, [listings]);

  const syndicates = useMemo(
    () => new Map((listings ?? []).map((l) => [l.campaign.slug, l.syndicate])),
    [listings],
  );

  const open = listings
    ? listings.filter((l) => l.syndicate.status === 'Open' && l.syndicate.sought > 0).length
    : 9;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = source.filter(
      (c) =>
        (category === 'All' || c.category === category) &&
        (!q || c.name.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)),
    );
    return [...list].sort((a, b) => {
      if (sort === 'sought') return (b.capitalRequested ?? 0) - (a.capitalRequested ?? 0);
      if (sort === 'documented') return (scores[b.slug] ?? 0) - (scores[a.slug] ?? 0);
      return fundingPercent(b) - fundingPercent(a);
    });
  }, [category, query, sort, source, scores]);

  return (
    <PortalShell
      accountName="Investor"
      accountRole="Verified investor"
      accountColor="#C9961B"
      crumbs={['Investor portal', 'Explore opportunities']}
      nav={withActive(investorNavigation, 'Explore opportunities')}
      widget={
        <>
          <Caption $onDark>OPEN TO PARTICIPATION</Caption>
          <div style={{ marginTop: 8 }}>
            <Figure $size="xl" $display style={{ color: '#E8C77A' }}>
              {open}
            </Figure>
          </div>
          <Caption $onDark>
            {listings ? `of ${listings.length} listed` : '2 close within 7 days'}
          </Caption>
        </>
      }
    >
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Eyebrow $tone="gold">Opportunity marketplace</Eyebrow>
          <PortalTitle>
            {listings ? (
              <>
                {open} open for <Serif $tone="royal">participation</Serif>.
              </>
            ) : (
              <>
                Nine open. Two close <Serif $tone="royal">this week</Serif>.
              </>
            )}
          </PortalTitle>
          <PortalLede>
            Every listing here has passed administrative review. Documentation completeness is shown
            on each, because thin documentation is a risk in itself.
          </PortalLede>
        </Fill>
        <ButtonLink as={Link} href="/investor/commitments" $variant="secondary">
          My commitments
        </ButtonLink>
      </Row>

      <div style={{ marginTop: 28 }}>
        <MetricRail>
          <Metric label="Open opportunities" value="9" sub="Across 5 categories" />
          <Metric
            label="Capital sought"
            value={money(source.reduce((n, c) => n + (c.capitalRequested ?? 0), 0))}
            sub={listings ? 'Across open campaigns' : 'Aggregate, illustrative'}
            tone="royal"
          />
          <Metric label="Fully documented" value="4" sub="Complete evidence set" tone="gold" />
          <Metric label="Closing in 7 days" value="2" sub="Decision window" tone="danger" />
        </MetricRail>
      </div>

      <SectionLabel>
        <SectionLabelTitle>Filter and sort</SectionLabelTitle>
        <Segmented role="tablist" aria-label="Layout">
          {(
            [
              { id: 'cards', label: 'Cards' },
              { id: 'table', label: 'Table' },
            ] as const
          ).map((t) => (
            <SegmentButton
              key={t.id}
              type="button"
              role="tab"
              aria-selected={layout === t.id}
              $active={layout === t.id}
              onClick={() => setLayout(t.id)}
            >
              {t.label}
            </SegmentButton>
          ))}
        </Segmented>
      </SectionLabel>

      <Card $pad="md">
        <Row $gap="sm" $align="center" $wrap>
          <SearchInput
            type="search"
            placeholder="Search campaigns"
            aria-label="Search opportunities"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ maxWidth: 240 }}
          />
          <PillRow>
            {campaignFilters.map((f) => (
              <Pill
                key={f}
                type="button"
                $active={category === f}
                aria-pressed={category === f}
                onClick={() => setCategory(f)}
              >
                {f}
              </Pill>
            ))}
          </PillRow>
          <Select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            aria-label="Sort opportunities"
            style={{ maxWidth: 220 }}
          >
            <option value="closing">Sort: funding progress</option>
            <option value="sought">Sort: capital sought</option>
            <option value="documented">Sort: documentation</option>
          </Select>
        </Row>
        <Hint>
          Filters are descriptive, not a recommendation. Nothing here ranks opportunities by
          expected return, because no return is projected.
        </Hint>
      </Card>

      {rows.length === 0 ? (
        <div style={{ marginTop: 24 }}>
          <Card $pad="sm">
            <EmptyState
              title="No opportunities match"
              body="Clear the filters, or widen the category to see everything currently open."
              action={
                <Button
                  type="button"
                  $variant="secondary"
                  onClick={() => {
                    setCategory('All');
                    setQuery('');
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          </Card>
        </div>
      ) : layout === 'cards' ? (
        <Grid>
          {rows.map((c) => (
            <Card key={c.slug} $pad="md" $interactive>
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
              <Caption>{c.closesLabel === 'Closed' ? 'Closed' : `${c.closesLabel} to close`}</Caption>

              <div style={{ marginTop: 16 }}>
                <ProgressMeter
                  value={fundingPercent(c)}
                  caption={money(c.pledged)}
                  rightCaption={`${fundingPercent(c)}% of goal`}
                />
              </div>

              <div style={{ marginTop: 14 }}>
                <ListRow>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Capital sought</span>
                  <Figure $size="sm" $tone="gold">
                    {c.capitalRequested ? money(c.capitalRequested) : '—'}
                  </Figure>
                </ListRow>
                <ListRow>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Already committed</span>
                  <Figure $size="sm">{c.committed ? money(c.committed) : money(0)}</Figure>
                </ListRow>
                <ListRow $last>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Documentation</span>
                  <Badge
                    $tone={
                      (scores[c.slug] ?? 0) === 100
                        ? 'success'
                        : (scores[c.slug] ?? 0) >= 75
                          ? 'warning'
                          : 'danger'
                    }
                  >
                    {(scores[c.slug] ?? 0)}% complete
                  </Badge>
                </ListRow>
              </div>

              <Row $gap="sm" style={{ marginTop: 18 }}>
                <ButtonLink
                  as={Link}
                  href={`/investor/opportunities/${c.slug}`}
                  $variant="primary"
                  $size="sm"
                >
                  Review
                </ButtonLink>
                <ButtonLink as={Link} href={`/campaigns/${c.slug}`} $variant="ghost" $size="sm">
                  Public listing
                </ButtonLink>
              </Row>
            </Card>
          ))}
        </Grid>
      ) : (
        <div style={{ marginTop: 24 }}>
          <Card $pad="md">
            <DataTable labels={['Campaign', 'Category', 'Status', 'Pledged', 'Sought', 'Committed', 'Docs', 'Closes']} min="820px">
              <Table>
                <thead>
                  <tr>
                    <Th>Campaign</Th>
                    <Th>Category</Th>
                    <Th>Status</Th>
                    <Th $align="right">Pledged</Th>
                    <Th $align="right">Sought</Th>
                    <Th $align="right">Committed</Th>
                    <Th $align="right">Docs</Th>
                    <Th $align="right">Closes</Th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((c) => (
                    <tr key={c.slug}>
                      <Td $strong>
                        <Link href={`/investor/opportunities/${c.slug}`}>{c.name}</Link>
                      </Td>
                      <Td $tone="muted">{c.category}</Td>
                      <Td>
                        <Badge $tone={statusTone(c.status)}>{c.status}</Badge>
                      </Td>
                      <Td $align="right" $numeric>
                        {money(c.pledged)}
                      </Td>
                      <Td $align="right" $numeric $tone="gold">
                        {c.capitalRequested ? money(c.capitalRequested) : '—'}
                      </Td>
                      <Td $align="right" $numeric>
                        {c.committed ? money(c.committed) : '—'}
                      </Td>
                      <Td $align="right" $numeric $tone="muted">
                        {(scores[c.slug] ?? 0)}%
                      </Td>
                      <Td $align="right" $tone="muted">
                        {c.closesLabel}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </DataTable>
            <TableFoot>
              <span>
                Showing {rows.length} of {campaigns.length} · illustrative data
              </span>
              <ArrowLink as={Link} href="/how-it-works">
                How deployment works
              </ArrowLink>
            </TableFoot>
          </Card>
        </div>
      )}

      <Row $gap="lg" $align="start" style={{ marginTop: 32 }}>
        <Fill $grow={999} $basis="420px">
          <RiskNotice label="Before you commit">{riskCopy.investor}</RiskNotice>
        </Fill>
        <Aside $basis="320px">
          <Stack $gap="sm">
            <Card $tone="violet" $pad="md">
              <PanelHeading>What to read first</PanelHeading>
              <div style={{ marginTop: 12 }}>
                <ListRow>The marketing plan, for what the capital buys</ListRow>
                <ListRow>The financial summary, for reward economics</ListRow>
                <ListRow>The pledge curve, for whether it is working</ListRow>
                <ListRow $last>The risk register, for what could go wrong</ListRow>
              </div>
            </Card>
            <Card $pad="md">
              <PanelHeading>Terms you will see</PanelHeading>
              <div style={{ marginTop: 12 }}>
                <ListRow>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Earnings band</span>
                  <Figure $size="sm" $tone="gold">
                    {platformTerms.earningsBand}
                  </Figure>
                </ListRow>
                <ListRow>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Target cycle</span>
                  <Figure $size="sm">{platformTerms.targetCycle}</Figure>
                </ListRow>
                <ListRow $last>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Deployment basis</span>
                  <Caption>{platformTerms.deploymentTrigger}</Caption>
                </ListRow>
              </div>
              <Hint>
                Indicative, configurable per campaign and settled in each agreement. Not a
                projection and not a guarantee.
              </Hint>
            </Card>
          </Stack>
        </Aside>
      </Row>
    </PortalShell>
  );
}
