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
import { Badge } from '@/components/ui/Badge';
import { ArrowLink, Button, ButtonLink } from '@/components/ui/Button';
import { Card, ListRow } from '@/components/ui/Card';
import {
  Dropzone,
  DropzoneTitle,
  Field,
  FieldGrid,
  Hint,
  Input,
  Select,
  Textarea,
} from '@/components/ui/Form';
import { Aside, Fill, Row, Stack } from '@/components/ui/Layout';
import { StackedBar } from '@/components/ui/Progress';
import { Notice } from '@/components/ui/States';
import {
  Body,
  Caption,
  Eyebrow,
  FieldLabel,
  Figure,
  PanelHeading,
  Serif,
} from '@/components/ui/Typography';
import { creatorNavigation } from '@/data/creator-nav';
import { campaigns } from '@/data/campaigns';
import type { Plan, PlanChannel, PlanMilestone } from '@/server/creator';
import { withActive } from '@/lib/nav';
import { money } from '@/lib/format';
import { orDesign } from '@/lib/mode';

const ChannelRow = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: ${({ theme }) => theme.space[3]};
  align-items: end;
  padding-block: ${({ theme }) => theme.space[4]};
  border-top: 1px solid ${({ theme }) => theme.color.lineSoft};
`;

const MilestoneRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[4]};
  align-items: center;
  padding-block: ${({ theme }) => theme.space[4]};
  border-top: 1px solid ${({ theme }) => theme.color.lineSoft};
`;

const channels: PlanChannel[] = [
  { name: 'Paid acquisition', budget: 46000, share: 54, color: '#2E1065' },
  { name: 'Agency & creative', budget: 24000, share: 28, color: '#7C3AED' },
  { name: 'Influencer & PR', budget: 15000, share: 18, color: '#C9961B' },
];

const milestones: PlanMilestone[] = [
  { when: 'Day 1–7', target: 'Launch burst', metric: '$40,000 pledged', state: 'done' as const },
  { when: 'Day 8–14', target: 'Paid scale-up', metric: '$120,000 cumulative', state: 'done' as const },
  { when: 'Day 15–20', target: 'Influencer wave', metric: '$190,000 cumulative', state: 'current' as const },
  { when: 'Day 21–24', target: 'Closing push', metric: '$335,000 goal', state: 'upcoming' as const },
];

export function MarketingPlanView({ plan }: { plan?: Plan | null } = {}) {
  const [saved, setSaved] = useState<{ version: number } | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* As on the applications screen: a new account has no campaign to name. */
  const campaign = plan
    ? { name: plan.campaignName, slug: plan.campaignSlug }
    : campaigns[0]
      ? { name: campaigns[0].name, slug: campaigns[0].slug }
      : { name: 'No campaign yet', slug: '' };
  /*
   * A creator with no plan used to read the illustrative one — a $85,000
   * channel split and its milestones — as their own budget.
   */
  const rows = orDesign(plan?.channels, channels);
  const steps = orDesign(plan?.milestones, milestones);
  const total = rows.reduce((n, c) => n + c.budget, 0);
  const version = plan?.version ?? 3;
  const status = plan?.status ?? 'released to investors';

  async function onSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const names = form.getAll('channelName').map(String);
    const budgets = form.getAll('channelBudget').map(String);

    setPending(true);
    setError(null);

    const res = await fetch('/api/creator/marketing-plans', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        campaign: campaign.slug,
        objective: String(form.get('objective') ?? ''),
        audience: String(form.get('audience') ?? ''),
        geography: String(form.get('geography') ?? ''),
        promotion: String(form.get('promotion') ?? ''),
        channels: names
          .map((name, i) => ({ name, budget: budgets[i] ?? '0', color: rows[i]?.color ?? '#2E1065' }))
          .filter((c) => c.name),
        milestones: steps.map((m) => ({
          when: m.when,
          target: m.target,
          metric: m.metric,
          state: m.state,
        })),
      }),
    });
    const body = await res.json();
    setPending(false);

    if (!body.ok) {
      setError(body.error?.message ?? 'The plan was not saved.');
      return;
    }
    setSaved(body.data);
  }

  return (
    <PortalShell
      accountName="Creator"
      accountRole="Campaign creator"
      crumbs={['Creator portal', 'Marketing plans', campaign.name]}
      nav={withActive(creatorNavigation, 'Marketing plans')}
      widget={
        <>
          <Caption $onDark>PLAN BUDGET</Caption>
          <div style={{ marginTop: 8 }}>
            <Figure $size="xl" $tone="onDark" $display>
              {money(total)}
            </Figure>
          </div>
          <Caption $onDark>across {rows.length} channels</Caption>
          <div style={{ marginTop: 12 }}>
            <StackedBar
              onDark
              segments={rows.map((c) => ({
                label: c.name,
                value: c.share,
                color: c.color,
              }))}
            />
          </div>
        </>
      }
    >
      <form onSubmit={onSave}>
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Eyebrow $tone="royal">Marketing plan</Eyebrow>
          <PortalTitle>
            The plan is the <Serif $tone="royal">deployment schedule</Serif>.
          </PortalTitle>
          <PortalLede>
            What you write here becomes the tranche structure. Channels, budget phasing and
            milestones are what an administrator releases capital against.
          </PortalLede>
        </Fill>
        <Row $gap="sm">
          <Badge $tone="success">
            v{version} · {status.toLowerCase()}
          </Badge>
        </Row>
      </Row>

      {saved ? (
        <div style={{ marginTop: 24 }}>
          <Notice tone="success" title={`Plan saved as v${saved.version} (draft)`}>
            A new version is created on each save. Investors continue to see v{version} until an
            administrator approves the new version.
          </Notice>
        </div>
      ) : null}

      {error ? (
        <div style={{ marginTop: 24 }}>
          <Notice tone="danger" title="The plan was not saved">
            {error}
          </Notice>
        </div>
      ) : null}

      <Row $gap="lg" $align="start" style={{ marginTop: 8 }}>
        <Fill $grow={999} $basis="540px">
          <SectionLabel>
            <SectionLabelTitle>Objectives and audience</SectionLabelTitle>
            <Caption>Campaign: {campaign.name}</Caption>
          </SectionLabel>
          <Card $pad="lg">
            <Field>
              <FieldLabel htmlFor="mp-objective">Marketing objectives</FieldLabel>
              <Textarea
                id="mp-objective"
                name="objective"
                defaultValue={
                  plan?.objective ??
                  'Sustain pledge velocity through the closing window by funding paid acquisition at the point working capital would otherwise run out, and convert the existing audience with a closing-week push.'
                }
              />
            </Field>
            <FieldGrid style={{ marginTop: 20 }}>
              <Field>
                <FieldLabel htmlFor="mp-audience">Target audience</FieldLabel>
                <Input
                  id="mp-audience"
                  name="audience"
                  defaultValue={plan?.audience ?? 'Strategy board game buyers, 25–45'}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="mp-geo">Primary markets</FieldLabel>
                <Input id="mp-geo" name="geography" defaultValue={plan?.geography ?? 'US, UK, DE, CA'} />
              </Field>
            </FieldGrid>
            <div style={{ marginTop: 20 }}>
              <Field>
                <FieldLabel htmlFor="mp-promo">Campaign promotion strategy</FieldLabel>
                <Textarea
                  id="mp-promo"
                  name="promotion"
                  defaultValue={
                    plan?.promotion ??
                    'Three phases: launch burst to establish ranking, paid scale-up against proven creative, and a closing-week push combining influencer coverage with retargeting.'
                  }
                />
              </Field>
            </div>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Channels and budget</SectionLabelTitle>
            <Figure $size="sm" $tone="gold">
              {money(total)} total
            </Figure>
          </SectionLabel>
          <Card $pad="md">
            <StackedBar
              height={14}
              showLegend
              segments={rows.map((c) => ({ label: c.name, value: c.share, color: c.color }))}
            />
            <div style={{ marginTop: 18 }}>
              {rows.map((c) => (
                <ChannelRow key={c.name}>
                  <Field>
                    <Caption>CHANNEL</Caption>
                    <Input
                      name="channelName"
                      defaultValue={c.name}
                      aria-label={`${c.name} channel name`}
                    />
                  </Field>
                  <Field>
                    <Caption>BUDGET</Caption>
                    <Input
                      name="channelBudget"
                      defaultValue={money(c.budget)}
                      aria-label={`${c.name} budget`}
                      $emphasis
                    />
                  </Field>
                  <Field>
                    <Caption>PHASE</Caption>
                    <Select defaultValue="2" aria-label={`${c.name} phase`}>
                      <option value="1">Phase 1 · launch</option>
                      <option value="2">Phase 2 · scale</option>
                      <option value="3">Phase 3 · closing</option>
                    </Select>
                  </Field>
                  <Field>
                    <Caption>SHARE</Caption>
                    <Figure $size="lg" $display>
                      {c.share}%
                    </Figure>
                  </Field>
                </ChannelRow>
              ))}
            </div>
            <Button type="button" $variant="secondary" $size="sm" style={{ marginTop: 18 }}>
              Add a channel
            </Button>
            <Hint>
              The budget here should match the capital requested in the funding application. A
              mismatch is the most common reason a review stalls.
            </Hint>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Expected milestones</SectionLabelTitle>
            <Caption>What each phase should produce</Caption>
          </SectionLabel>
          <Card $pad="md">
            {steps.map((m) => (
              <MilestoneRow key={m.when}>
                <Caption style={{ flex: '0 0 90px' }}>{m.when.toUpperCase()}</Caption>
                <span style={{ flex: '999 1 180px', minWidth: 0, fontSize: 15, fontWeight: 500 }}>
                  {m.target}
                </span>
                <Figure $size="sm">{m.metric}</Figure>
                <Badge
                  $tone={m.state === 'done' ? 'success' : m.state === 'current' ? 'royal' : 'neutral'}
                >
                  {m.state === 'done' ? 'Met' : m.state === 'current' ? 'In progress' : 'Upcoming'}
                </Badge>
              </MilestoneRow>
            ))}
            <Button type="button" $variant="secondary" $size="sm" style={{ marginTop: 18 }}>
              Add a milestone
            </Button>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Supporting documentation</SectionLabelTitle>
            <Caption>Attached to this plan version</Caption>
          </SectionLabel>
          <Card $pad="md">
            <ListRow>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>
                Media plan · agency
                <br />
                <Caption>PDF · 2.4 MB · uploaded 21 Nov</Caption>
              </span>
              <Badge $tone="success">Released</Badge>
            </ListRow>
            <ListRow $last>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>
                Creative samples
                <br />
                <Caption>PDF · 8.1 MB · uploaded 21 Nov</Caption>
              </span>
              <Badge $tone="success">Released</Badge>
            </ListRow>
            <Dropzone style={{ marginTop: 18 }}>
              <DropzoneTitle>Attach supporting material</DropzoneTitle>
              <Caption>PDF, XLSX or PPTX · up to 25 MB</Caption>
              <Button type="button" $variant="secondary" $size="sm" style={{ marginTop: 14 }}>
                Choose file
              </Button>
            </Dropzone>
          </Card>

          <Row $gap="sm" style={{ marginTop: 26 }}>
            <Button type="submit" $variant="primary" $size="lg" disabled={pending}>
              {pending ? 'Saving…' : 'Save as new version'}
            </Button>
            <Button type="button" $variant="secondary" $size="lg">
              Preview as investor
            </Button>
          </Row>
        </Fill>

        <Aside $basis="300px">
          <SectionLabel>
            <SectionLabelTitle>Version history</SectionLabelTitle>
          </SectionLabel>
          <Card $pad="md">
            <ListRow>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>v3 · current</span>
              <Badge $tone="success">Released</Badge>
            </ListRow>
            <ListRow>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>v2</span>
              <Caption>24 Nov</Caption>
            </ListRow>
            <ListRow $last>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>v1</span>
              <Caption>18 Nov</Caption>
            </ListRow>
            <Hint>Investors always see the most recently approved version, not your draft.</Hint>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Why this matters</SectionLabelTitle>
          </SectionLabel>
          <Stack $gap="sm">
            <Card $tone="violet" $pad="md">
              <PanelHeading>It sets the tranches</PanelHeading>
              <Body $size="sm" style={{ marginTop: 10 }}>
                Phase 1 becomes the release on approval, phase 2 the pledge-threshold tranche, and
                phase 3 the closing-week release.
              </Body>
            </Card>
            <Card $pad="md">
              <PanelHeading>Investors read it</PanelHeading>
              <Body $size="sm" style={{ marginTop: 10 }}>
                This is the document an investor uses to judge whether the capital is being spent on
                something that will move the curve.
              </Body>
              <ArrowLink as={Link} href={`/campaigns/${campaign.slug}`} style={{ marginTop: 12 }}>
                See the public listing
              </ArrowLink>
            </Card>
          </Stack>
        </Aside>
      </Row>
      </form>
    </PortalShell>
  );
}
