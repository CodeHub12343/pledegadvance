'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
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

/**
 * The mobile menu.
 *
 * It used to drop below the bar as six small links in a column — the same
 * 14px type as the desktop row, stacked, with nothing to separate one from
 * the next. Below `lg` it is a panel that comes in from the right instead:
 * the side the menu button is on, so the panel arrives where the thumb is.
 *
 * `position: fixed` inside the header is safe here — the header is the only
 * positioned ancestor and sets no transform, so the panel is measured against
 * the viewport rather than the bar.
 */
const Nav = styled.nav<{ $open: boolean }>`
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(78vw, 340px);
  z-index: ${({ theme }) => theme.zIndex.drawer};
  display: flex;
  flex-direction: column;
  counter-reset: nav-item;
  background: ${({ theme }) => theme.color.midnight};
  border-left: 1px solid ${({ theme }) => theme.color.midnight400};
  padding: ${({ theme }) => `${theme.space[7]} ${theme.space[6]}`};
  overflow-y: auto;
  overscroll-behavior: contain;

  transform: translateX(${({ $open }) => ($open ? '0' : '100%')});
  visibility: ${({ $open }) => ($open ? 'visible' : 'hidden')};
  transition:
    transform 320ms cubic-bezier(0.22, 1, 0.36, 1),
    visibility 320ms;

  /* A gold edge, so the panel reads as a surface rather than a dark overlay. */
  &::before {
    content: '';
    position: absolute;
    inset: 0 auto 0 0;
    width: 2px;
    background: linear-gradient(
      180deg,
      ${({ theme }) => theme.color.gold400},
      transparent 60%
    );
  }

  @media (prefers-reduced-motion: reduce) {
    transition-duration: 1ms;
  }

  ${({ theme }) => theme.media.lg} {
    position: static;
    width: auto;
    flex-direction: row;
    flex-wrap: wrap;
    gap: ${({ theme }) => theme.space[7]};
    padding: 0;
    background: none;
    border-left: 0;
    transform: none;
    visibility: visible;
    overflow: visible;

    &::before {
      display: none;
    }
  }
`;

/** The panel's own head: a label, and the control that closes it. */
const NavHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: ${({ theme }) => theme.space[6]};
  border-bottom: 1px solid ${({ theme }) => theme.color.midnight400};

  ${({ theme }) => theme.media.lg} {
    display: none;
  }
`;

const NavHeadLabel = styled.span`
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.color.gold400};
`;

const CloseButton = styled.button`
  width: 40px;
  height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: ${({ theme }) => theme.radii.sm};
  border: 1px solid ${({ theme }) => theme.color.midnight300};
  background: transparent;
  cursor: pointer;
`;

/**
 * Each item is numbered, the way the rest of this site numbers a sequence —
 * the steps on the home page, the ten partnership tracks, the ledger rows.
 * It gives the list a left edge to read down, which six centred-weight links
 * did not have.
 */
const NavLink = styled(Link)<{ $active?: boolean; $i?: number; $open?: boolean }>`
  font-size: ${({ theme }) => theme.fontSize.sm};
  font-weight: ${({ theme }) => theme.fontWeight.medium};
  color: ${({ theme, $active }) => ($active ? theme.color.onDark : '#CFC8E2')};
  padding-bottom: 3px;
  border-bottom: 2px solid
    ${({ theme, $active }) => ($active ? theme.color.gold400 : 'transparent')};

  &:hover {
    color: ${({ theme }) => theme.color.onDark};
  }

  ${({ theme }) => theme.media.belowLg} {
    display: flex;
    align-items: baseline;
    gap: ${({ theme }) => theme.space[4]};
    padding: ${({ theme }) => `${theme.space[4]} 0`};
    border-bottom: 1px solid ${({ theme }) => theme.color.midnight400};
    font-family: ${({ theme }) => theme.font.display};
    font-size: 26px;
    font-weight: ${({ theme }) => theme.fontWeight.semibold};
    letter-spacing: -0.02em;
    color: ${({ theme, $active }) => ($active ? theme.color.gold400 : theme.color.onDark)};

    /* The index, set in mono so the numbers align down the left edge. */
    &::before {
      content: '0' counter(nav-item);
      counter-increment: nav-item;
      font-family: ${({ theme }) => theme.font.mono};
      font-size: 11px;
      font-weight: ${({ theme }) => theme.fontWeight.medium};
      letter-spacing: 0.1em;
      color: ${({ theme, $active }) => ($active ? theme.color.gold400 : '#6F6490')};
      flex: 0 0 22px;
    }

    &:last-of-type {
      border-bottom: 0;
    }

    /* Each item follows the one above it in, rather than all six at once. */
    opacity: ${({ $open }) => ($open ? 1 : 0)};
    transform: translateX(${({ $open }) => ($open ? '0' : '18px')});
    transition:
      opacity 300ms ease,
      transform 300ms cubic-bezier(0.22, 1, 0.36, 1);
    transition-delay: ${({ $open, $i = 0 }) => ($open ? `${90 + $i * 45}ms` : '0ms')};

    @media (prefers-reduced-motion: reduce) {
      opacity: 1;
      transform: none;
      transition: none;
    }
  }
`;

/**
 * Dims the page behind the panel, and closes it when tapped. A button rather
 * than a div so it is reachable by keyboard and announced as a control.
 */
const Scrim = styled.button<{ $open: boolean }>`
  position: fixed;
  inset: 0;
  z-index: ${({ theme }) => theme.zIndex.sticky};
  border: 0;
  padding: 0;
  background: rgba(10, 7, 18, 0.6);
  opacity: ${({ $open }) => ($open ? 1 : 0)};
  visibility: ${({ $open }) => ($open ? 'visible' : 'hidden')};
  transition:
    opacity 260ms ease,
    visibility 260ms;
  cursor: pointer;

  ${({ theme }) => theme.media.lg} {
    display: none;
  }
`;

/**
 * Sign in sits below `sm` in the bar, so the panel is the only place a phone
 * can reach it. The call to action is repeated here for the same reason: by
 * the time somebody has opened the menu, the bar is behind the scrim.
 */
const NavFoot = styled.div`
  margin-top: auto;
  padding-top: ${({ theme }) => theme.space[6]};
  border-top: 1px solid ${({ theme }) => theme.color.midnight400};
  display: grid;
  gap: ${({ theme }) => theme.space[3]};

  ${({ theme }) => theme.media.lg} {
    display: none;
  }
`;

const NavFootNote = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSize.xs};
  line-height: 1.5;
  color: #8C83A8;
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

  /*
   * While the panel is open the page behind it must not scroll, and Escape
   * must close it — the same contract the portal drawer keeps.
   */
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <Bar>
      <Scrim
        type="button"
        $open={open}
        aria-label="Close menu"
        tabIndex={open ? 0 : -1}
        onClick={() => setOpen(false)}
      />
      <Container>
        <Inner>
          <LogoSlot>
            <Logo mobileSize={16} />
          </LogoSlot>

          <Nav
            $open={open}
            id="site-nav"
            aria-label="Main"
          >
            <NavHead>
              <NavHeadLabel>Menu</NavHeadLabel>
              <CloseButton type="button" aria-label="Close menu" onClick={() => setOpen(false)}>
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                  <path d="M1 1l12 12M13 1L1 13" stroke="#FFFFFF" strokeWidth="2" />
                </svg>
              </CloseButton>
            </NavHead>

            {navItems.map((item, i) => (
              <NavLink
                key={item.key}
                href={item.href}
                $active={active === item.key}
                $i={i}
                $open={open}
                onClick={() => setOpen(false)}
                aria-current={active === item.key ? 'page' : undefined}
              >
                {item.label}
              </NavLink>
            ))}

            <NavFoot>
              <ButtonLink
                as={Link}
                href="/signin"
                $variant="secondary"
                $block
                onClick={() => setOpen(false)}
              >
                Sign in
              </ButtonLink>
              <ButtonLink
                as={Link}
                href={cta.href}
                $variant="gold"
                $block
                onClick={() => setOpen(false)}
              >
                {cta.label}
              </ButtonLink>
              <NavFootNote>
                Campaign financing carries real risk. Not an offer to sell securities.
              </NavFootNote>
            </NavFoot>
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
