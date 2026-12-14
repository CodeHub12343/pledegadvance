import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

/** Which role each portal belongs to. */
const OWNER: Record<string, string> = {
  '/creator': 'creator',
  '/investor': 'investor',
  '/admin': 'admin',
};

function portalFor(pathname: string) {
  return Object.keys(OWNER).find((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export default withAuth(
  function middleware(req) {
    const portal = portalFor(req.nextUrl.pathname);
    if (!portal) return NextResponse.next();

    const role = req.nextauth.token?.role;
    if (role === OWNER[portal]) return NextResponse.next();

    // Signed in, but this is someone else's portal. Send them to their own
    // rather than to sign-in, which would read as "your password is wrong".
    const url = req.nextUrl.clone();
    url.pathname = '/signin';
    url.search = `?denied=${portal.slice(1)}`;
    return NextResponse.redirect(url);
  },
  {
    callbacks: {
      // Returning false sends the visitor to `pages.signIn` with a callbackUrl.
      authorized: ({ token }) => Boolean(token),
    },
    pages: { signIn: '/signin' },
  },
);

export const config = {
  matcher: ['/creator/:path*', '/investor/:path*', '/admin/:path*'],
};
