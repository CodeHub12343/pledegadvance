'use client';

import { SessionProvider } from 'next-auth/react';
import type { ReactNode } from 'react';

/**
 * Wraps the tree so client components can read the session.
 *
 * `refetchOnWindowFocus` is off: the session is a JWT with a 30-day life, so
 * re-fetching it every time the tab regains focus is a request that can only
 * return what we already have.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  return <SessionProvider refetchOnWindowFocus={false}>{children}</SessionProvider>;
}
