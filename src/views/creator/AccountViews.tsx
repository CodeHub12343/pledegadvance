'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import styled from 'styled-components';
import {
  PortalLede,
  PortalShell,
  PortalTitle,
  SectionLabel,
  SectionLabelTitle,
} from '@/components/portal/PortalShell';
import { Avatar, Badge, type BadgeTone } from '@/components/ui/Badge';
import { ArrowLink, Button, ButtonLink } from '@/components/ui/Button';
import { Card, ListRow } from '@/components/ui/Card';
import {
  CheckboxRow,
  Field,
  FieldGrid,
  Hint,
  Input,
  Select,
  Textarea,
} from '@/components/ui/Form';
import { Aside, Fill, Row, Stack } from '@/components/ui/Layout';
import { EmptyState, Notice } from '@/components/ui/States';
import { Pill, PillRow } from '@/components/ui/Tabs';
import { useAccount } from '@/lib/account';
import {
  Body,
  Caption,
  Eyebrow,
  FieldLabel,
  Figure,
  PanelHeading,
  Serif,
} from '@/components/ui/Typography';
import { creatorNavigation } from '@/data/creator-nav';
import type { InboxThread, Note } from '@/server/inbox';
import { withActive } from '@/lib/nav';
import { orDesign } from '@/lib/mode';

/* ------------------------------------------------------------------ */
/* Messages                                                            */
/* ------------------------------------------------------------------ */

const ThreadList = styled.div`
  border-top: 1px solid ${({ theme }) => theme.color.line};
`;

const ThreadRow = styled.button<{ $active?: boolean; $unread?: boolean }>`
  display: flex;
  gap: ${({ theme }) => theme.space[4]};
  width: 100%;
  text-align: left;
  cursor: pointer;
  border: 0;
  border-bottom: 1px solid ${({ theme }) => theme.color.lineSoft};
  padding: ${({ theme }) => theme.space[4]};
  background: ${({ theme, $active }) => ($active ? theme.color.violet50 : 'transparent')};
  border-left: 3px solid
    ${({ theme, $active }) => ($active ? theme.color.royal700 : 'transparent')};

  &:hover {
    background: ${({ theme, $active }) =>
      $active ? theme.color.violet50 : theme.color.surfaceSunken};
  }
`;

const Bubble = styled.div<{ $mine?: boolean }>`
  max-width: 82%;
  margin-left: ${({ $mine }) => ($mine ? 'auto' : 0)};
  margin-top: ${({ theme }) => theme.space[4]};
  padding: ${({ theme }) => `${theme.space[4]} ${theme.space[5]}`};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme, $mine }) => ($mine ? theme.color.royal900 : theme.color.surfaceSunken)};
  color: ${({ theme, $mine }) => ($mine ? theme.color.onDark : theme.color.ink)};
  font-size: 15px;
  line-height: 1.6;
`;

const threads = [
  {
    id: 'review',
    who: 'PledgeAdvance review team',
    role: 'Administrator',
    colour: '#2E1065',
    when: '2h ago',
    unread: 2,
    preview: 'The revised spend breakdown is the last item holding tranche 3.',
    messages: [
      {
        mine: false,
        when: '07 Dec · 14:20',
        text: 'Tranche 3 is held. Please provide a revised final-week spend breakdown with the agency quote attached.',
      },
      {
        mine: true,
        when: '07 Dec · 17:02',
        text: 'Understood. The agency is re-quoting the closing week, I expect it by Thursday.',
      },
      {
        mine: false,
        when: '2h ago',
        text: 'Thanks. Once it is uploaded to the document center we can release within one business day.',
      },
    ],
  },
  {
    id: 'investor-d',
    who: 'Investor D',
    role: 'Verified investor',
    colour: '#C9961B',
    when: 'Yesterday',
    unread: 1,
    preview: 'Received the blueprint, thank you. One question on reward fulfilment timing.',
    messages: [
      {
        mine: false,
        when: 'Yesterday · 09:12',
        text: 'Received the blueprint, thank you. One question on reward fulfilment timing — is the February window firm with the manufacturer?',
      },
    ],
  },
  {
    id: 'rabbit',
    who: 'Rabbit Capital',
    role: 'Service provider',
    colour: '#157F5B',
    when: '24 Nov',
    unread: 0,
    preview: 'Blueprint v2 delivered. Let us know if you need the economics section expanded.',
    messages: [
      {
        mine: false,
        when: '24 Nov · 11:40',
        text: 'Blueprint v2 delivered. Let us know if you need the economics section expanded.',
      },
      { mine: true, when: '24 Nov · 15:08', text: 'Looks good, uploading it now. Thank you.' },
    ],
  },
];

export function CreatorMessagesView({
  conversations,
}: { conversations?: InboxThread[] } = {}) {
  const [list, setList] = useState<InboxThread[]>(orDesign(conversations, threads));
  const [active, setActive] = useState(list[0]?.id ?? '');
  const [reply, setReply] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const thread = list.find((t) => t.id === active) ?? list[0];
  /*
   * `live` meant "the array is not empty", which conflated two things: a real
   * account with no messages took the illustrative headline and was told it
   * had three unread. It now means "these rows came from the database", and
   * an empty live list gets its own line below.
   */
  const live = Boolean(conversations);
  const unread = list.reduce((n, t) => n + t.unread, 0);

  async function onReply(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!thread) return;

    if (pending) return;

    setPending(true);
    setError(null);

    const res = await fetch('/api/messages/reply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ thread: thread.id, text: reply }),
    });
    const body = await res.json();
    setPending(false);

    if (!body.ok) {
      setError(body.error?.fields?.text ?? body.error?.message ?? 'The reply was not sent.');
      return;
    }

    setError(null);
    setList(
      list.map((t) =>
        t.id === thread.id
          ? {
              ...t,
              // Opening a thread to answer it means you have read it.
              unread: 0,
              when: 'Just now',
              preview: reply.slice(0, 120),
              messages: [...t.messages, { mine: true, when: 'Just now', text: reply }],
            }
          : t,
      ),
    );
    setReply('');
  }

  return (
    <PortalShell
      accountName="Creator"
      accountRole="Campaign creator"
      crumbs={['Creator portal', 'Messages']}
      nav={withActive(creatorNavigation, 'Messages')}
      widget={
        <>
          <Caption $onDark>UNREAD</Caption>
          <div style={{ marginTop: 8 }}>
            <Figure $size="xl" $tone="onDark" $display>
              {live ? unread : 3}
            </Figure>
          </div>
          <Caption $onDark>
            across {live ? list.filter((t) => t.unread).length : 2} conversation
            {(live ? list.filter((t) => t.unread).length : 2) === 1 ? '' : 's'}
          </Caption>
        </>
      }
    >
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Eyebrow $tone="royal">Messages</Eyebrow>
          <PortalTitle>
            {!live ? (
              <>
                Three unread, <Serif $tone="royal">one</Serif> blocking a release.
              </>
            ) : list.length === 0 ? (
              <>
                No <Serif $tone="royal">correspondence</Serif> yet.
              </>
            ) : unread ? (
              <>
                {unread} unread, across <Serif $tone="royal">{list.length}</Serif> conversation
                {list.length === 1 ? '' : 's'}.
              </>
            ) : (
              <>
                Nothing <Serif $tone="royal">unread</Serif>.
              </>
            )}
          </PortalTitle>
          <PortalLede>
            Correspondence with the review team, verified investors on your campaigns, and service
            providers. Everything is retained against the application record.
          </PortalLede>
        </Fill>
        <Button type="button" $variant="secondary">
          New message
        </Button>
      </Row>

      <Row $gap="lg" $align="start" style={{ marginTop: 24 }}>
        <Aside $basis="300px">
          <SectionLabel>
            <SectionLabelTitle>Conversations</SectionLabelTitle>
          </SectionLabel>
          <Card $pad="sm">
            <ThreadList>
              {list.map((t) => (
                <ThreadRow
                  key={t.id}
                  type="button"
                  $active={t.id === active}
                  onClick={() => setActive(t.id)}
                >
                  <Avatar $bg={t.colour} aria-hidden="true">
                    {t.who.slice(0, 1)}
                  </Avatar>
                  <span style={{ flex: '999 1 auto', minWidth: 0 }}>
                    <Row $justify="between" $align="baseline" $gap="sm">
                      <span style={{ fontSize: 14, fontWeight: 600 }}>{t.who}</span>
                      <Caption>{t.when}</Caption>
                    </Row>
                    <Caption>{t.preview}</Caption>
                  </span>
                  {t.unread ? <Badge $tone="danger">{t.unread}</Badge> : null}
                </ThreadRow>
              ))}
            </ThreadList>
          </Card>
        </Aside>

        <Fill $grow={999} $basis="460px">
          <SectionLabel>
            <SectionLabelTitle>{thread?.who ?? 'No conversations'}</SectionLabelTitle>
            <Badge $tone={thread?.role === 'Administrator' ? 'royal' : 'neutral'}>
              {thread?.role ?? '—'}
            </Badge>
          </SectionLabel>
          <Card $pad="md">
            {thread?.messages.map((m, i) => (
              <div key={`${m.when}-${i}`}>
                <Bubble $mine={m.mine}>{m.text}</Bubble>
                <Caption style={{ display: 'block', textAlign: m.mine ? 'right' : 'left' }}>
                  {m.mine ? 'You' : thread?.who} · {m.when}
                </Caption>
              </div>
            ))}

            <form onSubmit={onReply} style={{ marginTop: 24 }}>
              <FieldLabel htmlFor="msg-reply">Reply</FieldLabel>
              <Textarea
                id="msg-reply"
                name="text"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                disabled={!live}
                placeholder="Write a reply"
              />
              {error ? <Hint role="alert">{error}</Hint> : null}
              <Row $gap="sm" style={{ marginTop: 14 }}>
                <Button type="submit" $variant="primary" disabled={!live || pending}>
                  {pending ? 'Sending…' : 'Send'}
                </Button>
                <ButtonLink as={Link} href="/creator/documents" $variant="secondary">
                  Attach a document
                </ButtonLink>
              </Row>
              <Hint>
                Messages with the review team are recorded against the funding application and are
                visible to administrators.
              </Hint>
            </form>
          </Card>
        </Fill>
      </Row>
    </PortalShell>
  );
}

/* ------------------------------------------------------------------ */
/* Notifications                                                       */
/* ------------------------------------------------------------------ */

const notifications: Note[] = [
  {
    when: '2h ago',
    title: 'Tranche 3 is held',
    body: 'A revised final-week spend breakdown is required before the release can proceed.',
    kind: 'Funding',
    tone: 'danger',
    unread: true,
  },
  {
    when: 'Yesterday',
    title: 'Investor D sent a question',
    body: 'About reward fulfilment timing on Sphere of Kings.',
    kind: 'Investor',
    tone: 'gold',
    unread: true,
  },
  {
    when: '09 Dec',
    title: 'Tranche 2 released · $16,000',
    body: 'Paid acquisition. Reference TRN-2049-DEP.',
    kind: 'Funding',
    tone: 'success',
    unread: true,
  },
  {
    when: '05 Dec',
    title: 'Financial summary entered review',
    body: 'Uploaded 05 Dec, version 1. Reviewers respond within five business days.',
    kind: 'Document',
    tone: 'warning',
    unread: false,
  },
  {
    when: '05 Dec',
    title: 'Investor D committed $10,000',
    body: 'Syndicate for Sphere of Kings is now 61% committed.',
    kind: 'Investor',
    tone: 'royal',
    unread: false,
  },
  {
    when: '26 Nov',
    title: 'Application approved',
    body: 'Approved at $85,000 requested, staged across three tranches.',
    kind: 'Review',
    tone: 'success',
    unread: false,
  },
];

const noteFilters = ['All', 'Unread', 'Funding', 'Review', 'Investor', 'Document'] as const;

export function CreatorNotificationsView({ notes }: { notes?: Note[] } = {}) {
  const [filter, setFilter] = useState<(typeof noteFilters)[number]>('All');
  const [list, setList] = useState<Note[]>(orDesign(notes, notifications));
  /* As on messages: "came from the database", not "is not empty". */
  const live = Boolean(notes);
  const unread = list.filter((n) => n.unread).length;

  async function markAllRead() {
    if (!live) return;
    const res = await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ all: true }),
    });
    const body = await res.json();
    if (body.ok) setList(list.map((n) => ({ ...n, unread: false })));
  }

  const rows = list.filter((n) =>
    filter === 'All'
      ? true
      : filter === 'Unread'
        ? n.unread
        : n.kind === filter,
  );

  return (
    <PortalShell
      accountName="Creator"
      accountRole="Campaign creator"
      crumbs={['Creator portal', 'Notifications']}
      nav={withActive(creatorNavigation, 'Notifications')}
      widget={
        <>
          <Caption $onDark>UNREAD</Caption>
          <div style={{ marginTop: 8 }}>
            <Figure $size="xl" $tone="onDark" $display>
              {live ? unread : 3}
            </Figure>
          </div>
          <Caption $onDark>
            {live
              ? `of ${list.length} recorded`
              : '1 needs action today'}
          </Caption>
        </>
      }
    >
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Eyebrow $tone="royal">Notifications</Eyebrow>
          <PortalTitle>
            Everything that changed, <Serif $tone="royal">newest</Serif> first.
          </PortalTitle>
          <PortalLede>
            Funding events, review decisions, investor activity and document status. Delivery
            preferences are in settings.
          </PortalLede>
        </Fill>
        <Button type="button" $variant="ghost" onClick={markAllRead} disabled={!live || !unread}>
          Mark all read
        </Button>
      </Row>

      <SectionLabel>
        <SectionLabelTitle>Activity</SectionLabelTitle>
        <PillRow>
          {noteFilters.map((f) => (
            <Pill
              key={f}
              type="button"
              $active={filter === f}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {f}
            </Pill>
          ))}
        </PillRow>
      </SectionLabel>

      <Card $pad="md">
        {rows.length === 0 ? (
          <EmptyState
            title="Nothing here"
            body="No notifications match this filter. Try another, or clear it to see everything."
            action={
              <Button type="button" $variant="secondary" $size="sm" onClick={() => setFilter('All')}>
                Clear filter
              </Button>
            }
          />
        ) : (
          rows.map((n, i) => (
            <ListRow key={n.title} $last={i === rows.length - 1}>
              <span style={{ flex: '0 0 92px' }}>
                <Caption>{n.when.toUpperCase()}</Caption>
              </span>
              <span style={{ flex: '999 1 auto', minWidth: 0 }}>
                <Row $gap="sm" $align="center">
                  <span style={{ fontSize: 15, fontWeight: 600 }}>{n.title}</span>
                  {n.unread ? <Badge $tone="danger">New</Badge> : null}
                </Row>
                <Body $size="sm" style={{ marginTop: 4 }}>
                  {n.body}
                </Body>
              </span>
              <Badge $tone={n.tone}>{n.kind}</Badge>
            </ListRow>
          ))
        )}
      </Card>

      <div style={{ marginTop: 24 }}>
        <Notice tone="info" title="Delivery is not yet connected">
          No email or messaging provider is configured in this build, so notifications appear here
          only. Preferences below are stored against your account for when delivery is enabled.
        </Notice>
      </div>

      <div style={{ marginTop: 20 }}>
        <ArrowLink as={Link} href="/creator/settings">
          Change notification preferences
        </ArrowLink>
      </div>
    </PortalShell>
  );
}

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

const sections = ['Profile', 'Security', 'Notifications', 'Payouts'] as const;

export function CreatorSettingsView() {
  const [section, setSection] = useState<(typeof sections)[number]>('Profile');
  const { user, state, setState, saveProfile, changePassword, savePreference } = useAccount();
  const saved = state.status === 'saved';
  const [alerts, setAlerts] = useState(true);

  /*
   * The stored preference, read once the Security section is opened. It
   * defaults to on, which is the model's default, so the box never flickers
   * from unticked to ticked while the request is in flight.
   */
  useEffect(() => {
    if (section !== 'Security') return;
    let live = true;
    fetch('/api/account/profile')
      .then((r) => r.json())
      .then((b) => {
        if (live && b?.ok) setAlerts(b.data.alertOnDocumentDownload !== false);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [section]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    if (section === 'Security') {
      const done = await changePassword(
        String(form.get('current') ?? ''),
        String(form.get('next') ?? ''),
      );
      if (done) e.currentTarget.reset();
      return;
    }
    await saveProfile(form, {
      name: 'name',
      org: 'organisation',
      email: 'email',
      country: 'country',
      bio: 'bio',
    });
  }

  return (
    <PortalShell
      accountName="Creator"
      accountRole="Campaign creator"
      crumbs={['Creator portal', 'Settings', section]}
      nav={withActive(creatorNavigation, 'Settings')}
      widget={
        <>
          <Caption $onDark>ACCOUNT</Caption>
          <div style={{ color: '#FFFFFF', fontWeight: 600, fontSize: 15, marginTop: 6 }}>
            Campaign creator
          </div>
          <Caption $onDark>Identity verified · 18 Nov</Caption>
        </>
      }
    >
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Eyebrow $tone="royal">Account settings</Eyebrow>
          <PortalTitle>
            Your details, and who gets to <Serif $tone="royal">see</Serif> them.
          </PortalTitle>
          <PortalLede>
            Profile information appears on public campaign listings. Everything else stays between
            you and administrators.
          </PortalLede>
        </Fill>
        <Badge $tone="success">Verified</Badge>
      </Row>

      {saved ? (
        <div style={{ marginTop: 24 }}>
          <Notice tone="success" title={section === 'Security' ? 'Password changed' : 'Settings saved'}>
            {section === 'Security'
              ? 'Your new password is active on this device and every other session.'
              : 'Changes to public profile fields appear on your campaign listings within a few minutes.'}
          </Notice>
        </div>
      ) : null}

      {state.status === 'error' ? (
        <div style={{ marginTop: 24 }}>
          <Notice tone="danger" title="That did not save">
            {state.message}
          </Notice>
        </div>
      ) : null}

      <SectionLabel>
        <SectionLabelTitle>{section}</SectionLabelTitle>
        <PillRow>
          {sections.map((s) => (
            <Pill
              key={s}
              type="button"
              $active={section === s}
              aria-pressed={section === s}
              onClick={() => {
                setSection(s);
                setState({ status: 'idle' });
              }}
            >
              {s}
            </Pill>
          ))}
        </PillRow>
      </SectionLabel>

      <Row $gap="lg" $align="start">
        <Fill $grow={999} $basis="500px">
          <Card $pad="lg">
            <form onSubmit={onSubmit}>
            {section === 'Profile' ? (
              <>
                <PanelHeading>Creator profile</PanelHeading>
                <Caption>Shown on your public campaign listings</Caption>
                <FieldGrid style={{ marginTop: 22 }}>
                  <Field>
                    <FieldLabel htmlFor="st-name">Display name</FieldLabel>
                    <Input id="st-name" name="name" defaultValue={user?.name ?? ''} />
                    {state.fields?.name ? <Hint role="alert">{state.fields.name}</Hint> : null}
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="st-studio">Studio or company</FieldLabel>
                    <Input id="st-studio" name="organisation" placeholder="Optional" />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="st-email">Email</FieldLabel>
                    <Input id="st-email" name="email" type="email" defaultValue={user?.email ?? ''} />
                    {state.fields?.email ? <Hint role="alert">{state.fields.email}</Hint> : null}
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="st-country">Country</FieldLabel>
                    <Select id="st-country" name="country" defaultValue="us">
                      <option value="us">United States</option>
                      <option value="uk">United Kingdom</option>
                      <option value="de">Germany</option>
                      <option value="ca">Canada</option>
                    </Select>
                  </Field>
                </FieldGrid>
                <div style={{ marginTop: 20 }}>
                  <Field>
                    <FieldLabel htmlFor="st-bio">Creator biography</FieldLabel>
                    <Textarea
                      id="st-bio"
                      name="bio"
                      placeholder="Prior campaigns, delivery record, and the team behind the product."
                    />
                    <Hint>A delivery record is the single thing investors look for first.</Hint>
                  </Field>
                </div>
              </>
            ) : null}

            {section === 'Security' ? (
              <>
                <PanelHeading>Security</PanelHeading>
                <Caption>Access to your account and its documents</Caption>
                <FieldGrid style={{ marginTop: 22 }}>
                  <Field>
                    <FieldLabel htmlFor="st-current">Current password</FieldLabel>
                    <Input
                      id="st-current"
                      name="current"
                      type="password"
                      autoComplete="current-password"
                      placeholder="••••••••••"
                    />
                    {state.fields?.current ? <Hint role="alert">{state.fields.current}</Hint> : null}
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="st-new">New password</FieldLabel>
                    <Input
                      id="st-new"
                      name="next"
                      type="password"
                      autoComplete="new-password"
                      placeholder="••••••••••"
                    />
                    <Hint role={state.fields?.next ? 'alert' : undefined}>
                      {state.fields?.next ?? 'At least 12 characters, with a number and a symbol.'}
                    </Hint>
                  </Field>
                </FieldGrid>

                <div style={{ marginTop: 24 }}>
                  <CheckboxRow>
                    <input id="st-2fa" type="checkbox" defaultChecked />
                    <label htmlFor="st-2fa">
                      Require a second factor when signing in from a new device.
                    </label>
                  </CheckboxRow>
                </div>
                <div style={{ marginTop: 14 }}>
                  <CheckboxRow>
                    <input
                      id="st-alerts"
                      type="checkbox"
                      checked={alerts}
                      onChange={(e) => {
                        setAlerts(e.target.checked);
                        void savePreference(e.target.checked);
                      }}
                    />
                    <label htmlFor="st-alerts">
                      Alert me when a document of mine is downloaded by an investor.
                    </label>
                  </CheckboxRow>
                </div>

                <div style={{ marginTop: 24 }}>
                  <Caption>RECENT SESSIONS</Caption>
                  <div style={{ marginTop: 10 }}>
                    <ListRow>
                      <span style={{ flex: '999 1 auto', fontSize: 14 }}>
                        This device
                        <br />
                        <Caption>Windows · active now</Caption>
                      </span>
                      <Badge $tone="success">Current</Badge>
                    </ListRow>
                    <ListRow $last>
                      <span style={{ flex: '999 1 auto', fontSize: 14 }}>
                        iPhone
                        <br />
                        <Caption>Last seen 08 Dec</Caption>
                      </span>
                      {/*
                        Nothing can revoke another device's session: sessions
                        are JWTs with no server-side store to invalidate. The
                        control stays visible so the panel still reads as the
                        design intends, but it is disabled rather than silently
                        doing nothing when pressed.
                      */}
                      <Button
                        type="button"
                        $variant="ghost"
                        $size="sm"
                        disabled
                        title="Signing out another device is not built yet"
                      >
                        Sign out
                      </Button>
                    </ListRow>
                  </div>
                </div>

                <div style={{ marginTop: 20 }}>
                  <Notice tone="info" title="Second factor is not yet enforced">
                    Sign-in, the password change above and the download alert are live — the alert
                    saves as you tick it, and a notice reaches you when an investor or an
                    administrator opens one of your documents. The second-factor check and the
                    session list below are interface only.
                  </Notice>
                </div>
              </>
            ) : null}

            {section === 'Notifications' ? (
              <>
                <PanelHeading>Notification preferences</PanelHeading>
                <Caption>What reaches you, and how</Caption>
                <div style={{ marginTop: 20 }}>
                  {[
                    'Funding releases and held tranches',
                    'Review decisions and information requests',
                    'Investor commitments on my campaigns',
                    'Investor questions and messages',
                    'Document status changes',
                    'Platform announcements',
                  ].map((label, i, arr) => (
                    <ListRow key={label} $last={i === arr.length - 1}>
                      <span style={{ flex: '999 1 auto', minWidth: 0, fontSize: 15 }}>{label}</span>
                      <Select
                        defaultValue={i < 4 ? 'both' : 'portal'}
                        aria-label={`Delivery for ${label}`}
                        style={{ maxWidth: 170 }}
                      >
                        <option value="both">Portal and email</option>
                        <option value="portal">Portal only</option>
                        <option value="off">Off</option>
                      </Select>
                    </ListRow>
                  ))}
                </div>
                <Hint>
                  Funding and review notifications cannot be turned off entirely, because they
                  affect obligations under your agreement.
                </Hint>
              </>
            ) : null}

            {section === 'Payouts' ? (
              <>
                <PanelHeading>Payout details</PanelHeading>
                <Caption>Where released capital is sent</Caption>

                <div style={{ marginTop: 20 }}>
                  <Notice tone="warning" title="Banking details are collected outside this build">
                    No payment provider or bank verification is configured, so account details
                    cannot be entered here. An administrator collects and verifies them directly
                    before the first release.
                  </Notice>
                </div>

                <div style={{ marginTop: 22 }}>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Payout method</span>
                    <Caption>Bank transfer</Caption>
                  </ListRow>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Verified</span>
                    <Badge $tone="success">Yes · 26 Nov</Badge>
                  </ListRow>
                  <ListRow>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Account</span>
                    <Caption>On file with administration</Caption>
                  </ListRow>
                  <ListRow $last>
                    <span style={{ flex: '999 1 auto', fontSize: 14 }}>Currency</span>
                    <Caption>USD</Caption>
                  </ListRow>
                </div>

                <ArrowLink as={Link} href="/contact" style={{ marginTop: 18 }}>
                  Request a change to payout details
                </ArrowLink>
              </>
            ) : null}

            <Row $gap="sm" style={{ marginTop: 28 }}>
              <Button type="submit" $variant="primary" disabled={state.status === 'saving'}>
                {state.status === 'saving' ? 'Saving…' : 'Save changes'}
              </Button>
              <Button type="reset" $variant="ghost" onClick={() => setState({ status: 'idle' })}>
                Discard
              </Button>
            </Row>
            </form>
          </Card>
        </Fill>

        <Aside $basis="300px">
          <Stack $gap="sm">
            <Card $tone="violet" $pad="md">
              <PanelHeading>Verification</PanelHeading>
              <div style={{ marginTop: 12 }}>
                <ListRow>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Email</span>
                  <Badge $tone="success">Verified</Badge>
                </ListRow>
                <ListRow>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Identity</span>
                  <Badge $tone="success">Verified</Badge>
                </ListRow>
                <ListRow $last>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Payout account</span>
                  <Badge $tone="success">Verified</Badge>
                </ListRow>
              </div>
            </Card>
            <Card $pad="md">
              <PanelHeading>Close your account</PanelHeading>
              <Body $size="sm" style={{ marginTop: 10 }}>
                An account with an open funding arrangement cannot be closed until its obligations
                are reconciled.
              </Body>
              <Button type="button" $variant="secondary" $size="sm" style={{ marginTop: 14 }} disabled>
                Request closure
              </Button>
              <Hint>Unavailable while a funding arrangement is open.</Hint>
            </Card>
          </Stack>
        </Aside>
      </Row>
    </PortalShell>
  );
}
