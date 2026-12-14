'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import styled from 'styled-components';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { MediaCard, Picture } from '@/components/ui/Card';
import { MeterCaptions, ProgressMeter } from '@/components/ui/Progress';
import {
  Body,
  CardHeading,
  ChapterHeading,
  Figure,
  Numeral,
  SectionHeading,
} from '@/components/ui/Typography';
import { ContentsBar, ContentsInner, ContentsLabel } from '@/components/ui/Tabs';
import { Container } from '@/components/ui/Layout';
import type { Campaign, CampaignStatus } from '@/data/campaigns';
import { fundingPercent } from '@/data/campaigns';
import { money } from '@/lib/format';

/* ---------- Chapter heading: gold numeral + title ---------- */

const ChapterRow = styled.div`
  display: flex;
  align-items: baseline;
  gap: ${({ theme }) => theme.space[5]};
  flex-wrap: wrap;
`;

export function ChapterHead({
  no,
  title,
  onDark,
  stacked = false,
}: {
  no: string;
  title: ReactNode;
  onDark?: boolean;
  stacked?: boolean;
}) {
  if (stacked) {
    return (
      <div>
        <Numeral $onDark={onDark}>{no}</Numeral>
        <ChapterHeading style={{ marginTop: 16 }}>{title}</ChapterHeading>
      </div>
    );
  }
  return (
    <ChapterRow>
      <Numeral $onDark={onDark}>{no}</Numeral>
      <SectionHeading>{title}</SectionHeading>
    </ChapterRow>
  );
}

/* ---------- Contents rail ---------- */

export function ContentsRail({ items }: { items: { href: string; label: string }[] }) {
  return (
    <ContentsBar aria-label="Page contents">
      <Container>
        <ContentsInner>
          <ContentsLabel>CONTENTS</ContentsLabel>
          {items.map((i) => (
            <a key={i.href} href={i.href}>
              {i.label}
            </a>
          ))}
        </ContentsInner>
      </Container>
    </ContentsBar>
  );
}

/* ---------- Large editorial statement ---------- */

export const Statement = styled.h2`
  font-family: ${({ theme }) => theme.font.display};
  font-size: ${({ theme }) => theme.fontSize.chapter};
  line-height: ${({ theme }) => theme.lineHeight.heading};
  letter-spacing: ${({ theme }) => theme.letterSpacing.display};
  max-width: 1020px;
`;

/* ---------- Campaign status → badge tone ---------- */

export function statusTone(status: CampaignStatus): BadgeTone {
  switch (status) {
    case 'Syndication open':
      return 'success';
    case 'In review':
      return 'warning';
    case 'Funded':
      return 'royal';
    case 'Repaying':
    case 'Settled':
    default:
      return 'neutral';
  }
}

/* ---------- Campaign card (editorial, ruled) ---------- */

/*
 * The card runs two per row on a phone, so below md every part of it is
 * sized for a cell of roughly 155px: the type comes down, the blurb is
 * clamped, and each pair that sat on one line stacks.
 */
const EditorialCard = styled(Link)`
  display: block;
  color: inherit;
  padding: ${({ theme }) => `${theme.space[5]} 0 ${theme.space[6]}`};
  border-top: 2px solid ${({ theme }) => theme.color.ink};
  min-width: 0;

  &:hover {
    color: inherit;
  }
  &:hover h3 {
    color: ${({ theme }) => theme.color.royal700};
  }

  ${({ theme }) => theme.media.belowMd} {
    padding: ${({ theme }) => `${theme.space[3]} 0 ${theme.space[3]}`};

    /* the pledged figure and the percentage cannot share a 155px line */
    ${MeterCaptions} {
      flex-direction: column;
      gap: 2px;
      margin-top: ${({ theme }) => theme.space[2]};

      > span:first-child {
        font-size: ${({ theme }) => theme.fontSize.xs};
      }
      > span + span {
        font-size: ${({ theme }) => theme.fontSize.nano};
      }
    }
  }
`;

const CardTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space[3]};

  ${({ theme }) => theme.media.belowMd} {
    flex-wrap: wrap;
    row-gap: 6px;
    gap: ${({ theme }) => theme.space[2]};

    /* the status badge keeps its own line rather than squeezing the index */
    > span:last-child {
      font-size: 10px;
      padding: 3px 7px;
    }
  }
`;

const CardPhoto = styled(Picture)`
  border-radius: 10px;
  margin-top: ${({ theme }) => theme.space[4]};

  ${({ theme }) => theme.media.belowMd} {
    margin-top: ${({ theme }) => theme.space[2]};
    padding: ${({ theme }) => theme.space[2]};
    font-size: 10px;
    line-height: 1.25;
  }
`;

const CardName = styled(CardHeading)`
  font-size: 24px;
  margin: 18px 0 8px;

  ${({ theme }) => theme.media.belowMd} {
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.015em;
    margin: ${({ theme }) => `${theme.space[3]} 0 ${theme.space[3]}`};
  }
`;

const CardBlurb = styled(Body)`
  margin-bottom: 18px;

  /*
   * Dropped at two-up. Clamped to three lines it cost 74px of a 408px
   * card to deliver two thirds of a sentence; the name, the status and
   * the two figures carry the card, and the listing page has the blurb.
   */
  ${({ theme }) => theme.media.belowMd} {
    display: none;
  }
`;

const CardFoot = styled.div`
  display: flex;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space[3]};
  margin-top: ${({ theme }) => theme.space[3]};
  padding-top: ${({ theme }) => theme.space[3]};
  border-top: 1px solid ${({ theme }) => theme.color.line};
  font-size: ${({ theme }) => theme.fontSize.xs};
  color: ${({ theme }) => theme.color.inkSubtle};

  ${({ theme }) => theme.media.belowMd} {
    flex-direction: column;
    gap: 1px;
    margin-top: ${({ theme }) => theme.space[2]};
    padding-top: ${({ theme }) => theme.space[2]};
    font-size: ${({ theme }) => theme.fontSize.nano};
  }
`;

export function CampaignCard({ campaign, index }: { campaign: Campaign; index: number }) {
  const pct = fundingPercent(campaign);
  return (
    <EditorialCard href={`/campaigns/${campaign.slug}`}>
      <CardTop>
        <Figure $size="sm" $tone="gold" as="span" style={{ fontSize: 12, letterSpacing: '0.1em' }}>
          {String(index + 1).padStart(2, '0')}
        </Figure>
        <Badge $tone={statusTone(campaign.status)}>{campaign.status}</Badge>
      </CardTop>
      <CardPhoto
        $ratio="16 / 9"
        $tint={campaign.tint}
        $fg={campaign.tintText}
        src={campaign.photo}
        alt={campaign.photoAlt}
      >
        {campaign.photoLabel}
      </CardPhoto>
      <CardName>{campaign.name}</CardName>
      <CardBlurb $size="sm">{campaign.blurb}</CardBlurb>
      <ProgressMeter
        value={pct}
        caption={`${money(campaign.pledged)} pledged`}
        rightCaption={`${pct}% of goal`}
      />
      <CardFoot>
        <span>Capital requested</span>
        <Figure $size="sm" $tone={campaign.capitalRequested ? 'gold' : 'muted'}>
          {campaign.capitalRequested ? money(campaign.capitalRequested) : 'Pending review'}
        </Figure>
      </CardFoot>
    </EditorialCard>
  );
}

/* ---------- Compact listing card (sidebar / secondary) ---------- */

const CompactName = styled(CardHeading)`
  font-size: 22px;
  margin: 14px 0 10px;

  ${({ theme }) => theme.media.belowMd} {
    font-size: 16px;
    letter-spacing: -0.01em;
    margin: ${({ theme }) => `${theme.space[3]} 0 ${theme.space[3]}`};
  }
`;

const CompactCard = styled(Link)`
  display: block;
  color: inherit;
  background: ${({ theme }) => theme.color.canvas};
  border: 1px solid ${({ theme }) => theme.color.line};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: ${({ theme }) => theme.space[5]};

  &:hover {
    color: inherit;
    border-color: ${({ theme }) => theme.color.violet200};
  }
`;

const CompactPhoto = styled(Picture)`
  border-radius: 8px;
  margin-bottom: ${({ theme }) => theme.space[4]};

  ${({ theme }) => theme.media.belowMd} {
    margin-bottom: ${({ theme }) => theme.space[3]};
    padding: ${({ theme }) => theme.space[2]};
    font-size: 10px;
    line-height: 1.25;
  }
`;

export function CompactCampaignCard({ campaign }: { campaign: Campaign }) {
  const pct = fundingPercent(campaign);
  return (
    <CompactCard href={`/campaigns/${campaign.slug}`}>
      <CompactPhoto
        $ratio="16 / 9"
        $tint={campaign.tint}
        $fg={campaign.tintText}
        src={campaign.photo}
        alt={campaign.photoAlt}
      >
        {campaign.photoLabel}
      </CompactPhoto>
      <CardTop>
        <Badge $tone={statusTone(campaign.status)}>{campaign.status}</Badge>
        <span className="tabular" style={{ fontSize: 12, color: '#6B6480' }}>
          {campaign.category}
        </span>
      </CardTop>
      <CompactName>{campaign.name}</CompactName>
      <ProgressMeter
        value={pct}
        caption={money(campaign.pledged)}
        rightCaption={
          campaign.capitalRequested ? `${money(campaign.capitalRequested)} sought` : 'Pending review'
        }
      />
    </CompactCard>
  );
}

/* ---------- Featured campaign (dark split card) ---------- */

const Featured = styled(MediaCard)`
  display: flex;
  flex-wrap: wrap;
`;

const FeaturedMedia = styled.div`
  flex: 1 1 420px;
  min-width: 0;
  display: flex;
`;

const FeaturedBody = styled.div`
  flex: 1 1 420px;
  min-width: 0;
  padding: ${({ theme }) => theme.space[9]};
  box-sizing: border-box;
  color: ${({ theme }) => theme.color.onDark};
`;

const FeaturedStats = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[8]};
  margin-top: ${({ theme }) => theme.space[5]};
  padding-top: ${({ theme }) => theme.space[5]};
  border-top: 1px solid ${({ theme }) => theme.color.midnight400};
`;

const StatLabel = styled.div`
  font-size: ${({ theme }) => theme.fontSize.xxs};
  color: ${({ theme }) => theme.color.onDarkSubtle};
`;

export function FeaturedCampaign({ campaign }: { campaign: Campaign }) {
  const pct = fundingPercent(campaign);
  return (
    <Featured as={Link} href={`/campaigns/${campaign.slug}`} $tone="midnight">
      <FeaturedMedia>
        <Picture
          $ratio="4 / 3"
          $minHeight="320px"
          $tint="#241B3E"
          $fg="#B3ABC9"
          style={{ height: '100%' }}
          src={campaign.photo}
          alt={campaign.photoAlt}
        >
          {campaign.photoLabel}
        </Picture>
      </FeaturedMedia>
      <FeaturedBody>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <Badge $tone="featured">Featured</Badge>
          <Badge $tone="onDark">{campaign.status}</Badge>
          <Badge $tone="onDark">{campaign.category}</Badge>
        </div>
        <ChapterHeading style={{ fontSize: 'clamp(30px, 3.4vw, 44px)', margin: '18px 0 12px' }}>
          {campaign.name}
        </ChapterHeading>
        <Body $onDark style={{ marginBottom: 24, maxWidth: 480 }}>
          {campaign.blurb}
        </Body>
        <ProgressMeter value={pct} color="#E8C77A" onDark />
        <FeaturedStats>
          <div>
            <Figure $size="xl" $tone="onDark">
              {money(campaign.pledged)}
            </Figure>
            <StatLabel>Pledged · {pct}% of goal</StatLabel>
          </div>
          {campaign.capitalRequested ? (
            <div>
              <Figure $size="xl" $tone="onDark" style={{ color: '#E8C77A' }}>
                {money(campaign.capitalRequested)}
              </Figure>
              <StatLabel>Capital requested</StatLabel>
            </div>
          ) : null}
          <div>
            <Figure $size="xl" $tone="onDark">
              {campaign.investorCount}
            </Figure>
            <StatLabel>Investors in</StatLabel>
          </div>
          <div>
            <Figure $size="xl" $tone="onDark">
              {campaign.closesLabel}
            </Figure>
            <StatLabel>To close</StatLabel>
          </div>
        </FeaturedStats>
      </FeaturedBody>
    </Featured>
  );
}
