import { NextResponse } from 'next/server';
import { databaseIsReachable } from '@/server/db';

/** Never cached: the point is to report the state right now. */
export const dynamic = 'force-dynamic';

export async function GET() {
  const db = await databaseIsReachable();
  return NextResponse.json(
    {
      ok: db.ok,
      data: {
        service: 'pledgeadvance',
        database: db.ok ? 'reachable' : 'unreachable',
        ...(db.ok ? {} : { detail: db.error }),
        at: new Date().toISOString(),
      },
    },
    { status: db.ok ? 200 : 503 },
  );
}
