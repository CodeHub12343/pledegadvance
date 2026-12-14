import mongoose from 'mongoose';

/**
 * One connection per process, cached across hot reloads.
 *
 * Next.js re-evaluates modules on every edit in development, so a plain
 * module-level connection would open a new pool each time and exhaust the
 * Atlas connection limit within minutes. The cache lives on globalThis,
 * which survives module reloads.
 */

declare global {
  // eslint-disable-next-line no-var
  var __mongoose__:
    | { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null }
    | undefined;
}

const cached = globalThis.__mongoose__ ?? { conn: null, promise: null };
globalThis.__mongoose__ = cached;

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cached.conn) return cached.conn;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      'MONGODB_URI is not set. Copy .env.example to .env.local and fill it in.',
    );
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, {
      dbName: process.env.MONGODB_DB || 'pledgeadvance',
      bufferCommands: false,
      serverSelectionTimeoutMS: 10_000,
      maxPoolSize: 10,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    // Let the next call retry instead of caching a rejected promise forever.
    cached.promise = null;
    throw err;
  }

  return cached.conn;
}

/** True when a connection can be opened. Used by the health route. */
export async function databaseIsReachable(): Promise<
  { ok: true } | { ok: false; error: string }
> {
  try {
    const conn = await connectToDatabase();
    const db = conn.connection.db;
    if (!db) return { ok: false, error: 'Connection opened but no database is selected.' };
    await db.admin().ping();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}
