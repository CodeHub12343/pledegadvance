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
  Mono,
  PanelHeading,
  SectionHeading,
  Serif,
} from '@/components/ui/Typography';
import { creatorNavigation } from '@/data/creator-nav';
import { withActive } from '@/lib/nav';

const Includes = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: ${({ theme }) => theme.space[5]} ${({ theme }) => theme.space[8]};
  margin-top: ${({ theme }) => theme.space[6]};

  > div {
    border-top: 2px solid ${({ theme }) => theme.color.midnight300};
    padding-top: ${({ theme }) => theme.space[4]};
  }
`;

const includes = [
  {
    title: 'Investment summary',
    body: 'A single page an investor can read in two minutes: what the campaign is, what the capital buys and what the arrangement looks like.',
  },
  {
    title: 'Campaign economics',
    body: 'Reward costs, fulfilment cost per unit, margin per tier and the pledge figures reviewers ask about first.',
  },
  {
    title: 'Marketing case',
    body: 'The channel plan expressed as spend against expected pledge response, with the assumptions written down.',
  },
  {
    title: 'Risk register',
    body: 'Manufacturing, fulfilment, platform and timing risks stated plainly, with what would mitigate each.',
  },
];

/** Stages of the manually administered service. */
const stages = [
  { label: 'Requested', when: 'Step 1', state: 'done' as const },
  { label: 'Payment', when: 'Step 2', state: 'current' as const },
  { label: 'Prepared by Rabbit Capital', when: 'Step 3', state: 'upcoming' as const },
  { label: 'Delivered to you', when: 'Step 4', state: 'upcoming' as const },
  { label: 'Uploaded and released', when: 'Step 5', state: 'upcoming' as const },
];

export function SharkReadyView({
  campaignOptions = [],
  existing = null,
}: {
  campaignOptions?: { slug: string; name: string }[];
  existing?: { ref: string; status: string; campaignName: string } | null;
} = {}) {
  const [step, setStep] = useState<'request' | 'pay' | 'paid' | 'upload'>(
    existing ? 'pay' : 'request',
  );
  const [request, setRequest] = useState(existing);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onRequest(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);

    setPending(true);
    setError(null);

    const res = await fetch('/api/creator/blueprint', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        campaign: String(form.get('campaign') ?? ''),
        contactName: String(form.get('contactName') ?? ''),
        email: String(form.get('email') ?? ''),
        phone: String(form.get('phone') ?? ''),
        notes: String(form.get('notes') ?? ''),
        priceQuoted: '$500',
      }),
    });
    const body = await res.json();
    setPending(false);

    if (!body.ok) {
      setError(
        body.error?.fields?.contactName ??
          body.error?.fields?.email ??
          body.error?.message ??
          'The request was not recorded.',
      );
      return;
    }

    setRequest({
      ref: body.data.ref,
      status: body.data.status,
      campaignName:
        campaignOptions.find((c) => c.slug === form.get('campaign'))?.name ?? '',
    });
    setStep('pay');
  }

  return (
    <PortalShell
      accountName="Creator"
      accountRole="Campaign creator"
      crumbs={['Creator portal', 'Shark Ready blueprint']}
      nav={withActive(creatorNavigation, 'Shark Ready blueprint')}
      widget={
        <>
          <Caption $onDark>SERVICE</Caption>
          <div style={{ marginTop: 8 }}>
            <Figure $size="xl" $display style={{ color: '#E8C77A' }}>
              $500
            </Figure>
          </div>
          <Caption $onDark>one-time · per campaign</Caption>
          <div style={{ marginTop: 10 }}>
            <Badge $tone="gold">
              {step === 'request' ? 'Not requested' : step === 'upload' ? 'Delivered' : 'In progress'}
            </Badge>
          </div>
        </>
      }
    >
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Eyebrow $tone="gold">Shark Ready Investor Blueprint</Eyebrow>
          <PortalTitle>
            The document an investor <Serif $tone="royal">actually</Serif> reads.
          </PortalTitle>
          <PortalLede>
            A $500 documentation service prepared by Shark Ready through Rabbit Capital. Optional,
            and administered by hand — there is no automated provider integration.
          </PortalLede>
        </Fill>
        <Badge $tone="neutral">Third-party service</Badge>
      </Row>

      <div style={{ marginTop: 26 }}>
        <Card $tone="midnight" $pad="lg">
          <Row $justify="between" $align="start" $gap="xl">
            <Fill $grow={999} $basis="420px">
              <Eyebrow $tone="gold">What you receive</Eyebrow>
              <SectionHeading style={{ color: '#FFFFFF', fontSize: 30, marginTop: 12 }}>
                Four sections, prepared from your campaign.
              </SectionHeading>
              <Includes>
                {includes.map((i) => (
                  <div key={i.title}>
                    <div style={{ color: '#FFFFFF', fontSize: 16, fontWeight: 600 }}>{i.title}</div>
                    <Body $onDark $size="sm" style={{ marginTop: 8 }}>
                      {i.body}
                    </Body>
                  </div>
                ))}
              </Includes>
            </Fill>
            <Aside $basis="260px">
              <Card $tone="canvas" $pad="md">
                <Caption>PRICE</Caption>
                <Figure $size="display" $display $tone="royal">
                  $500
                </Figure>
                <Caption>One-time, per campaign</Caption>
                <div style={{ marginTop: 16 }}>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Turnaround</span>
                    <Caption>7–10 business days</Caption>
                  </ListRow>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Prepared by</span>
                    <Caption>Rabbit Capital</Caption>
                  </ListRow>
                  <ListRow $last>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Required?</span>
                    <Caption>No</Caption>
                  </ListRow>
                </div>
                <Hint>
                  A financing application can be submitted without it. It exists to speed up review
                  where documentation is thin.
                </Hint>
              </Card>
            </Aside>
          </Row>
        </Card>
      </div>

      <Row $gap="lg" $align="start" style={{ marginTop: 8 }}>
        <Fill $grow={999} $basis="520px">
          <SectionLabel>
            <SectionLabelTitle>Request the service</SectionLabelTitle>
            <Caption>
              {step === 'request'
                ? 'Step 1 of 3'
                : step === 'pay'
                  ? 'Step 2 of 3'
                  : 'Step 3 of 3'}
            </Caption>
          </SectionLabel>

          <Card $pad="lg">
            {step === 'request' ? (
              <form onSubmit={onRequest}>
                <SectionHeading style={{ fontSize: 26 }}>Service request</SectionHeading>
                <Caption>Rabbit Capital contacts you directly once payment clears</Caption>

                <FieldGrid style={{ marginTop: 22 }}>
                  <Field>
                    <FieldLabel htmlFor="sr-campaign">Campaign</FieldLabel>
                    <Select id="sr-campaign" name="campaign" defaultValue={campaignOptions[0]?.slug}>
                      {campaignOptions.length ? (
                        campaignOptions.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.name}
                          </option>
                        ))
                      ) : (
                        <option value="">No campaign yet</option>
                      )}
                    </Select>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="sr-contact">Contact name</FieldLabel>
                    <Input
                      id="sr-contact"
                      name="contactName"
                      required
                      placeholder="Who Rabbit Capital should ask for"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="sr-email">Email</FieldLabel>
                    <Input
                      id="sr-email"
                      name="email"
                      type="email"
                      required
                      placeholder="name@company.com"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="sr-phone">Phone</FieldLabel>
                    <Input id="sr-phone" name="phone" placeholder="Optional" />
                  </Field>
                </FieldGrid>

                <div style={{ marginTop: 20 }}>
                  <Field>
                    <FieldLabel htmlFor="sr-context">Anything they should know</FieldLabel>
                    <Textarea
                      id="sr-context"
                      name="notes"
                      placeholder="Existing documentation, deadlines, or the parts of the campaign you want emphasised."
                    />
                  </Field>
                </div>

                <div style={{ marginTop: 20 }}>
                  <Notice tone="info" title="How this is administered">
                    PledgeAdvance records the request and the payment, then passes the brief to
                    Rabbit Capital by hand. There is no automated provider integration, and the
                    blueprint is prepared and delivered outside this platform.
                  </Notice>
                </div>

                <div style={{ marginTop: 20 }}>
                  <CheckboxRow>
                    <input id="sr-terms" type="checkbox" required />
                    <label htmlFor="sr-terms">
                      I understand the blueprint is a third-party service, that the $500 fee is for
                      documentation only, and that it is neither an approval of financing nor a
                      promise of investor interest.
                    </label>
                  </CheckboxRow>
                </div>

                {error ? (
                  <div style={{ marginTop: 16 }}>
                    <Notice tone="danger" title="The request was not recorded">
                      {error}
                    </Notice>
                  </div>
                ) : null}

                <Button
                  type="submit"
                  $variant="primary"
                  $size="lg"
                  style={{ marginTop: 24 }}
                  disabled={pending}
                >
                  {pending ? 'Recording…' : 'Continue to payment'}
                </Button>
              </form>
            ) : null}

            {step === 'pay' ? (
              <>
                <SectionHeading style={{ fontSize: 26 }}>Payment</SectionHeading>
                <Caption>
                  {request
                    ? `$500, one-time · ${request.ref} · ${request.status.toLowerCase()}`
                    : '$500, one-time, for this campaign'}
                </Caption>

                <div style={{ marginTop: 22 }}>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', fontSize: 15 }}>
                      Shark Ready Investor Blueprint
                      <br />
                      <Caption>
                        {request?.campaignName
                          ? `${request.campaignName} · documentation service`
                          : 'Documentation service'}
                      </Caption>
                    </span>
                    <Figure $size="lg" $tone="royal">
                      $500.00
                    </Figure>
                  </ListRow>
                  <ListRow $last>
                    <span style={{ flex: '999 1 auto', fontSize: 15, fontWeight: 600 }}>
                      Total due
                    </span>
                    <Figure $size="lg" $tone="gold">
                      $500.00
                    </Figure>
                  </ListRow>
                </div>

                <div style={{ marginTop: 22 }}>
                  <Notice tone="warning" title="Payment is not yet connected">
                    No payment provider is configured in this build, so no card can be charged
                    here. An administrator records payment manually and the status below updates.
                  </Notice>
                </div>

                <div style={{ marginTop: 22 }}>
                  <FieldLabel as="div">Payment method</FieldLabel>
                  <Stack $gap="sm" style={{ marginTop: 10 }}>
                    <Card $pad="sm">
                      <Row $justify="between" $align="center" $gap="sm">
                        <span style={{ fontSize: 15, fontWeight: 500 }}>
                          Invoice from Rabbit Capital
                          <br />
                          <Caption>Issued within one business day, payable by transfer</Caption>
                        </span>
                        <Badge $tone="success">Available</Badge>
                      </Row>
                    </Card>
                    <Card $pad="sm">
                      <Row $justify="between" $align="center" $gap="sm">
                        <span style={{ fontSize: 15, fontWeight: 500 }}>
                          Card payment
                          <br />
                          <Caption>Pending a configured payment provider</Caption>
                        </span>
                        <Badge $tone="neutral">Not available</Badge>
                      </Row>
                    </Card>
                  </Stack>
                </div>

                <Row $gap="sm" style={{ marginTop: 24 }}>
                  <Button type="button" $variant="primary" $size="lg" onClick={() => setStep('paid')}>
                    Request an invoice
                  </Button>
                  <Button type="button" $variant="ghost" onClick={() => setStep('request')}>
                    Back
                  </Button>
                </Row>
              </>
            ) : null}

            {step === 'paid' ? (
              <>
                <Notice
                  tone="success"
                  title={request ? `Request ${request.ref} recorded` : 'Request recorded'}
                >
                  Your request is logged and an invoice is on its way. Rabbit Capital begins once
                  payment is recorded by an administrator.
                </Notice>
                <div style={{ marginTop: 22 }}>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Reference</span>
                    <Mono>SRB-0318</Mono>
                  </ListRow>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Fee</span>
                    <Figure $size="sm" $tone="gold">
                      $500.00
                    </Figure>
                  </ListRow>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Payment status</span>
                    <Badge $tone="warning">Awaiting payment</Badge>
                  </ListRow>
                  <ListRow $last>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Service status</span>
                    <Badge $tone="neutral">Not started</Badge>
                  </ListRow>
                </div>
                <Row $gap="sm" style={{ marginTop: 24 }}>
                  <Button type="button" $variant="secondary" onClick={() => setStep('upload')}>
                    Blueprint has arrived — upload it
                  </Button>
                  <ButtonLink as={Link} href="/creator/documents" $variant="ghost">
                    Document center
                  </ButtonLink>
                </Row>
              </>
            ) : null}

            {step === 'upload' ? (
              <>
                <SectionHeading style={{ fontSize: 26 }}>Upload your blueprint</SectionHeading>
                <Caption>Then choose whether to release it to verified investors</Caption>

                <Dropzone style={{ marginTop: 22 }}>
                  <DropzoneTitle>Drop the completed blueprint, or choose a file</DropzoneTitle>
                  <Caption>PDF · up to 25 MB</Caption>
                  <Button type="button" $variant="secondary" $size="sm" style={{ marginTop: 14 }}>
                    Choose file
                  </Button>
                </Dropzone>

                <div style={{ marginTop: 20 }}>
                  <CheckboxRow>
                    <input id="sr-release" type="checkbox" defaultChecked />
                    <label htmlFor="sr-release">
                      Make this available to verified investors reviewing the campaign. You can
                      withdraw it at any time.
                    </label>
                  </CheckboxRow>
                </div>

                <Row $gap="sm" style={{ marginTop: 24 }}>
                  <ButtonLink as={Link} href="/creator/documents" $variant="primary" $size="lg">
                    Upload and release
                  </ButtonLink>
                  <Button type="button" $variant="ghost" onClick={() => setStep('paid')}>
                    Back
                  </Button>
                </Row>
              </>
            ) : null}
          </Card>
        </Fill>

        <Aside $basis="300px">
          <SectionLabel>
            <SectionLabelTitle>Service status</SectionLabelTitle>
          </SectionLabel>
          <Card $pad="md">
            <StepTimeline
              steps={
                step === 'request'
                  ? stages.map((s, i) => ({ ...s, state: i === 0 ? 'current' : 'upcoming' }))
                  : step === 'upload'
                    ? stages.map((s, i) => ({
                        ...s,
                        state: i < 4 ? 'done' : 'current',
                      }))
                    : stages
              }
            />
            <Hint>
              Statuses are set by an administrator as the service progresses. Nothing here is
              updated automatically by the provider.
            </Hint>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Do you need it?</SectionLabelTitle>
          </SectionLabel>
          <Stack $gap="sm">
            <Card $tone="violet" $pad="md">
              <PanelHeading>Probably yes, if</PanelHeading>
              <div style={{ marginTop: 10 }}>
                <ListRow>You have no investor-facing pack</ListRow>
                <ListRow>Reward economics are not written down</ListRow>
                <ListRow $last>Review asked for better documentation</ListRow>
              </div>
            </Card>
            <Card $pad="md">
              <PanelHeading>Probably not, if</PanelHeading>
              <div style={{ marginTop: 10 }}>
                <ListRow>You already have a current pitch pack</ListRow>
                <ListRow $last>A prior campaign&rsquo;s documentation still holds</ListRow>
              </div>
              <ArrowLink as={Link} href="/creator/documents" style={{ marginTop: 12 }}>
                See what you already have
              </ArrowLink>
            </Card>
          </Stack>
        </Aside>
      </Row>
    </PortalShell>
  );
}
