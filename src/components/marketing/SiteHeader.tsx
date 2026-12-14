'use client';

import Link from 'next/link';
import { useState } from 'react';
import styled from 'styled-components';
import { Logo } from '@/components/brand/Logo';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Layout';

export type NavKey =
  | 'campaigns'
  | 'how-it-works'
  | 'creators'
  | 'investors'
  | 'partners'
  | 'about'
  | null;

const navItems: { key: Exclude<NavKey, null>; label: string; href: string }[] = [
  { key: 'campaigns', label: 'Campaigns', href: '/campaigns' },
  { key: 'how-it-works', label: 'How it works', href: '/how-it-works' },
  { key: 'creators', label: 'Creators', href: '/for-creators' },
  { key: 'investors', label: 'Investors', href: '/for-investors' },
  { key: 'partners', label: 'Partners', href: '/partnerships' },
  { key: 'about', label: 'About', href: '/about' },
];

/* ---------- Ticker ---------- */

const TickerBar = styled.div`
  background: ${({ theme }) => theme.color.midnight500};
  color: ${({ theme }) => theme.color.gold400};
  overflow: hidden;
  border-bottom: 1px solid ${({ theme }) => theme.color.midnight400};
`;

/**
 * Below `md` the ticker is a single marquee line — the four items stacked
 * into four rows, which read as a list and ate the top of the screen. The
 * track holds two identical copies and translates by exactly one copy plus
 * half the gap, so the loop is seamless.
 */
const TickerTrack = styled.div`
  display: flex;
  flex-wrap: nowrap;
  gap: ${({ theme }) => theme.space[8]};
  width: max-content;
  padding-block: ${({ theme }) => theme.space[3]};
  padding-inline: ${({ theme }) => theme.layout.gutterMobile};
  font-size: ${({ theme }) => theme.fontSize.micro};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  letter-spacing: 0.1em;
  animation: ticker-marquee 26s linear infinite;

  @keyframes ticker-marquee {
    from {
      transform: translateX(0);
    }
    to {
      transform: translateX(calc(-50% - ${({ theme }) => theme.space[4]}));
    }
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }

  ${({ theme }) => theme.media.md} {
    width: auto;
    flex-wrap: wrap;
    padding-inline: 0;
    font-size: ${({ theme }) => theme.fontSize.xxs};
    letter-spacing: 0.06em;
    animation: none;
  }
`;

/** The marquee's second copy: carried below `md`, dropped at `md` and up. */
const TickerClone = styled.span`
  display: contents;

  ${({ theme }) => theme.media.md} {
    display: none;
  }
`;

const DesktopContainer = styled(Container)`
  padding-inline: 0;

  ${({ theme }) => theme.media.md} {
    padding-inline: ${({ theme }) => theme.layout.gutter};
  }
`;

const Slash = styled.span`
  color: #6e6392;
`;

function TickerItems({ items }: { items: string[] }) {
  return (
    <>
      {items.map((item, i) => (
        <span key={item} style={{ display: 'contents' }}>
          <span className={/\d/.test(item) ? 'tabular' : undefined}>{item}</span>
          {i < items.length - 1 ? <Slash aria-hidden="true">/</Slash> : null}
        </span>
      ))}
    </>
  );
}

export function Ticker({ items }: { items: string[] }) {
  return (
    <TickerBar>
      <DesktopContainer>
        <TickerTrack>
          <TickerItems items={items} />
          <TickerClone aria-hidden="true">
            <Slash>/</Slash>
            <TickerItems items={items} />
          </TickerClone>
        </TickerTrack>
      </DesktopContainer>
    </TickerBar>
  );
}

/* ---------- Header ---------- */

const Bar = styled.header`
  background: ${({ theme }) => theme.color.midnight};
  position: relative;
  z-index: ${({ theme }) => theme.zIndex.header};
`;

/**
 * The bar still wraps — that is how the open nav drops onto its own line —
 * but below `md` the lockup, the call to action and the menu button have to
 * sit on one row, which at 375px means 335px of space for them. The desktop
 * 28px gap alone pushed that over, so it tightens here.
 */
const Inner = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.space[7]};
  padding-block: ${({ theme }) => theme.space[5]};
  border-bottom: 1px solid ${({ theme }) => theme.color.midnight400};

  ${({ theme }) => theme.media.belowMd} {
    gap: ${({ theme }) => theme.space[3]};
    padding-block: ${({ theme }) => theme.space[4]};
  }
`;

const LogoSlot = styled.div`
  margin-right: auto;
  min-width: 0;
`;

const Nav = styled.nav<{ $open: boolean }>`
  display: ${({ $open }) => ($open ? 'flex' : 'none')};
  flex-direction: column;
  gap: ${({ theme }) => theme.space[4]};
  width: 100%;
  order: 3;
  padding-bottom: ${({ theme }) => theme.space[4]};

  ${({ theme }) => theme.media.lg} {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    width: auto;
    order: 0;
    gap: ${({ theme }) => theme.space[7]};
    padding-bottom: 0;
  }
`;

const NavLink = styled(Link)<{ $active?: boolean }>`
  font-size: ${({ theme }) => theme.fontSize.sm};
  font-weight: ${({ theme }) => theme.fontWeight.medium};
  color: ${({ theme, $active }) => ($active ? theme.color.onDark : '#CFC8E2')};
  padding-bottom: 3px;
  border-bottom: 2px solid
    ${({ theme, $active }) => ($active ? theme.color.gold400 : 'transparent')};

  &:hover {
    color: ${({ theme }) => theme.color.onDark};
  }
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[3]};
  flex: 0 0 auto;

  ${({ theme }) => theme.media.belowMd} {
    gap: ${({ theme }) => theme.space[2]};
  }
`;

/**
 * Tighter on a phone, but the label is never shortened: the call to action is
 * the one thing in the bar that has to stay legible. The 44px menu button
 * beside it keeps its full tap target.
 */
const HeaderCta = styled(ButtonLink)`
  ${({ theme }) => theme.media.belowMd} {
    padding-inline: ${({ theme }) => theme.space[4]};
    font-size: ${({ theme }) => theme.fontSize.xs};
    white-space: nowrap;
  }
`;

const SignIn = styled(Link)`
  font-size: ${({ theme }) => theme.fontSize.sm};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  color: ${({ theme }) => theme.color.onDark};
  display: none;

  ${({ theme }) => theme.media.sm} {
    display: inline;
  }
`;

const MenuButton = styled.button`
  width: 44px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: ${({ theme }) => theme.radii.sm};
  border: 1px solid ${({ theme }) => theme.color.midnight300};
  background: transparent;
  cursor: pointer;

  ${({ theme }) => theme.media.lg} {
    display: none;
  }
`;

export function SiteHeader({
  active = null,
  cta = { label: 'Get funded', href: '/for-creators' },
}: {
  active?: NavKey;
  cta?: { label: string; href: string };
}) {
  const [open, setOpen] = useState(false);

  return (
    <Bar>
      <Container>
        <Inner>
          <LogoSlot>
            <Logo mobileSize={16} />
          </LogoSlot>

          <Nav $open={open} id="site-nav">
            {navItems.map((item) => (
              <NavLink
                key={item.key}
                href={item.href}
                $active={active === item.key}
                aria-current={active === item.key ? 'page' : undefined}
              >
                {item.label}
              </NavLink>
            ))}
          </Nav>

          <Actions>
            <SignIn href="/signin">Sign in</SignIn>
            <HeaderCta as={Link} href={cta.href} $variant="gold" $size="sm">
              {cta.label}
            </HeaderCta>
            <MenuButton
              type="button"
              aria-expanded={open}
              aria-controls="site-nav"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((v) => !v)}
            >
              <svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true">
                <path d="M0 1h18M0 7h18M0 13h18" stroke="#FFFFFF" strokeWidth="2" />
              </svg>
            </MenuButton>
          </Actions>
        </Inner>
      </Container>
    </Bar>
  );
}
