'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
  CheckboxRow,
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
import { Notice } from '@/components/ui/States';
import { StepTimeline } from '@/components/ui/Timeline';
import {
  Body,
  Caption,
  Eyebrow,
  FieldLabel,
  Figure,
  PanelHeading,
  SectionHeading,
  Serif,
} from '@/components/ui/Typography';
import { creatorNavigation } from '@/data/creator-nav';
import { platformTerms } from '@/data/platform';
import { withActive } from '@/lib/nav';

const steps = [
  { id: 1, label: 'Campaign', hint: 'Name, link, category, dates' },
  { id: 2, label: 'Funding', hint: 'Goal, pledges, rewards' },
  { id: 3, label: 'Capital', hint: 'Amount sought and its use' },
  { id: 4, label: 'Evidence', hint: 'Media and documentation' },
  { id: 5, label: 'Review', hint: 'Check and submit' },
];

const StepRail = styled.ol`
  display: flex;
  flex-wrap: wrap;
  margin: 0;
  padding: 0;
  border-top: 1px solid ${({ theme }) => theme.color.line};
`;

const StepItem = styled.li<{ $state: 'done' | 'current' | 'upcoming' }>`
  flex: 1 1 150px;
  min-width: 0;
  padding: ${({ theme }) => `${theme.space[4]} ${theme.space[4]} ${theme.space[4]} 0`};
  border-top: 3px solid
    ${({ theme, $state }) =>
      $state === 'done'
        ? theme.color.success
        : $state === 'current'
          ? theme.color.royal700
          : theme.color.line};
  margin-top: -1px;
`;

const Allocation = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: ${({ theme }) => theme.space[4]};
  margin-top: ${({ theme }) => theme.space[4]};
`;

export function AddCampaignView() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState<{ slug: string; name: string } | null>(null);

  /*
   * Each step replaces the previous one, so its inputs unmount and their
   * values would be gone by the last step. The draft collects them as you
   * go, and every field reads its value back from here — which is also what
   * makes Back show what you typed, and Save draft able to send anything.
   */
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [pending, setPending] = useState<'draft' | 'submit' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  function collect(form: HTMLFormElement) {
    const next = { ...draft };
    for (const [key, value] of new FormData(form).entries()) {
      if (typeof value === 'string') next[key] = value;
    }
    setDraft(next);
    return next;
  }

  /** Spend inputs arrive as `spend:Paid acquisition`; the rest are columns. */
  function toPayload(values: Record<string, string>, asDraft: boolean) {
    const spend = Object.entries(values)
      .filter(([k, v]) => k.startsWith('spend:') && v)
      .map(([k, v]) => ({ label: k.slice(6), amount: Number(v.replace(/[^0-9.]/g, '')) || 0 }));

    const body: Record<string, unknown> = { draft: asDraft, spend };
    for (const [k, v] of Object.entries(values)) {
      if (k.startsWith('spend:') || k === 'accurate' || k === 'risk') continue;
      body[k] = v;
    }
    // The select offers lower-case ids; the record stores the display name.
    const category = String(values.category ?? 'Tabletop');
    body.category = category.charAt(0).toUpperCase() + category.slice(1).toLowerCase();
    return body;
  }

  async function send(values: Record<string, string>, asDraft: boolean) {
    setPending(asDraft ? 'draft' : 'submit');
    setError(null);
    setFields({});

    const res = await fetch('/api/creator/campaigns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(toPayload(values, asDraft)),
    });
    const body = await res.json();
    setPending(null);

    if (!body.ok) {
      setError(body.error?.message ?? 'The campaign was not saved.');
      setFields(body.error?.fields ?? {});
      if (body.error?.fields?.name) setStep(1);
      return;
    }
    if (asDraft) {
      router.push('/creator/campaigns');
      return;
    }
    setSubmitted(body.data);
  }

  /** What the review step reports, read from the draft rather than asserted. */
  const checklist = [
    {
      label: 'Campaign record',
      done: Boolean(draft.name && draft.kickstarterUrl),
      missing: 'Name and link',
    },
    {
      label: 'Funding and rewards',
      done: Boolean(draft.goal && draft.pledged),
      missing: 'Goal and pledges',
    },
    {
      label: 'Capital request',
      done: Boolean(draft.capitalRequested),
      missing: 'Amount',
    },
  ];

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = collect(e.currentTarget);
    if (step < steps.length) {
      setStep(step + 1);
      return;
    }
    await send(values, false);
  }

  const state = (id: number) => (id < step ? 'done' : id === step ? 'current' : 'upcoming');

  return (
    <PortalShell
      accountName="Creator"
      accountRole="Campaign creator"
      crumbs={['Creator portal', 'Add campaign']}
      nav={withActive(creatorNavigation, 'Add campaign')}
      widget={
        <>
          <Caption $onDark>NEW CAMPAIGN</Caption>
          <div style={{ color: '#FFFFFF', fontWeight: 600, fontSize: 15, marginTop: 6 }}>
            Step {step} of {steps.length}
          </div>
          <Caption $onDark>{steps[step - 1].hint}</Caption>
          <Caption $onDark>Saved as a draft automatically</Caption>
        </>
      }
    >
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Eyebrow $tone="royal">Add campaign</Eyebrow>
          <PortalTitle>
            Describe the campaign, then what the <Serif $tone="royal">capital</Serif> buys.
          </PortalTitle>
          <PortalLede>
            Five steps. Nothing submits until the last one, and a draft is kept if you leave
            partway.
          </PortalLede>
        </Fill>
        <Badge $tone="neutral">Draft · saved 2 min ago</Badge>
      </Row>

      <div style={{ marginTop: 28 }}>
        <StepRail>
          {steps.map((s) => (
            <StepItem key={s.id} $state={state(s.id)}>
              <Row $justify="between" $align="baseline" $gap="sm">
                <Figure
                  $size="sm"
                  $tone={state(s.id) === 'upcoming' ? 'muted' : 'royal'}
                  style={{ fontSize: 12 }}
                >
                  {String(s.id).padStart(2, '0')}
                </Figure>
                {state(s.id) === 'done' ? <Badge $tone="success">Done</Badge> : null}
              </Row>
              <div
                style={{
                  fontSize: 15,
                  fontWeight: 600,
                  marginTop: 6,
                  color: state(s.id) === 'upcoming' ? '#6B6480' : undefined,
                }}
              >
                {s.label}
              </div>
              <Caption>{s.hint}</Caption>
            </StepItem>
          ))}
        </StepRail>
      </div>

      <Row $gap="lg" $align="start" style={{ marginTop: 8 }}>
        <Fill $grow={999} $basis="540px">
          <SectionLabel>
            <SectionLabelTitle>
              {steps[step - 1].id}. {steps[step - 1].label}
            </SectionLabelTitle>
            <Caption>All fields can be revised before submission</Caption>
          </SectionLabel>

          <Card $pad="lg">
            {submitted ? (
              <>
                <Notice tone="success" title={`${submitted.name} submitted for review`}>
                  An administrator will assess the campaign, the marketing plan and the capital
                  request. The review target is five business days.
                </Notice>
                <div style={{ marginTop: 24 }}>
                  <StepTimeline
                    steps={[
                      { label: 'Submitted', when: 'Just now', state: 'done' },
                      { label: 'In review', when: '5 days', state: 'current' },
                      { label: 'Decision', when: 'Pending', state: 'upcoming' },
                      { label: 'Syndication', when: 'Pending', state: 'upcoming' },
                    ]}
                  />
                </div>
                <Row $gap="sm" style={{ marginTop: 26 }}>
                  <ButtonLink as={Link} href="/creator/applications" $variant="primary">
                    Track the application
                  </ButtonLink>
                  <Button
                    type="button"
                    $variant="ghost"
                    onClick={() => {
                      setSubmitted(null);
                      setDraft({});
                      setStep(1);
                    }}
                  >
                    Add another campaign
                  </Button>
                </Row>
              </>
            ) : (
              <form onSubmit={onSubmit}>
                {error ? (
                  <div style={{ marginBottom: 20 }}>
                    <Notice tone="danger" title="Not saved">
                      {error}
                    </Notice>
                  </div>
                ) : null}

                {step === 1 ? (
                  <>
                    <SectionHeading style={{ fontSize: 26 }}>Campaign record</SectionHeading>
                    <Caption>What the campaign is, and where it lives</Caption>
                    <FieldGrid style={{ marginTop: 22 }}>
                      <Field>
                        <FieldLabel htmlFor="ac-name">Campaign name</FieldLabel>
                        <Input id="ac-name" name="name" required defaultValue={draft.name ?? ''} placeholder="Your campaign title" />
                        {fields.name ? <Hint role="alert">{fields.name}</Hint> : null}
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="ac-category">Category</FieldLabel>
                        <Select id="ac-category" name="category" defaultValue={draft.category ?? 'Tabletop'}>
                          <option value="tabletop">Tabletop</option>
                          <option value="hardware">Hardware</option>
                          <option value="design">Design</option>
                        </Select>
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="ac-url">Kickstarter URL</FieldLabel>
                        <Input
                          id="ac-url"
                          name="kickstarterUrl"
                          type="url"
                          required
                          placeholder="https://kickstarter.com/projects/..."
                        />
                        <Hint>The public campaign page investors will be linked to.</Hint>
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="ac-stage">Campaign stage</FieldLabel>
                        <Select id="ac-stage" name="stage" defaultValue={draft.stage ?? 'live'}>
                          <option value="live">Live now</option>
                          <option value="soon">Launching within 30 days</option>
                          <option value="planning">In planning</option>
                        </Select>
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="ac-launch">Launch date</FieldLabel>
                        <Input id="ac-launch" name="launchDate" type="date" defaultValue={draft.launchDate ?? ''} />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="ac-close">Closing date</FieldLabel>
                        <Input id="ac-close" name="closeDate" type="date" defaultValue={draft.closeDate ?? ''} />
                      </Field>
                    </FieldGrid>
                    <div style={{ marginTop: 20 }}>
                      <Field>
                        <FieldLabel htmlFor="ac-desc">Campaign description</FieldLabel>
                        <Textarea
                          id="ac-desc"
                          name="blurb"
                          required
                          placeholder="What the product is, who it is for, and why it is working."
                        />
                        <Hint>This appears on the public listing. 150–400 words is typical.</Hint>
                      </Field>
                    </div>
                  </>
                ) : null}

                {step === 2 ? (
                  <>
                    <SectionHeading style={{ fontSize: 26 }}>Funding and rewards</SectionHeading>
                    <Caption>Where the campaign stands today</Caption>
                    <FieldGrid style={{ marginTop: 22 }}>
                      <Field>
                        <FieldLabel htmlFor="ac-goal">Funding goal</FieldLabel>
                        <Input id="ac-goal" name="goal" defaultValue={draft.goal ?? ''} placeholder="$0" $emphasis />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="ac-pledged">Pledged to date</FieldLabel>
                        <Input id="ac-pledged" name="pledged" defaultValue={draft.pledged ?? ''} placeholder="$0" $emphasis />
                        <Hint>As shown on the campaign page today.</Hint>
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="ac-backers">Backers to date</FieldLabel>
                        <Input id="ac-backers" name="backers" defaultValue={draft.backers ?? ''} placeholder="0" />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="ac-avg">Average pledge</FieldLabel>
                        <Input id="ac-avg" name="averagePledge" defaultValue={draft.averagePledge ?? ''} placeholder="$0" />
                      </Field>
                    </FieldGrid>
                    <div style={{ marginTop: 20 }}>
                      <Field>
                        <FieldLabel htmlFor="ac-rewards">Reward tiers</FieldLabel>
                        <Textarea
                          id="ac-rewards"
                          name="rewards"
                          placeholder="Tier name, price, what it includes, and the unit cost to fulfil."
                        />
                        <Hint>
                          Reward economics matter to an assessment as much as the pledge total.
                        </Hint>
                      </Field>
                    </div>
                    <div style={{ marginTop: 20 }}>
                      <Field>
                        <FieldLabel htmlFor="ac-product">Product detail</FieldLabel>
                        <Textarea
                          id="ac-product"
                          name="productSummary"
                          placeholder="Manufacturing status, fulfilment plan and expected delivery."
                        />
                      </Field>
                    </div>
                  </>
                ) : null}

                {step === 3 ? (
                  <>
                    <SectionHeading style={{ fontSize: 26 }}>Capital requested</SectionHeading>
                    <Caption>The amount, and exactly what it buys</Caption>
                    <div style={{ marginTop: 22 }}>
                      <Field>
                        <FieldLabel htmlFor="ac-capital">Marketing capital requested</FieldLabel>
                        <Input id="ac-capital" name="capitalRequested" defaultValue={draft.capitalRequested ?? ''} placeholder="$0" $emphasis />
                        <Hint>
                          A {platformTerms.advanceCeiling} ceiling has been discussed as a
                          preliminary figure. The limit is set per campaign by an administrator.
                        </Hint>
                      </Field>
                    </div>

                    <div style={{ marginTop: 22 }}>
                      <FieldLabel as="div">Intended use of funding</FieldLabel>
                      <Allocation>
                        <Field>
                          <Caption>PAID ACQUISITION</Caption>
                          <Input name="spend:Paid acquisition" defaultValue={draft['spend:Paid acquisition'] ?? ''} placeholder="$0" aria-label="Paid acquisition budget" />
                        </Field>
                        <Field>
                          <Caption>AGENCY &amp; CREATIVE</Caption>
                          <Input name="spend:Agency &amp; creative" defaultValue={draft['spend:Agency &amp; creative'] ?? ''} placeholder="$0" aria-label="Agency and creative budget" />
                        </Field>
                        <Field>
                          <Caption>INFLUENCER &amp; PR</Caption>
                          <Input name="spend:Influencer &amp; PR" defaultValue={draft['spend:Influencer &amp; PR'] ?? ''} placeholder="$0" aria-label="Influencer and PR budget" />
                        </Field>
                      </Allocation>
                      <Hint>
                        The breakdown becomes the deployment schedule, so be specific. It can be
                        revised before approval.
                      </Hint>
                    </div>

                    <div style={{ marginTop: 22 }}>
                      <Field>
                        <FieldLabel htmlFor="ac-pref">Funding structure preference</FieldLabel>
                        <Select id="ac-pref" name="releasePreference" defaultValue={draft.releasePreference ?? 'staged'}>
                          <option value="staged">Staged against milestones</option>
                          <option value="single">Single release on approval</option>
                          <option value="open">Open to the administrator&rsquo;s proposal</option>
                        </Select>
                        <Hint>
                          A preference, not a term. The structure is settled in the agreement.
                        </Hint>
                      </Field>
                    </div>
                  </>
                ) : null}

                {step === 4 ? (
                  <>
                    <SectionHeading style={{ fontSize: 26 }}>Media and evidence</SectionHeading>
                    <Caption>What investors will see, and what reviewers need</Caption>

                    <div style={{ marginTop: 22 }}>
                      <FieldLabel>Campaign images and video</FieldLabel>
                      <Dropzone>
                        <DropzoneTitle>Product photography, key art, campaign video</DropzoneTitle>
                        <Caption>JPG, PNG or MP4 · up to 25 MB each</Caption>
                        <Button type="button" $variant="secondary" $size="sm" style={{ marginTop: 14 }}>
                          Choose files
                        </Button>
                      </Dropzone>
                      <Hint>The first image becomes the listing cover.</Hint>
                    </div>

                    <div style={{ marginTop: 22 }}>
                      <FieldLabel>Marketing plan</FieldLabel>
                      <Dropzone>
                        <DropzoneTitle>Channels, budget, audience and milestones</DropzoneTitle>
                        <Caption>PDF or DOCX · required before review</Caption>
                        <Button type="button" $variant="secondary" $size="sm" style={{ marginTop: 14 }}>
                          Choose file
                        </Button>
                      </Dropzone>
                      <Hint>
                        Or build it in the portal instead —{' '}
                        <Link href="/creator/marketing-plan">open the marketing plan editor</Link>.
                      </Hint>
                    </div>

                    <div style={{ marginTop: 22 }}>
                      <FieldLabel>Financial summary</FieldLabel>
                      <Dropzone>
                        <DropzoneTitle>Campaign economics and reward costs</DropzoneTitle>
                        <Caption>PDF or XLSX · required before review</Caption>
                        <Button type="button" $variant="secondary" $size="sm" style={{ marginTop: 14 }}>
                          Choose file
                        </Button>
                      </Dropzone>
                    </div>

                    <div style={{ marginTop: 22 }}>
                      <Notice tone="info" title="Optional: Shark Ready Investor Blueprint">
                        A $500 third-party documentation service that produces the investor-facing
                        pack. Not required, and it can be added later.
                      </Notice>
                    </div>
                  </>
                ) : null}

                {step === 5 ? (
                  <>
                    <SectionHeading style={{ fontSize: 26 }}>Review and submit</SectionHeading>
                    <Caption>Check the record before it enters the review queue</Caption>

                    <div style={{ marginTop: 22 }}>
                      {checklist.map((item, i) => (
                        <ListRow key={item.label} $last={i === checklist.length - 1}>
                          <span style={{ flex: '999 1 auto', fontSize: 15 }}>{item.label}</span>
                          <Badge $tone={item.done ? 'success' : 'warning'}>
                            {item.done ? 'Complete' : item.missing}
                          </Badge>
                        </ListRow>
                      ))}
                    </div>

                    <div style={{ marginTop: 20 }}>
                      <Notice
                        tone={checklist.every((c) => c.done) ? 'info' : 'warning'}
                        title={
                          checklist.every((c) => c.done)
                            ? 'Documents are uploaded after submission'
                            : `${checklist.filter((c) => !c.done).length} item${checklist.filter((c) => !c.done).length === 1 ? ' is' : 's are'} incomplete`
                        }
                      >
                        A campaign can be submitted with items outstanding, but review does not
                        begin until they are complete. Media, the marketing plan and the financial
                        summary are uploaded from the documents screen once the record exists.
                      </Notice>
                    </div>

                    <div style={{ marginTop: 22 }}>
                      <CheckboxRow>
                        <input id="ac-accurate" name="accurate" type="checkbox" required />
                        <label htmlFor="ac-accurate">
                          The information in this record is accurate to the best of my knowledge,
                          and the campaign figures reflect the campaign page today.
                        </label>
                      </CheckboxRow>
                    </div>
                    <div style={{ marginTop: 14 }}>
                      <CheckboxRow>
                        <input id="ac-risk" name="risk" type="checkbox" required />
                        <label htmlFor="ac-risk">
                          I understand that submission is not an approval, that terms are proposed
                          per campaign, and that financing carries risk for both sides.
                        </label>
                      </CheckboxRow>
                    </div>
                  </>
                ) : null}

                <Row $justify="between" $gap="sm" style={{ marginTop: 28 }}>
                  <Button
                    type="button"
                    $variant="ghost"
                    disabled={step === 1}
                    onClick={(e) => {
                      const form = (e.currentTarget as HTMLElement).closest('form');
                      if (form) collect(form);
                      setStep(step - 1);
                    }}
                  >
                    Back
                  </Button>
                  <Row $gap="sm">
                    <Button
                      type="button"
                      $variant="secondary"
                      disabled={pending !== null}
                      onClick={(e) => {
                        const form = (e.currentTarget as HTMLElement).closest('form');
                        if (!form) return;
                        void send(collect(form), true);
                      }}
                    >
                      {pending === 'draft' ? 'Saving…' : 'Save draft'}
                    </Button>
                    <Button type="submit" $variant="primary" disabled={pending !== null}>
                      {pending === 'submit'
                        ? 'Submitting…'
                        : step === steps.length
                          ? 'Submit for review'
                          : 'Continue'}
                    </Button>
                  </Row>
                </Row>
              </form>
            )}
          </Card>
        </Fill>

        <Aside $basis="300px">
          <SectionLabel>
            <SectionLabelTitle>What happens next</SectionLabelTitle>
          </SectionLabel>
          <Card $pad="md">
            <Body $size="sm">
              Submission puts the campaign in the administrative review queue. The review target is
              five business days, and reviewers can approve, decline or ask for more information.
            </Body>
            <div style={{ marginTop: 16 }}>
              <ListRow>
                <span style={{ flex: '999 1 auto', fontSize: 14 }}>Review target</span>
                <Figure $size="sm">5 days</Figure>
              </ListRow>
              <ListRow>
                <span style={{ flex: '999 1 auto', fontSize: 14 }}>Commitment now</span>
                <Caption>None</Caption>
              </ListRow>
              <ListRow $last>
                <span style={{ flex: '999 1 auto', fontSize: 14 }}>Editable after</span>
                <Caption>Yes, until approval</Caption>
              </ListRow>
            </div>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Need the documentation?</SectionLabelTitle>
          </SectionLabel>
          <Card $tone="midnight" $pad="md">
            <PanelHeading style={{ color: '#FFFFFF' }}>Shark Ready blueprint</PanelHeading>
            <Body $onDark $size="sm" style={{ marginTop: 10 }}>
              $500, optional, administered manually. It produces the investor-facing pack if you do
              not already have one.
            </Body>
            <ArrowLink
              as={Link}
              href="/creator/shark-ready"
              style={{ marginTop: 14, color: '#E8C77A' }}
            >
              See the service
            </ArrowLink>
          </Card>
        </Aside>
      </Row>
    </PortalShell>
  );
}
