import { HttpError } from './api';

/**
 * A small fixed-window limiter for the public forms.
 *
 * In memory, so it resets on restart and does not span instances — it is a
 * brake on casual repeat submissions, not protection against a determined
 * flood. Anything stronger belongs at the edge, not in the app.
 */
const hits = new Map<string, { count: number; resetAt: number }>();

export function clientKey(req: Request, scope: string): string {
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const ip = forwarded || req.headers.get('x-real-ip') || 'unknown';
  return `${scope}:${ip}`;
}

export function rateLimit(req: Request, scope: string, limit = 5, windowMs = 10 * 60 * 1000) {
  const key = clientKey(req, scope);
  const now = Date.now();
  const entry = hits.get(key);

  if (!entry || now > entry.resetAt) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }

  entry.count += 1;
  if (entry.count > limit) {
    const minutes = Math.max(1, Math.ceil((entry.resetAt - now) / 60000));
    throw new HttpError(
      429,
      'rate_limited',
      `That is several submissions in a short time. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`,
    );
  }

  // Opportunistic cleanup, so the map cannot grow without bound.
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (now > v.resetAt) hits.delete(k);
  }
}
