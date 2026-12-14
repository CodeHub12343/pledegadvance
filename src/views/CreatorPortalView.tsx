'use client';

import Link from 'next/link';
import { useState } from 'react';
import styled from 'styled-components';
import { VelocityChart } from '@/components/charts/Curves';
import {
  PortalLede,
  PortalShell,
  PortalTitle,
  SectionLabel,
  SectionLabelTitle,
} from '@/components/portal/PortalShell';
import { Badge } from '@/components/ui/Badge';
import { ArrowLink, Button, ButtonLink } from '@/components/ui/Button';
import { Card, ListRow, Picture } from '@/components/ui/Card';
import { Overlay } from '@/components/ui/Drawer';
import { Dropzone, DropzoneTitle, Hint } from '@/components/ui/Form';
import { Aside, Fill, Row, Stack } from '@/components/ui/Layout';
import { Metric, MetricRail } from '@/components/ui/Metric';
import { ProgressMeter, StackedBar } from '@/components/ui/Progress';
import { EmptyState, LoadingCard, Notice, RiskNotice, SkeletonLine } from '@/components/ui/States';
import { DataTable, Table, TableFoot, Td, Th } from '@/components/ui/Table';
import { Segmented, SegmentButton } from '@/components/ui/Tabs';
import { StatusItem, StatusList, StatusNumber, StepTimeline } from '@/components/ui/Timeline';
import {
  Body,
  Caption,
  Eyebrow,
  Figure,
  Mono,
  PanelHeading,
  Serif,
} from '@/components/ui/Typography';
import { campaigns as designCampaigns, fundingPercent } from '@/data/campaigns';
import type { CreatorCampaign, CreatorDashboard, CreatorMetric } from '@/server/creator';
import {
  applicationSteps,
  blueprintSteps,
  creatorActions,
  creatorDocuments,
  creatorMessages,
  creatorMetrics,
  fundingActivity,
} from '@/data/creator';
import { creatorNavigation } from '@/data/creator-nav';
import { withActive } from '@/lib/nav';
import { platformTerms, riskCopy, tranches } from '@/data/platform';
import { money } from '@/lib/format';
import { showsIllustrativeData } from '@/lib/mode';

const ActionItem = styled.div<{ $state: 'overdue' | 'open' | 'done' }>`
  display: flex;
  gap: ${({ theme }) => theme.space[3]};
  align-items: flex-start;
  padding-block: ${({ theme }) => theme.space[3]};
  border-top: 1px solid ${({ theme }) => theme.color.lineSoft};

  &:first-child {
    border-top: 0;
  }

  > div {
    flex: 999 1 auto;
    min-width: 0;
  }

  ${({ $state }) =>
    $state === 'done' &&
    `
      opacity: 0.6;
      text-decoration: line-through;
      text-decoration-thickness: 1px;
    `}
`;

const Tick = styled.span<{ $state: 'overdue' | 'open' | 'done' }>`
  flex: 0 0 auto;
  width: 18px;
  height: 18px;
  margin-top: 2px;
  border-radius: 5px;
  box-sizing: border-box;
  background: ${({ theme, $state }) =>
    $state === 'done' ? theme.color.success : 'transparent'};
  border: 2px solid
    ${({ theme, $state }) =>
      $state === 'done'
        ? theme.color.success
        : $state === 'overdue'
          ? theme.color.danger
          : theme.color.lineStrong};
`;

const StateStrip = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: ${({ theme }) => theme.space[4]};
  margin-top: ${({ theme }) => theme.space[4]};
`;

export function CreatorPortalView({
  campaign: focus,
  metrics = creatorMetrics,
  dash,
}: {
  campaign?: CreatorCampaign | null;
  metrics?: CreatorMetric[];
  /*
   * Every section below the metric rail. Absent only on the design-system
   * page, which is the one place the illustrative records belong.
   */
  dash?: CreatorDashboard;
} = {}) {
  /*
   * A creator with no campaign used to be shown the illustrative one — so a
   * new account opened its portal and read someone else's name, pledged total
   * and tranche schedule as if they were its own. `hasCampaign` is false in
   * that case and the header says so; the sections below still draw against
   * the design record, which is what the design-system page is for.
   */
  const hasCampaign = Boolean(focus);
  /*
   * With no campaign of their own, a creator was given the illustrative one so
   * the panels below had something to render — which is how `$52,000
   * committed of $85,000 requested` reached an account that had filed nothing.
   * The stand-in is now a campaign at zero, used only to keep the panels'
   * shape; the syndicate panel says plainly that nothing has been filed.
   */
  const campaign =
    focus ??
    (showsIllustrativeData
      ? ({ ...designCampaigns[0], draft: false, submittedAt: null } as CreatorCampaign)
      : ({
          ...designCampaigns[0],
          name: 'No campaign yet',
          slug: '',
          draft: false,
          submittedAt: null,
          pledged: 0,
          committed: 0,
          deployed: 0,
          capitalRequested: 0,
          investorCount: 0,
        } as CreatorCampaign));
  const [view, setView] = useState('activity');
  const [uploadOpen, setUploadOpen] = useState(false);
  const pct = fundingPercent(campaign);
  /*
   * The held tranche, if there is one. This read `tranches[2].amount`, which
   * assumes a three-tranche schedule — an approval with two would have thrown.
   */
  const held = dash ? null : tranches.find((t) => t.status === 'Held');
  const heldNote = dash?.heldNote ?? null;

  const steps = dash ? dash.steps : applicationSteps;
  const trancheRows = dash ? dash.tranches : tranches;
  const actionRows = dash ? dash.actions : creatorActions;
  const activityRows = dash ? dash.activity : fundingActivity;
  const shownActivity = activityRows.filter((a) => view !== 'capital' || a.amount !== '—');
  const docRows = dash ? dash.documents : creatorDocuments;
  const messageRows = dash ? dash.messages : creatorMessages;
  const overdue = actionRows.filter((a) => a.state === 'overdue').length;
  const docsReleased = docRows.filter((d) => d.status === 'Released to investors').length;
  const docShare = docRows.length ? Math.round((docsReleased / docRows.length) * 100) : 0;

  return (
    <PortalShell
      accountName="Creator"
      accountRole="Campaign creator"
      crumbs={['Creator portal', 'Overview']}
      nav={withActive(creatorNavigation, 'Overview')}
      widget={
        <>
          <Caption $onDark>ACTIVE CAMPAIGN</Caption>
          <div style={{ color: '#FFFFFF', fontWeight: 600, fontSize: 15, marginTop: 6 }}>
            {campaign.name}
          </div>
          <div style={{ marginTop: 12 }}>
            <ProgressMeter value={pct} color="#E8C77A" onDark />
          </div>
          <Caption $onDark>
            {pct}% of goal · {campaign.daysToClose} days left
          </Caption>
        </>
      }
    >
      {/* ---------- HEADER ---------- */}
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Eyebrow $tone="royal">Creator overview</Eyebrow>
          <PortalTitle>
            {!hasCampaign ? (
              <>
                You have not filed a <Serif $tone="royal">campaign</Serif> yet.
              </>
            ) : campaign.draft ? (
              <>
                <Serif $tone="royal">{campaign.name}</Serif> is still a draft.
              </>
            ) : campaign.status === 'In review' ? (
              <>
                {campaign.name} is with <Serif $tone="royal">administration</Serif>.
              </>
            ) : held ? (
              <>
                One item is holding your <Serif $tone="royal">final tranche</Serif>.
              </>
            ) : (
              <>
                <Serif $tone="royal">{campaign.name}</Serif> is current.
              </>
            )}
          </PortalTitle>
          <PortalLede>
            {!hasCampaign
              ? 'Add your campaign to begin. You file the record, attach the marketing plan it funds, and an administrator reviews it before anything reaches investors.'
              : campaign.draft
                ? 'Nothing has been filed for review yet. Finish the record and submit it when the figures match your campaign page.'
                : campaign.status === 'In review'
                  ? 'Review usually takes five business days. Nothing is committed until it completes.'
                  : held
                    ? `Everything else on ${campaign.name} is current. The revised spend breakdown unlocks the remaining ${money(held.amount)}.`
                    : `Nothing is waiting on you. Released tranches and recorded movements are on the funding screen.`}
          </PortalLede>
        </Fill>
        <Row $gap="sm">
          <ButtonLink
            as={Link}
            href="/creator/campaigns/new"
            $variant={hasCampaign ? 'secondary' : 'primary'}
          >
            Add campaign
          </ButtonLink>
          {hasCampaign && (
            <ButtonLink as={Link} href={`/campaigns/${campaign.slug}`} $variant="primary">
              View public listing
            </ButtonLink>
          )}
        </Row>
      </Row>

      {/* ---------- METRICS ---------- */}
      <div style={{ marginTop: 28 }}>
        <MetricRail>
          {metrics.map((m) => (
            <Metric key={m.label} {...m} />
          ))}
        </MetricRail>
        <Hint>
          {dash ? '' : 'Illustrative figures. '}Approved funding is not deployed funding, and an
          outstanding obligation is principal only — earnings are settled separately per the
          agreement.
        </Hint>
      </div>

      <Row $gap="lg" $align="start" style={{ marginTop: 8 }}>
        <Fill $grow={999} $basis="520px">
          {/* ---------- APPLICATION TRACKER ---------- */}
          <SectionLabel>
            <SectionLabelTitle>Application progress</SectionLabelTitle>
            <Badge $tone="success">Syndication open</Badge>
          </SectionLabel>
          <Card $pad="md">
            {steps.length ? (
              <StepTimeline steps={steps} />
            ) : (
              <EmptyState
                title="Nothing has been submitted"
                body="The application timeline fills in as your campaign is filed, documented, reviewed and opened for syndication."
              />
            )}
          </Card>

          {/* ---------- SYNDICATE ---------- */}
          <SectionLabel>
            <SectionLabelTitle>Your syndicate</SectionLabelTitle>
            <Caption>
              {dash
                ? `${focus?.investorCount ?? 0} ${(focus?.investorCount ?? 0) === 1 ? 'investor' : 'investors'}`
                : '4 investors · illustrative'}
            </Caption>
          </SectionLabel>
          <Card $pad="md">
            {!hasCampaign && (
              <EmptyState
                title="No campaign filed"
                body="Once a campaign is submitted and approved, the investors who commit to it appear here."
              />
            )}
            {hasCampaign && (
            <>
            <Row $justify="between" $align="end" $gap="md">
              <div>
                <Figure $size="xxl" $display>
                  {money(campaign.committed)}
                </Figure>
                <Caption>committed of {money(campaign.capitalRequested ?? 0)} requested</Caption>
              </div>
              <div style={{ textAlign: 'right' }}>
                <Figure $size="xl" $tone="gold">
                  {money(campaign.deployed)}
                </Figure>
                <Caption>deployed so far</Caption>
              </div>
            </Row>
            <div style={{ marginTop: 18 }}>
              <StackedBar
                height={12}
                showLegend
                segments={[
                  {
                    label: 'Deployed',
                    value: dash ? (dash.syndicate?.deployed ?? 0) : 36,
                    color: '#C9961B',
                  },
                  {
                    label: 'Committed, held',
                    value: dash ? (dash.syndicate?.held ?? 0) : 25,
                    color: '#7C3AED',
                  },
                  {
                    label: 'Still sought',
                    value: dash ? (dash.syndicate?.sought ?? 100) : 39,
                    color: '#E8E2D8',
                  },
                ]}
              />
            </div>
            </>
            )}
          </Card>

          {/* ---------- TRANCHES ---------- */}
          <SectionLabel>
            <SectionLabelTitle>Deployment schedule</SectionLabelTitle>
            <Caption>{platformTerms.deploymentTriggerNote}</Caption>
          </SectionLabel>
          <Card $pad="md">
            {trancheRows.map((t, i) => (
              <ListRow key={t.no} $last={i === trancheRows.length - 1}>
                <Figure $size="sm" $tone="muted" style={{ flex: '0 0 30px' }}>
                  {t.no}
                </Figure>
                <span style={{ flex: '999 1 180px', minWidth: 0 }}>
                  <span style={{ fontWeight: 600, fontSize: 15 }}>{t.name}</span>
                  <br />
                  <Caption>{t.note}</Caption>
                </span>
                <Badge $tone={t.status === 'Released' ? 'success' : 'warning'}>{t.status}</Badge>
                <Figure $size="sm">{money(t.amount)}</Figure>
              </ListRow>
            ))}
            {!trancheRows.length && (
              <EmptyState
                title="No deployment schedule yet"
                body="Tranches are set when an administrator approves a funding application. Nothing is scheduled before then."
              />
            )}
            {(dash ? heldNote : 'An administrator has asked for a revised final-week spend breakdown before release.') && (
              <Notice
                tone="warning"
                title={
                  dash
                    ? `Tranche ${trancheRows.find((t) => t.status === 'Held')?.no ?? ''} is held`
                    : 'Tranche 3 is held'
                }
                action={
                  <ButtonLink as={Link} href="/creator/funding" $variant="primary" $size="sm">
                    Open funding activity
                  </ButtonLink>
                }
              >
                {dash
                  ? heldNote
                  : 'An administrator has asked for a revised final-week spend breakdown before release.'}
              </Notice>
            )}
          </Card>

          {/* ---------- PERFORMANCE ---------- */}
          <SectionLabel>
            <SectionLabelTitle>Pledge velocity against deployment</SectionLabelTitle>
            <Caption>CUMULATIVE PLEDGES · ILLUSTRATIVE</Caption>
          </SectionLabel>
          <Card $pad="md">
            <VelocityChart />
          </Card>

          {/* ---------- ACTIVITY ---------- */}
          <SectionLabel>
            <SectionLabelTitle>Funding activity</SectionLabelTitle>
            <Segmented role="tablist" aria-label="Activity view">
              {[
                { id: 'activity', label: 'All activity' },
                { id: 'capital', label: 'Capital only' },
                { id: 'empty', label: 'Repayments' },
              ].map((t) => (
                <SegmentButton
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={view === t.id}
                  $active={view === t.id}
                  onClick={() => setView(t.id)}
                >
                  {t.label}
                </SegmentButton>
              ))}
            </Segmented>
          </SectionLabel>

          <Card $pad="md">
            {view === 'empty' ? (
              <EmptyState
                title="No repayments recorded yet"
                body="Repayment is calculated from collections once the campaign closes and proceeds settle. Nothing is owed before then."
                action={
                  <Button type="button" $variant="secondary" $size="sm">
                    View the repayment terms
                  </Button>
                }
              />
            ) : (
              <>
                <DataTable labels={['Date', 'Event', 'Detail', 'Reference', 'Amount']} min="620px">
                  <Table>
                    <thead>
                      <tr>
                        <Th>Date</Th>
                        <Th>Event</Th>
                        <Th>Detail</Th>
                        <Th>Reference</Th>
                        <Th $align="right">Amount</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {shownActivity.map((a) => (
                          <tr key={a.ref}>
                            <Td $numeric $tone="muted">
                              {a.date}
                            </Td>
                            <Td $strong>{a.event}</Td>
                            <Td $tone="muted">{a.detail}</Td>
                            <Td $mono $tone="muted">
                              <Mono>{a.ref}</Mono>
                            </Td>
                            <Td $align="right" $numeric $strong $tone={a.tone}>
                              {a.amount}
                            </Td>
                          </tr>
                      ))}
                    </tbody>
                  </Table>
                </DataTable>
                <TableFoot>
                  <span>
                    {dash
                      ? `Showing ${shownActivity.length} of ${activityRows.length} ${activityRows.length === 1 ? 'record' : 'records'}`
                      : 'Showing 5 of 18 records'}
                  </span>
                  <ArrowLink as="button" type="button">
                    Download statement
                  </ArrowLink>
                </TableFoot>
              </>
            )}
          </Card>

          <div style={{ marginTop: 28 }}>
            <RiskNotice label="Obligations and risk">{riskCopy.campaign}</RiskNotice>
          </div>
        </Fill>

        {/* ---------- RIGHT RAIL ---------- */}
        <Aside $basis="320px">
          <SectionLabel>
            <SectionLabelTitle>Next actions</SectionLabelTitle>
            {dash ? (
              overdue ? (
                <Badge $tone="danger">
                  {overdue} overdue
                </Badge>
              ) : (
                <Badge $tone="success">Nothing overdue</Badge>
              )
            ) : (
              <Badge $tone="danger">1 overdue</Badge>
            )}
          </SectionLabel>
          <Card $pad="md">
            {!actionRows.length && (
              <EmptyState
                title="Nothing is waiting on you"
                body="Requests from an administrator and documents returned for revision appear here."
              />
            )}
            {actionRows.map((a) => (
              <ActionItem key={a.title} $state={a.state}>
                <Tick $state={a.state} aria-hidden="true" />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{a.title}</div>
                  <Caption>{a.due}</Caption>
                </div>
              </ActionItem>
            ))}
          </Card>

          {/* Shark Ready */}
          <SectionLabel>
            <SectionLabelTitle>Shark Ready blueprint</SectionLabelTitle>
            <Badge $tone="gold">{platformTerms.blueprintPrice}</Badge>
          </SectionLabel>
          <Card $tone="midnight" $pad="md">
            <PanelHeading style={{ color: '#FFFFFF' }}>Investor Blueprint</PanelHeading>
            <Caption $onDark>{platformTerms.blueprintNote}</Caption>
            <Body $onDark $size="sm" style={{ marginTop: 14 }}>
              A professionally prepared documentation set investors can underwrite: campaign
              economics, marketing plan, proposed structure and risk factors.
            </Body>
            <StatusList style={{ marginTop: 20 }}>
              {blueprintSteps.map((s, i) => (
                <StatusItem key={s.label}>
                  <StatusNumber $state={s.state}>{i + 1}</StatusNumber>
                  <span>
                    <span style={{ color: '#FFFFFF', fontSize: 14, fontWeight: 600 }}>
                      {s.label}
                    </span>
                    <br />
                    <Caption $onDark>{s.detail}</Caption>
                  </span>
                </StatusItem>
              ))}
            </StatusList>
            <Button
              type="button"
              $variant="gold"
              $block
              style={{ marginTop: 20 }}
              onClick={() => setUploadOpen(true)}
            >
              Upload completed blueprint
            </Button>
            <Caption $onDark>
              Prepared by a third party and administered manually. No automated provider integration
              is claimed.
            </Caption>
          </Card>

          {/* Documents */}
          <SectionLabel>
            <SectionLabelTitle>Document center</SectionLabelTitle>
            <Caption>
              {dash
                ? `${docsReleased} of ${docRows.length} released`
                : '3 of 4 complete'}
            </Caption>
          </SectionLabel>
          <Card $pad="md">
            <ProgressMeter
              value={dash ? docShare : 75}
              caption={dash ? `${docShare}% released` : '75% complete'}
              rightCaption={
                dash
                  ? `${docRows.length - docsReleased} not yet released`
                  : '1 item missing'
              }
            />
            <div style={{ marginTop: 16 }}>
              {!docRows.length && (
                <EmptyState
                  title="Nothing on file"
                  body="Upload the blueprint, marketing plan and financial summary from the documents screen."
                />
              )}
              {docRows.map((d, i, arr) => (
                <ListRow key={d.name} $last={i === arr.length - 1}>
                  <span style={{ flex: '999 1 auto', minWidth: 0, fontSize: 14 }}>
                    {d.name}
                    <br />
                    <Caption>Version {d.version}</Caption>
                  </span>
                  <Badge
                    $tone={
                      d.status === 'Released to investors'
                        ? 'success'
                        : d.status === 'In review'
                          ? 'warning'
                          : 'neutral'
                    }
                  >
                    {d.status}
                  </Badge>
                </ListRow>
              ))}
            </div>
            <Button
              type="button"
              $variant="secondary"
              $block
              style={{ marginTop: 16 }}
              onClick={() => setUploadOpen(true)}
            >
              Upload a document
            </Button>
          </Card>

          {/* Messages */}
          <SectionLabel>
            <SectionLabelTitle>Messages</SectionLabelTitle>
            <Badge $tone="royal">2 unread</Badge>
          </SectionLabel>
          <Card $pad="md">
            {!messageRows.length && (
              <EmptyState
                title="No correspondence yet"
                body="Messages from the review team appear here."
              />
            )}
            {messageRows.map((m, i, arr) => (
              <ListRow key={m.from} $last={i === arr.length - 1}>
                <span style={{ flex: '999 1 auto', minWidth: 0 }}>
                  <Row $justify="between" $gap="sm">
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{m.from}</span>
                    <Caption>{m.when}</Caption>
                  </Row>
                  <Body $size="sm" style={{ marginTop: 4 }}>
                    {m.text}
                  </Body>
                </span>
              </ListRow>
            ))}
          </Card>

          <div style={{ marginTop: 20 }}>
            <Card $tone="canvas" $pad="sm">
              <Caption>CAMPAIGN MEDIA</Caption>
              <Picture
                $ratio="16 / 9"
                $tint={campaign.tint}
                $fg={campaign.tintText}
                src={campaign.photo}
                alt={campaign.photoAlt}
                style={{ borderRadius: 8, marginTop: 10 }}
              >
                {campaign.photoLabel}
              </Picture>
              <Caption>4 images · 1 video · used on the public listing</Caption>
            </Card>
          </div>
        </Aside>
      </Row>

      {/*
        ---------- INTERFACE STATES ----------
        A specification of the empty, loading, error and success states, with a
        worked "$16,000 released" example. It belongs beside the rest of the
        design work, not in a portal a real creator is reading, where the
        example reads as a release they were paid.
      */}
      {showsIllustrativeData && (
      <>
      <SectionLabel>
        <SectionLabelTitle>Interface states</SectionLabelTitle>
        <Caption>Specified, not assumed</Caption>
      </SectionLabel>
      <StateStrip>
        <Card $pad="sm">
          <Caption>EMPTY</Caption>
          <div style={{ marginTop: 8 }}>
            <EmptyState
              title="No campaigns yet"
              body="Add your first campaign to apply for marketing capital."
              action={
                <Button type="button" $variant="primary" $size="sm">
                  Add campaign
                </Button>
              }
            />
          </div>
        </Card>
        <div>
          <Caption>LOADING</Caption>
          <div style={{ marginTop: 8 }}>
            <LoadingCard label="Loading funding activity…" />
          </div>
        </div>
        <Card $pad="sm">
          <Caption>ERROR</Caption>
          <div style={{ marginTop: 12 }}>
            <Notice
              tone="danger"
              title="Upload failed"
              action={
                <Button type="button" $variant="danger" $size="sm">
                  Retry
                </Button>
              }
            >
              The file exceeded 25 MB. Nothing was saved and no version was created.
            </Notice>
          </div>
          <div style={{ marginTop: 12 }}>
            <SkeletonLine $w="60%" />
          </div>
        </Card>
        <Card $pad="sm">
          <Caption>SUCCESS</Caption>
          <div style={{ marginTop: 12 }}>
            <Notice tone="success" title="Tranche 2 released">
              $16,000 was released to your nominated account and recorded against milestone 2.
            </Notice>
          </div>
        </Card>
      </StateStrip>
      </>
      )}

      {/* ---------- UPLOAD DRAWER ---------- */}
      <Overlay
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload a document"
        footer={
          <Stack $gap="sm">
            <Button type="button" $variant="primary" $block onClick={() => setUploadOpen(false)}>
              Upload and submit for review
            </Button>
            <Button type="button" $variant="ghost" $block onClick={() => setUploadOpen(false)}>
              Cancel
            </Button>
          </Stack>
        }
      >
        <Body $size="sm">
          Documents are versioned. A new upload replaces the investor-facing copy only after an
          administrator approves it.
        </Body>
        <div style={{ marginTop: 20 }}>
          <Dropzone>
            <DropzoneTitle>Drop a file, or choose one</DropzoneTitle>
            <Caption>PDF, DOCX or XLSX · up to 25 MB</Caption>
            <Button type="button" $variant="secondary" $size="sm" style={{ marginTop: 14 }}>
              Choose file
            </Button>
          </Dropzone>
          <Hint>Stored securely and released to verified investors only on approval.</Hint>
        </div>
      </Overlay>
    </PortalShell>
  );
}
