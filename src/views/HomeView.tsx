'use client';

import Image from 'next/image';
import Link from 'next/link';
import styled from 'styled-components';
import { PledgeGapChart } from '@/components/charts/Curves';
import { PhotoFigure, PhotoGround } from '@/components/marketing/Art';
import { ChapterHead, CompactCampaignCard, ContentsRail, Statement } from '@/components/marketing/Shared';
import { SiteFooter } from '@/components/marketing/SiteFooter';
import { SiteHeader, Ticker } from '@/components/marketing/SiteHeader';
import { Badge } from '@/components/ui/Badge';
import { ArrowLink, ButtonLink } from '@/components/ui/Button';
import { Card, ListRow, MediaCard, Picture, StatRail } from '@/components/ui/Card';
import { Aside, Band, Container, Fill, Grid, Row, Stack } from '@/components/ui/Layout';
import { AvatarStack, Avatar } from '@/components/ui/Badge';
import { ProgressMeter, StackedBar, Swatch } from '@/components/ui/Progress';
import { EmptyState } from '@/components/ui/States';
import {
  Body,
  CardHeading,
  Caption,
  ChapterHeading,
  DisplayHeading,
  Eyebrow,
  EyebrowRule,
  Figure,
  Hero,
  Lead,
  PanelHeading,
  Serif,
} from '@/components/ui/Typography';
import {
  campaigns as designCampaigns,
  fundingPercent,
  marketplaceStats as designStats,
  type Campaign,
} from '@/data/campaigns';
import type { MarketplaceStats } from '@/server/campaigns';
import { partnershipTracks } from '@/data/partnerships';
import { capitalStates, platformTerms, riskCopy, syndicateParticipants } from '@/data/platform';
import { money } from '@/lib/format';
import { showsIllustrativeData } from '@/lib/mode';

/* ---------- Hero ---------- */

const HeroBand = styled.section`
  position: relative;
  isolation: isolate;
  background: ${({ theme }) => theme.color.midnight};
  color: ${({ theme }) => theme.color.onDark};
`;

const GapFigure = styled(PhotoFigure)`
  margin-top: ${({ theme }) => theme.space[8]};

  ${({ theme }) => theme.media.belowMd} {
    margin-top: ${({ theme }) => theme.space[6]};
  }
`;

const StepsFigure = styled(PhotoFigure)`
  margin-top: ${({ theme }) => theme.space[8]};
  border-radius: ${({ theme }) => theme.radii.xl};

  ${({ theme }) => theme.media.belowMd} {
    margin-top: ${({ theme }) => theme.space[6]};
  }
`;

const AudienceFigure = styled(PhotoFigure)`
  margin-bottom: ${({ theme }) => theme.space[6]};
`;

const HeroInner = styled.div`
  padding-top: ${({ theme }) => theme.space[8]};

  ${({ theme }) => theme.media.md} {
    padding-top: ${({ theme }) => theme.space[18]};
  }
`;

/**
 * Mobile headline. 14.5vw puts the three lines at ~54px on a 375px screen —
 * the hero is the one place the page should feel oversized, and it sets the
 * scale contrast the rest of the mobile layout plays against.
 */
const HomeHero = styled(Hero)`
  ${({ theme }) => theme.media.belowMd} {
    font-size: 14.5vw;
    letter-spacing: -0.045em;
  }
`;

/** Gold hairline + mono kicker above the headline. */
const HeroKicker = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[3]};
  font-family: ${({ theme }) => theme.font.mono};
  font-size: ${({ theme }) => theme.fontSize.micro};
  letter-spacing: ${({ theme }) => theme.letterSpacing.eyebrow};
  text-transform: uppercase;
  color: ${({ theme }) => theme.color.gold400};
`;

const HeroGrid = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[12]};
  align-items: flex-start;
`;

const HeroCopy = styled.div`
  flex: 999 1 560px;
  min-width: 0;
`;

/** Below md the lead sits in a ruled block rather than running on as prose. */
const HeroLead = styled.div`
  ${({ theme }) => theme.media.belowMd} {
    margin-top: ${({ theme }) => theme.space[6]};
    padding-left: ${({ theme }) => theme.space[4]};
    border-left: 2px solid ${({ theme }) => theme.color.gold600};

    p {
      font-size: ${({ theme }) => theme.fontSize.base};
      line-height: ${({ theme }) => theme.lineHeight.snug};
    }
  }
`;

const HeroCard = styled.div`
  flex: 1 1 340px;
  min-width: 0;
  background: ${({ theme }) => theme.color.canvas};
  color: ${({ theme }) => theme.color.ink};
  border-radius: ${({ theme }) => `${theme.radii.xs} ${theme.radii.xs} 0 0`};
  padding: ${({ theme }) => theme.space[6]};
  margin-top: ${({ theme }) => theme.space[5]};

  /* edge to edge below md, so the live syndicate reads as an inserted panel
     cutting across the dark hero rather than one more card in a column */
  ${({ theme }) => theme.media.belowMd} {
    margin-inline: ${({ theme }) => `calc(-1 * ${theme.layout.gutterMobile})`};
    margin-top: ${({ theme }) => theme.space[10]};
    border-radius: 0;
    border-top: 3px solid ${({ theme }) => theme.color.gold600};
    padding: ${({ theme }) => `${theme.space[5]} ${theme.layout.gutterMobile} ${theme.space[6]}`};
  }
`;

const HeroActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[3]};
  margin-top: ${({ theme }) => theme.space[8]};

  ${({ theme }) => theme.media.belowMd} {
    display: grid;
    grid-template-columns: 1fr;
    width: 100%;
    margin-top: ${({ theme }) => theme.space[7]};

    > a {
      width: 100%;
      justify-content: center;
    }
  }
`;

const HeroStats = styled.div`
  margin-top: ${({ theme }) => theme.space[12]};

  ${({ theme }) => theme.media.belowMd} {
    margin-top: ${({ theme }) => theme.space[10]};
  }
`;

/**
 * Four platform figures. A single column made them a list of four sentences;
 * below md they become a 2x2 quadrant with hairlines, read as a plate.
 */
const HeroStatRail = styled(StatRail)`
  ${({ theme }) => theme.media.belowMd} {
    grid-template-columns: 1fr 1fr;

    > * {
      padding: ${({ theme }) => `${theme.space[4]} ${theme.space[4]} ${theme.space[4]} 0`};
    }
    > *:nth-child(odd) {
      border-right: 1px solid ${({ theme }) => theme.color.midnight400};
      padding-right: ${({ theme }) => theme.space[4]};
    }
    > *:nth-child(even) {
      border-right: 0;
      padding-left: ${({ theme }) => theme.space[4]};
    }
    > *:nth-child(-n + 2) {
      border-bottom: 1px solid ${({ theme }) => theme.color.midnight400};
    }
  }
`;

const StatCell = styled.div`
  min-width: 0;

  /* the figure only — captions keep their own scale, on their own line */
  ${({ theme }) => theme.media.belowMd} {
    > span:first-child {
      display: block;
      font-size: 26px;
      line-height: 1.1;
    }
    > span + span {
      display: block;
      margin-top: 4px;
    }
  }
`;

/* ---------- Problem ---------- */

/**
 * Three figures. Below md they are an asymmetric grid: the two costs sit
 * side by side as small red-ruled cards, and the alternative runs full width
 * beneath them in royal — the shape carries the argument, so it is not read
 * as three equal paragraphs.
 */
const Divided = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.space[2]};
  margin-top: ${({ theme }) => theme.space[6]};

  ${({ theme }) => theme.media.md} {
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 0;
    margin-top: ${({ theme }) => theme.space[7]};
  }
`;

const GapPanel = styled.div`
  min-width: 0;
  background: ${({ theme }) => theme.color.canvas};
  border: 1px solid ${({ theme }) => theme.color.line};
  border-top: 3px solid ${({ theme }) => theme.color.danger};
  border-radius: ${({ theme }) => theme.radii.md};
  padding: ${({ theme }) => theme.space[4]};

  /* the figure, tightened so it holds a half-width cell */
  > span:first-child {
    font-size: 23px;
  }

  /* the alternative: full width, royal, and set larger than the costs */
  &:last-child {
    grid-column: 1 / -1;
    border-top-color: ${({ theme }) => theme.color.royal700};
    background: ${({ theme }) => theme.color.violet50};

    > span:first-child {
      font-size: 30px;
    }
  }

  ${({ theme }) => theme.media.md} {
    background: transparent;
    border: 0;
    border-right: 1px solid ${({ theme }) => theme.color.line};
    border-radius: 0;
    padding: 0 ${({ theme }) => theme.space[5]} 0 0;

    > span:first-child,
    &:last-child > span:first-child {
      font-size: ${({ theme }) => theme.fontSize.xxl};
    }

    & + & {
      padding-left: ${({ theme }) => theme.space[5]};
    }
    &:last-child {
      grid-column: auto;
      border-right: 0;
      border-top: 0;
      background: transparent;
    }
  }
`;

/* ---------- How it works rows ---------- */

/**
 * Four steps. Below md they run down a numbered spine: a ruled badge per
 * move with a hairline connecting it to the next, content set to the right.
 * The sequence is visible as a sequence, which a stack of headings was not.
 */
const StepRow = styled.div<{ $last?: boolean }>`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[10]};
  align-items: flex-start;
  padding-block: ${({ theme }) => theme.space[7]};
  border-top: 1px solid ${({ theme }) => theme.color.lineStrong};
  ${({ $last, theme }) => $last && `border-bottom: 1px solid ${theme.color.lineStrong};`}

  ${({ theme }) => theme.media.belowMd} {
    position: relative;
    display: grid;
    grid-template-columns: 44px 1fr;
    column-gap: ${({ theme }) => theme.space[4]};
    row-gap: ${({ theme }) => theme.space[2]};
    padding: 0 0 ${({ theme }) => theme.space[8]};
    border-top: 0;
    border-bottom: 0;

    /* the spine, from under one badge to the next */
    &::before {
      content: '';
      position: absolute;
      left: 21px;
      top: 50px;
      bottom: 4px;
      width: 1px;
      background: ${({ theme }) => theme.color.lineStrong};
    }
    &:last-child {
      padding-bottom: 0;
    }
    &:last-child::before {
      display: none;
    }
  }
`;

const StepList = styled.div`
  margin-top: ${({ theme }) => theme.space[7]};

  ${({ theme }) => theme.media.md} {
    margin-top: ${({ theme }) => theme.space[9]};
  }
`;

const StepNo = styled.div<{ $gold?: boolean }>`
  flex: 0 0 90px;
  ${({ theme }) => theme.media.belowMd} {
    grid-column: 1;
    grid-row: 1;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    box-sizing: border-box;
    border-radius: ${({ theme }) => theme.radii.pill};
    border: 1.5px solid
      ${({ theme, $gold }) => ($gold ? theme.color.gold600 : theme.color.royal700)};
    background: ${({ theme }) => theme.color.surface};
    font-size: ${({ theme }) => theme.fontSize.base};
  }
  font-family: ${({ theme }) => theme.font.display};
  font-variant-numeric: tabular-nums;
  font-size: ${({ theme }) => theme.fontSize.lg};
  font-weight: ${({ theme }) => theme.fontWeight.bold};
  color: ${({ theme, $gold }) => ($gold ? theme.color.gold600 : theme.color.royal700)};
`;

const StepTitle = styled.h3`
  flex: 1 1 280px;
  min-width: 0;
  font-size: 30px;
  line-height: 1.1;

  ${({ theme }) => theme.media.belowMd} {
    grid-column: 2;
    align-self: center;
    font-size: 24px;
    letter-spacing: ${({ theme }) => theme.letterSpacing.heading};
  }
`;

const StepBody = styled.p`
  flex: 1 1 320px;
  min-width: 0;
  font-size: ${({ theme }) => theme.fontSize.base};
  line-height: ${({ theme }) => theme.lineHeight.body};
  color: ${({ theme }) => theme.color.inkMuted};

  ${({ theme }) => theme.media.belowMd} {
    grid-column: 2;
    font-size: ${({ theme }) => theme.fontSize.sm};
  }
`;

const StepVisual = styled.div`
  flex: 0 0 160px;
  display: flex;
  align-items: flex-end;
  gap: 5px;
  height: 64px;

  ${({ theme }) => theme.media.belowMd} {
    grid-column: 2;
    flex: 0 0 auto;
    width: 100%;
    height: 40px;
    margin-top: ${({ theme }) => theme.space[1]};
    padding-top: ${({ theme }) => theme.space[4]};
    border-top: 1px solid ${({ theme }) => theme.color.lineSoft};
  }
`;

const Bar = styled.div<{ $h: string; $color: string; $dashed?: boolean }>`
  flex: 1;
  height: ${({ $h }) => $h};
  background: ${({ $dashed, $color }) => ($dashed ? 'transparent' : $color)};
  border: ${({ $dashed, $color }) => ($dashed ? `1.5px dashed ${$color}` : '0')};
  border-radius: 2px;
  box-sizing: border-box;
`;

/* ---------- Capital states (stepped) ---------- */

const StateGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.space[2]};
  margin-top: ${({ theme }) => theme.space[7]};
  align-items: start;

  ${({ theme }) => theme.media.md} {
    display: flex;
    flex-wrap: wrap;
    gap: ${({ theme }) => theme.space[5]};
    margin-top: ${({ theme }) => theme.space[10]};
    align-items: flex-start;
  }
`;

/**
 * Below md the four states are a quadrant of tiles, each carrying a coloured
 * cap so the sequence committed → deployed → repaid → earnings is legible at
 * a glance without reading the notes.
 */
const StateCard = styled.div<{ $offset: number; $accent: string }>`
  min-width: 0;
  background: ${({ theme }) => theme.color.midnight700};
  border-radius: ${({ theme }) => theme.radii.md};
  padding: ${({ theme }) => theme.space[4]};
  border-top: 3px solid ${({ $accent }) => $accent};

  ${({ theme }) => theme.media.md} {
    flex: 1 1 240px;
    border-top: 0;
    border-radius: ${({ theme }) => theme.radii.lg};
    padding: ${({ theme }) => theme.space[6]};
  }

  ${({ theme }) => theme.media.lg} {
    margin-top: ${({ $offset }) => `${$offset}px`};
  }
`;

const StateValue = styled.div`
  margin-top: ${({ theme }) => theme.space[3]};

  > span {
    ${({ theme }) => theme.media.belowMd} {
      font-size: 27px;
    }
  }
`;

const StateNote = styled(Body)`
  ${({ theme }) => theme.media.belowMd} {
    font-size: ${({ theme }) => theme.fontSize.xs};
    line-height: ${({ theme }) => theme.lineHeight.snug};
  }
`;

/* ---------- Audience panels ---------- */

/**
 * Two audience panels. Below md they run edge to edge and the investor panel
 * laps over the creator panel, so the pair reads as stacked plates rather
 * than two more boxes in a column.
 */
const AudienceStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0;

  ${({ theme }) => theme.media.md} {
    flex-direction: row;
    flex-wrap: wrap;
    gap: ${({ theme }) => theme.space[8]};
    align-items: flex-start;
  }
`;

const AudiencePanel = styled(Card)<{ $offset?: boolean }>`
  ${({ theme }) => theme.media.belowMd} {
    margin-inline: ${({ theme }) => `calc(-1 * ${theme.layout.gutterMobile})`};
    padding: ${({ theme }) => `${theme.space[8]} ${theme.layout.gutterMobile}`};
    border-radius: ${({ $offset, theme }) =>
      $offset ? `${theme.radii.xxl} ${theme.radii.xxl} 0 0` : '0'};
    margin-top: ${({ $offset, theme }) => ($offset ? `calc(-1 * ${theme.space[6]})` : '0')};
    position: relative;
  }

  ${({ theme }) => theme.media.md} {
    flex: 1 1 420px;
  }

  ${({ theme }) => theme.media.lg} {
    margin-top: ${({ $offset }) => ($offset ? '40px' : '0')};
  }
`;

const AudienceHeading = styled(ChapterHeading)`
  font-size: 34px;
  margin: 14px 0 16px;

  ${({ theme }) => theme.media.belowMd} {
    font-size: 30px;
  }
`;

/* ---------- Featured opportunity ---------- */

/** Full-bleed, square-cornered below md: the one image on the page. */
const FeatureCard = styled(MediaCard)`
  ${({ theme }) => theme.media.belowMd} {
    margin-inline: ${({ theme }) => `calc(-1 * ${theme.layout.gutterMobile})`};
    border-radius: 0;
  }
`;

const FeatureBody = styled.div`
  padding: ${({ theme }) => theme.space[7]};

  ${({ theme }) => theme.media.belowMd} {
    padding: ${({ theme }) => `${theme.space[6]} ${theme.layout.gutterMobile} ${theme.space[7]}`};
  }
`;

const FeatureHeading = styled(ChapterHeading)`
  font-size: 34px;
  margin: 16px 0 10px;
  color: ${({ theme }) => theme.color.onDark};

  ${({ theme }) => theme.media.belowMd} {
    font-size: 30px;
  }
`;

/** Three figures: two up, then one across, instead of three stacked lines. */
const FeatureStats = styled(StatRail)`
  ${({ theme }) => theme.media.belowMd} {
    grid-template-columns: 1fr 1fr;

    > * {
      padding: ${({ theme }) => `${theme.space[4]} ${theme.space[4]} ${theme.space[4]} 0`};
    }
    > *:nth-child(2) {
      border-right: 0;
      padding-left: ${({ theme }) => theme.space[4]};
    }
    > *:nth-child(-n + 2) {
      border-bottom: 1px solid ${({ theme }) => theme.color.midnight400};
    }
    > *:last-child {
      grid-column: 1 / -1;
    }
  }
`;

/**
 * Column of secondary cards on desktop; below md the two campaigns sit two
 * up under the featured card and the access note runs across beneath them.
 */
const SideStack = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.space[2]};

  /* tighten the compact card so it holds a half-width cell */
  ${({ theme }) => theme.media.belowMd} {
    > * {
      min-width: 0;
    }
    > a {
      padding: ${({ theme }) => theme.space[4]};
    }
    /* status badge and category wrap rather than forcing the cell wider */
    > a > div:first-child {
      flex-wrap: wrap;
      row-gap: 6px;
    }
    h3 {
      font-size: 17px;
      margin: 10px 0 10px;
    }
    /* the meter's caption pair stacks rather than squeezing onto one line */
    > a > div > div:last-child {
      flex-direction: column;
      gap: 2px;
    }
  }

  ${({ theme }) => theme.media.md} {
    display: flex;
    flex-direction: column;
    gap: ${({ theme }) => theme.space[3]};
  }
`;

const AccessNote = styled(Card)`
  grid-column: 1 / -1;
`;

/* ---------- Partnership index ---------- */

const TrackGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.space[2]};
  margin-top: ${({ theme }) => theme.space[6]};

  ${({ theme }) => theme.media.md} {
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
    gap: 0 ${({ theme }) => theme.space[14]};
    margin-top: ${({ theme }) => theme.space[7]};
  }
`;

/**
 * Ten tracks. As full-width rows this was the most list-like block on the
 * page; below md each is a numbered tile in a two-up grid.
 */
const TrackRow = styled(Link)`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: ${({ theme }) => theme.space[2]};
  padding: ${({ theme }) => theme.space[4]};
  border: 1px solid ${({ theme }) => theme.color.line};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.color.canvas};
  color: inherit;

  &:hover {
    color: ${({ theme }) => theme.color.royal700};
    border-color: ${({ theme }) => theme.color.violet200};
  }

  ${({ theme }) => theme.media.md} {
    flex-direction: row;
    align-items: baseline;
    gap: ${({ theme }) => theme.space[5]};
    padding: ${({ theme }) => `${theme.space[4]} 0`};
    border: 0;
    border-top: 1px solid ${({ theme }) => theme.color.line};
    border-radius: 0;
    background: transparent;
  }
`;

const TrackName = styled.span`
  flex: 1 1 auto;
  font-size: ${({ theme }) => theme.fontSize.base};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  line-height: ${({ theme }) => theme.lineHeight.heading};

  ${({ theme }) => theme.media.md} {
    font-size: ${({ theme }) => theme.fontSize.md};
  }
`;

/* ---------- Final CTA ---------- */

const CtaHeading = styled.h2`
  flex: 999 1 480px;
  min-width: 0;
  font-family: ${({ theme }) => theme.font.display};
  font-size: ${({ theme }) => theme.fontSize.display};
  line-height: 1;
  letter-spacing: ${({ theme }) => theme.letterSpacing.display};

  ${({ theme }) => theme.media.belowMd} {
    font-size: 12.5vw;
  }
`;

/** Below md the risk section leads with a serif paragraph, not two blocks. */
const RiskLead = styled.p`
  color: ${({ theme }) => theme.color.onDark};
  line-height: ${({ theme }) => theme.lineHeight.relaxed};
  font-size: ${({ theme }) => theme.fontSize.base};

  ${({ theme }) => theme.media.belowMd} {
    font-family: ${({ theme }) => theme.font.serif};
    font-size: 21px;
    line-height: 1.35;
  }
`;

const RiskNote = styled.p`
  color: ${({ theme }) => theme.color.onDarkMuted};
  line-height: ${({ theme }) => theme.lineHeight.relaxed};
  font-size: ${({ theme }) => theme.fontSize.base};

  ${({ theme }) => theme.media.belowMd} {
    font-size: ${({ theme }) => theme.fontSize.sm};
    padding-top: ${({ theme }) => theme.space[5]};
    border-top: 1px solid ${({ theme }) => theme.color.royal700};
  }
`;

/** TEMPORARY: set back to true to restore the hero photograph. */
const HERO_PHOTO = false;

export function HomeView({
  campaigns = designCampaigns,
  stats = designStats,
}: {
  campaigns?: Campaign[];
  stats?: MarketplaceStats;
} = {}) {
  /*
   * The read layer sorts featured first, so this is the featured campaign —
   * and on a new deployment there isn't one. Everything below treats that as a
   * state to render, not an impossibility: the first real visitor to a live
   * marketplace arrives before the first campaign does.
   */
  const featured: Campaign | undefined = campaigns[0];
  const secondary = campaigns.slice(1, 3);

  /** How full the featured syndicate is, from the record rather than a guess. */
  const filled = featured
    ? Math.min(100, Math.round((featured.committed / (featured.capitalRequested || 1)) * 100))
    : 0;

  /*
   * Saying "illustrative" belongs on the page only while it is true: either the
   * deployment declares itself a demo, or this render fell back to the design
   * set. One source of truth with the footer, so the two cannot disagree.
   */
  const illustrative = showsIllustrativeData || campaigns === designCampaigns;

  return (
    <>
      <Ticker
        items={[
          ...(featured
            ? [`${featured.name.toUpperCase()} · SYNDICATE ${filled}% FILLED`]
            : ['MARKETPLACE OPEN · ACCEPTING CAMPAIGN APPLICATIONS']),
          `${stats.live} CAMPAIGNS LIVE`,
          `${stats.committedToDate} COMMITTED TO DATE`,
          ...(illustrative ? ['ILLUSTRATIVE DESIGN DATA'] : []),
        ]}
      />
      <SiteHeader active={null} />

      {/* ---------- HERO ---------- */}
      <HeroBand>
        {/*
          TEMPORARY: the hero photograph is off so the band underneath can be
          looked at. Delete this flag and the `false &&` to put it back — the
          two crops and their scrims are unchanged.
        */}
        {HERO_PHOTO && (
          <PhotoGround
            wide="/editorial/hero-forge.webp"
            tall="/editorial/hero-forge-tall.webp"
            priority
          />
        )}
        <Container>
          <HeroInner>
            <HeroGrid>
              <HeroCopy>
                <HeroKicker>
                  <EyebrowRule />
                  Crowdfunding finance marketplace
                </HeroKicker>
                <HomeHero style={{ marginTop: 22 }}>
                  Your pledges
                  <br />
                  are <Serif $tone="gold">already</Serif>
                  <br />
                  earned.
                </HomeHero>
                <Row $gap="lg" $align="end" style={{ marginTop: 28 }}>
                  <Fill $grow={1} $basis="380px">
                    <HeroLead>
                      <Lead $onDark>
                        The money is locked inside the platform until the campaign closes — exactly
                        when ad spend decides whether it closes well. PledgeAdvance finances that
                        window, with investors who participate campaign by campaign.
                      </Lead>
                    </HeroLead>
                  </Fill>
                  <HeroActions>
                    <ButtonLink as={Link} href="/for-creators" $variant="gold" $size="lg">
                      Apply for financing
                    </ButtonLink>
                    <ButtonLink as={Link} href="/for-investors" $variant="onDark" $size="lg">
                      Invest in campaigns
                    </ButtonLink>
                  </HeroActions>
                </Row>
              </HeroCopy>

              <HeroCard>
                {featured ? (
                  <>
                    <Row $justify="between" $align="center" $gap="sm">
                      <Caption>LIVE SYNDICATE</Caption>
                      <Badge $tone="success">{featured.status}</Badge>
                    </Row>
                    <CardHeading style={{ margin: '14px 0 4px' }}>{featured.name}</CardHeading>
                    <Caption>
                      {featured.category} · closing in {featured.daysToClose} days
                    </Caption>
                    <Row $justify="between" $align="end" style={{ marginTop: 22 }}>
                      <div>
                        <Figure $size="xxl" $display>
                          {money(featured.committed)}
                        </Figure>
                        <Caption>committed of {money(featured.capitalRequested ?? 0)}</Caption>
                      </div>
                      <Figure $size="sm" $tone="gold">
                        {filled}%
                      </Figure>
                    </Row>
                    {/*
                      Committed against what is still open, not a split by
                      investor: who holds which share is the syndicate's own
                      business and the public read layer does not expose it.
                    */}
                    <div style={{ marginTop: 12 }}>
                      <StackedBar
                        segments={[
                          { label: 'Committed', value: filled, color: '#2E1065' },
                          { label: 'Still open', value: Math.max(0, 100 - filled), color: '#E7E3F0' },
                        ]}
                      />
                    </div>
                    <AvatarStack style={{ marginTop: 18 }}>
                      {Array.from({ length: Math.min(4, featured.investorCount) }, (_, i) => (
                        <Avatar
                          key={i}
                          $bg={syndicateParticipants[i]?.color ?? '#2E1065'}
                          $size={30}
                        >
                          {i + 1}
                        </Avatar>
                      ))}
                      <Caption>
                        {featured.investorCount}{' '}
                        {featured.investorCount === 1 ? 'investor' : 'investors'} participating
                      </Caption>
                    </AvatarStack>
                    <ButtonLink
                      as={Link}
                      href={`/campaigns/${featured.slug}`}
                      $variant="primary"
                      $block
                      style={{ marginTop: 20 }}
                    >
                      View the opportunity
                    </ButtonLink>
                  </>
                ) : (
                  <>
                    <Row $justify="between" $align="center" $gap="sm">
                      <Caption>LIVE SYNDICATE</Caption>
                      <Badge $tone="neutral">None yet</Badge>
                    </Row>
                    <CardHeading style={{ margin: '14px 0 4px' }}>
                      No syndicate is open yet
                    </CardHeading>
                    <Caption>
                      Campaigns appear here once an administrator has reviewed and approved them.
                    </Caption>
                    <div style={{ marginTop: 22 }}>
                      <Figure $size="xxl" $display>
                        {money(0)}
                      </Figure>
                      <Caption>committed to date</Caption>
                    </div>
                    <ButtonLink
                      as={Link}
                      href="/register"
                      $variant="primary"
                      $block
                      style={{ marginTop: 20 }}
                    >
                      Apply with your campaign
                    </ButtonLink>
                  </>
                )}
              </HeroCard>
            </HeroGrid>

            <HeroStats>
              <HeroStatRail $onDark>
                <StatCell>
                  <Figure $size="xxl" $display $tone="onDark">
                    {platformTerms.fundraisingTarget}
                  </Figure>
                  <Caption $onDark>{platformTerms.fundraisingTargetNote}</Caption>
                </StatCell>
                <StatCell>
                  <Figure $size="xxl" $display $tone="onDark">
                    {platformTerms.earningsBand}
                  </Figure>
                  <Caption $onDark>{platformTerms.earningsBandNote}</Caption>
                </StatCell>
                <StatCell>
                  <Figure $size="xxl" $display $tone="onDark">
                    {platformTerms.targetCycle}
                  </Figure>
                  <Caption $onDark>{platformTerms.targetCycleNote}</Caption>
                </StatCell>
                <StatCell>
                  <Figure $size="xxl" $display $tone="onDark">
                    {platformTerms.blueprintPrice}
                  </Figure>
                  <Caption $onDark>{platformTerms.blueprintNote}</Caption>
                </StatCell>
              </HeroStatRail>
            </HeroStats>
          </HeroInner>
        </Container>

        <ContentsRail
          items={[
            { href: '#gap', label: '01 THE GAP' },
            { href: '#how', label: '02 HOW IT WORKS' },
            { href: '#live', label: '03 LIVE OPPORTUNITIES' },
            { href: '#states', label: '04 WHERE THE MONEY SITS' },
            { href: '#partners', label: '05 PARTNERSHIPS' },
            { href: '#risk', label: '06 RISK' },
          ]}
        />
      </HeroBand>

      {/* ---------- STATEMENT ---------- */}
      <Band $tone="canvas" $tight>
        <Container>
          <Statement>
            A campaign is won or lost in about <Serif $tone="royal">nine days</Serif> — and that is
            precisely when the creator&rsquo;s money is somewhere else.
          </Statement>
        </Container>
      </Band>

      {/* ---------- 01 THE GAP ---------- */}
      <Band id="gap" $tone="surface" $borderTop $borderBottom>
        <Container>
          <Row $gap="xl">
            <Aside $basis="300px">
              <ChapterHead no="01" title="The gap that kills good campaigns" stacked />
              <Body style={{ marginTop: 18 }}>
                Pledge velocity compounds: spend buys traffic, traffic buys ranking, ranking buys
                pledges. Pause the spend and the curve flattens within days — and discovery never
                gives the ground back.
              </Body>
              <ArrowLink as={Link} href="/how-it-works" style={{ marginTop: 22 }}>
                See the full funding lifecycle
              </ArrowLink>

              <GapFigure $ratio="4 / 5" $mobileRatio="3 / 2">
                <Image
                  src="/editorial/gap-creator.webp"
                  alt="A creator at a laptop surrounded by packed boxes, mid-campaign"
                  fill
                  sizes="(max-width: 767px) 100vw, 300px"
                />
              </GapFigure>
            </Aside>

            <Fill $basis="560px">
              <Card $tone="canvas" $pad="md">
                <Row $justify="between" $align="baseline" $gap="md">
                  <Caption>CUMULATIVE PLEDGES · ILLUSTRATIVE MODEL</Caption>
                  <Row $gap="md">
                    <Caption>
                      <Swatch $color="#C9961B" $line /> Financed spend
                    </Caption>
                    <Caption>
                      <Swatch $color="#9B93B0" $line /> Spend paused
                    </Caption>
                  </Row>
                </Row>
                <div style={{ marginTop: 18 }}>
                  <PledgeGapChart />
                </div>
              </Card>

              <Divided>
                <GapPanel>
                  <Figure $size="xxl" $display $tone="danger">
                    30–60 days
                  </Figure>
                  <Body $size="sm" style={{ marginTop: 8 }}>
                    Typical wait between the spend that earns a pledge and the proceeds that pay for
                    it.
                  </Body>
                </GapPanel>
                <GapPanel>
                  <Figure $size="xxl" $display $tone="danger">
                    Personal credit
                  </Figure>
                  <Body $size="sm" style={{ marginTop: 8 }}>
                    The usual fallback — cards and savings carrying a commercial campaign.
                  </Body>
                </GapPanel>
                <GapPanel>
                  <Figure $size="xxl" $display $tone="royal">
                    Or: syndicate
                  </Figure>
                  <Body $size="sm" style={{ marginTop: 8 }}>
                    Documented campaigns, reviewed terms, and investors who participate at their own
                    level.
                  </Body>
                </GapPanel>
              </Divided>
            </Fill>
          </Row>
        </Container>
      </Band>

      {/* ---------- 02 HOW IT WORKS ---------- */}
      <Band id="how" $tone="canvas" $tight>
        <Container>
          <Row $justify="between" $align="end" $gap="lg">
            <ChapterHead
              no="02"
              title={
                <>
                  Four moves from
                  <br />
                  application to settlement
                </>
              }
              stacked
            />
            <Body style={{ maxWidth: 360 }}>
              Every stage is administrator-configurable. Triggers, limits and the repayment order
              follow the agreement signed for that campaign.
            </Body>
          </Row>

          <StepsFigure $ratio="21 / 9" $mobileRatio="16 / 10">
            <Image
              src="/editorial/steps-banner.webp"
              alt="A maker working at a lit bench in a dark workshop"
              fill
              sizes="(max-width: 767px) 100vw, 1100px"
            />
          </StepsFigure>

          <StepList>
            <StepRow>
              <StepNo>01</StepNo>
              <StepTitle>Submit the campaign</StepTitle>
              <StepBody>
                Kickstarter link, category, funding goal, current pledges, reward structure, the
                marketing capital requested and exactly what it buys.
              </StepBody>
              <StepVisual aria-hidden="true">
                <Bar $h="26%" $color="#D8CCF0" />
                <Bar $h="40%" $color="#D8CCF0" />
                <Bar $h="33%" $color="#D8CCF0" />
                <Bar $h="58%" $color="#5B21B6" />
              </StepVisual>
            </StepRow>

            <StepRow>
              <StepNo>02</StepNo>
              <StepTitle>Review, then document</StepTitle>
              <StepBody>
                Administrative assessment of the plan and the numbers, with the optional $500 Shark
                Ready Investor Blueprint for depth investors can actually underwrite.
              </StepBody>
              <StepVisual aria-hidden="true" style={{ flexDirection: 'column', gap: 6, alignItems: 'stretch' }}>
                <Bar $h="10px" $color="#D8CCF0" />
                <Bar $h="10px" $color="#D8CCF0" style={{ width: '72%' }} />
                <Bar $h="10px" $color="#5B21B6" style={{ width: '48%' }} />
              </StepVisual>
            </StepRow>

            <StepRow>
              <StepNo $gold>03</StepNo>
              <StepTitle>Investors syndicate</StepTitle>
              <StepBody>
                One campaign, several participants. Each contribution, participation percentage and
                distribution is recorded separately from the first dollar.
              </StepBody>
              <StepVisual aria-hidden="true" style={{ alignItems: 'center' }}>
                <StackedBar
                  height={14}
                  segments={syndicateParticipants.map((p) => ({
                    label: p.label,
                    value: p.share,
                    color: p.color,
                  }))}
                />
              </StepVisual>
            </StepRow>

            <StepRow $last>
              <StepNo $gold>04</StepNo>
              <StepTitle>Release, monitor, settle</StepTitle>
              <StepBody>
                Capital goes out in tranches against milestones, performance is tracked against the
                plan, and collections drive repayment before any earnings are distributed.
              </StepBody>
              <StepVisual aria-hidden="true" style={{ alignItems: 'center' }}>
                <Bar $h="34px" $color="#C9961B" />
                <Bar $h="34px" $color="#C9961B" style={{ opacity: 0.6 }} />
                <Bar $h="34px" $color="#C9961B" $dashed />
              </StepVisual>
            </StepRow>
          </StepList>
        </Container>
      </Band>

      {/* ---------- 03 LIVE OPPORTUNITIES ---------- */}
      <Band id="live" $tone="surface" $borderTop>
        <Container>
          <Row $justify="between" $align="end" $gap="lg">
            <ChapterHead no="03" title="Live opportunities" stacked />
            <ArrowLink as={Link} href="/campaigns">
              {stats.live > 0 ? `Explore all ${stats.live} campaigns` : 'How syndication works'}
            </ArrowLink>
          </Row>

          {!featured ? (
            <Card $pad="lg" style={{ marginTop: 36 }}>
              <EmptyState
                title="No campaigns are open for participation yet"
                body="Approved campaigns appear here with their capital request, pledged total and syndication state. Creators apply from the campaign portal; an administrator reviews every application before it reaches investors."
                action={
                  <Row $gap="sm">
                    <ButtonLink as={Link} href="/register" $variant="primary">
                      Apply with your campaign
                    </ButtonLink>
                    <ButtonLink as={Link} href="/how-it-works" $variant="ghost">
                      How it works
                    </ButtonLink>
                  </Row>
                }
              />
            </Card>
          ) : (
          <Row $gap="lg" style={{ marginTop: 36 }}>
            <Fill $basis="560px">
              <FeatureCard as={Link} href={`/campaigns/${featured.slug}`} $tone="midnight">
                <Picture
                  $ratio="16 / 7"
                  $tint="#241B3E"
                  $fg="#B3ABC9"
                  src={featured.photo}
                  alt={featured.photoAlt}
                >
                  {featured.photoLabel}
                </Picture>
                <FeatureBody>
                  <Row $gap="sm">
                    <Badge $tone="featured">Featured</Badge>
                    <Badge $tone="onDark">{featured.status}</Badge>
                  </Row>
                  <FeatureHeading>{featured.name}</FeatureHeading>
                  <Body $onDark style={{ marginBottom: 22, maxWidth: 540 }}>
                    {featured.blurb}
                  </Body>
                  <FeatureStats $onDark>
                    <StatCell>
                      <Figure $size="xl" $tone="onDark">
                        {money(featured.pledged)}
                      </Figure>
                      <Caption $onDark>Pledged · {fundingPercent(featured)}% of goal</Caption>
                    </StatCell>
                    <StatCell>
                      <Figure $size="xl" $tone="onDark" style={{ color: '#E8C77A' }}>
                        {money(featured.capitalRequested ?? 0)}
                      </Figure>
                      <Caption $onDark>Capital requested</Caption>
                    </StatCell>
                    <StatCell>
                      <Figure $size="xl" $tone="onDark">
                        {featured.daysToClose} days
                      </Figure>
                      <Caption $onDark>To close</Caption>
                    </StatCell>
                  </FeatureStats>
                </FeatureBody>
              </FeatureCard>
            </Fill>

            <Aside $basis="320px">
              <SideStack>
                {secondary.map((c) => (
                  <CompactCampaignCard key={c.slug} campaign={c} />
                ))}
                <AccessNote $tone="violet" $pad="sm">
                  <div style={{ fontSize: 15, fontWeight: 600 }}>Documentation gates access</div>
                  <Body $size="sm" style={{ marginTop: 8 }}>
                    Marketing plans, financials and blueprints open only to verified investors, and
                    only after approval.
                  </Body>
                </AccessNote>
              </SideStack>
            </Aside>
          </Row>
          )}
        </Container>
      </Band>

      {/* ---------- 04 CAPITAL STATES ---------- */}
      <Band id="states" $tone="midnight">
        <Container>
          <Row $justify="between" $align="end" $gap="xl">
            <ChapterHead
              no="04"
              onDark
              stacked
              title={
                <>
                  Four states of money,
                  <br />
                  never merged into one number
                </>
              }
            />
            <Body $onDark style={{ maxWidth: 380 }}>
              Most platforms collapse this into &ldquo;returns&rdquo;. Committed is not deployed;
              principal returned is not earnings. Every screen keeps them apart.
            </Body>
          </Row>

          <StateGrid>
            {capitalStates.map((s, i) => {
              const accent =
                s.tone === 'gold'
                  ? '#E8C77A'
                  : s.tone === 'success'
                    ? '#7BD3AE'
                    : s.tone === 'royal'
                      ? '#C9961B'
                      : '#FFFFFF';
              return (
                <StateCard key={s.tag} $offset={i * 28} $accent={accent}>
                  <Caption $onDark>{s.tag.toUpperCase()}</Caption>
                  <StateValue>
                    <Figure $size="xxl" $display $tone="onDark" style={{ color: accent }}>
                      {s.value}
                    </Figure>
                  </StateValue>
                  <div style={{ fontSize: 15, fontWeight: 600, marginTop: 4, color: '#FFFFFF' }}>
                    {s.label}
                  </div>
                  <StateNote $onDark $size="sm" style={{ marginTop: 8 }}>
                    {s.note}
                  </StateNote>
                </StateCard>
              );
            })}
          </StateGrid>
        </Container>
      </Band>

      {/* ---------- AUDIENCES ---------- */}
      <Band $tone="canvas" $tight>
        <Container>
          <AudienceStack>
            <AudiencePanel $tone="surface" $pad="lg" $radius="xxl">
              <AudienceFigure>
                <Image
                  src="/editorial/audience-maker.webp"
                  alt="A maker's hands assembling a product at a workbench"
                  fill
                  sizes="(max-width: 767px) 100vw, 420px"
                />
              </AudienceFigure>
              <Eyebrow $tone="royal">For creators</Eyebrow>
              <AudienceHeading>
                Fund the spend that
                <br />
                finishes the campaign
              </AudienceHeading>
              <div style={{ marginBottom: 26 }}>
                <ListRow>Apply with a live or upcoming Kickstarter campaign</ListRow>
                <ListRow>Build an investor-grade documentation set</ListRow>
                <ListRow>Track every release and obligation in one place</ListRow>
                <ListRow $last>Optional Shark Ready Investor Blueprint · $500</ListRow>
              </div>
              <ButtonLink as={Link} href="/for-creators" $variant="primary" $size="lg" $block>
                Open the creator portal
              </ButtonLink>
            </AudiencePanel>

            <AudiencePanel $tone="royal" $pad="lg" $radius="xxl" $offset>
              <AudienceFigure>
                <Image
                  src="/editorial/audience-review.webp"
                  alt="Two people reviewing campaign documents across a table"
                  fill
                  sizes="(max-width: 767px) 100vw, 420px"
                />
              </AudienceFigure>
              <Eyebrow $tone="gold">For investors</Eyebrow>
              <AudienceHeading style={{ color: '#FFFFFF' }}>
                Participate campaign
                <br />
                by campaign
              </AudienceHeading>
              <div style={{ marginBottom: 26, color: '#C9C1DF' }}>
                <ListRow $onDark>Review documented opportunities and marketing plans</ListRow>
                <ListRow $onDark>Join a syndicate at your own participation level</ListRow>
                <ListRow $onDark>Follow committed, deployed and repaid capital separately</ListRow>
                <ListRow $onDark $last>
                  Risk disclosures and agreement references throughout
                </ListRow>
              </div>
              <ButtonLink as={Link} href="/for-investors" $variant="gold" $size="lg" $block>
                Open the investor portal
              </ButtonLink>
            </AudiencePanel>
          </AudienceStack>
        </Container>
      </Band>

      {/* ---------- 05 PARTNERSHIPS ---------- */}
      <Band id="partners" $tone="surface" $borderTop $borderBottom>
        <Container>
          <Row $justify="between" $align="end" $gap="lg">
            <ChapterHead no="05" title="Ten ways to build this with us" stacked />
            <ArrowLink as={Link} href="/partnerships">
              Open the partnership portal
            </ArrowLink>
          </Row>
          <TrackGrid>
            {partnershipTracks.map((t) => (
              <TrackRow key={t.slug} href={`/partnerships/${t.slug}`}>
                <Figure $size="sm" $tone="gold" style={{ flex: '0 0 34px', fontSize: 12 }}>
                  {t.no}
                </Figure>
                <TrackName>{t.name}</TrackName>
                <Caption>{t.audience}</Caption>
              </TrackRow>
            ))}
          </TrackGrid>
        </Container>
      </Band>

      {/* ---------- 06 RISK ---------- */}
      <Band id="risk" $tone="royal">
        <Container>
          <ChapterHead
            no="06"
            onDark
            stacked
            title={
              <>
                Transparency first. <Serif $tone="gold">Promises never.</Serif>
              </>
            }
          />
          <Row $gap="xl" style={{ marginTop: 32 }}>
            <Fill $grow={1} $basis="400px">
              <RiskLead>{riskCopy.short}</RiskLead>
            </Fill>
            <Fill $grow={1} $basis="400px">
              <RiskNote>{riskCopy.regulatory}</RiskNote>
            </Fill>
          </Row>
        </Container>
      </Band>

      {/* ---------- FINAL CTA ---------- */}
      <Band $tone="gold" $tight>
        <Container>
          <Row $gap="xl" $align="center">
            <CtaHeading>
              Reach your goal.
              <br />
              <Serif>Raise your potential.</Serif>
            </CtaHeading>
            <Aside $basis="300px">
              <Stack $gap="sm">
                <ButtonLink as={Link} href="/register" $variant="dark" $size="lg" $block>
                  Apply for campaign financing
                </ButtonLink>
                <ButtonLink as={Link} href="/register" $variant="secondary" $size="lg" $block>
                  Review investor opportunities
                </ButtonLink>
                <ArrowLink as={Link} href="/partnerships" style={{ justifyContent: 'center' }}>
                  Or schedule a partnership meeting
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
