'use client';

import Link from 'next/link';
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
import { ChapterHead, Statement } from '@/components/marketing/Shared';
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
import { StatusItem, StatusList, StatusNumber } from '@/components/ui/Timeline';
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
import { applicationStatus, partnershipTracks } from '@/data/partnerships';
import { adjacentTracks, type TrackDetail } from '@/data/partnership-details';
import type { PartnershipTrack } from '@/data/partnerships';
import { riskCopy } from '@/data/platform';

/** Specifics: a two-up grid of ruled blocks below md, auto-fit above it. */
const SpecGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.space[5]} ${({ theme }) => theme.space[4]};
  margin-top: ${({ theme }) => theme.space[6]};

  ${({ theme }) => theme.media.md} {
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: ${({ theme }) => theme.space[6]} ${({ theme }) => theme.space[9]};
    margin-top: ${({ theme }) => theme.space[8]};
  }
`;

const SpecBlock = styled.div<{ $onDark?: boolean }>`
  min-width: 0;
  border-top: 2px solid
    ${({ theme, $onDark }) => ($onDark ? theme.color.midnight300 : theme.color.line)};
  padding-top: ${({ theme }) => theme.space[4]};

  /* title and index sit on one line; below md the title steps down a size
     so it holds a half-width cell */
  ${({ theme }) => theme.media.belowMd} {
    padding-top: ${({ theme }) => theme.space[3]};

    > div > div:first-child {
      font-size: 15px !important;
      line-height: ${({ theme }) => theme.lineHeight.heading};
    }
  }
`;

/**
 * Requirements. Below md the label sits above its value as a caption, the
 * same ledger shape the eligibility list uses for creators.
 */
const ReqList = styled.div`
  margin-top: ${({ theme }) => theme.space[6]};

  ${({ theme }) => theme.media.belowMd} {
    > div {
      display: block;
    }
    > div > span:first-child {
      display: block;
      margin-bottom: 3px;
      letter-spacing: ${({ theme }) => theme.letterSpacing.label};
      text-transform: uppercase;
      font-size: ${({ theme }) => theme.fontSize.micro} !important;
    }
  }
`;

const Nav = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[5]};
  justify-content: space-between;
  padding-block: ${({ theme }) => theme.space[7]};
  border-top: 1px solid ${({ theme }) => theme.color.line};

  /* below md the pager is two cards, previous and next, not two stacked
     paragraphs that happen to be links */
  ${({ theme }) => theme.media.belowMd} {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: ${({ theme }) => theme.space[2]};
    padding-block: ${({ theme }) => theme.space[5]};
  }
`;

const NavLink = styled(Link)<{ $align?: 'right' }>`
  flex: 1 1 240px;
  min-width: 0;
  color: inherit;
  text-align: ${({ $align }) => ($align === 'right' ? 'right' : 'left')};

  &:hover h3 {
    color: ${({ theme }) => theme.color.royal700};
  }

  ${({ theme }) => theme.media.belowMd} {
    border: 1px solid ${({ theme }) => theme.color.line};
    border-radius: ${({ theme }) => theme.radii.md};
    background: ${({ theme }) => theme.color.surface};
    padding: ${({ theme }) => theme.space[4]};
  }
`;

const NavTitle = styled.h3`
  font-size: clamp(20px, 2.2vw, 28px);
  line-height: 1.15;
  margin-top: ${({ theme }) => theme.space[2]};

  ${({ theme }) => theme.media.belowMd} {
    font-size: 17px;
  }
`;

/** Band tone for the specifics section, so adjacent tracks do not look alike. */
const specTone = {
  capital: 'royal',
  operational: 'surface',
  technical: 'midnight',
  creator: 'surface',
  meeting: 'royal',
} as const;

export function PartnershipTrackView({
  track,
  detail,
}: {
  track: PartnershipTrack;
  detail: TrackDetail;
}) {
  const [sent, setSent] = useState<{ ref: string; trackName: string; respondWithin: string } | null>(
    null,
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState(track.slug);

  /** Core fields are columns; everything else is filed as-is under `details`. */
  const CORE = ['name', 'email', 'organisation', 'notes', 'consent'];

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const details: Record<string, string> = {};
    for (const [key, value] of form.entries()) {
      if (CORE.includes(key) || typeof value !== 'string' || !value) continue;
      details[key] = value;
    }

    setPending(true);
    setError(null);
    setFields({});

    const res = await fetch('/api/partnerships/applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        track: selected,
        name: String(form.get('name') ?? ''),
        email: String(form.get('email') ?? ''),
        organisation: String(form.get('organisation') ?? ''),
        notes: String(form.get('notes') ?? ''),
        consent: form.get('consent') === 'on',
        details,
      }),
    });
    const body = await res.json();
    setPending(false);

    if (!body.ok) {
      setError(body.error?.message ?? 'The application was not submitted.');
      setFields(body.error?.fields ?? {});
      return;
    }
    setSent(body.data);
  }
  const { prev, next } = adjacentTracks(track.slug);
  const tone = specTone[detail.layout];
  const onDarkSpecs = tone === 'midnight' || tone === 'royal';
  const isMeeting = detail.layout === 'meeting';

  return (
    <>
      <Ticker
        items={[
          `PARTNERSHIP TRACK ${track.no}`,
          track.name.toUpperCase(),
          track.audience.toUpperCase(),
          'INDICATIVE TERMS ONLY',
        ]}
      />
      <SiteHeader active="partners" cta={{ label: 'Apply', href: '#apply' }} />

      <Masthead
        eyebrow={`Track ${track.no} · ${track.audience}`}
        title={
          <>
            {detail.headline[0]}
            <br />
            <Serif $tone="gold">{detail.headline[1]}</Serif>
            <br />
            {detail.headline[2]}
          </>
        }
        lede={detail.lede}
        stats={detail.stats}
        contents={[
          { href: '#case', label: '01 THE CASE' },
          { href: '#specifics', label: `02 ${detail.specificsTitle.toUpperCase()}` },
          { href: '#qualify', label: '03 QUALIFICATION' },
          { href: '#apply', label: isMeeting ? '04 BOOK A TIME' : '04 APPLY' },
          { href: '#tracks', label: '05 OTHER TRACKS' },
        ]}
      />

      {/* ---------- OPENING ---------- */}
      <Band $tone="canvas" $tight>
        <Container>
          <Row $gap="xl" $align="start">
            <Fill $grow={999} $basis="560px">
              <Statement style={{ fontSize: 'clamp(24px, 2.8vw, 38px)' }}>
                {detail.opening}
              </Statement>
            </Fill>
            <Aside $basis="260px">
              <Caption>AT A GLANCE</Caption>
              <div style={{ marginTop: 12 }}>
                <ListRow>
                  <span style={{ flex: '0 0 86px', fontSize: 13, color: '#6B6480' }}>Track</span>
                  <span style={{ flex: '999 1 auto', fontSize: 15, fontWeight: 500 }}>
                    {track.no} · {track.name}
                  </span>
                </ListRow>
                <ListRow>
                  <span style={{ flex: '0 0 86px', fontSize: 13, color: '#6B6480' }}>For</span>
                  <span style={{ flex: '999 1 auto' }}>
                    <Badge $tone={track.accent === 'gold' ? 'gold' : 'royal'}>
                      {track.audience}
                    </Badge>
                  </span>
                </ListRow>
                <ListRow $last>
                  <span style={{ flex: '0 0 86px', fontSize: 13, color: '#6B6480' }}>
                    First step
                  </span>
                  <span style={{ flex: '999 1 auto', fontSize: 15, fontWeight: 500 }}>
                    {track.firstStep}
                  </span>
                </ListRow>
              </div>
            </Aside>
          </Row>
        </Container>
      </Band>

      {/* ---------- 01 THE CASE ---------- */}
      <Band id="case" $tone="surface" $borderTop>
        <Container>
          <Row $justify="between" $align="end" $gap="lg">
            <ChapterHead no="01" title="The case for this track" />
            <Body style={{ maxWidth: 320 }}>
              Four arguments. If none of them lands, the meeting track is a better use of your
              time than this form.
            </Body>
          </Row>
          <div style={{ marginTop: 30 }}>
            {detail.value.map((v, i) => (
              <EditorialRow key={v.no} $last={i === detail.value.length - 1}>
                <RowNumber $gold={i > 1}>{v.no}</RowNumber>
                <RowTitle>{v.title}</RowTitle>
                <RowBody>
                  <Body>{v.body}</Body>
                </RowBody>
                <RowMeta>
                  <Caption>{v.meta.toUpperCase()}</Caption>
                </RowMeta>
              </EditorialRow>
            ))}
          </div>
        </Container>
      </Band>

      {/* ---------- 02 SPECIFICS ---------- */}
      <Band id="specifics" $tone={tone}>
        <Container>
          <Row $justify="between" $align="end" $gap="xl">
            <ChapterHead no="02" onDark={onDarkSpecs} stacked title={detail.specificsTitle} />
            <Body $onDark={onDarkSpecs} style={{ maxWidth: 340 }}>
              Nothing here is a standard offer. Each is a starting point for a conversation that
              ends in its own agreement.
            </Body>
          </Row>

          <SpecGrid>
            {detail.specifics.map((s, i) => (
              <SpecBlock key={s.title} $onDark={onDarkSpecs}>
                <Row $justify="between" $align="baseline" $gap="sm">
                  <div
                    style={{
                      fontSize: 17,
                      fontWeight: 600,
                      color: onDarkSpecs ? '#FFFFFF' : undefined,
                    }}
                  >
                    {s.title}
                  </div>
                  <Figure $size="sm" $tone={onDarkSpecs ? 'onDark' : 'muted'}>
                    {String(i + 1).padStart(2, '0')}
                  </Figure>
                </Row>
                <Body $onDark={onDarkSpecs} $size="sm" style={{ marginTop: 8 }}>
                  {s.body}
                </Body>
              </SpecBlock>
            ))}
          </SpecGrid>
        </Container>
      </Band>

      {/* ---------- 03 QUALIFICATION ---------- */}
      <Band id="qualify" $tone="canvas" $tight>
        <Container>
          <Row $gap="xl" $align="start">
            <Fill $grow={999} $basis="480px">
              <ChapterHead no="03" title="Qualification and expectations" stacked />
              <ReqList>
                {detail.requirements.map((r, i, arr) => (
                  <ListRow key={r.label} $last={i === arr.length - 1}>
                    <span style={{ flex: '0 0 130px', fontSize: 13, color: '#6B6480' }}>
                      {r.label}
                    </span>
                    <span style={{ flex: '999 1 auto', fontSize: 16, fontWeight: 500 }}>
                      {r.value}
                    </span>
                  </ListRow>
                ))}
              </ReqList>

              <Card $tone="violet" $pad="md" style={{ marginTop: 24 }}>
                <PanelHeading>What you can expect from us</PanelHeading>
                <div style={{ marginTop: 12 }}>
                  {detail.expectations.map((e, i, arr) => (
                    <ListRow key={e} $last={i === arr.length - 1}>
                      <span style={{ fontSize: 15 }}>{e}</span>
                    </ListRow>
                  ))}
                </div>
              </Card>
            </Fill>

            <Aside $basis="320px">
              <Card $tone="midnight" $pad="md">
                <Caption $onDark>APPLICATION STATUS</Caption>
                <PanelHeading style={{ color: '#FFFFFF', marginTop: 8 }}>
                  How it progresses
                </PanelHeading>
                <StatusList style={{ marginTop: 20 }}>
                  {applicationStatus.map((s, i) => (
                    <StatusItem key={s.label}>
                      <StatusNumber $state={s.state}>{i + 1}</StatusNumber>
                      <span>
                        <span style={{ color: '#FFFFFF', fontSize: 15, fontWeight: 600 }}>
                          {s.label}
                        </span>
                        <br />
                        <Caption $onDark>{s.detail}</Caption>
                      </span>
                    </StatusItem>
                  ))}
                </StatusList>
                <Caption $onDark>
                  You keep a status view and a record of correspondence throughout.
                </Caption>
              </Card>
            </Aside>
          </Row>
        </Container>
      </Band>

      {/* ---------- 04 APPLY ---------- */}
      <Band id="apply" $tone="midnight">
        <Container>
          <ChapterHead
            no="04"
            onDark
            title={isMeeting ? 'Book a conversation' : `Apply · ${track.name}`}
          />

          <Row $gap="xl" $align="start" style={{ marginTop: 32 }}>
            <Aside $basis="300px">
              <Card $tone="canvas" $pad="lg">
                <PanelHeading>{detail.formTitle}</PanelHeading>
                <Body $size="sm" style={{ marginTop: 10 }}>
                  {detail.formNote}
                </Body>
                <div style={{ marginTop: 20 }}>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Response</span>
                    <Caption>{isMeeting ? '2 business days' : '5 business days'}</Caption>
                  </ListRow>
                  <ListRow $last>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Commitment</span>
                    <Caption>None</Caption>
                  </ListRow>
                </div>
                <ArrowLink as={Link} href="/partnerships#tracks" style={{ marginTop: 20 }}>
                  Wrong track? See all ten
                </ArrowLink>
              </Card>
            </Aside>

            <Fill $grow={999} $basis="520px">
              <Card $pad="lg">
                {sent ? (
                  <>
                    <Notice
                      tone="success"
                      title={`${isMeeting ? 'Meeting request received' : 'Application received'} · ${sent.ref}`}
                    >
                      {isMeeting
                        ? `We will confirm one of your windows within ${sent.respondWithin}, with the attendee and agenda.`
                        : `Your application for the ${sent.trackName.toLowerCase()} track is in the review queue. You will hear from the partnerships team within ${sent.respondWithin}.`}{' '}
                      Quote {sent.ref} if you follow up.
                    </Notice>
                    <Body $size="sm" style={{ marginTop: 18 }}>
                      Nothing is committed by either side. No offer has been made and no agreement
                      exists.
                    </Body>
                    <Button
                      type="button"
                      $variant="secondary"
                      style={{ marginTop: 20 }}
                      onClick={() => setSent(null)}
                    >
                      Submit another
                    </Button>
                  </>
                ) : (
                  <form onSubmit={onSubmit}>
                    {error ? (
                      <div style={{ marginBottom: 20 }}>
                        <Notice tone="danger" title="Not submitted">
                          {error}
                        </Notice>
                      </div>
                    ) : null}

                    <SectionHeading style={{ fontSize: 30 }}>{detail.formTitle}</SectionHeading>
                    <Caption>
                      Track {track.no} · {track.name}
                    </Caption>

                    <div style={{ marginTop: 24 }}>
                      <Field>
                        <FieldLabel htmlFor="t-track">Partnership track</FieldLabel>
                        <Select
                          id="t-track"
                          value={selected}
                          onChange={(e) => setSelected(e.target.value)}
                        >
                          {partnershipTracks.map((t) => (
                            <option key={t.slug} value={t.slug}>
                              {t.no} · {t.name}
                            </option>
                          ))}
                        </Select>
                        <Hint>Pre-selected from this page. Change it if another fits better.</Hint>
                      </Field>
                    </div>

                    <FieldGrid style={{ marginTop: 20 }}>
                      <Field>
                        <FieldLabel htmlFor="t-name">Full name</FieldLabel>
                        <Input id="t-name" name="name" required autoComplete="name" placeholder="Your name" />
                        {fields.name ? <Hint role="alert">{fields.name}</Hint> : null}
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="t-email">Email</FieldLabel>
                        <Input id="t-email" name="email" type="email" required autoComplete="email" placeholder="name@company.com" />
                        {fields.email ? <Hint role="alert">{fields.email}</Hint> : null}
                      </Field>

                      {detail.layout === 'capital' ? (
                        <>
                          <Field>
                            <FieldLabel htmlFor="t-org">Fund or organization</FieldLabel>
                            <Input id="t-org" name="organisation" placeholder="Optional" />
                          </Field>
                          <Field>
                            <FieldLabel htmlFor="t-capacity">Indicative capacity</FieldLabel>
                            <Input id="t-capacity" name="capacity" placeholder="$ amount or range" $emphasis />
                            <Hint>Indicative only. Not a commitment or a reservation.</Hint>
                          </Field>
                        </>
                      ) : null}

                      {detail.layout === 'operational' ? (
                        <>
                          <Field>
                            <FieldLabel htmlFor="t-org">Organization</FieldLabel>
                            <Input id="t-org" name="organisation" required placeholder="Company name" />
                          </Field>
                          <Field>
                            <FieldLabel htmlFor="t-role">Your role</FieldLabel>
                            <Input id="t-role" name="role" placeholder="Title" />
                          </Field>
                        </>
                      ) : null}

                      {detail.layout === 'technical' ? (
                        <>
                          <Field>
                            <FieldLabel htmlFor="t-org">Company</FieldLabel>
                            <Input id="t-org" name="organisation" required placeholder="Company name" />
                          </Field>
                          <Field>
                            <FieldLabel htmlFor="t-docs">Documentation URL</FieldLabel>
                            <Input id="t-docs" name="documentationUrl" type="url" placeholder="https://docs.example.com" />
                          </Field>
                        </>
                      ) : null}

                      {detail.layout === 'creator' ? (
                        <>
                          <Field>
                            <FieldLabel htmlFor="t-campaign">Campaign name</FieldLabel>
                            <Input id="t-campaign" name="campaign" placeholder="Your campaign" />
                          </Field>
                          <Field>
                            <FieldLabel htmlFor="t-url">Kickstarter URL</FieldLabel>
                            <Input id="t-url" name="campaignUrl" type="url" placeholder="https://kickstarter.com/..." />
                          </Field>
                        </>
                      ) : null}

                      {isMeeting ? (
                        <>
                          <Field>
                            <FieldLabel htmlFor="t-org">Organization</FieldLabel>
                            <Input id="t-org" name="organisation" placeholder="Optional" />
                          </Field>
                          <Field>
                            <FieldLabel htmlFor="t-format">Format</FieldLabel>
                            <Select id="t-format" name="format" defaultValue="video">
                              <option value="video">Video call</option>
                              <option value="phone">Phone</option>
                            </Select>
                          </Field>
                        </>
                      ) : null}
                    </FieldGrid>

                    {isMeeting ? (
                      <FieldGrid style={{ marginTop: 20 }}>
                        <Field>
                          <FieldLabel htmlFor="t-date1">Preferred date</FieldLabel>
                          <Input id="t-date1" name="preferredDate" type="date" />
                        </Field>
                        <Field>
                          <FieldLabel htmlFor="t-date2">Alternative date</FieldLabel>
                          <Input id="t-date2" name="alternativeDate" type="date" />
                        </Field>
                        <Field>
                          <FieldLabel htmlFor="t-time">Preferred time</FieldLabel>
                          <Select id="t-time" name="preferredTime" defaultValue="am">
                            <option value="am">Morning</option>
                            <option value="pm">Afternoon</option>
                            <option value="either">Either</option>
                          </Select>
                        </Field>
                        <Field>
                          <FieldLabel htmlFor="t-zone">Time zone</FieldLabel>
                          <Input id="t-zone" name="timeZone" placeholder="e.g. GMT−5" />
                        </Field>
                      </FieldGrid>
                    ) : null}

                    <div style={{ marginTop: 20 }}>
                      <Field>
                        <FieldLabel htmlFor="t-notes">
                          {isMeeting
                            ? 'What would you like to discuss?'
                            : 'What do you want to build with us?'}
                        </FieldLabel>
                        <Textarea
                          id="t-notes"
                          name="notes"
                          required
                          placeholder={
                            isMeeting
                              ? 'The topic, so the right person attends.'
                              : 'Your experience, what you bring, and what you would want from the arrangement.'
                          }
                        />
                      </Field>
                    </div>

                    {!isMeeting && detail.layout !== 'creator' ? (
                      <div style={{ marginTop: 20 }}>
                        <FieldLabel>{detail.requirements[1].value}</FieldLabel>
                        <Dropzone>
                          <DropzoneTitle>Attach supporting documents</DropzoneTitle>
                          <Caption>PDF, DOCX or PPTX · up to 25 MB each</Caption>
                          <Button
                            type="button"
                            $variant="secondary"
                            $size="sm"
                            style={{ marginTop: 14 }}
                          >
                            Choose files
                          </Button>
                        </Dropzone>
                        <Hint>Stored against your application and visible to administrators only.</Hint>
                      </div>
                    ) : null}

                    <div style={{ marginTop: 22 }}>
                      <CheckboxRow>
                        <input id="t-consent" name="consent" type="checkbox" required />
                        <label htmlFor="t-consent">
                          I understand this is not an offer or solicitation, that no agreement
                          exists until signed, and that commercial terms are negotiated
                          individually.
                        </label>
                      </CheckboxRow>
                    </div>

                    <FormActions>
                      <Button type="submit" $variant="primary" $size="lg" disabled={pending}>
                        {pending
                          ? 'Submitting…'
                          : isMeeting
                            ? 'Request a time'
                            : 'Submit application'}
                      </Button>
                      <Caption>You will receive a confirmation and a status link.</Caption>
                    </FormActions>
                  </form>
                )}
              </Card>
            </Fill>
          </Row>

          <div style={{ marginTop: 36 }}>
            <Card $tone="midnight" $pad="lg" style={{ border: '1px solid #332A50' }}>
              <Eyebrow $tone="gold">Regulatory position</Eyebrow>
              <Body $onDark style={{ marginTop: 12, lineHeight: 1.7, maxWidth: 820 }}>
                {riskCopy.regulatory}
              </Body>
            </Card>
          </div>
        </Container>
      </Band>

      {/* ---------- 05 OTHER TRACKS ---------- */}
      <Band id="tracks" $tone="canvas" $tight>
        <Container>
          <Row $justify="between" $align="end" $gap="lg">
            <ChapterHead no="05" title="Other tracks" />
            <ArrowLink as={Link} href="/partnerships">
              See all ten
            </ArrowLink>
          </Row>
          <Nav>
            <NavLink href={`/partnerships/${prev.slug}`}>
              <Caption>← PREVIOUS · TRACK {prev.no}</Caption>
              <NavTitle>{prev.name}</NavTitle>
            </NavLink>
            <NavLink href={`/partnerships/${next.slug}`} $align="right">
              <Caption>NEXT · TRACK {next.no} →</Caption>
              <NavTitle>{next.name}</NavTitle>
            </NavLink>
          </Nav>
        </Container>
      </Band>

      <Band $tone="gold" $tight>
        <Container>
          <Row $gap="xl" $align="center">
            <CtaHeading>
              {detail.cta[0]}
              <br />
              <Serif>{detail.cta[1]}</Serif>
            </CtaHeading>
            <Aside $basis="300px">
              <Stack $gap="sm">
                <ButtonLink as="a" href="#apply" $variant="dark" $size="lg" $block>
                  {isMeeting ? 'Request a time' : `Apply · ${track.firstStep}`}
                </ButtonLink>
                <ButtonLink as={Link} href="/contact" $variant="secondary" $size="lg" $block>
                  Ask a question first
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
