'use client';

import Link from 'next/link';
import { useState } from 'react';
import styled, { css } from 'styled-components';
import { ChapterHead, ContentsRail, Statement } from '@/components/marketing/Shared';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { SiteHeader, Ticker } from '@/components/marketing/SiteHeader';
import { Badge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Card, ListRow, StatRail } from '@/components/ui/Card';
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
import { DataTable, Table, Td, Th } from '@/components/ui/Table';
import { StatusItem, StatusList, StatusNumber } from '@/components/ui/Timeline';
import {
  Body,
  Caption,
  Eyebrow,
  EyebrowRule,
  FieldLabel,
  Figure,
  Hero,
  Lead,
  PanelHeading,
  SectionHeading,
  Serif,
} from '@/components/ui/Typography';
import {
  applicationStatus,
  foundingInvestorDetails,
  partnershipProcess,
  partnershipTracks,
} from '@/data/partnerships';
import { platformTerms, riskCopy } from '@/data/platform';

const TrackList = styled.div`
  margin-top: ${({ theme }) => theme.space[8]};
`;

/**
 * Ten tracks and the five process steps. Below md both become ledger entries
 * — the same shape `EditorialRow` uses — rather than tall stacks of number,
 * headline, blurb, label, value and button, which ran the index to 12,000px.
 */
const rowLedger = css`
  ${({ theme }) => theme.media.belowMd} {
    display: block;
    padding-block: ${({ theme }) => theme.space[5]};
  }
`;

const TrackRow = styled.div<{ $last?: boolean }>`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[6]};
  align-items: baseline;
  padding-block: ${({ theme }) => theme.space[6]};
  border-top: 1px solid ${({ theme }) => theme.color.lineStrong};
  ${({ $last, theme }) => $last && `border-bottom: 1px solid ${theme.color.lineStrong};`}
  scroll-margin-top: 24px;
  ${rowLedger};

  /* the ghost button sits under the entry, not in the middle of it */
  ${({ theme }) => theme.media.belowMd} {
    > a {
      margin-top: ${({ theme }) => theme.space[4]};
    }
  }
`;

const TrackNo = styled.span<{ $gold?: boolean }>`
  flex: 0 0 56px;
  font-family: ${({ theme }) => theme.font.display};
  font-variant-numeric: tabular-nums;
  font-size: ${({ theme }) => theme.fontSize.md};
  font-weight: ${({ theme }) => theme.fontWeight.bold};
  color: ${({ theme, $gold }) => ($gold ? theme.color.gold600 : theme.color.royal700)};

  ${({ theme }) => theme.media.belowMd} {
    display: inline-flex;
    align-items: center;
    gap: ${({ theme }) => theme.space[2]};
    font-family: ${({ theme }) => theme.font.mono};
    font-size: ${({ theme }) => theme.fontSize.micro};
    letter-spacing: ${({ theme }) => theme.letterSpacing.eyebrow};

    &::after {
      content: '';
      display: block;
      width: 26px;
      height: 2px;
      background: currentColor;
    }
  }
`;

const TrackName = styled.h3`
  flex: 1 1 240px;
  min-width: 0;
  font-size: 27px;
  line-height: 1.15;

  ${({ theme }) => theme.media.belowMd} {
    font-size: 22px !important;
    margin-top: ${({ theme }) => theme.space[2]};
    letter-spacing: ${({ theme }) => theme.letterSpacing.heading};
  }
`;

const TrackBody = styled.div`
  flex: 999 1 300px;
  min-width: 0;

  ${({ theme }) => theme.media.belowMd} {
    margin-top: ${({ theme }) => theme.space[2]};
  }
`;

const TrackMeta = styled.div`
  flex: 0 1 200px;

  /* qualification hangs off a rule instead of becoming two more lines */
  ${({ theme }) => theme.media.belowMd} {
    margin-top: ${({ theme }) => theme.space[3]};
    padding-left: ${({ theme }) => theme.space[3]};
    border-left: 2px solid ${({ theme }) => theme.color.line};

    p {
      font-size: ${({ theme }) => theme.fontSize.xs};
    }
  }
`;

const Arrow = styled.span`
  flex: 0 0 auto;
  color: ${({ theme }) => theme.color.royal700};
  font-size: 20px;

  ${({ theme }) => theme.media.belowMd} {
    display: none;
  }
`;

const DetailGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.space[4]};
  margin-top: ${({ theme }) => theme.space[6]};

  ${({ theme }) => theme.media.md} {
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: ${({ theme }) => theme.space[6]};
    margin-top: ${({ theme }) => theme.space[7]};
  }
`;

const DetailBlock = styled.div`
  min-width: 0;
  border-top: 1px solid ${({ theme }) => theme.color.midnight200};
  padding-top: ${({ theme }) => theme.space[4]};
`;

const ProcessRow = styled.div<{ $last?: boolean }>`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[9]};
  align-items: flex-start;
  padding-block: ${({ theme }) => theme.space[7]};
  border-top: 1px solid ${({ theme }) => theme.color.lineStrong};
  ${({ $last, theme }) => $last && `border-bottom: 1px solid ${theme.color.lineStrong};`}
  ${rowLedger};
`;

export function PartnershipsView() {
  const [track, setTrack] = useState('founding-investor');
  const [sent, setSent] = useState(false);

  return (
    <>
      <Ticker
        items={[
          'PARTNERSHIP PORTAL',
          '10 COLLABORATION TRACKS',
          '5-DAY FIRST RESPONSE',
          'INDICATIVE TERMS ONLY',
        ]}
      />
      <SiteHeader active="partners" cta={{ label: 'Apply', href: '#apply' }} />

      {/* ---------- MASTHEAD ---------- */}
      <Band $tone="midnight" $tight>
        <Container>
          <Row $gap="xl" $align="start">
            <Fill $grow={999} $basis="540px">
              <Eyebrow $tone="onDark">
                <EyebrowRule />
                Partnership opportunities
              </Eyebrow>
              <Hero style={{ fontSize: 'clamp(40px, 5.6vw, 82px)', marginTop: 22 }}>
                Build the
                <br />
                <Serif $tone="gold">capital layer</Serif>
                <br />
                of crowdfunding.
              </Hero>
              <Lead $onDark style={{ marginTop: 26, maxWidth: 520 }}>
                PledgeAdvance is assembling counterparties: investors, licensed lenders, agencies,
                corporations and technology providers. Ten tracks, one application experience, and a
                conversation before any paperwork.
              </Lead>
            </Fill>

            <Aside $basis="340px">
              <Card $tone="midnight" $pad="md" style={{ border: '1px solid #332A50' }}>
                <Caption $onDark>FORMATION CONTEXT</Caption>
                <div style={{ marginTop: 16 }}>
                  <ListRow $onDark>
                    <span style={{ flex: '999 1 auto', color: '#FFFFFF', fontSize: 14 }}>
                      Proposed fundraising target
                    </span>
                    <Figure $size="sm" $tone="onDark" style={{ color: '#E8C77A' }}>
                      {platformTerms.fundraisingTarget}
                    </Figure>
                  </ListRow>
                  <ListRow $onDark>
                    <span style={{ flex: '999 1 auto', color: '#FFFFFF', fontSize: 14 }}>
                      Collaboration tracks
                    </span>
                    <Figure $size="sm" $tone="onDark">
                      10
                    </Figure>
                  </ListRow>
                  <ListRow $onDark>
                    <span style={{ flex: '999 1 auto', color: '#FFFFFF', fontSize: 14 }}>
                      First response
                    </span>
                    <Figure $size="sm" $tone="onDark">
                      5 days
                    </Figure>
                  </ListRow>
                  <ListRow $onDark $last>
                    <span style={{ flex: '999 1 auto', color: '#FFFFFF', fontSize: 14 }}>
                      Applications in queue
                    </span>
                    <Figure $size="sm" $tone="onDark">
                      12
                    </Figure>
                  </ListRow>
                </div>
                <Caption $onDark>
                  Indicative figures under discussion. Not an offer, and not confirmed terms.
                </Caption>
              </Card>
            </Aside>
          </Row>
        </Container>
        <ContentsRail
          items={[
            { href: '#tracks', label: '01 THE TEN TRACKS' },
            { href: '#founding-investor-detail', label: '02 FOUNDING INVESTOR' },
            { href: '#process', label: '03 REVIEW PROCESS' },
            { href: '#qualification', label: '04 QUALIFICATION' },
            { href: '#apply', label: '05 APPLY' },
          ]}
        />
      </Band>

      {/* ---------- STATEMENT ---------- */}
      <Band $tone="canvas" $tight>
        <Container>
          <Statement>
            We are not raising a round. We are assembling the{' '}
            <Serif $tone="royal">counterparties</Serif> a finance marketplace needs to work.
          </Statement>
        </Container>
      </Band>

      {/* ---------- 01 TRACKS ---------- */}
      <Band id="tracks" $tone="surface" $borderTop>
        <Container>
          <Row $justify="between" $align="end" $gap="lg">
            <ChapterHead no="01" title="Ten ways to work with us" />
            <Body style={{ maxWidth: 320 }}>
              One shared application, routed by track. Fields and document requirements adapt to
              what the track actually needs.
            </Body>
          </Row>

          <TrackList>
            {partnershipTracks.map((t, i) => (
              <TrackRow key={t.slug} id={t.slug} $last={i === partnershipTracks.length - 1}>
                <TrackNo $gold={t.accent === 'gold'}>{t.no}</TrackNo>
                <TrackName>{t.name}</TrackName>
                <TrackBody>
                  <Body $size="sm">{t.blurb}</Body>
                </TrackBody>
                <TrackMeta>
                  <Caption>QUALIFICATION</Caption>
                  <Body $size="sm" style={{ marginTop: 4 }}>
                    {t.qualification}
                  </Body>
                </TrackMeta>
                <ButtonLink as={Link} href={`/partnerships/${t.slug}`} $variant="ghost" $size="sm">
                  Open the track
                </ButtonLink>
                <Arrow aria-hidden="true">→</Arrow>
              </TrackRow>
            ))}
          </TrackList>
        </Container>
      </Band>

      {/* ---------- 02 FOUNDING INVESTOR ---------- */}
      <Band id="founding-investor-detail" $tone="royal">
        <Container>
          <Row $gap="xl" $align="start">
            <Fill $grow={999} $basis="520px">
              <ChapterHead
                no="02"
                onDark
                stacked
                title={
                  <>
                    Founding investor:
                    <br />
                    the track most people ask about
                  </>
                }
              />
              <Body $onDark style={{ marginTop: 20, maxWidth: 560, lineHeight: 1.7 }}>
                Backing the marketplace itself rather than a single campaign. Capital goes to
                building the platform, the operating team and the financing capacity the model
                depends on.
              </Body>

              <DetailGrid>
                {foundingInvestorDetails.map((d) => (
                  <DetailBlock key={d.title}>
                    <div style={{ color: '#FFFFFF', fontWeight: 600, fontSize: 16 }}>{d.title}</div>
                    <Body $onDark $size="sm" style={{ marginTop: 8 }}>
                      {d.body}
                    </Body>
                  </DetailBlock>
                ))}
              </DetailGrid>

              <ButtonLink as="a" href="#apply" $variant="gold" $size="lg" style={{ marginTop: 32 }}>
                Register interest as a founding investor
              </ButtonLink>
            </Fill>

            <Aside $basis="320px">
              <Card $tone="midnight" $pad="md">
                <Caption $onDark>YOUR APPLICATION STATUS</Caption>
                <PanelHeading style={{ color: '#FFFFFF', marginTop: 8 }}>
                  What happens next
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
              </Card>
            </Aside>
          </Row>
        </Container>
      </Band>

      {/* ---------- 03 PROCESS ---------- */}
      <Band id="process" $tone="canvas" $tight>
        <Container>
          <ChapterHead no="03" title="How an application moves" />
          <div style={{ marginTop: 32 }}>
            {partnershipProcess.map((p, i) => (
              <ProcessRow key={p.no} $last={i === partnershipProcess.length - 1}>
                <TrackNo $gold={p.accent === 'gold'}>{p.no}</TrackNo>
                <TrackName style={{ fontSize: 30 }}>{p.title}</TrackName>
                <TrackBody>
                  <Body>{p.body}</Body>
                </TrackBody>
              </ProcessRow>
            ))}
          </div>
        </Container>
      </Band>

      {/* ---------- 04 QUALIFICATION ---------- */}
      <Band id="qualification" $tone="surface" $borderTop $borderBottom>
        <Container>
          <Row $justify="between" $align="end" $gap="lg">
            <ChapterHead no="04" title="What each track requires" />
            <Caption>Criteria are configurable and subject to legal review</Caption>
          </Row>

          <DataTable labels={['Track', 'Audience', 'Qualification', 'Documents', 'First step']} min="760px" style={{ marginTop: 28 }}>
            <Table>
              <thead>
                <tr>
                  <Th>Track</Th>
                  <Th>Audience</Th>
                  <Th>Qualification</Th>
                  <Th>Documents</Th>
                  <Th>First step</Th>
                </tr>
              </thead>
              <tbody>
                {partnershipTracks.map((t) => (
                  <tr key={t.slug}>
                    <Td $strong>
                      <Link href={`/partnerships/${t.slug}`}>{t.name}</Link>
                    </Td>
                    <Td>
                      <Badge $tone={t.accent === 'gold' ? 'gold' : 'royal'}>{t.audience}</Badge>
                    </Td>
                    <Td $tone="muted">{t.qualification}</Td>
                    <Td $tone="muted">{t.documents}</Td>
                    <Td $tone="royal">{t.firstStep}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </DataTable>

          <div style={{ marginTop: 24 }}>
            <Notice tone="warning" title="Eligibility is gated, not assumed">
              {riskCopy.regulatory}
            </Notice>
          </div>
        </Container>
      </Band>

      {/* ---------- 05 APPLY ---------- */}
      <Band id="apply" $tone="midnight">
        <Container>
          <ChapterHead no="05" onDark title="Start a conversation" />
          <Row $gap="xl" $align="start" style={{ marginTop: 32 }}>
            <Aside $basis="320px">
              <Card $tone="canvas" $pad="lg">
                <PanelHeading>Before you fill this in</PanelHeading>
                <div style={{ marginTop: 16 }}>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>First response</span>
                    <Figure $size="sm">5 business days</Figure>
                  </ListRow>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Detailed materials</span>
                    <Figure $size="sm" $tone="muted">
                      Under NDA
                    </Figure>
                  </ListRow>
                  <ListRow $last>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Commitment at this step</span>
                    <Figure $size="sm" $tone="muted">
                      None
                    </Figure>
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
                  Tell us what you want to build. The form is short on purpose.
                </p>
              </Card>
            </Aside>

            <Fill $grow={999} $basis="520px">
              <Card $pad="lg">
                {sent ? (
                  <>
                    <Notice tone="success" title="Application received">
                      You will hear from the partnerships team within five business days, and you can
                      follow its status from your account.
                    </Notice>
                    <Body $size="sm" style={{ marginTop: 18 }}>
                      Nothing is committed by either side at this stage. No offer has been made and
                      no agreement exists.
                    </Body>
                    <Button
                      type="button"
                      $variant="secondary"
                      style={{ marginTop: 20 }}
                      onClick={() => setSent(false)}
                    >
                      Submit another application
                    </Button>
                  </>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setSent(true);
                    }}
                  >
                    <SectionHeading style={{ fontSize: 30 }}>Partnership application</SectionHeading>
                    <Caption>One form, routed by the track you choose</Caption>

                    <div style={{ marginTop: 24 }}>
                      <Field>
                        <FieldLabel htmlFor="p-track">Partnership track</FieldLabel>
                        <Select
                          id="p-track"
                          value={track}
                          onChange={(e) => setTrack(e.target.value)}
                        >
                          {partnershipTracks.map((t) => (
                            <option key={t.slug} value={t.slug}>
                              {t.no} · {t.name}
                            </option>
                          ))}
                        </Select>
                        <Hint>
                          Required documents and questions follow from this choice.
                        </Hint>
                      </Field>
                    </div>

                    <FieldGrid style={{ marginTop: 20 }}>
                      <Field>
                        <FieldLabel htmlFor="p-name">Full name</FieldLabel>
                        <Input id="p-name" required placeholder="Your name" />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="p-org">Organization</FieldLabel>
                        <Input id="p-org" placeholder="Company or fund" />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="p-email">Email</FieldLabel>
                        <Input id="p-email" type="email" required placeholder="name@company.com" />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="p-capacity">Indicative capacity</FieldLabel>
                        <Input id="p-capacity" placeholder="$ amount or range" />
                        <Hint>Optional. Indicative only.</Hint>
                      </Field>
                    </FieldGrid>

                    <div style={{ marginTop: 20 }}>
                      <Field>
                        <FieldLabel htmlFor="p-notes">What do you want to build with us?</FieldLabel>
                        <Textarea
                          id="p-notes"
                          placeholder="Your experience, what you bring, and what you would want from the arrangement."
                        />
                      </Field>
                    </div>

                    <div style={{ marginTop: 20 }}>
                      <FieldLabel>Supporting documents</FieldLabel>
                      <Dropzone>
                        <DropzoneTitle>Licensing, credentials or a capability deck</DropzoneTitle>
                        <Caption>PDF, DOCX or PPTX · up to 25 MB each</Caption>
                        <Button type="button" $variant="secondary" $size="sm" style={{ marginTop: 14 }}>
                          Choose files
                        </Button>
                      </Dropzone>
                      <Hint>
                        Required for licensed lending and technology tracks. Stored against your
                        application, visible to administrators only.
                      </Hint>
                    </div>

                    <div style={{ marginTop: 22 }}>
                      <CheckboxRow>
                        <input id="p-consent" type="checkbox" required />
                        <label htmlFor="p-consent">
                          I understand this application is not an offer or solicitation, that no
                          agreement exists until signed, and that commercial terms are negotiated
                          individually.
                        </label>
                      </CheckboxRow>
                    </div>

                    <FormActions>
                      <Button type="submit" $variant="primary" $size="lg">
                        Submit application
                      </Button>
                      <Caption>You will receive a confirmation and a status link.</Caption>
                    </FormActions>
                  </form>
                )}
              </Card>
            </Fill>
          </Row>

          <div style={{ marginTop: 40 }}>
            <StatRail $onDark>
              <div>
                <Caption $onDark>PARTNERSHIP ENQUIRIES</Caption>
                <Body $onDark $size="sm" style={{ marginTop: 6 }}>
                  partnerships@pledgeadvance.com
                </Body>
              </div>
              <div>
                <Caption $onDark>INVESTOR RELATIONS</Caption>
                <Body $onDark $size="sm" style={{ marginTop: 6 }}>
                  investors@pledgeadvance.com
                </Body>
              </div>
              <div>
                <Caption $onDark>GENERAL SUPPORT</Caption>
                <Body $onDark $size="sm" style={{ marginTop: 6 }}>
                  support@pledgeadvance.com
                </Body>
              </div>
              <div>
                <Caption $onDark>OPERATED BY</Caption>
                <Body $onDark $size="sm" style={{ marginTop: 6 }}>
                  Creative Design Networks
                </Body>
              </div>
            </StatRail>
          </div>
        </Container>
      </Band>

      <SiteFooter />
    </>
  );
}
