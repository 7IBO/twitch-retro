/**
 * Limits on the API, free where Vercel's firewall rate limit is billed.
 *
 * A request to /api/enrich can cost from nothing (all cached) to about 160
 * calls to Twitch, whose app bucket holds about 800 points a minute for the
 * whole site. So a visitor is limited twice: in requests, and in outbound
 * calls; and each instance keeps a share of Twitch's bucket for everyone.
 * Each function instance counts on its own: this stops a script rather than
 * giving an exact quota. The address is never kept: only a short hash of it,
 * in memory, for one minute.
 */
import { createHash } from 'node:crypto';
import type { Spend } from './enrich.js';

const WINDOW_MS = 60_000;
const MAX_KEYS = 10_000;
const counts = new Map<string, { start: number; count: number }>();

/**
 * Calls one visitor may cause in a minute. The heaviest first visit with a
 * cold cache costs about 450 Twitch calls (users, games, badges, VODs, then
 * emotes in batches of 30 channels) and about 2,500 calls to 7TV, BTTV and
 * FFZ, which hold their own limits.
 */
export const VISITOR_CALLS = { twitch: 500, other: 3000 };
/** Twitch calls one instance makes in a minute, under the app's bucket of about 800. */
export const INSTANCE_TWITCH_CALLS = 700;

function visitor(request: Request): string {
  // Vercel sets x-forwarded-for itself and drops a client's own value.
  const ip = (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';
  return createHash('sha256').update(ip).digest('hex').slice(0, 16);
}

/** Adds one to the counter of `key` in the current minute; false once past `limit`. */
function take(key: string, limit: number, now: number): boolean {
  const c = counts.get(key);
  if (!c || now - c.start >= WINDOW_MS) {
    counts.delete(key);
    counts.set(key, { start: now, count: 1 });
    while (counts.size > MAX_KEYS) counts.delete(counts.keys().next().value!);
    return limit >= 1;
  }
  return ++c.count <= limit;
}

/** A 429 when this visitor went past `limit` calls of `bucket` in the current minute, else null. */
export function tooMany(request: Request, bucket: string, limit: number, now = Date.now()): Response | null {
  if (take(bucket + ':' + visitor(request), limit, now)) return null;
  const c = counts.get(bucket + ':' + visitor(request))!;
  const wait = Math.max(1, Math.ceil((c.start + WINDOW_MS - now) / 1000));
  return new Response('Too many requests', { status: 429, headers: { 'Retry-After': String(wait) } });
}

/** The budget of outbound calls for one request to /api/enrich. */
export function spender(request: Request, clock: () => number = Date.now): Spend {
  const id = visitor(request);
  return (kind) =>
    take(kind + ':' + id, VISITOR_CALLS[kind], clock()) && (kind !== 'twitch' || take('twitch', INSTANCE_TWITCH_CALLS, clock()));
}
