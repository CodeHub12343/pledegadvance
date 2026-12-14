'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import type { AdminInvestor, AdminUser, AdminUsers } from '@/server/admin';
import { AdminScreen } from '@/components/portal/AdminScreen';
import { SectionLabel, SectionLabelTitle } from '@/components/portal/PortalShell';
import { Avatar, Badge, type BadgeTone } from '@/components/ui/Badge';
import { ArrowLink, Button, ButtonLink } from '@/components/ui/Button';
import { Card, ListRow } from '@/components/ui/Card';
import { Overlay } from '@/components/ui/Drawer';
import { CheckboxRow, Hint, SearchInput, Select } from '@/components/ui/Form';
import { Aside, Fill, Row, Rule, Stack } from '@/components/ui/Layout';
import { Metric, MetricRail } from '@/components/ui/Metric';
import { StackedBar } from '@/components/ui/Progress';
import { EmptyState, Notice } from '@/components/ui/States';
import { DataTable, PageButtons, Table, TableFoot, Td, Th } from '@/components/ui/Table';
import { Pill, PillRow } from '@/components/ui/Tabs';
import {
  Body,
  Caption,
  Figure,
  Mono,
  PanelHeading,
  Serif,
} from '@/components/ui/Typography';
import { money } from '@/lib/format';
import { autoVerifyOnSignup } from '@/lib/signup';

/* ------------------------------------------------------------------ */
/* Users                                                               */
/* ------------------------------------------------------------------ */

type Role = 'Creator' | 'Investor' | 'Partner' | 'Administrator';

type User = {
  name: string;
  email: string;
  role: Role;
  joined: string;
  verification: 'Verified' | 'Pending' | 'Not started';
  status: 'Active' | 'Suspended' | 'Invited';
  colour: string;
  ref: string;
};

const users: User[] = [
  { name: 'Creator', email: 'c•••@example.com', role: 'Creator', joined: '18 Nov', verification: 'Verified', status: 'Active', colour: '#2E1065', ref: 'USR-1081' },
  { name: 'Investor A', email: 'i•••@example.com', role: 'Investor', joined: '20 Nov', verification: 'Verified', status: 'Active', colour: '#C9961B', ref: 'USR-1082' },
  { name: 'Investor B', email: 'b•••@example.com', role: 'Investor', joined: '22 Nov', verification: 'Verified', status: 'Active', colour: '#C9961B', ref: 'USR-1086' },
  { name: 'Investor C', email: 'n•••@example.com', role: 'Investor', joined: '29 Nov', verification: 'Pending', status: 'Active', colour: '#C9961B', ref: 'USR-1094' },
  { name: '[PARTNER ORG]', email: 'p•••@example.com', role: 'Partner', joined: '02 Dec', verification: 'Pending', status: 'Active', colour: '#7C3AED', ref: 'USR-1101' },
  { name: '[CREATOR NAME]', email: 'k•••@example.com', role: 'Creator', joined: '05 Dec', verification: 'Not started', status: 'Active', colour: '#2E1065', ref: 'USR-1108' },
  { name: 'Operations', email: 'o•••@example.com', role: 'Administrator', joined: '01 Oct', verification: 'Verified', status: 'Active', colour: '#157F5B', ref: 'USR-1004' },
  { name: '[CREATOR NAME]', email: 's•••@example.com', role: 'Creator', joined: '08 Dec', verification: 'Pending', status: 'Suspended', colour: '#2E1065', ref: 'USR-1112' },
];

const roleTone: Record<Role, BadgeTone> = {
  Creator: 'royal',
  Investor: 'gold',
  Partner: 'featured',
  Administrator: 'success',
};

const roleFilters = ['All', 'Creator', 'Investor', 'Partner', 'Administrator'] as const;

/* The screen speaks in labels; the API speaks in roles. */
const ROLE_VALUE: Record<string, string> = {
  Creator: 'creator',
  Investor: 'investor',
  Partner: 'partner',
  Administrator: 'admin',
};

const VERIFICATION_VALUE: Record<string, string> = {
  Verified: 'verified',
  Pending: 'pending',
  'Not started': 'unverified',
};
const PER_PAGE = 5;

export function AdminUsersView({ data }: { data?: AdminUsers } = {}) {
  const [role, setRole] = useState<(typeof roleFilters)[number]>('All');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AdminUser | User | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const all = data?.rows ?? users;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter(
      (u) =>
        (role === 'All' || u.role === role) &&
        (!q || u.name.toLowerCase().includes(q) || u.ref.toLowerCase().includes(q)),
    );
  }, [all, role, query]);

  const byRole = (r: string) => all.filter((u) => u.role === r);
  const pages = Math.max(Math.ceil(rows.length / PER_PAGE), 1);
  const current = Math.min(page, pages);
  const shown = rows.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  return (
    <AdminScreen
      active="Users"
      crumbs={['Users']}
      eyebrow="User management"
      title={
        <>
          {all.length} accounts,{' '}
          <Serif $tone="royal">{data ? data.pendingVerification : 'three'}</Serif> awaiting
          verification.
        </>
      }
      lede="Roles determine what a user can reach. Verification determines what they can do with it — an unverified investor can browse, but cannot commit."
      widgetLabel="Accounts"
      widgetValue={String(all.length)}
      widgetNote={`${data ? data.pendingVerification : 3} pending verification`}
      actions={
        data ? undefined : (
          <Button type="button" $variant="secondary">
            Invite a user
          </Button>
        )
      }
    >
      <div style={{ marginTop: 28 }}>
        <MetricRail>
          {data ? (
            <>
              <Metric
                label="Creators"
                value={String(byRole('Creator').length)}
                sub={`${byRole('Creator').filter((u) => u.status === 'Suspended').length} suspended`}
                tone="royal"
              />
              <Metric
                label="Investors"
                value={String(byRole('Investor').length)}
                sub={`${byRole('Investor').filter((u) => u.verification !== 'Verified').length} pending verification`}
                tone="gold"
              />
              <Metric
                label="Partners"
                value={String(byRole('Partner').length)}
                sub={byRole('Partner').length ? 'With portal access' : 'None yet'}
              />
              <Metric
                label="Administrators"
                value={String(byRole('Administrator').length)}
                sub="Full operations access"
                tone="success"
              />
            </>
          ) : (
            <>
              <Metric label="Creators" value="3" sub="1 suspended" tone="royal" />
              <Metric label="Investors" value="3" sub="1 pending verification" tone="gold" />
              <Metric label="Partners" value="1" sub="Application in review" />
              <Metric label="Administrators" value="1" sub="Full operations access" tone="success" />
            </>
          )}
        </MetricRail>
      </div>

      <SectionLabel>
        <SectionLabelTitle>Accounts</SectionLabelTitle>
        <Row $gap="sm" $align="center">
          <SearchInput
            type="search"
            placeholder="Search name or reference"
            aria-label="Search users"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            style={{ maxWidth: 210 }}
          />
          <PillRow>
            {roleFilters.map((f) => (
              <Pill
                key={f}
                type="button"
                $active={role === f}
                aria-pressed={role === f}
                onClick={() => {
                  setRole(f);
                  setPage(1);
                }}
              >
                {f}
              </Pill>
            ))}
          </PillRow>
        </Row>
      </SectionLabel>

      <Card $pad="md">
        {shown.length === 0 ? (
          <EmptyState
            title="No accounts match"
            body="Clear the filter or the search to see every account."
            action={
              <Button
                type="button"
                $variant="secondary"
                $size="sm"
                onClick={() => {
                  setRole('All');
                  setQuery('');
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <>
            <DataTable labels={['Account', 'Role', 'Joined', 'Verification', 'Reference', 'Status', 'Action']} min="820px">
              <Table>
                <thead>
                  <tr>
                    <Th>Account</Th>
                    <Th>Role</Th>
                    <Th>Joined</Th>
                    <Th>Verification</Th>
                    <Th>Reference</Th>
                    <Th $align="right">Status</Th>
                    <Th $align="right">Action</Th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((u) => (
                    <tr key={u.ref}>
                      <Td $strong>
                        <Row $gap="sm" $align="center">
                          <Avatar $bg={u.colour} aria-hidden="true">
                            {u.name.slice(0, 1)}
                          </Avatar>
                          <span>
                            {u.name}
                            <br />
                            <Caption>{u.email}</Caption>
                          </span>
                        </Row>
                      </Td>
                      <Td>
                        <Badge $tone={roleTone[u.role]}>{u.role}</Badge>
                      </Td>
                      <Td $tone="muted">{u.joined}</Td>
                      <Td>
                        <Badge
                          $tone={
                            u.verification === 'Verified'
                              ? 'success'
                              : u.verification === 'Pending'
                                ? 'warning'
                                : 'neutral'
                          }
                        >
                          {u.verification}
                        </Badge>
                      </Td>
                      <Td $mono $tone="muted">
                        <Mono>{u.ref}</Mono>
                      </Td>
                      <Td $align="right">
                        <Badge $tone={u.status === 'Active' ? 'success' : 'danger'}>
                          {u.status}
                        </Badge>
                      </Td>
                      <Td $align="right">
                        <Button
                          type="button"
                          $variant="ghost"
                          $size="sm"
                          onClick={() => setSelected(u)}
                        >
                          Manage
                        </Button>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </DataTable>
            <TableFoot>
              <span>
                Showing {shown.length} of {rows.length} · page {current} of {pages}
              </span>
              <PageButtons>
                <Button
                  type="button"
                  $variant="ghost"
                  $size="sm"
                  disabled={current === 1}
                  onClick={() => setPage(current - 1)}
                >
                  Previous
                </Button>
                <Caption>
                  {current} / {pages}
                </Caption>
                <Button
                  type="button"
                  $variant="ghost"
                  $size="sm"
                  disabled={current === pages}
                  onClick={() => setPage(current + 1)}
                >
                  Next
                </Button>
              </PageButtons>
            </TableFoot>
          </>
        )}
      </Card>

      <div style={{ marginTop: 24 }}>
        {data ? (
          <Notice tone="info" title="What a role change does">
            Roles are enforced on every request, not only in the navigation: each portal checks the
            role, and a suspended account is refused on its next request rather than when its
            session expires. What is not built is inviting an account by email — ask the person to
            register, then set their role here.
          </Notice>
        ) : (
          <Notice tone="info" title="Role enforcement is not yet wired">
            This build renders role-specific navigation and permissions but does not enforce them.
            Authentication and authorization are listed as outstanding integrations.
          </Notice>
        )}
      </div>

      <Overlay
        open={selected !== null}
        onClose={() => setSelected(null)}
        title="Manage account"
        footer={
          <Stack $gap="sm">
            <Button
              type="button"
              $variant="primary"
              $block
              disabled={saving}
              onClick={async () => {
                if (!data || !selected || !('id' in selected) || saving) return;
                setSaving(true);
                setError(null);
                const role = (document.getElementById('usr-role') as HTMLSelectElement | null)?.value;
                const verification = (
                  document.getElementById('usr-verification') as HTMLSelectElement | null
                )?.value;
                const suspended = (
                  document.getElementById('usr-suspend') as HTMLInputElement | null
                )?.checked;
                const r = await fetch('/api/admin/users', {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ id: selected.id, role, verification, suspended }),
                }).catch(() => null);
                const payload = await r?.json().catch(() => null);
                setSaving(false);
                if (r?.ok) {
                  setSelected(null);
                  /*
                   * The list is re-read from the server rather than patched
                   * here: a role change can alter several columns at once, and
                   * a guess about which would eventually be wrong.
                   */
                  router.refresh();
                } else {
                  setError(payload?.error?.message ?? 'That change could not be saved.');
                }
              }}
            >
              {saving ? 'Saving…' : 'Save changes'}
            </Button>
            <Button
              type="button"
              $variant="ghost"
              $block
              onClick={() => {
                setSelected(null);
                setError(null);
              }}
            >
              Cancel
            </Button>
          </Stack>
        }
      >
        {selected ? (
          <>
            <Row $gap="sm" $align="center">
              <Avatar $bg={selected.colour} $size={44} aria-hidden="true">
                {selected.name.slice(0, 1)}
              </Avatar>
              <span>
                <span style={{ fontSize: 17, fontWeight: 600 }}>{selected.name}</span>
                <br />
                <Caption>
                  {'fullEmail' in selected ? selected.fullEmail : selected.email} ·{' '}
                  <Mono>{selected.ref}</Mono>
                </Caption>
              </span>
            </Row>

            <Rule style={{ marginBlock: 20 }} />

            <Caption>ROLE AND ACCESS</Caption>
            <div style={{ marginTop: 12 }}>
              <Select id="usr-role" defaultValue={ROLE_VALUE[selected.role]} aria-label="Role">
                <option value="creator">Creator</option>
                <option value="investor">Investor</option>
                <option value="partner">Partner</option>
                <option value="admin">Administrator</option>
              </Select>
              <Hint>
                Changing a role changes what the account can reach. Administrator grants full
                operations access, including financial controls.
              </Hint>
            </div>

            <div style={{ marginTop: 20 }}>
              <Caption>VERIFICATION</Caption>
              <div style={{ marginTop: 10 }}>
                <ListRow>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Identity</span>
                  <Badge $tone={selected.verification === 'Verified' ? 'success' : 'warning'}>
                    {selected.verification}
                  </Badge>
                </ListRow>
                <ListRow $last>
                  <span style={{ flex: '999 1 auto', fontSize: 14 }}>Eligibility</span>
                  <Badge $tone="gold">Per counsel</Badge>
                </ListRow>
              </div>
              <div style={{ marginTop: 12 }}>
                <Select
                  id="usr-verification"
                  defaultValue={VERIFICATION_VALUE[selected.verification]}
                  aria-label="Verification state"
                >
                  <option value="unverified">Not started</option>
                  <option value="pending">Pending</option>
                  <option value="verified">Verified</option>
                </Select>
                <Hint>
                  Verification is recorded here, not performed here. Marking an account verified is
                  a statement that an administrator checked it, and it is audited as one.
                </Hint>
              </div>
            </div>

            <div style={{ marginTop: 20 }}>
              <CheckboxRow>
                <input id="usr-suspend" type="checkbox" defaultChecked={selected.status === 'Suspended'} />
                <label htmlFor="usr-suspend">
                  Suspend this account. Open funding arrangements continue, but the account cannot
                  sign in or commit.
                </label>
              </CheckboxRow>
            </div>

            {error ? (
              <div style={{ marginTop: 16 }}>
                <Notice tone="danger" title="Not saved">
                  {error}
                </Notice>
              </div>
            ) : null}
          </>
        ) : null}
      </Overlay>
    </AdminScreen>
  );
}

/* ------------------------------------------------------------------ */
/* Investor management                                                 */
/* ------------------------------------------------------------------ */

const investors = [
  { name: 'Investor A', ref: 'INV-204', verification: 'Verified', committed: 186000, deployed: 142500, positions: 7, since: '20 Nov', tone: 'success' as BadgeTone },
  { name: 'Investor B', ref: 'INV-211', verification: 'Verified', committed: 94000, deployed: 71000, positions: 4, since: '22 Nov', tone: 'success' as BadgeTone },
  { name: 'Investor C', ref: 'INV-228', verification: 'Pending', committed: 0, deployed: 0, positions: 0, since: '29 Nov', tone: 'warning' as BadgeTone },
  { name: 'Investor D', ref: 'INV-233', verification: 'Verified', committed: 42000, deployed: 28000, positions: 2, since: '05 Dec', tone: 'success' as BadgeTone },
];

export function AdminInvestorsView({ list }: { list?: AdminInvestor[] } = {}) {
  const [onlyPending, setOnlyPending] = useState(false);
  const all = list ?? investors;
  const rows = all.filter((i) => !onlyPending || i.verification !== 'Verified');
  const pending = all.filter((i) => i.verification !== 'Verified').length;
  const committed = all.reduce((n, i) => n + i.committed, 0);
  const deployed = all.reduce((n, i) => n + i.deployed, 0);

  return (
    <AdminScreen
      active="Investor management"
      crumbs={['Investor management']}
      eyebrow="Investor management"
      title={
        <>
          {list ? all.length : 'Four'} investor{list && all.length === 1 ? '' : 's'},{' '}
          <Serif $tone="royal">{list ? pending : 'one'}</Serif> not yet eligible.
        </>
      }
      lede="Verification and eligibility are separate gates. An investor can be identity-verified and still be ineligible to participate until counsel-approved criteria are configured."
      widgetLabel="Investors"
      widgetValue={String(all.length)}
      widgetNote={`${list ? pending : 1} pending verification`}
      actions={
        <Button type="button" $variant="ghost" onClick={() => setOnlyPending(!onlyPending)}>
          {onlyPending ? 'Show all' : 'Pending only'}
        </Button>
      }
    >
      <div style={{ marginTop: 28 }}>
        <MetricRail>
          {list ? (
            <>
              <Metric
                label="Committed capital"
                value={money(committed)}
                sub="All investors"
                tone="royal"
              />
              <Metric
                label="Deployed"
                value={money(deployed)}
                sub={committed ? `${Math.round((deployed / committed) * 100)}% of committed` : '—'}
                tone="gold"
              />
              <Metric
                label="Awaiting call"
                value={money(Math.max(0, committed - deployed))}
                sub="Still with investors"
              />
              <Metric
                label="Pending verification"
                value={String(pending)}
                sub="Cannot commit yet"
                tone="gold"
              />
            </>
          ) : (
            <>
              <Metric label="Committed capital" value={money(322000)} sub="All investors" tone="royal" />
              <Metric label="Deployed" value={money(241500)} sub="75% of committed" tone="gold" />
              <Metric label="Awaiting call" value={money(80500)} sub="Still with investors" />
              <Metric label="Pending verification" value="1" sub="Cannot commit yet" tone="gold" />
            </>
          )}
        </MetricRail>
      </div>

      <Row $gap="lg" $align="start" style={{ marginTop: 8 }}>
        <Fill $grow={999} $basis="540px">
          <SectionLabel>
            <SectionLabelTitle>Investor records</SectionLabelTitle>
            <Caption>{rows.length} shown</Caption>
          </SectionLabel>
          <Card $pad="md">
            <DataTable labels={['Investor', 'Reference', 'Since', 'Committed', 'Deployed', 'Positions', 'Verification']} min="800px">
              <Table>
                <thead>
                  <tr>
                    <Th>Investor</Th>
                    <Th>Reference</Th>
                    <Th>Since</Th>
                    <Th $align="right">Committed</Th>
                    <Th $align="right">Deployed</Th>
                    <Th $align="right">Positions</Th>
                    <Th $align="right">Verification</Th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((i) => (
                    <tr key={i.ref}>
                      <Td $strong>{i.name}</Td>
                      <Td $mono $tone="muted">
                        <Mono>{i.ref}</Mono>
                      </Td>
                      <Td $tone="muted">{i.since}</Td>
                      <Td $align="right" $numeric>
                        {money(i.committed)}
                      </Td>
                      <Td $align="right" $numeric $tone="gold">
                        {money(i.deployed)}
                      </Td>
                      <Td $align="right" $numeric $tone="muted">
                        {i.positions}
                      </Td>
                      <Td $align="right">
                        <Badge $tone={i.tone}>{i.verification}</Badge>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </DataTable>
            <TableFoot>
              <span>Illustrative records. Committed capital is never summed with repayments.</span>
              <ArrowLink as={Link} href="/admin/funding">
                Funding administration
              </ArrowLink>
            </TableFoot>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Participation by investor</SectionLabelTitle>
            <Caption>Share of all committed capital</Caption>
          </SectionLabel>
          <Card $pad="md">
            <StackedBar
              height={16}
              showLegend
              segments={[
                { label: 'Investor A', value: 58, color: '#2E1065' },
                { label: 'Investor B', value: 29, color: '#7C3AED' },
                { label: 'Investor D', value: 13, color: '#C9961B' },
              ]}
            />
            <Hint>
              Concentration across a small number of investors is an operational risk to the
              platform, and worth watching as the marketplace grows.
            </Hint>
          </Card>
        </Fill>

        <Aside $basis="320px">
          <SectionLabel>
            <SectionLabelTitle>Verification queue</SectionLabelTitle>
            <Badge $tone="gold">1</Badge>
          </SectionLabel>
          <Card $pad="md">
            <ListRow $last>
              <span style={{ flex: '999 1 auto', minWidth: 0, fontSize: 15 }}>
                Investor C
                <br />
                <Caption>Submitted 29 Nov · identity documents received</Caption>
              </span>
            </ListRow>
            <Stack $gap="sm" style={{ marginTop: 16 }}>
              <Button type="button" $variant="primary" $block>
                Mark verified
              </Button>
              <Button type="button" $variant="secondary" $block>
                Request more information
              </Button>
              <Button type="button" $variant="ghost" $block>
                Decline
              </Button>
            </Stack>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Eligibility gating</SectionLabelTitle>
          </SectionLabel>
          <Card $tone="midnight" $pad="md">
            <PanelHeading style={{ color: '#FFFFFF' }}>Configurable, by design</PanelHeading>
            <Body $onDark $size="sm" style={{ marginTop: 10 }}>
              Participation criteria are set here rather than hardcoded, so the final workflow can
              follow counsel-approved requirements without a code change.
            </Body>
            <ArrowLink as={Link} href="/admin/settings" style={{ marginTop: 14, color: '#E8C77A' }}>
              Platform settings
            </ArrowLink>
          </Card>

          <div style={{ marginTop: 18 }}>
            {/*
              An administrator reading "Verified" must know whether a person
              decided that. While the signup flag is on, nobody did.
            */}
            {autoVerifyOnSignup ? (
              <Notice tone="danger" title="Verification is being granted automatically">
                New accounts are marked verified the moment they register, without a check. Nothing
                in this queue was reviewed by a person while that is true. Turn it off by removing
                NEXT_PUBLIC_AUTO_VERIFY_SIGNUP from the environment; accounts already granted keep
                their status until you change it here.
              </Notice>
            ) : (
              <Notice tone="warning" title="No verification provider connected">
                Identity checks are recorded manually. Automated KYC and eligibility screening are
                listed as outstanding integrations.
              </Notice>
            )}
          </div>
        </Aside>
      </Row>
    </AdminScreen>
  );
}
