'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { getSession, signIn } from 'next-auth/react';
import { useState, type FormEvent } from 'react';
import styled from 'styled-components';
import { Logo } from '@/components/brand/Logo';
import { Badge } from '@/components/ui/Badge';
import { ArrowLink, Button, ButtonLink } from '@/components/ui/Button';
import { Card, ListRow } from '@/components/ui/Card';
import {
  CheckboxRow,
  Field,
  FieldGrid,
  Hint,
  Input,
} from '@/components/ui/Form';
import { Container, Row, Stack } from '@/components/ui/Layout';
import { Notice } from '@/components/ui/States';
import {
  Body,
  Caption,
  Eyebrow,
  FieldLabel,
  Figure,
  Hero,
  InlineLink,
  PanelHeading,
  Serif,
} from '@/components/ui/Typography';
import { platformTerms, riskCopy } from '@/data/platform';
import { showsIllustrativeData } from '@/lib/mode';
import { autoVerifyOnSignup } from '@/lib/signup';
import type { MarketplaceStats } from '@/server/campaigns';

/* ---------- Split shell ---------- */

const Split = styled.div`
  display: flex;
  flex-wrap: wrap;
  min-height: 100vh;
`;

const Narrative = styled.div`
  flex: 1 1 420px;
  min-width: 0;
  box-sizing: border-box;
  background: ${({ theme }) => theme.color.midnight};
  color: ${({ theme }) => theme.color.onDark};
  padding: ${({ theme }) => `${theme.space[8]} ${theme.layout.gutterMobile} ${theme.space[10]}`};
  display: flex;
  flex-direction: column;

  ${({ theme }) => theme.media.md} {
    padding: ${({ theme }) => `${theme.space[9]} ${theme.space[12]} ${theme.space[12]}`};
  }
`;

const FormSide = styled.div`
  flex: 1 1 440px;
  min-width: 0;
  box-sizing: border-box;
  background: ${({ theme }) => theme.color.canvas};
  padding: ${({ theme }) => `${theme.space[8]} ${theme.layout.gutterMobile} ${theme.space[12]}`};
  display: flex;
  align-items: center;
  justify-content: center;

  ${({ theme }) => theme.media.md} {
    padding: ${({ theme }) => `${theme.space[12]} ${theme.space[10]}`};
  }
`;

const FormInner = styled.div`
  width: 100%;
  max-width: 460px;
`;

const NarrativeBody = styled.div`
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-block: ${({ theme }) => theme.space[10]};
`;

const Marks = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  margin-top: ${({ theme }) => theme.space[9]};

  > div {
    padding: ${({ theme }) => `${theme.space[4]} ${theme.space[4]} 0 0`};
    border-top: 2px solid ${({ theme }) => theme.color.midnight300};
  }
  > div:last-child {
    border-top-color: ${({ theme }) => theme.color.gold600};
  }
`;

const FootNote = styled.div`
  font-size: ${({ theme }) => theme.fontSize.xxs};
  color: ${({ theme }) => theme.color.onDarkFaint};
  padding-top: ${({ theme }) => theme.space[6]};
  border-top: 1px solid ${({ theme }) => theme.color.midnight400};
`;

/* ---------- Role cards ---------- */

const RoleRow = styled.button<{ $active: boolean }>`
  display: flex;
  gap: ${({ theme }) => theme.space[4]};
  align-items: flex-start;
  width: 100%;
  text-align: left;
  cursor: pointer;
  padding: ${({ theme }) => theme.space[4]};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme, $active }) => ($active ? theme.color.violet50 : theme.color.surface)};
  border: 1.5px solid
    ${({ theme, $active }) => ($active ? theme.color.royal700 : theme.color.line)};
  transition: border-color ${({ theme }) => theme.motion.fast};

  & + & {
    margin-top: ${({ theme }) => theme.space[2]};
  }

  &:hover {
    border-color: ${({ theme }) => theme.color.violet200};
  }
`;

const Radio = styled.span<{ $active: boolean }>`
  flex: 0 0 auto;
  width: 18px;
  height: 18px;
  margin-top: 2px;
  border-radius: 50%;
  box-sizing: border-box;
  border: 2px solid
    ${({ theme, $active }) => ($active ? theme.color.royal700 : theme.color.lineStrong)};
  background: ${({ theme, $active }) =>
    $active
      ? `radial-gradient(circle, ${theme.color.royal700} 0 4px, transparent 5px)`
      : 'transparent'};
`;

const roles = [
  {
    id: 'creator',
    label: 'Campaign creator',
    body: 'Submit a campaign, apply for marketing capital and manage documentation.',
    href: '/creator',
  },
  {
    id: 'investor',
    label: 'Investor',
    body: 'Review documented opportunities and participate in campaign syndication.',
    href: '/investor',
  },
  {
    id: 'partner',
    label: 'Strategic partner',
    body: 'Apply to one of the ten partnership tracks and track its progress.',
    href: '/partnerships',
  },
] as const;

/* ---------- Shared narrative panel ---------- */

function NarrativePanel({
  mode,
  stats,
}: {
  mode: 'signin' | 'register';
  stats?: MarketplaceStats;
}) {
  return (
    <Narrative>
      <Logo />
      <NarrativeBody>
        <Eyebrow $tone="gold">
          {mode === 'signin' ? 'Welcome back' : 'Create an account'}
        </Eyebrow>
        <Hero style={{ fontSize: 'clamp(34px, 4.4vw, 62px)', marginTop: 20 }}>
          {mode === 'signin' ? (
            <>
              Reach your goal.
              <br />
              <Serif $tone="gold">Raise</Serif> your
              <br />
              potential.
            </>
          ) : (
            <>
              One account.
              <br />
              <Serif $tone="gold">Three</Serif> ways
              <br />
              to use it.
            </>
          )}
        </Hero>
        <Body $onDark style={{ marginTop: 22, maxWidth: 420, fontSize: 17, lineHeight: 1.65 }}>
          {mode === 'signin'
            ? 'Your campaigns, applications, commitments and documents are where you left them. What is pending is marked pending.'
            : 'Creators apply for marketing capital. Investors participate campaign by campaign. Partners work on the infrastructure behind both.'}
        </Body>

        <Marks>
          <div>
            <Figure $size="xl" $display $tone="onDark">
              {platformTerms.targetCycle}
            </Figure>
            <Caption $onDark>Target cycle</Caption>
          </div>
          {/*
            These were the literals 24 and $1.28M — two figures invented at the
            moment somebody decides whether to trust the platform. Counted now,
            and the panel falls back to the design numbers only when no page
            passed any.
          */}
          <div>
            <Figure $size="xl" $display $tone="onDark">
              {stats ? stats.live : 24}
            </Figure>
            <Caption $onDark>Campaigns listed</Caption>
          </div>
          <div>
            <Figure $size="xl" $display $tone="onDark" style={{ color: '#E8C77A' }}>
              {stats ? stats.committedToDate : '$1.28M'}
            </Figure>
            <Caption $onDark>Committed to date</Caption>
          </div>
        </Marks>
      </NarrativeBody>

      <FootNote>
        {showsIllustrativeData ? 'Illustrative design data. ' : ''}Not an offer to sell securities.
        Identity verification is required before any financing application or capital commitment.
      </FootNote>
    </Narrative>
  );
}

/* ---------- Sign in ---------- */

/** Where each account type lands when no callbackUrl was given. */
const HOME_FOR_ROLE: Record<string, string> = {
  creator: '/creator',
  investor: '/investor',
  partner: '/partnerships',
  admin: '/admin',
};

export function SignInView({ stats }: { stats?: MarketplaceStats } = {}) {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get('callbackUrl');
  const denied = params.get('denied');

  const [error, setError] = useState<string | null>(
    denied ? `That area is for ${denied} accounts. Sign in with an account that has access.` : null,
  );
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPending(true);
    setError(null);

    const result = await signIn('credentials', {
      redirect: false,
      email: String(form.get('email') ?? ''),
      password: String(form.get('password') ?? ''),
    });

    if (!result?.ok) {
      setPending(false);
      setError('Check the email and password, then try again.');
      return;
    }

    // The role decides the landing page, and it is only known once the
    // session exists — so read it back rather than guessing from the email.
    const session = await getSession();
    const home = HOME_FOR_ROLE[session?.user?.role ?? ''] ?? '/';
    router.push(callbackUrl || home);
    router.refresh();
  }

  return (
    <Split>
      <NarrativePanel mode="signin" stats={stats} />
      <FormSide>
        <FormInner>
          <Card $pad="lg">
            <PanelHeading style={{ fontSize: 28 }}>Sign in</PanelHeading>
            <Caption>Use the email address on your account</Caption>

            {error ? (
              <div style={{ marginTop: 18 }}>
                <Notice tone="danger" title="We could not sign you in">
                  {error}
                </Notice>
              </div>
            ) : null}

            <form onSubmit={onSubmit}>
              <div style={{ marginTop: 22 }}>
                <Field>
                  <FieldLabel htmlFor="si-email">Email</FieldLabel>
                  <Input
                    id="si-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="name@company.com"
                  />
                </Field>
              </div>
              <div style={{ marginTop: 16 }}>
                <Field>
                  <Row $justify="between" $align="baseline" $gap="sm">
                    <FieldLabel htmlFor="si-password">Password</FieldLabel>
                    {/*
                      There is no password reset — no email provider is wired,
                      so nothing can be sent. This used to point at /signin,
                      the page it sits on, so clicking it did nothing at all.
                      Account support is a real form that reaches an
                      administrator, so it goes there instead.
                    */}
                    <InlineLink as={Link} href="/contact?subject=support">
                      Forgot password?
                    </InlineLink>
                  </Row>
                  <Input
                    id="si-password"
                    name="password"
                    type="password"
                    required
                    autoComplete="current-password"
                    placeholder="••••••••••"
                  />
                </Field>
              </div>

              <div style={{ marginTop: 18 }}>
                <CheckboxRow>
                  <input id="si-remember" type="checkbox" />
                  <label htmlFor="si-remember">
                    Keep me signed in on this device for 30 days.
                  </label>
                </CheckboxRow>
              </div>

              <Button
                type="submit"
                $variant="primary"
                $size="lg"
                $block
                disabled={pending}
                style={{ marginTop: 22 }}
              >
                {pending ? 'Signing in…' : 'Sign in'}
              </Button>
            </form>

            <Caption style={{ display: 'block', marginTop: 18, textAlign: 'center' }}>
              {/*
               * It said "Two-factor authentication is requested on new
               * devices." Nothing enforces a second factor, so that sentence
               * told people a protection was guarding them that was not. The
               * settings screen already says the check is interface only; the
               * page they sign in on should not say the opposite.
               */}
              Sessions last 30 days. A second factor is not yet enforced.
            </Caption>
          </Card>

          <Card $pad="md" style={{ marginTop: 16 }}>
            <Row $justify="between" $align="center" $gap="sm">
              <Body $size="sm">No account yet?</Body>
              <ButtonLink as={Link} href="/register" $variant="secondary" $size="sm">
                Create one
              </ButtonLink>
            </Row>
          </Card>

          <div style={{ marginTop: 20 }}>
            <Caption>JUMP STRAIGHT TO A PORTAL</Caption>
            <Row $gap="sm" style={{ marginTop: 10 }}>
              {roles.map((r) => (
                <ButtonLink key={r.id} as={Link} href={r.href} $variant="ghost" $size="sm">
                  {r.label}
                </ButtonLink>
              ))}
            </Row>
            <Hint>
              Each portal is open to its own account type. Follow one of these without a session and
              you will be asked to sign in first.
            </Hint>
          </div>
        </FormInner>
      </FormSide>
    </Split>
  );
}

/* ---------- Register ---------- */

export function RegisterView({ stats }: { stats?: MarketplaceStats } = {}) {
  const [role, setRole] = useState<(typeof roles)[number]['id']>('creator');
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const active = roles.find((r) => r.id === role)!;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get('email') ?? '');
    const password = String(form.get('password') ?? '');

    setPending(true);
    setError(null);
    setFields({});

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        role,
        name: String(form.get('name') ?? ''),
        organisation: String(form.get('organisation') ?? ''),
        email,
        password,
        terms: form.get('terms') === 'on',
      }),
    });
    const body = await res.json();

    if (!body.ok) {
      setPending(false);
      setError(body.error?.message ?? 'We could not create the account.');
      setFields(body.error?.fields ?? {});
      return;
    }

    // Sign them in straight away, so the button on the success card opens
    // their area instead of bouncing them to a sign-in screen.
    await signIn('credentials', { redirect: false, email, password });
    setPending(false);
    setDone(true);
  }

  return (
    <Split>
      <NarrativePanel mode="register" stats={stats} />
      <FormSide>
        <FormInner>
          {done ? (
            <Card $pad="lg">
              {/*
                No email is sent, so this used to promise one that never
                arrived and showed an "Email verification · Pending" row that
                could never become anything else.
              */}
              <Notice tone="success" title="Account created">
                {autoVerifyOnSignup
                  ? 'You are signed in and your account is ready to use.'
                  : 'You are signed in. Identity verification is required before any financing application or capital commitment.'}
              </Notice>
              <div style={{ marginTop: 22 }}>
                <ListRow>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Account type</span>
                  <Badge $tone="royal">{active.label}</Badge>
                </ListRow>
                <ListRow $last>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Identity verification</span>
                  {autoVerifyOnSignup ? (
                    <Badge $tone="success">Granted on signup</Badge>
                  ) : (
                    <Badge $tone="neutral">Not started</Badge>
                  )}
                </ListRow>
              </div>
              <Stack $gap="sm" style={{ marginTop: 24 }}>
                <ButtonLink as={Link} href={active.href} $variant="primary" $size="lg" $block>
                  Open the {active.label.toLowerCase()} area
                </ButtonLink>
                <Button type="button" $variant="ghost" $block onClick={() => setDone(false)}>
                  Back
                </Button>
              </Stack>
            </Card>
          ) : (
            <Card $pad="lg">
              <PanelHeading style={{ fontSize: 28 }}>Create an account</PanelHeading>
              <Caption>
                {autoVerifyOnSignup
                  ? 'Account type and details · nothing further to complete'
                  : 'Step 1 of 2 · account type and details'}
              </Caption>

              {error ? (
                <div style={{ marginTop: 18 }}>
                  <Notice tone="danger" title="We could not create the account">
                    {error}
                  </Notice>
                </div>
              ) : null}

              <form onSubmit={onSubmit}>
                <div style={{ marginTop: 22 }}>
                  <FieldLabel as="div">I am registering as</FieldLabel>
                  <div style={{ marginTop: 8 }} role="radiogroup" aria-label="Account type">
                    {roles.map((r) => (
                      <RoleRow
                        key={r.id}
                        type="button"
                        role="radio"
                        aria-checked={role === r.id}
                        $active={role === r.id}
                        onClick={() => setRole(r.id)}
                      >
                        <Radio $active={role === r.id} aria-hidden="true" />
                        <span>
                          <span style={{ fontSize: 15, fontWeight: 600 }}>{r.label}</span>
                          <br />
                          <Caption>{r.body}</Caption>
                        </span>
                      </RoleRow>
                    ))}
                  </div>
                </div>

                <FieldGrid style={{ marginTop: 22 }}>
                  <Field>
                    <FieldLabel htmlFor="rg-name">Full name</FieldLabel>
                    <Input id="rg-name" name="name" required autoComplete="name" placeholder="Your name" />
                    {fields.name ? <Hint role="alert">{fields.name}</Hint> : null}
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="rg-org">
                      {role === 'creator' ? 'Campaign or studio' : 'Organization'}
                    </FieldLabel>
                    <Input id="rg-org" name="organisation" placeholder="Optional" />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="rg-email">Email</FieldLabel>
                    <Input
                      id="rg-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="name@company.com"
                    />
                    {fields.email ? <Hint role="alert">{fields.email}</Hint> : null}
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="rg-password">Password</FieldLabel>
                    <Input
                      id="rg-password"
                      name="password"
                      type="password"
                      required
                      autoComplete="new-password"
                      placeholder="••••••••••"
                    />
                    <Hint role={fields.password ? 'alert' : undefined}>
                      {fields.password ?? 'At least 12 characters, with a number and a symbol.'}
                    </Hint>
                  </Field>
                </FieldGrid>

                {role === 'investor' ? (
                  <div style={{ marginTop: 18 }}>
                    <Notice
                      tone={autoVerifyOnSignup ? 'info' : 'warning'}
                      title={
                        autoVerifyOnSignup
                          ? 'Eligibility is granted automatically for now'
                          : 'Investor eligibility is gated'
                      }
                    >
                      {autoVerifyOnSignup
                        ? 'This platform is in testing, so registering grants investor eligibility without a check. Eligibility will follow counsel-approved requirements before it serves real capital.'
                        : 'Participation requires verification, and eligibility will follow counsel-approved requirements. You can browse documented opportunities before that completes.'}
                    </Notice>
                  </div>
                ) : null}

                {role === 'partner' ? (
                  <div style={{ marginTop: 18 }}>
                    <Notice tone="info" title="Partners apply by track">
                      After registering you will choose one of the ten partnership tracks. Each has
                      its own qualification criteria and document requirements.
                    </Notice>
                  </div>
                ) : null}

                <div style={{ marginTop: 20 }}>
                  <CheckboxRow>
                    <input id="rg-terms" name="terms" type="checkbox" required />
                    <label htmlFor="rg-terms">
                      I accept the platform terms and the privacy notice, and I understand that
                      campaign financing carries risk and that no return is guaranteed.
                    </label>
                  </CheckboxRow>
                </div>

                <Button
                  type="submit"
                  $variant="primary"
                  $size="lg"
                  $block
                  disabled={pending}
                  style={{ marginTop: 22 }}
                >
                  {pending ? 'Creating account…' : 'Create account'}
                </Button>
              </form>

              <Caption style={{ display: 'block', marginTop: 16 }}>
                {autoVerifyOnSignup
                  ? 'Identity verification is granted on signup while this platform is in testing.'
                  : 'Step 2 is identity verification, required before any application or commitment.'}
              </Caption>
            </Card>
          )}

          <Card $pad="md" style={{ marginTop: 16 }}>
            <Row $justify="between" $align="center" $gap="sm">
              <Body $size="sm">Already have an account?</Body>
              <ButtonLink as={Link} href="/signin" $variant="secondary" $size="sm">
                Sign in
              </ButtonLink>
            </Row>
          </Card>

          <div style={{ marginTop: 18 }}>
            <Hint>{riskCopy.short}</Hint>
            <ArrowLink as={Link} href="/" style={{ marginTop: 12 }}>
              Back to PledgeAdvance
            </ArrowLink>
          </div>
        </FormInner>
      </FormSide>
    </Split>
  );
}
