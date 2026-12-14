'use client';

import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';
import { Fragment, useEffect, useState, type ReactNode } from 'react';
import styled from 'styled-components';
import { Logo } from '@/components/brand/Logo';
import { Avatar, CountBadge } from '@/components/ui/Badge';
import { IconButton } from '@/components/ui/Button';
import { SearchInput } from '@/components/ui/Form';
import { Caption } from '@/components/ui/Typography';

export type NavGroup = {
  group: string;
  items: { label: string; active?: boolean; count?: number; href?: string }[];
};

const Frame = styled.div`
  display: flex;
  flex-wrap: wrap;
  min-height: 100vh;
  background: ${({ theme }) => theme.color.canvas};
  overflow-x: clip;
`;

/* ---------- Sidebar ---------- */

/*
 * Below lg the sidebar is a drawer over the page rather than a block that
 * pushes the whole screen down — thirty-odd nav items above the content
 * meant every tap on the menu lost your place in it.
 */
const Sidebar = styled.aside<{ $open: boolean }>`
  position: fixed;
  z-index: ${({ theme }) => theme.zIndex.drawer + 10};
  inset: 0 auto 0 0;
  width: min(86vw, 320px);
  box-sizing: border-box;
  /* Column so the sign-out row can sit at the foot of the list. */
  display: flex;
  flex-direction: column;
  min-height: 100%;
  overflow-y: auto;
  overscroll-behavior: contain;
  background: ${({ theme }) => theme.color.midnight};
  color: ${({ theme }) => theme.color.onDark};
  padding: ${({ theme }) => `${theme.space[5]} ${theme.space[5]} ${theme.space[8]}`};
  transform: translateX(${({ $open }) => ($open ? '0' : '-102%')});
  visibility: ${({ $open }) => ($open ? 'visible' : 'hidden')};
  transition:
    transform 220ms ease,
    visibility 220ms;
  box-shadow: ${({ $open }) => ($open ? '0 0 60px rgba(0, 0, 0, 0.45)' : 'none')};

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  /*
   * From lg the sidebar stays with you: sticky to the top of the viewport,
   * a screen tall, scrolling inside itself when the section list is longer
   * than the screen (administration has fourteen items). Sticky rather
   * than fixed so it keeps its place in the flex row and the content
   * needs no offset of its own.
   */
  ${({ theme }) => theme.media.lg} {
    position: sticky;
    top: 0;
    align-self: flex-start;
    height: 100vh;
    height: 100dvh;
    width: ${({ theme }) => theme.layout.sidebarWidth};
    flex: 0 0 ${({ theme }) => theme.layout.sidebarWidth};
    transform: none;
    visibility: visible;
    box-shadow: none;
    overflow-y: auto;
    overscroll-behavior: contain;
  }
`;

const Scrim = styled.button<{ $open: boolean }>`
  position: fixed;
  inset: 0;
  z-index: ${({ theme }) => theme.zIndex.drawer};
  border: 0;
  padding: 0;
  background: rgba(10, 7, 18, 0.55);
  opacity: ${({ $open }) => ($open ? 1 : 0)};
  visibility: ${({ $open }) => ($open ? 'visible' : 'hidden')};
  transition:
    opacity 220ms ease,
    visibility 220ms;
  cursor: pointer;

  ${({ theme }) => theme.media.lg} {
    display: none;
  }
`;

const DrawerHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space[4]};

  ${({ theme }) => theme.media.lg} {
    display: block;
  }
`;

const DrawerClose = styled.button`
  width: 36px;
  height: 36px;
  flex: 0 0 auto;
  border-radius: ${({ theme }) => theme.radii.sm};
  border: 1px solid ${({ theme }) => theme.color.midnight400};
  background: transparent;
  color: ${({ theme }) => theme.color.onDark};
  font-size: 18px;
  line-height: 1;
  cursor: pointer;

  ${({ theme }) => theme.media.lg} {
    display: none;
  }
`;

const SidebarHeader = styled.div`
  padding-bottom: ${({ theme }) => theme.space[5]};
  border-bottom: 1px solid ${({ theme }) => theme.color.midnight400};
`;

const Widget = styled.div`
  background: ${({ theme }) => theme.color.midnight600};
  border-radius: ${({ theme }) => theme.radii.md};
  padding: ${({ theme }) => theme.space[4]};
  margin-block: ${({ theme }) => theme.space[5]};
`;

const GroupLabel = styled.div`
  font-size: ${({ theme }) => theme.fontSize.nano};
  font-weight: ${({ theme }) => theme.fontWeight.bold};
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.color.onDarkFaint};
  margin: ${({ theme }) => `${theme.space[5]} 0 ${theme.space[2]}`};
`;

const NavItem = styled(Link)<{ $active?: boolean }>`
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[2]};
  width: 100%;
  min-height: 38px;
  padding: ${({ theme }) => `8px ${theme.space[3]}`};
  border: 0;
  border-radius: ${({ theme }) => theme.radii.sm};
  text-align: left;
  cursor: pointer;
  font-size: ${({ theme }) => theme.fontSize.sm};
  font-weight: ${({ theme, $active }) =>
    $active ? theme.fontWeight.semibold : theme.fontWeight.regular};
  background: ${({ theme, $active }) => ($active ? theme.color.royal700 : 'transparent')};
  color: ${({ theme, $active }) => ($active ? theme.color.onDark : '#BDB5D4')};

  &:hover {
    background: ${({ theme, $active }) => ($active ? theme.color.royal700 : theme.color.midnight500)};
    color: ${({ theme }) => theme.color.onDark};
  }

  span:first-child {
    flex: 999 1 auto;
  }
`;

/* ---------- Main ---------- */

const Main = styled.main`
  flex: 1 1 320px;
  min-width: 0;
  box-sizing: border-box;
  /* no top padding: the pinned bar carries it, so nothing shows above it */
  padding: ${({ theme }) => `0 ${theme.layout.gutterMobile} ${theme.space[14]}`};

  ${({ theme }) => theme.media.md} {
    padding: ${({ theme }) => `0 ${theme.space[10]} ${theme.space[16]}`};
  }
`;

/*
 * The portal's measure. Left to fill a 1920px screen the lede ran to 150
 * characters and a four-metric rail gave each figure 390px of its own —
 * the eye has to travel the whole width to compare two numbers.
 */
const MainInner = styled.div`
  max-width: ${({ theme }) => theme.layout.portalMax};
  margin-inline: auto;
`;

/*
 * Pinned. On a long table the breadcrumb says where you are and the burger
 * is the way out of the screen, and both used to scroll away within one
 * flick. It carries the page's top padding so nothing shows above it, and
 * sits below the drawer and its scrim in the stack.
 */
const TopBar = styled.div`
  position: sticky;
  top: 0;
  z-index: ${({ theme }) => theme.zIndex.sticky};
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[4]};
  align-items: center;
  background: ${({ theme }) => theme.color.canvas};
  padding-block: ${({ theme }) => `${theme.space[5]} ${theme.space[4]}`};
  border-bottom: 1px solid ${({ theme }) => theme.color.line};

  ${({ theme }) => theme.media.md} {
    padding-block: ${({ theme }) => `${theme.space[6]} ${theme.space[4]}`};
  }

  /*
   * One row on a phone. Wrapping, it stood 139px tall — a sixth of the
   * screen, kept there permanently.
   */
  ${({ theme }) => theme.media.belowMd} {
    flex-wrap: nowrap;
    gap: ${({ theme }) => theme.space[3]};
  }
`;

const AccountName = styled.div`
  display: none;

  ${({ theme }) => theme.media.md} {
    display: block;
  }
`;

const Crumbs = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[2]};
  align-items: center;
  flex: 999 1 200px;
  min-width: 0;
  font-size: ${({ theme }) => theme.fontSize.xxs};
  color: ${({ theme }) => theme.color.inkSubtle};

  a {
    color: ${({ theme }) => theme.color.inkMuted};
  }

  /*
   * On a phone only the page you are on, truncated rather than wrapped.
   * The trail above it is the drawer's job, and it is one tap away.
   */
  ${({ theme }) => theme.media.belowMd} {
    display: block;
    flex: 1 1 auto;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: ${({ theme }) => theme.fontSize.xs};
    font-weight: ${({ theme }) => theme.fontWeight.semibold};
    color: ${({ theme }) => theme.color.ink};

    > a {
      display: none;
    }
  }
`;

const CrumbSep = styled.span`
  ${({ theme }) => theme.media.belowMd} {
    display: none;
  }
`;

const Crumb = styled.span<{ $current?: boolean }>`
  color: ${({ theme, $current }) => ($current ? theme.color.ink : 'inherit')};

  /* on a phone, only the page you are on */
  ${({ theme }) => theme.media.belowMd} {
    &:not(:last-child) {
      display: none;
    }
  }
`;

const BarActions = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[3]};
`;

const Burger = styled.button`
  flex: 0 0 auto;
  width: 44px;
  height: 44px;
  border-radius: ${({ theme }) => theme.radii.sm};
  border: 1px solid ${({ theme }) => theme.color.lineStrong};
  background: ${({ theme }) => theme.color.surface};
  cursor: pointer;

  ${({ theme }) => theme.media.lg} {
    display: none;
  }
`;

export function PortalShell({
  nav,
  widget,
  crumbs,
  children,
  notifications = 3,
  accountName,
  accountRole,
  accountColor = '#5B21B6',
}: {
  nav: NavGroup[];
  widget?: ReactNode;
  crumbs: string[];
  children: ReactNode;
  notifications?: number;
  /** Fallback only — the signed-in account wins when there is a session. */
  accountName: string;
  accountRole: string;
  accountColor?: string;
}) {
  const [open, setOpen] = useState(false);

  /*
   * Every portal screen passes a placeholder name. Reading the session here
   * rather than at each of the twenty-five call sites means one source of
   * truth, and the placeholders stay as the signed-out fallback.
   */
  const { data: session } = useSession();
  const account = session?.user;
  const name = account?.name || accountName;
  const roleLabel = account ? ROLE_LABEL[account.role] : accountRole;

  /*
   * The sidebar badges, for the same reason: one request for the whole shell
   * instead of a count query per screen. The nav's own numbers stay as the
   * signed-out fallback.
   */
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  useEffect(() => {
    if (!account) return;
    let live = true;
    fetch('/api/inbox/counts')
      .then((r) => r.json())
      .then((body) => {
        if (live && body?.ok) setCounts(body.data);
      })
      .catch(() => {
        // A missing badge is better than a broken shell.
      });
    return () => {
      live = false;
    };
  }, [account]);

  /*
   * A signed-in portal shows only counts the server has confirmed. The design
   * data carries example counts for the design system, and showing those to a
   * real account would put a wrong number on screen until the fetch lands —
   * so while signed in and waiting, a badge simply is not drawn.
   */
  const groups = account
    ? nav.map((g) => ({
        ...g,
        items: g.items.map((i) =>
          counts ? { ...i, count: counts[i.label] || undefined } : { ...i, count: undefined },
        ),
      }))
    : nav;

  /* the page behind the drawer should not scroll under it */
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
    <Frame>
      <Scrim
        $open={open}
        type="button"
        tabIndex={open ? 0 : -1}
        aria-label="Close navigation"
        onClick={() => setOpen(false)}
      />

      <Sidebar $open={open} id="portal-nav" aria-hidden={undefined}>
        <SidebarHeader>
          <DrawerHead>
            <Logo size={17} />
            <DrawerClose type="button" aria-label="Close navigation" onClick={() => setOpen(false)}>
              ×
            </DrawerClose>
          </DrawerHead>
        </SidebarHeader>

        {widget ? <Widget>{widget}</Widget> : null}

        <nav aria-label="Portal sections">
          {groups.map((g) => (
            <div key={g.group}>
              <GroupLabel>{g.group}</GroupLabel>
              {g.items.map((item) => (
                <NavItem
                  key={item.label}
                  href={item.href ?? '#'}
                  $active={item.active}
                  aria-current={item.active ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                >
                  <span>{item.label}</span>
                  {item.count ? <CountBadge>{item.count}</CountBadge> : null}
                </NavItem>
              ))}
            </div>
          ))}
        </nav>

        {account ? (
          <SignOutRow>
            <SignOutWho>
              <div>{account.email}</div>
              <Caption $onDark>{roleLabel}</Caption>
            </SignOutWho>
            <SignOutButton type="button" onClick={() => signOut({ callbackUrl: '/signin' })}>
              Sign out
            </SignOutButton>
          </SignOutRow>
        ) : null}
      </Sidebar>

      <Main>
        <MainInner>
          <TopBar>
            <Burger
              type="button"
              aria-expanded={open}
              aria-controls="portal-nav"
              aria-label={open ? 'Close navigation' : 'Open navigation'}
              onClick={() => setOpen((v) => !v)}
            >
              <svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true">
                <path d="M0 1h18M0 7h18M0 13h18" stroke="#17131F" strokeWidth="2" />
              </svg>
            </Burger>

            <Crumbs aria-label="Breadcrumb">
              <Link href="/">PledgeAdvance</Link>
              {crumbs.map((c, i) => (
                <Fragment key={c}>
                  <CrumbSep aria-hidden="true">/</CrumbSep>
                  <Crumb $current={i === crumbs.length - 1}>{c}</Crumb>
                </Fragment>
              ))}
            </Crumbs>

            <Aside>
              <SearchInput
                type="search"
                placeholder="Search"
                aria-label="Search the portal"
                style={{ maxWidth: 200 }}
              />
            </Aside>

            <BarActions>
              <IconButton type="button" aria-label={`Notifications: ${notifications} unread`}>
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                  <path
                    d="M4 6.5a4 4 0 1 1 8 0V10l1.5 2H2.5L4 10V6.5Z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <path d="M6.5 12.5a1.5 1.5 0 0 0 3 0" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </IconButton>
              <Avatar $bg={accountColor} $size={34}>
                {name.slice(0, 1)}
              </Avatar>
              <AccountName>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{name}</div>
                <Caption>{roleLabel}</Caption>
              </AccountName>
            </BarActions>
          </TopBar>

          {children}
        </MainInner>
      </Main>
    </Frame>
  );
}

/** How each role is described in the account block. */
const ROLE_LABEL: Record<string, string> = {
  creator: 'Campaign creator',
  investor: 'Investor',
  partner: 'Strategic partner',
  admin: 'Platform operations',
};

const SignOutRow = styled.div`
  /* The sidebar is a column; auto pushes this to the foot of it. */
  margin-top: auto;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[3]};
  /* The sidebar already pads horizontally — only the top gap is ours. */
  padding-top: ${({ theme }) => theme.space[4]};
  border-top: 1px solid ${({ theme }) => theme.color.midnight400};

  /*
   * In the drawer the nav is taller than the screen — administration has
   * fourteen sections — so margin-top: auto put this row below the fold and
   * sign out could only be reached by scrolling the drawer to its end. It
   * sticks to the foot instead, over its own background so the list passes
   * behind it.
   */
  ${({ theme }) => theme.media.belowLg} {
    position: sticky;
    bottom: 0;
    background: ${({ theme }) => theme.color.midnight};
    padding-bottom: ${({ theme }) => theme.space[4]};
    margin-bottom: ${({ theme }) => `calc(-1 * ${theme.space[4]})`};
  }
`;

const SignOutWho = styled.div`
  flex: 999 1 auto;
  min-width: 0;
  font-size: ${({ theme }) => theme.fontSize.xs};
  color: ${({ theme }) => theme.color.onDark};

  > div {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const SignOutButton = styled.button`
  flex: 0 0 auto;
  border: 1px solid ${({ theme }) => theme.color.midnight400};
  background: transparent;
  color: ${({ theme }) => theme.color.onDark};
  border-radius: ${({ theme }) => theme.radii.sm};
  padding: ${({ theme }) => `${theme.space[2]} ${theme.space[3]}`};
  font: inherit;
  font-size: ${({ theme }) => theme.fontSize.xs};
  cursor: pointer;

  &:hover {
    border-color: ${({ theme }) => theme.color.gold400};
    color: ${({ theme }) => theme.color.gold400};
  }
`;

const Aside = styled.div`
  display: none;

  ${({ theme }) => theme.media.xl} {
    display: block;
  }
`;

/* ---------- Shared portal pieces ---------- */

export const PortalTitle = styled.h1`
  font-family: ${({ theme }) => theme.font.display};
  font-size: ${({ theme }) => theme.fontSize.portalTitle};
  line-height: 1.08;
  letter-spacing: ${({ theme }) => theme.letterSpacing.display};
  margin-top: ${({ theme }) => theme.space[6]};

  ${({ theme }) => theme.media.belowMd} {
    font-size: 31px;
    letter-spacing: -0.03em;
    margin-top: ${({ theme }) => theme.space[5]};
  }
`;

export const PortalLede = styled.p`
  margin-top: ${({ theme }) => theme.space[3]};
  font-size: ${({ theme }) => theme.fontSize.base};
  color: ${({ theme }) => theme.color.inkMuted};
  max-width: 560px;
`;

export const SectionLabel = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[3]};
  align-items: baseline;
  justify-content: space-between;
  margin-block: ${({ theme }) => theme.space[9]} ${({ theme }) => theme.space[4]};
  padding-bottom: ${({ theme }) => theme.space[2]};
  border-bottom: 1px solid ${({ theme }) => theme.color.line};
`;

export const SectionLabelTitle = styled.h2`
  font-size: ${({ theme }) => theme.fontSize.md};
  letter-spacing: -0.01em;
`;
