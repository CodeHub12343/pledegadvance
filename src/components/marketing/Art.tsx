'use client';

import Image from 'next/image';
import styled from 'styled-components';

/**
 * Art direction, not scaling. A dark band is ~2.6:1 on a desktop and ~0.25:1
 * on a phone, so one crop cannot serve both: `cover` zooms the wide frame into
 * an unreadable sliver. Each ground therefore carries two crops of the same
 * photograph, swapped by media query.
 */
const Wide = styled(Image)`
  object-fit: cover;

  ${({ theme }) => theme.media.belowMd} {
    display: none;
  }
`;

const Tall = styled(Image)`
  object-fit: cover;

  ${({ theme }) => theme.media.md} {
    display: none;
  }
`;

const Ground = styled.div<{
  $position: string;
  $tallPosition: string;
  $mobileHeight: string;
}>`
  position: absolute;
  inset: 0;
  z-index: -1;
  overflow: hidden;

  ${Wide} {
    object-position: ${({ $position }) => $position};
  }

  ${Tall} {
    object-position: ${({ $tallPosition }) => $tallPosition};
  }

  /*
   * Two gradients rather than one flat tint: a vertical fade so the heading
   * always lands on near-solid midnight, and a horizontal one that keeps the
   * right of the band legible: a masthead puts its lede there, over the open
   * part of the picture, so it never drops below ~0.44.
   */
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background:
      linear-gradient(
        180deg,
        rgba(14, 11, 22, 0.1) 0%,
        rgba(14, 11, 22, 0.3) 55%,
        ${({ theme }) => theme.color.midnight} 97%
      ),
      linear-gradient(
        90deg,
        rgba(14, 11, 22, 0.94) 12%,
        rgba(14, 11, 22, 0.58) 62%,
        rgba(14, 11, 22, 0.44) 100%
      );
  }

  /*
   * A phone's band runs well over 1000px. Stretched across that the picture is
   * a 4x zoom on one dark sliver, so it keeps its own shape at the top and
   * hands over to flat midnight behind the copy.
   */
  ${({ theme }) => theme.media.belowMd} {
    inset: 0 0 auto 0;
    height: ${({ $mobileHeight }) => $mobileHeight};

    &::after {
      /*
       * Measured against the copy, not guessed: on a masthead the lede starts
       * about halfway down this area, so the fade is heavy by 52% and the
       * picture does its work behind the eyebrow and headline above it.
       */
      background: linear-gradient(
        180deg,
        rgba(14, 11, 22, 0.08) 0%,
        rgba(14, 11, 22, 0.3) 30%,
        rgba(14, 11, 22, 0.8) 52%,
        rgba(14, 11, 22, 0.95) 74%,
        ${({ theme }) => theme.color.midnight} 100%
      );
    }
  }
`;

export type PhotoGroundProps = {
  /** Wide crop, used from `md` up. */
  wide: string;
  /** Tall crop, used on phones. */
  tall: string;
  position?: string;
  tallPosition?: string;
  mobileHeight?: string;
  /** Only the first ground on a page should preload. */
  priority?: boolean;
};

/**
 * Photographic ground for a dark band. Decorative: the band's own words carry
 * the meaning, so both frames are `alt=""` and the wrapper is hidden from
 * assistive technology.
 */
export function PhotoGround({
  wide,
  tall,
  position = '62% 48%',
  tallPosition = '52% 34%',
  mobileHeight = '460px',
  priority,
}: PhotoGroundProps) {
  return (
    <Ground
      aria-hidden="true"
      $position={position}
      $tallPosition={tallPosition}
      $mobileHeight={mobileHeight}
    >
      <Wide src={wide} alt="" fill priority={priority} sizes="100vw" />
      <Tall src={tall} alt="" fill priority={priority} sizes="100vw" />
    </Ground>
  );
}

/** Editorial photograph: a framed figure, not a decorative tint. */
export const PhotoFigure = styled.figure<{ $ratio?: string; $mobileRatio?: string }>`
  position: relative;
  margin: 0;
  aspect-ratio: ${({ $ratio = '16 / 9' }) => $ratio};
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.color.violet100};

  > img {
    object-fit: cover;
  }

  ${({ theme }) => theme.media.belowMd} {
    aspect-ratio: ${({ $mobileRatio, $ratio = '16 / 9' }) => $mobileRatio ?? $ratio};
  }
`;
