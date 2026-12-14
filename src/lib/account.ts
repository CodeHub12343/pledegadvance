'use client';

import { useSession } from 'next-auth/react';
import { useCallback, useState } from 'react';

export type SaveState = { status: 'idle' | 'saving' | 'saved' | 'error'; message?: string; fields?: Record<string, string> };

type ApiBody = { ok: boolean; data?: unknown; error?: { message: string; fields?: Record<string, string> } };

/**
 * The signed-in account plus the two writes the settings screens make.
 *
 * Both settings screens need exactly this, so it lives here rather than
 * twice in two views.
 */
export function useAccount() {
  const { data: session, update } = useSession();
  const user = session?.user;
  const [state, setState] = useState<SaveState>({ status: 'idle' });

  const send = useCallback(async (url: string, method: string, body: unknown) => {
    setState({ status: 'saving' });
    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = (await res.json()) as ApiBody;
      if (!json.ok) {
        setState({
          status: 'error',
          message: json.error?.message ?? 'That did not save.',
          fields: json.error?.fields,
        });
        return false;
      }
      setState({ status: 'saved' });
      return true;
    } catch {
      setState({ status: 'error', message: 'The server could not be reached.' });
      return false;
    }
  }, []);

  const saveProfile = useCallback(
    async (form: FormData, ids: { name: string; org: string; email: string; country: string; bio?: string }) => {
      const value = (id: string) => String(form.get(id) ?? '');
      const saved = await send('/api/account/profile', 'PATCH', {
        name: value(ids.name),
        organisation: value(ids.org),
        email: value(ids.email),
        country: value(ids.country),
        ...(ids.bio ? { bio: value(ids.bio) } : {}),
      });
      // Keep the name in the portal masthead in step without a re-sign-in.
      if (saved) await update({ name: value(ids.name) });
      return saved;
    },
    [send, update],
  );

  const changePassword = useCallback(
    (current: string, next: string) => send('/api/account/password', 'POST', { current, next }),
    [send],
  );

  /**
   * A preference with no form to submit, so it saves on the toggle itself.
   *
   * Only preferences something acts on go through here. A checkbox whose
   * setting nothing honours is not saved at all — the screen says it is not
   * active instead of storing a promise.
   */
  const savePreference = useCallback(
    (alertOnDocumentDownload: boolean) =>
      send('/api/account/preferences', 'PATCH', { alertOnDocumentDownload }),
    [send],
  );

  return { user, state, setState, saveProfile, changePassword, savePreference };
}
