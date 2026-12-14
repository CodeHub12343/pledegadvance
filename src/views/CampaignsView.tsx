'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import styled from 'styled-components';
import {
  CampaignCard,
  ChapterHead,
  ContentsRail,
  statusTone,
} from '@/components/marketing/Shared';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { SiteHeader, Ticker } from '@/components/marketing/SiteHeader';
import { Badge } from '@/components/ui/Badge';
import { ArrowLink, Button, ButtonLink } from '@/components/ui/Button';
import { Card, StatRail } from '@/components/ui/Card';
import { SearchInput, Select } from '@/components/ui/Form';
import { Aside, Band, Container, Fill, Row, Stack } from '@/components/ui/Layout';
import { ProgressMeter } from '@/components/ui/Progress';
import { EmptyState } from '@/components/ui/States';
import { DataTable, PageButtons, Table, TableFoot, Td, Th } from '@/components/ui/Table';
import { Pill, PillRow } from '@/components/ui/Tabs';
import {
  Body,
  Caption,
  Eyebrow,
  EyebrowRule,
  Figure,
  Hero,
  Lead,
  Serif,
} from '@/components/ui/Typography';
import {
  campaignFilters,
  campaigns as designCampaigns,
  fundingPercent,
  marketplaceStats as designStats,
  type Campaign,
  type CampaignFilter,
} from '@/data/campaigns';
import type { MarketplaceStats } from '@/server/campaigns';
import { money } from '@/lib/format';
import { showsIllustrativeData } from '@/lib/mode';

const Masthead = styled(Band)`
  padding-bottom: ${({ theme }) => theme.space[10]};
`;

const FilterBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[4]};
  align-items: center;
  padding-block: ${({ theme }) => theme.space[5]};
`;

const CardGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.space[5]} ${({ theme }) => theme.space[4]};
  margin-top: ${({ theme }) => theme.space[6]};

  > * {
    min-width: 0;
  }

  ${({ theme }) => theme.media.md} {
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: ${({ theme }) => theme.space[5]} ${({ theme }) => theme.space[8]};
    margin-top: ${({ theme }) => theme.space[8]};
  }
`;

const PAGE_SIZE = 4;

/**
 * The page passes what it read from the database. The design data stays as
 * the fallback so the view still renders on its own — in the design system,
 * and if a page is ever added that has nothing to pass.
 */
export function CampaignsView({
  campaigns = designCampaigns,
  stats = designStats,
}: {
  campaigns?: Campaign[];
  stats?: MarketplaceStats;
} = {}) {
  const [filter, setFilter] = useState<CampaignFilter>('All campaigns');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('closing');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = campaigns.filter((c) => {
      const matchesFilter =
        filter === 'All campaigns' || c.category === filter || c.status === filter;
      const matchesQuery =
        !q || c.name.toLowerCase().includes(q) || c.blurb.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
    const sorted = [...list];
    if (sort === 'closing') {
      sorted.sort((a, b) => (a.daysToClose ?? 999) - (b.daysToClose ?? 999));
    } else if (sort === 'capital') {
      sorted.sort((a, b) => (b.capitalRequested ?? 0) - (a.capitalRequested ?? 0));
    } else {
      sorted.sort((a, b) => fundingPercent(b) - fundingPercent(a));
    }
    return sorted;
  }, [campaigns, filter, query, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  /** The campaign the "what a listing carries" panel illustrates, if any. */
  const example = campaigns[0];

  return (
    <>
      <Ticker
        items={[
          `${stats.live} CAMPAIGNS LIVE`,
          `${stats.syndicating} SYNDICATING NOW`,
          `${stats.capitalSought} CAPITAL SOUGHT`,
          ...(showsIllustrativeData ? ['ILLUSTRATIVE DESIGN DATA'] : []),
        ]}
      />
      <SiteHeader active="campaigns" cta={{ label: 'Invest', href: '/investor' }} />

      <Masthead $tone="midnight">
        <Container>
          <Row $gap="xl" $align="end">
            <Fill $grow={999} $basis="520px">
              <Eyebrow $tone="onDark">
                <EyebrowRule />
                Explore campaigns
              </Eyebrow>
              <Hero style={{ fontSize: 'clamp(40px, 5.6vw, 82px)', marginTop: 22 }}>
                Campaigns in the
                <br />
                <Serif $tone="gold">window</Serif> that
                <br />
                decides them.
              </Hero>
            </Fill>
            <Aside $basis="340px">
              <Lead $onDark>
                Every listing shows the funding goal, the pledges to date, the marketing capital
                requested and what the capital buys. Documentation opens to verified investors after
                approval.
              </Lead>
            </Aside>
          </Row>

          <div style={{ marginTop: 44 }}>
            <StatRail $onDark>
              <div>
                <Figure $size="xxl" $display $tone="onDark">
                  {stats.live}
                </Figure>
                <Caption $onDark>Campaigns listed</Caption>
              </div>
              <div>
                <Figure $size="xxl" $display $tone="onDark">
                  {stats.syndicating}
                </Figure>
                <Caption $onDark>Open for syndication</Caption>
              </div>
              <div>
                <Figure $size="xxl" $display $tone="onDark" style={{ color: '#E8C77A' }}>
                  {stats.capitalSought}
                </Figure>
                <Caption $onDark>Marketing capital sought</Caption>
              </div>
              <div>
                <Figure $size="xxl" $display $tone="onDark">
                  {stats.committedToDate}
                </Figure>
                <Caption $onDark>Committed to date</Caption>
              </div>
            </StatRail>
          </div>
        </Container>
        <ContentsRail
          items={[
            { href: '#browse', label: '01 BROWSE' },
            { href: '#index', label: '02 FULL INDEX' },
            { href: '#listing', label: '03 INSIDE A LISTING' },
          ]}
        />
      </Masthead>

      {/* ---------- 01 BROWSE ---------- */}
      <Band id="browse" $tone="canvas" $tight>
        <Container>
          <ChapterHead no="01" title="Open for participation now" />

          <FilterBar>
            <Fill $grow={1} $basis="240px">
              <SearchInput
                type="search"
                placeholder="Search campaigns"
                aria-label="Search campaigns"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
              />
            </Fill>
            <PillRow>
              {campaignFilters.map((f) => (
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
            <Aside $basis="190px">
              <Select
                aria-label="Sort campaigns"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="closing">Closing soonest</option>
                <option value="capital">Capital requested</option>
                <option value="progress">Funding progress</option>
              </Select>
            </Aside>
          </FilterBar>

          {/*
            Two different nothings. "No match" is the filters' doing and a
            cleared filter fixes it; an empty marketplace is not the reader's
            fault and there is nothing for them to clear.
          */}
          {campaigns.length === 0 ? (
            <EmptyState
              title="No campaigns are listed yet"
              body="Campaigns appear here once a creator has applied and an administrator has approved the listing. Nothing is withheld — there is simply nothing yet."
              action={
                <ButtonLink as={Link} href="/register" $variant="primary">
                  Apply with your campaign
                </ButtonLink>
              }
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No campaigns match those filters"
              body="Clear the search or widen the category. New campaigns are listed as administrative review completes."
              action={
                <Button
                  type="button"
                  $variant="secondary"
                  onClick={() => {
                    setQuery('');
                    setFilter('All campaigns');
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          ) : (
            <CardGrid>
              {filtered.map((c, i) => (
                <CampaignCard key={c.slug} campaign={c} index={i} />
              ))}
            </CardGrid>
          )}
        </Container>
      </Band>

      {/* ---------- 02 FULL INDEX ---------- */}
      <Band id="index" $tone="surface" $borderTop $borderBottom>
        <Container>
          <Row $justify="between" $align="end" $gap="lg">
            <ChapterHead no="02" title="The whole marketplace, in one index" />
            <Caption>For scanning rather than browsing</Caption>
          </Row>

          <DataTable labels={['Campaign', 'Category', 'Status', 'Pledged', 'Capital sought', 'To close']} min="760px" style={{ marginTop: 28 }}>
            <Table>
              <caption className="sr-only" style={{ display: 'none' }}>
                All listed campaigns with status, pledges, capital requested and days to close
              </caption>
              <thead>
                <tr>
                  <Th>Campaign</Th>
                  <Th>Category</Th>
                  <Th>Status</Th>
                  <Th $align="right">Pledged</Th>
                  <Th $align="right">Capital sought</Th>
                  <Th $align="right">To close</Th>
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.slug}>
                    <Td $strong>
                      <Link href={`/campaigns/${c.slug}`}>{c.name}</Link>
                    </Td>
                    <Td $tone="muted">{c.category}</Td>
                    <Td>
                      <Badge $tone={statusTone(c.status)}>{c.status}</Badge>
                    </Td>
                    <Td $align="right" $numeric>
                      {money(c.pledged)}
                    </Td>
                    <Td $align="right" $numeric $tone={c.capitalRequested ? 'gold' : 'muted'}>
                      {c.capitalRequested ? money(c.capitalRequested) : '—'}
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
            <span className="tabular">
              Showing {rows.length} of {filtered.length} · page {current} of {pageCount}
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
        </Container>
      </Band>

      {/* ---------- 03 INSIDE A LISTING ---------- */}
      <Band id="listing" $tone="canvas" $tight>
        <Container>
          <Row $justify="between" $align="end" $gap="lg">
            <ChapterHead no="03" title="Inside a listing" />
            <ArrowLink as={Link} href="/campaigns/sphere-of-kings">
              Open the full Sphere of Kings listing
            </ArrowLink>
          </Row>

          <Row $gap="lg" style={{ marginTop: 30 }}>
            <Fill $basis="520px">
              <Card $pad="lg">
                <Body>
                  A listing carries the creator&rsquo;s story, the marketing strategy the capital
                  funds, the proposed structure, the documentation set, campaign performance to
                  date, and the risk disclosures — in that order, so an investor reads the case
                  before the terms.
                </Body>
                {/*
                  An example drawn from the listing itself. The slug was
                  hardcoded here, which 404s on any deployment whose first
                  campaign is not the one this was designed against.
                */}
                {example ? (
                  <>
                    <div style={{ marginTop: 24 }}>
                      <ProgressMeter
                        value={fundingPercent(example)}
                        caption={`${money(example.pledged)} pledged`}
                        rightCaption={`${fundingPercent(example)}% of ${money(example.goal)}`}
                      />
                    </div>
                    <ButtonLink
                      as={Link}
                      href={`/campaigns/${example.slug}`}
                      $variant="primary"
                      $size="lg"
                      style={{ marginTop: 26 }}
                    >
                      View a complete listing
                    </ButtonLink>
                  </>
                ) : (
                  <ButtonLink
                    as={Link}
                    href="/how-it-works"
                    $variant="secondary"
                    $size="lg"
                    style={{ marginTop: 26 }}
                  >
                    How a listing is assembled
                  </ButtonLink>
                )}
              </Card>
            </Fill>
            <Aside $basis="300px">
              <Stack $gap="sm">
                <Card $tone="violet" $pad="sm">
                  <div style={{ fontSize: 15, fontWeight: 600 }}>What investors see</div>
                  <Body $size="sm" style={{ marginTop: 8 }}>
                    Marketing plan, financial summary and the Shark Ready blueprint — released only
                    after verification and approval.
                  </Body>
                </Card>
                <Card $tone="danger" $pad="sm">
                  <div style={{ fontSize: 15, fontWeight: 600 }}>What is never shown</div>
                  <Body $size="sm" style={{ marginTop: 8 }}>
                    Guaranteed returns, risk-free language, or any figure presented as a completed
                    transaction when it is illustrative.
                  </Body>
                </Card>
              </Stack>
            </Aside>
          </Row>
        </Container>
      </Band>

      <Band $tone="gold" $tight>
        <Container>
          <Row $justify="between" $align="center" $gap="lg">
            <Fill $basis="420px">
              <Hero style={{ fontSize: 'clamp(30px, 3.6vw, 48px)' }}>
                Have a campaign in
                <br />
                its closing window?
              </Hero>
            </Fill>
            <Row $gap="sm">
              <ButtonLink as={Link} href="/register" $variant="dark" $size="lg">
                Apply for financing
              </ButtonLink>
              <ButtonLink as={Link} href="/register" $variant="secondary" $size="lg">
                Review as an investor
              </ButtonLink>
            </Row>
          </Row>
        </Container>
      </Band>

      <SiteFooter compact />
    </>
  );
}
