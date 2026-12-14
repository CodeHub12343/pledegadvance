'use client';

import Image from 'next/image';
import Link from 'next/link';
import styled from 'styled-components';
import {
  Accordion,
  CtaHeading,
  EditorialRow,
  Masthead,
  RowBody,
  RowMeta,
  RowNumber,
  RowTitle,
} from '@/components/marketing/Editorial';
import { PhotoFigure } from '@/components/marketing/Art';
import { ChapterHead, Statement } from '@/components/marketing/Shared';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { SiteHeader, Ticker } from '@/components/marketing/SiteHeader';
import { Badge } from '@/components/ui/Badge';
import { ArrowLink, ButtonLink } from '@/components/ui/Button';
import { Card, ListRow } from '@/components/ui/Card';
import { Aside, Band, Container, Fill, Row, Stack } from '@/components/ui/Layout';
import { RiskNotice } from '@/components/ui/States';
import { StepTimeline } from '@/components/ui/Timeline';
import {
  Body,
  Caption,
  Eyebrow,
  Figure,
  PanelHeading,
  Serif,
} from '@/components/ui/Typography';
import { creatorBenefits, creatorFaq, eligibility } from '@/data/content';
import { platformTerms, riskCopy } from '@/data/platform';
import { showsIllustrativeData } from '@/lib/mode';

/**
 * Eligibility inputs. Below md the label sits above its value as a caption
 * rather than fighting it for a 130px column on one line.
 */
const Checklist = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 0 ${({ theme }) => theme.space[10]};
  margin-top: ${({ theme }) => theme.space[7]};

  ${({ theme }) => theme.media.belowMd} {
    margin-top: ${({ theme }) => theme.space[6]};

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

/**
 * Who decides what. Three paragraphs in a column read as one argument;
 * below md each becomes its own ruled panel so the three authorities stay
 * visually separate.
 */
const ControlGrid = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space[3]};
  margin-top: ${({ theme }) => theme.space[7]};

  ${({ theme }) => theme.media.belowMd} {
    > div {
      border: 1px solid ${({ theme }) => theme.color.midnight300};
      border-radius: ${({ theme }) => theme.radii.lg};
      padding: ${({ theme }) => theme.space[5]};
    }
  }

  ${({ theme }) => theme.media.md} {
    grid-template-columns: repeat(3, 1fr);
    gap: ${({ theme }) => theme.space[8]};
  }
`;

const ProcessFigure = styled(PhotoFigure)`
  margin-top: ${({ theme }) => theme.space[8]};
  border-radius: ${({ theme }) => theme.radii.xl};
`;

export function ForCreatorsView() {
  return (
    <>
      <Ticker
        items={[
          'FOR CAMPAIGN CREATORS',
          'MARKETING CAPITAL DURING THE WINDOW',
          'BLUEPRINT $500 · OPTIONAL',
          ...(showsIllustrativeData ? ['ILLUSTRATIVE DESIGN DATA'] : []),
        ]}
      />
      <SiteHeader active="creators" cta={{ label: 'Apply', href: '#apply' }} />

      <Masthead
        eyebrow="For campaign creators"
        title={
          <>
            Spend when it
            <br />
            <Serif $tone="gold">counts</Serif>, not
            <br />
            when it clears.
          </>
        }
        lede="Your pledges are earned but unavailable. PledgeAdvance finances the marketing spend inside the campaign window, so the curve keeps compounding while the money is still in transit."
        stats={[
          { value: platformTerms.advanceCeiling, label: 'Discussed advance ceiling' },
          { value: '3 tranches', label: 'Typical release structure', gold: true },
          { value: platformTerms.targetCycle, label: 'Target settlement cycle' },
          { value: platformTerms.blueprintPrice, label: 'Optional blueprint service' },
        ]}
        contents={[
          { href: '#why', label: '01 WHY IT MATTERS' },
          { href: '#eligibility', label: '02 ELIGIBILITY' },
          { href: '#process', label: '03 THE PROCESS' },
          { href: '#blueprint', label: '04 SHARK READY' },
          { href: '#faq', label: '05 QUESTIONS' },
          { href: '#apply', label: '06 APPLY' },
        ]}
        art={{
          wide: '/editorial/creators-wide.webp',
          tall: '/editorial/creators-tall.webp',
          priority: true,
        }}
      />

      <Band $tone="canvas" $tight>
        <Container>
          <Statement>
            The campaign you can afford to run is not the campaign you{' '}
            <Serif $tone="royal">could</Serif> run.
          </Statement>
        </Container>
      </Band>

      {/* ---------- 01 WHY ---------- */}
      <Band id="why" $tone="surface" $borderTop>
        <Container>
          <Row $justify="between" $align="end" $gap="lg">
            <ChapterHead no="01" title="What financing actually changes" />
            <Body style={{ maxWidth: 320 }}>
              Four things creators tell us they need, and how the platform handles each.
            </Body>
          </Row>

          <div style={{ marginTop: 30 }}>
            {creatorBenefits.map((b, i) => (
              <EditorialRow key={b.no} $last={i === creatorBenefits.length - 1}>
                <RowNumber $gold={i > 1}>{b.no}</RowNumber>
                <RowTitle>{b.title}</RowTitle>
                <RowBody>
                  <Body>{b.body}</Body>
                </RowBody>
                <RowMeta>
                  <Caption>{b.meta.toUpperCase()}</Caption>
                </RowMeta>
              </EditorialRow>
            ))}
          </div>
        </Container>
      </Band>

      {/* ---------- 02 ELIGIBILITY ---------- */}
      <Band id="eligibility" $tone="canvas" $tight>
        <Container>
          <Row $gap="xl" $align="start">
            <Fill $grow={999} $basis="520px">
              <ChapterHead no="02" title="What you need before you apply" stacked />
              <Body style={{ marginTop: 18, maxWidth: 560 }}>
                Applications are assessed individually. These are the inputs an assessment needs —
                missing evidence, not a weak campaign, is the usual reason an application stalls.
              </Body>
              <Checklist>
                {eligibility.map((e) => (
                  <ListRow key={e.label}>
                    <span style={{ flex: '0 0 130px', fontSize: 13, color: '#6B6480' }}>
                      {e.label}
                    </span>
                    <span style={{ flex: '999 1 auto', fontSize: 15, fontWeight: 500 }}>
                      {e.value}
                    </span>
                  </ListRow>
                ))}
              </Checklist>
            </Fill>

            <Aside $basis="320px">
              <Card $tone="violet" $pad="md">
                <PanelHeading>Not ready yet?</PanelHeading>
                <Body $size="sm" style={{ marginTop: 10 }}>
                  You can register and build the campaign record before applying. Documentation can
                  be added in any order, and the application only submits when the required set is
                  complete.
                </Body>
                <ArrowLink as={Link} href="/register" style={{ marginTop: 16 }}>
                  Create a creator account
                </ArrowLink>
              </Card>
            </Aside>
          </Row>
        </Container>
      </Band>

      {/* ---------- 03 PROCESS ---------- */}
      <Band id="process" $tone="midnight">
        <Container>
          <Row $justify="between" $align="end" $gap="xl">
            <ChapterHead no="03" onDark stacked title="From application to release" />
            <Body $onDark style={{ maxWidth: 340 }}>
              Six stages. You can see exactly where an application sits, and what is holding it,
              from the moment you submit.
            </Body>
          </Row>

          <ProcessFigure $ratio="21 / 9" $mobileRatio="16 / 10">
            <Image
              src="/editorial/creators-craft.webp"
              alt="A maker's hands shaping material on a studio bench"
              fill
              sizes="(max-width: 767px) 100vw, 1100px"
            />
          </ProcessFigure>

          <Card $tone="midnight" $pad="lg" style={{ marginTop: 32, border: '1px solid #332A50' }}>
            <StepTimeline
              steps={[
                { label: 'Register', when: 'Minutes', state: 'done' },
                { label: 'Submit campaign', when: 'Same day', state: 'done' },
                { label: 'Upload documents', when: '1–3 days', state: 'current' },
                { label: 'Administrative review', when: '5 days', state: 'upcoming' },
                { label: 'Syndication', when: 'Varies', state: 'upcoming' },
                { label: 'Staged release', when: 'Per milestone', state: 'upcoming' },
              ]}
            />
          </Card>

          <ControlGrid>
            <Fill $grow={1} $basis="300px">
              <Caption $onDark>WHAT YOU CONTROL</Caption>
              <Body $onDark $size="sm" style={{ marginTop: 8 }}>
                Campaign data, the marketing plan, the capital requested, which documents are
                released, and whether to accept the terms offered.
              </Body>
            </Fill>
            <Fill $grow={1} $basis="300px">
              <Caption $onDark>WHAT AN ADMINISTRATOR CONTROLS</Caption>
              <Body $onDark $size="sm" style={{ marginTop: 8 }}>
                Approval, the deployment schedule, tranche release against milestones, and the
                settings that govern limits and terms.
              </Body>
            </Fill>
            <Fill $grow={1} $basis="300px">
              <Caption $onDark>WHAT INVESTORS CONTROL</Caption>
              <Body $onDark $size="sm" style={{ marginTop: 8 }}>
                Whether to participate, at what level, and on what terms — individually, campaign by
                campaign.
              </Body>
            </Fill>
          </ControlGrid>
        </Container>
      </Band>

      {/* ---------- 04 BLUEPRINT ---------- */}
      <Band id="blueprint" $tone="canvas" $tight>
        <Container>
          <Row $gap="xl" $align="start">
            <Fill $grow={999} $basis="500px">
              <ChapterHead no="04" title="The Shark Ready Investor Blueprint" stacked />
              <Body style={{ marginTop: 18, maxWidth: 560, fontSize: 17, lineHeight: 1.7 }}>
                An optional documentation service by Shark Ready through Rabbit Capital. It produces
                the pack investors actually ask for — campaign economics, marketing plan, proposed
                structure and risk factors — in a form that can be underwritten rather than
                interpreted.
              </Body>
              <Row $gap="sm" style={{ marginTop: 26 }}>
                <ButtonLink as={Link} href="/creator/shark-ready" $variant="primary" $size="lg">
                  See the service and workflow
                </ButtonLink>
                <ButtonLink as="a" href="#apply" $variant="secondary" $size="lg">
                  Apply without it
                </ButtonLink>
              </Row>
            </Fill>

            <Aside $basis="330px">
              <Card $tone="midnight" $pad="lg">
                <Row $justify="between" $align="baseline">
                  <Caption $onDark>SERVICE FEE</Caption>
                  <Badge $tone="gold">Optional</Badge>
                </Row>
                <div style={{ marginTop: 10 }}>
                  <Figure $size="display" $display $tone="onDark" style={{ color: '#E8C77A' }}>
                    $500
                  </Figure>
                </div>
                <Caption $onDark>One-off, per campaign</Caption>
                <div style={{ marginTop: 20 }}>
                  <ListRow $onDark>
                    <span style={{ flex: '999 1 auto', color: '#FFF', fontSize: 14 }}>
                      Provider
                    </span>
                    <Caption $onDark>Rabbit Capital</Caption>
                  </ListRow>
                  <ListRow $onDark>
                    <span style={{ flex: '999 1 auto', color: '#FFF', fontSize: 14 }}>
                      Administered
                    </span>
                    <Caption $onDark>Manually</Caption>
                  </ListRow>
                  <ListRow $onDark $last>
                    <span style={{ flex: '999 1 auto', color: '#FFF', fontSize: 14 }}>
                      Required?
                    </span>
                    <Caption $onDark>No</Caption>
                  </ListRow>
                </div>
              </Card>
            </Aside>
          </Row>
        </Container>
      </Band>

      {/* ---------- 05 FAQ ---------- */}
      <Band id="faq" $tone="surface" $borderTop $borderBottom>
        <Container>
          <ChapterHead no="05" title="Questions creators ask first" />
          <div style={{ marginTop: 30 }}>
            <Accordion items={creatorFaq} />
          </div>
          <div style={{ marginTop: 28 }}>
            <RiskNotice>{riskCopy.campaign}</RiskNotice>
          </div>
        </Container>
      </Band>

      {/* ---------- 06 APPLY ---------- */}
      <Band id="apply" $tone="gold" $tight>
        <Container>
          <Row $gap="xl" $align="center">
            <CtaHeading>
              Your campaign has
              <br />
              <Serif>days</Serif>, not quarters.
            </CtaHeading>
            <Aside $basis="300px">
              <Stack $gap="sm">
                <ButtonLink as={Link} href="/register" $variant="dark" $size="lg" $block>
                  Create a creator account
                </ButtonLink>
                <ButtonLink as={Link} href="/register" $variant="secondary" $size="lg" $block>
                  Open the creator portal
                </ButtonLink>
                <ArrowLink as={Link} href="/contact" style={{ justifyContent: 'center' }}>
                  Or ask a question first
                </ArrowLink>
              </Stack>
            </Aside>
          </Row>
        </Container>
      </Band>

      <SiteFooter />
    </>
  );
}
