'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import styled from 'styled-components';
import {
  CtaHeading,
  EditorialRow,
  Masthead,
  RowBody,
  RowMeta,
  RowNumber,
  RowTitle,
} from '@/components/marketing/Editorial';
import { ChapterHead } from '@/components/marketing/Shared';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { SiteHeader, Ticker } from '@/components/marketing/SiteHeader';
import { Badge } from '@/components/ui/Badge';
import { ArrowLink, Button, ButtonLink } from '@/components/ui/Button';
import { Card, ListRow } from '@/components/ui/Card';
import {
  CheckboxRow,
  Dropzone,
  DropzoneTitle,
  Field,
  FieldGrid,
  FormActions,
  Hint,
  Input,
  Select,
  Textarea,
} from '@/components/ui/Form';
import { Aside, Band, Container, Fill, Row, Stack } from '@/components/ui/Layout';
import { Notice } from '@/components/ui/States';
import {
  Body,
  Caption,
  FieldLabel,
  PanelHeading,
  SectionHeading,
  Serif,
} from '@/components/ui/Typography';
import { contactRoutes } from '@/data/content';

const EmailLink = styled.a`
  font-family: ${({ theme }) => theme.font.mono};
  font-size: ${({ theme }) => theme.fontSize.xs};
  color: ${({ theme }) => theme.color.royal700};
  word-break: break-all;
`;

const subjects = [
  { value: 'general', label: 'General enquiry' },
  { value: 'financing', label: 'Campaign financing' },
  { value: 'partnership', label: 'Partnership' },
  { value: 'investor', label: 'Investor relations' },
  { value: 'support', label: 'Account support' },
];

export function ContactView() {
  /*
   * `?subject=` lets another page send somebody here with the right route
   * already chosen — the sign-in page's "Forgot password?" arrives as
   * `support`, since there is no reset to send them to.
   */
  const params = useSearchParams();
  const asked = params.get('subject');
  const [subject, setSubject] = useState(
    subjects.some((s) => s.value === asked) ? (asked as string) : 'general',
  );
  const [sent, setSent] = useState<{ ref: string; respondWithin: string } | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPending(true);
    setError(null);
    setFields({});

    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subject,
        name: String(form.get('name') ?? ''),
        email: String(form.get('email') ?? ''),
        organisation: String(form.get('organisation') ?? ''),
        campaign: String(form.get('campaign') ?? ''),
        message: String(form.get('message') ?? ''),
        consent: form.get('consent') === 'on',
      }),
    });
    const body = await res.json();
    setPending(false);

    if (!body.ok) {
      setError(body.error?.message ?? 'The message could not be sent.');
      setFields(body.error?.fields ?? {});
      return;
    }
    setSent(body.data);
  }

  return (
    <>
      <Ticker
        items={['CONTACT', '4 ROUTES', '2–5 BUSINESS DAY RESPONSE', 'CREATIVE DESIGN NETWORKS']}
      />
      <SiteHeader />

      <Masthead
        eyebrow="Contact"
        title={
          <>
            Four routes.
            <br />
            One that
            <br />
            <Serif $tone="gold">fits</Serif> you.
          </>
        }
        lede="Enquiries are routed by subject so they reach the person who can answer them. Each route has a stated response time, and nothing goes into a general inbox to be triaged later."
        contents={[
          { href: '#routes', label: '01 WHERE TO WRITE' },
          { href: '#form', label: '02 SEND A MESSAGE' },
          { href: '#office', label: '03 THE COMPANY' },
        ]}
      />

      {/* ---------- 01 ROUTES ---------- */}
      <Band id="routes" $tone="canvas" $tight>
        <Container>
          <Row $justify="between" $align="end" $gap="lg">
            <ChapterHead no="01" title="Where to write" />
            <Body style={{ maxWidth: 320 }}>
              Use the direct address if you prefer email; the form below routes to exactly the same
              place.
            </Body>
          </Row>

          <div style={{ marginTop: 30 }}>
            {contactRoutes.map((r, i) => (
              <EditorialRow key={r.no} $last={i === contactRoutes.length - 1}>
                <RowNumber $gold={i > 1}>{r.no}</RowNumber>
                <RowTitle>{r.title}</RowTitle>
                <RowBody>
                  <Body>{r.body}</Body>
                  <div style={{ marginTop: 8 }}>
                    <EmailLink href={`mailto:${r.email}`}>{r.email}</EmailLink>
                  </div>
                </RowBody>
                <RowMeta>
                  <Caption>RESPONSE</Caption>
                  <Body $size="sm" style={{ marginTop: 4 }}>
                    {r.response}
                  </Body>
                </RowMeta>
              </EditorialRow>
            ))}
          </div>
        </Container>
      </Band>

      {/* ---------- 02 FORM ---------- */}
      <Band id="form" $tone="midnight">
        <Container>
          <ChapterHead no="02" onDark title="Send a message" />
          <Row $gap="xl" $align="start" style={{ marginTop: 32 }}>
            <Aside $basis="320px">
              <Card $tone="canvas" $pad="lg">
                <PanelHeading>Before you write</PanelHeading>
                <div style={{ marginTop: 16 }}>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Response time</span>
                    <Caption>2–5 business days</Caption>
                  </ListRow>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Detailed materials</span>
                    <Caption>Under NDA</Caption>
                  </ListRow>
                  <ListRow $last>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Commitment</span>
                    <Caption>None</Caption>
                  </ListRow>
                </div>
                <p
                  style={{
                    fontFamily: "var(--font-serif), 'Instrument Serif', Georgia, serif",
                    fontStyle: 'italic',
                    fontSize: 22,
                    lineHeight: 1.3,
                    color: '#2E1065',
                    marginTop: 24,
                  }}
                >
                  Tell us the actual question. We would rather answer one properly than four
                  vaguely.
                </p>
                <ArrowLink as={Link} href="/faq" style={{ marginTop: 20 }}>
                  Check the FAQ first
                </ArrowLink>
              </Card>
            </Aside>

            <Fill $grow={999} $basis="520px">
              <Card $pad="lg">
                {sent ? (
                  <>
                    <Notice tone="success" title={`Message sent · ${sent.ref}`}>
                      It has been routed to the{' '}
                      {subjects.find((s) => s.value === subject)?.label.toLowerCase()} team, which
                      responds within {sent.respondWithin}. Quote {sent.ref} if you follow up.
                    </Notice>
                    <Body $size="sm" style={{ marginTop: 18 }}>
                      Nothing is committed by either side. This is an enquiry, not an application or
                      an offer.
                    </Body>
                    <Button
                      type="button"
                      $variant="secondary"
                      style={{ marginTop: 20 }}
                      onClick={() => setSent(null)}
                    >
                      Send another message
                    </Button>
                  </>
                ) : (
                  <form onSubmit={onSubmit}>
                    {error ? (
                      <div style={{ marginBottom: 20 }}>
                        <Notice tone="danger" title="The message was not sent">
                          {error}
                        </Notice>
                      </div>
                    ) : null}

                    <SectionHeading style={{ fontSize: 30 }}>Enquiry</SectionHeading>
                    <Caption>Routed by subject</Caption>

                    <div style={{ marginTop: 24 }}>
                      <Field>
                        <FieldLabel htmlFor="c-subject">Subject</FieldLabel>
                        <Select
                          id="c-subject"
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                        >
                          {subjects.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </Select>
                        <Hint>
                          {subject === 'partnership' || subject === 'investor'
                            ? 'Partnership and investor enquiries receive a response within five business days.'
                            : 'General, financing and support enquiries receive a response within two business days.'}
                        </Hint>
                      </Field>
                    </div>

                    <FieldGrid style={{ marginTop: 20 }}>
                      <Field>
                        <FieldLabel htmlFor="c-name">Full name</FieldLabel>
                        <Input id="c-name" name="name" required autoComplete="name" placeholder="Your name" />
                        {fields.name ? <Hint role="alert">{fields.name}</Hint> : null}
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="c-email">Email</FieldLabel>
                        <Input
                          id="c-email"
                          name="email"
                          type="email"
                          required
                          autoComplete="email"
                          placeholder="name@company.com"
                        />
                        {fields.email ? <Hint role="alert">{fields.email}</Hint> : null}
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="c-org">Organization</FieldLabel>
                        <Input id="c-org" name="organisation" placeholder="Optional" />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="c-campaign">Campaign or reference</FieldLabel>
                        <Input id="c-campaign" name="campaign" placeholder="Optional" />
                      </Field>
                    </FieldGrid>

                    <div style={{ marginTop: 20 }}>
                      <Field>
                        <FieldLabel htmlFor="c-message">Message</FieldLabel>
                        <Textarea
                          id="c-message"
                          name="message"
                          required
                          placeholder="What do you need, and by when?"
                        />
                        {fields.message ? <Hint role="alert">{fields.message}</Hint> : null}
                      </Field>
                    </div>

                    {subject === 'financing' || subject === 'partnership' ? (
                      <div style={{ marginTop: 20 }}>
                        <FieldLabel>Attachment</FieldLabel>
                        <Dropzone>
                          <DropzoneTitle>Campaign deck, plan or credentials</DropzoneTitle>
                          <Caption>PDF, DOCX or PPTX · up to 25 MB</Caption>
                          <Button
                            type="button"
                            $variant="secondary"
                            $size="sm"
                            style={{ marginTop: 14 }}
                          >
                            Choose file
                          </Button>
                        </Dropzone>
                        <Hint>Optional, and visible to administrators only.</Hint>
                      </div>
                    ) : null}

                    <div style={{ marginTop: 22 }}>
                      <CheckboxRow>
                        <input id="c-consent" name="consent" type="checkbox" required />
                        <label htmlFor="c-consent">
                          I understand this enquiry is not an application, an offer or a
                          solicitation, and that no agreement exists until one is signed.
                        </label>
                      </CheckboxRow>
                    </div>

                    <FormActions>
                      <Button type="submit" $variant="primary" $size="lg" disabled={pending}>
                        {pending ? 'Sending…' : 'Send message'}
                      </Button>
                      <Caption>You will receive a confirmation by email.</Caption>
                    </FormActions>
                  </form>
                )}
              </Card>
            </Fill>
          </Row>
        </Container>
      </Band>

      {/* ---------- 03 COMPANY ---------- */}
      <Band id="office" $tone="canvas" $tight>
        <Container>
          <Row $gap="xl" $align="start">
            <Fill $grow={999} $basis="440px">
              <ChapterHead no="03" title="The company behind the platform" stacked />
              <Body style={{ marginTop: 18, maxWidth: 520 }}>
                PledgeAdvance.com is operated by Creative Design Networks, founded by James Scott
                Bowser. Correspondence about the platform, the marketplace or the business model
                reaches the same team.
              </Body>
              <Row $gap="sm" style={{ marginTop: 24 }}>
                <ButtonLink as={Link} href="/about" $variant="secondary">
                  About PledgeAdvance
                </ButtonLink>
                <ButtonLink as={Link} href="/partnerships" $variant="primary">
                  Partnership opportunities
                </ButtonLink>
              </Row>
            </Fill>

            <Aside $basis="320px">
              <Card $pad="md">
                <Row $justify="between" $align="baseline">
                  <PanelHeading>Operating details</PanelHeading>
                  <Badge $tone="neutral">Remote-first</Badge>
                </Row>
                <div style={{ marginTop: 14 }}>
                  <ListRow>
                    <span style={{ flex: '0 0 92px', fontSize: 13, color: '#6B6480' }}>
                      Operator
                    </span>
                    <span style={{ flex: '999 1 auto', fontSize: 15 }}>
                      Creative Design Networks
                    </span>
                  </ListRow>
                  <ListRow>
                    <span style={{ flex: '0 0 92px', fontSize: 13, color: '#6B6480' }}>
                      Founder
                    </span>
                    <span style={{ flex: '999 1 auto', fontSize: 15 }}>James Scott Bowser</span>
                  </ListRow>
                  <ListRow>
                    <span style={{ flex: '0 0 92px', fontSize: 13, color: '#6B6480' }}>
                      Platform
                    </span>
                    <span style={{ flex: '999 1 auto', fontSize: 15 }}>PledgeAdvance.com</span>
                  </ListRow>
                  <ListRow $last>
                    <span style={{ flex: '0 0 92px', fontSize: 13, color: '#6B6480' }}>Hours</span>
                    <span style={{ flex: '999 1 auto', fontSize: 15 }}>
                      Mon–Fri, business hours
                    </span>
                  </ListRow>
                </div>
              </Card>
            </Aside>
          </Row>
        </Container>
      </Band>

      <Band $tone="gold" $tight>
        <Container>
          <Row $gap="xl" $align="center">
            <CtaHeading>
              Or skip the email
              <br />
              and <Serif>start</Serif>.
            </CtaHeading>
            <Aside $basis="300px">
              <Stack $gap="sm">
                <ButtonLink as={Link} href="/register" $variant="dark" $size="lg" $block>
                  Create an account
                </ButtonLink>
                <ButtonLink as={Link} href="/campaigns" $variant="secondary" $size="lg" $block>
                  Explore campaigns
                </ButtonLink>
              </Stack>
            </Aside>
          </Row>
        </Container>
      </Band>

      <SiteFooter />
    </>
  );
}
