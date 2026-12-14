import { NextResponse } from 'next/server';
import { ZodError, type ZodType, type ZodTypeDef } from 'zod';
import { connectToDatabase } from './db';

/**
 * One shape for every API response, so the client never has to guess:
 *   success → { ok: true, data }
 *   failure → { ok: false, error: { code, message, fields? } }
 */
export type ApiError = {
  code: string;
  message: string;
  /** Field-level messages, keyed by form field name. */
  fields?: Record<string, string>;
};

export type ApiResponse<T> = { ok: true; data: T } | { ok: false; error: ApiError };

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json<ApiResponse<T>>({ ok: true, data }, init);
}

export function fail(code: string, message: string, status = 400, fields?: Record<string, string>) {
  return NextResponse.json<ApiResponse<never>>(
    { ok: false, error: { code, message, ...(fields ? { fields } : {}) } },
    { status },
  );
}

/** Thrown by handlers to return a specific status without unwinding by hand. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields?: Record<string, string>,
  ) {
    super(message);
  }
}

export const badRequest = (m: string, f?: Record<string, string>) =>
  new HttpError(400, 'bad_request', m, f);
export const unauthorized = (m = 'Sign in to continue.') => new HttpError(401, 'unauthorized', m);
export const forbidden = (m = 'You do not have access to this.') =>
  new HttpError(403, 'forbidden', m);
export const notFound = (m = 'Not found.') => new HttpError(404, 'not_found', m);
export const conflict = (m: string) => new HttpError(409, 'conflict', m);

/**
 * Wraps a route handler: opens the database, converts thrown errors into the
 * envelope above, and keeps stack traces out of the response body.
 */
export function route<Args extends unknown[]>(
  handler: (...args: Args) => Promise<Response>,
): (...args: Args) => Promise<Response> {
  return async (...args: Args) => {
    try {
      await connectToDatabase();
      return await handler(...args);
    } catch (err) {
      if (err instanceof HttpError) {
        return fail(err.code, err.message, err.status, err.fields);
      }
      if (err instanceof ZodError) {
        return fail('invalid', 'Some fields need attention.', 400, fieldErrors(err));
      }
      // Duplicate key — a unique index rejected the write.
      if (typeof err === 'object' && err !== null && (err as { code?: number }).code === 11000) {
        return fail('conflict', 'That record already exists.', 409);
      }
      console.error('[api]', err);
      return fail('server_error', 'Something went wrong. Please try again.', 500);
    }
  };
}

export function fieldErrors(err: ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = issue.path.join('.') || '_';
    if (out[key]) continue;

    /*
     * An unknown key is a caller's mistake, not a user's.
     *
     * Zod reports it as "Unrecognized key(s) in object: 'summary'" with an
     * empty path, so it lands under `_` and a form shows it at the top as
     * though the person typed something wrong. They did not — no field on any
     * screen can send a key the schema has not got. The server log keeps the
     * detail; the screen gets a sentence somebody can act on.
     */
    if (issue.code === 'unrecognized_keys') {
      console.error('[api] rejected unknown field(s)', issue.keys);
      out[key] = 'That form sent something this endpoint does not accept.';
      continue;
    }

    out[key] = issue.message;
  }
  return out;
}

/**
 * Parses a JSON body against a schema, or throws a 400 with field messages.
 *
 * Input and output are separate type parameters: a schema with `transform`
 * or `default` takes one shape and produces another, and tying them together
 * makes every such field infer as its input type.
 */
export async function parseBody<Out, In>(
  req: Request,
  schema: ZodType<Out, ZodTypeDef, In>,
): Promise<Out> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    throw badRequest('Expected a JSON body.');
  }
  const result = schema.safeParse(raw);
  if (!result.success) {
    throw new HttpError(400, 'invalid', 'Some fields need attention.', fieldErrors(result.error));
  }
  return result.data;
}

/** Reads page/perPage from the query string, clamped to sane bounds. */
export function readPaging(url: URL, defaultPerPage = 20) {
  const page = Math.max(1, Number(url.searchParams.get('page') ?? 1) || 1);
  const perPage = Math.min(
    100,
    Math.max(1, Number(url.searchParams.get('perPage') ?? defaultPerPage) || defaultPerPage),
  );
  return { page, perPage, skip: (page - 1) * perPage };
}

export type Paged<T> = {
  items: T[];
  page: number;
  perPage: number;
  total: number;
  pages: number;
};
