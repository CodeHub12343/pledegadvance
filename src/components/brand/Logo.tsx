'use client';

import Link from 'next/link';
import styled, { css } from 'styled-components';

const Word = styled.span``;

const Mark = styled.span<{ $size: number; $mobileSize?: number }>`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[3]};
  font-family: ${({ theme }) => theme.font.display};
  font-weight: ${({ theme }) => theme.fontWeight.heavy};
  font-size: ${({ $size }) => `${$size}px`};
  letter-spacing: -0.03em;
  color: ${({ theme }) => theme.color.onDark};
  white-space: nowrap;

  /*
   * A phone's header bar has to hold the lockup, the call to action and the
   * menu button on one row, so the lockup takes the smaller of the two sizes
   * and the glyph scales with it rather than staying at the desktop size.
   */
  ${({ theme, $mobileSize }) =>
    $mobileSize &&
    css`
      ${theme.media.belowMd} {
        gap: ${theme.space[2]};
        font-size: ${$mobileSize}px;

        > svg {
          width: ${Math.round($mobileSize * 1.5)}px;
          height: ${Math.round($mobileSize * 1.5)}px;
        }
      }

      /*
       * Below 360px no arrangement fits all three at a readable size, so the
       * wordmark gives way to the glyph. The link keeps its accessible name,
       * so nothing is lost to a screen reader. Scoped to the lockups that ask
       * for a mobile size — the footer and the portal have room for the word.
       */
      @media (max-width: 359px) {
        ${Word} {
          display: none;
        }
      }
    `}
`;

const Gold = styled.span`
  color: ${({ theme }) => theme.color.gold400};
`;

/**
 * Wordmark with the arrow-through-P device from the supplied logo.
 * Swap the inline SVG for the production asset when it is available —
 * proportions and the gold/violet relationship are preserved here.
 */
export function Logo({
  size = 20,
  mobileSize,
  href = '/',
}: {
  size?: number;
  /** Lockup size below `md`. Omit to keep one size at every width. */
  mobileSize?: number;
  href?: string;
}) {
  const glyph = Math.round(size * 1.5);
  return (
    <Link href={href} aria-label="PledgeAdvance home" style={{ textDecoration: 'none' }}>
      <Mark $size={size} $mobileSize={mobileSize}>
        <svg width={glyph} height={glyph} viewBox="0 0 34 34" aria-hidden="true">
          <path d="M4 30V6h11a8 8 0 0 1 0 16H9" fill="none" stroke="#C9961B" strokeWidth="4" />
          <path
            d="M19 17l9-9m0 0h-7m7 0v7"
            fill="none"
            stroke="#E8C77A"
            strokeWidth="3"
            strokeLinecap="square"
          />
        </svg>
        <Word>
          Pledge<Gold>Advance</Gold>
        </Word>
      </Mark>
    </Link>
  );
}
