/**
 * Limits on the API, free where Vercel's firewall rate limit is billed.
 *
 * A request to /api/enrich can cost from nothing (all cached) to about 160
 * calls to Twitch, whose app bucket holds about 800 points a minute for the
 * whole site. So a visitor is limited twice: in requests, and in the calls
 * it causes; each instance also caps its own Twitch calls, and enrich.ts
 * reads what Twitch says is left of the bucket, which counts every instance.
 * Counters live in each function instance: this stops a script, it is not
 * an exact quota. A visitor is a keyed hash of its address (its /64 for
 * IPv6), with a key drawn at start and never stored, kept for one minute.
 */
import { createHmac, randomBytes } from 'node:crypto';
import { isIPv6 } from 'node:net';
import type { Spend } from './enrich.js';

const WINDOW_MS = 60_000;
const MAX_KEYS = 10_000;
const KEY = randomBytes(32);

type Counter = { start: number; count: number };
const visitors = new Map<string, Counter>();
// Apart from the visitors, so that flooding them cannot evict it.
const instanceTwitch: Counter = { start: 0, count: 0 };

/** Back to a cold instance: for tests, which share one module across files. */
export function resetLimits() {
  visitors.clear();
  instanceTwitch.start = 0;
  instanceTwitch.count = 0;
}

/**
 * Calls one visitor may cause in a minute. The heaviest real first visit,
 * cache cold, costs about 430 Twitch calls and 2,500 calls to 7TV, BTTV and
 * FFZ (`tests/limit.test.ts`).
 */
export const VISITOR_CALLS = { twitch: 500, other: 3000 };
/** Twitch calls one instance makes in a minute, under the app's bucket of about 800. */
export const INSTANCE_TWITCH_CALLS = 700;

/** The first four groups of an IPv6 address: one subscriber holds a whole /64. */
function prefix64(ip: string): string {
  const [head, tail = ''] = ip.split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const groups = ip.includes('::') ? [...left, ...Array(8 - left.length - right.length).fill('0'), ...right] : left;
  return groups.slice(0, 4).map((g) => g.toLowerCase().replace(/^0+(?=.)/, '')).join(':') + '::/64';
}

function visitor(request: Request): string {
  // Vercel sets x-forwarded-for itself and drops a client's own value.
  const ip = (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';
  return createHmac('sha256', KEY)
    .update(isIPv6(ip) ? prefix64(ip) : ip)
    .digest('hex')
    .slice(0, 16);
}

/** Adds one to a counter in the current minute; false once past `limit`. */
function bump(c: Counter, limit: number, now: number): boolean {
  if (now - c.start >= WINDOW_MS) {
    c.start = now;
    c.count = 0;
  }
  return ++c.count <= limit;
}

function counter(key: string, now: number): Counter {
  let c = visitors.get(key);
  if (c && now - c.start < WINDOW_MS) return c;
  // A new minute starts at the end of the map, which keeps it in time order for sweep().
  visitors.delete(key);
  if (visitors.size >= MAX_KEYS) {
    for (const [k, v] of visitors) if (now - v.start >= WINDOW_MS) visitors.delete(k);
    while (visitors.size >= MAX_KEYS) visitors.delete(visitors.keys().next().value!);
  }
  c = { start: now, count: 0 };
  visitors.set(key, c);
  return c;
}

/** Drops the counters of past minutes, so no hash outlives its minute by much. */
function sweep(now: number) {
  for (const [k, v] of visitors) {
    if (now - v.start < WINDOW_MS) break;
    visitors.delete(k);
  }
}

/** A 429 when this visitor went past `limit` calls of `bucket` in the current minute, else null. */
export function tooMany(request: Request, bucket: string, limit: number, now = Date.now()): Response | null {
  sweep(now);
  const c = counter(bucket + ':' + visitor(request), now);
  if (bump(c, limit, now)) return null;
  const wait = Math.max(1, Math.ceil((c.start + WINDOW_MS - now) / 1000));
  return new Response('Too many requests', { status: 429, headers: { 'Retry-After': String(wait) } });
}

/** The budget of outbound calls for one request to /api/enrich. */
export function spender(request: Request, clock: () => number = Date.now): Spend {
  const id = visitor(request);
  return (kind) => {
    const now = clock();
    if (!bump(counter(kind + ':' + id, now), VISITOR_CALLS[kind], now)) return false;
    return kind !== 'twitch' || bump(instanceTwitch, INSTANCE_TWITCH_CALLS, now);
  };
}
