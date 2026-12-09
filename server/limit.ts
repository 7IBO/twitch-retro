/**
 * A per-visitor limit on the API, free where Vercel's firewall rate limit is
 * billed. Each function instance counts on its own, so it stops a script
 * hammering the API rather than giving an exact quota. The address is never
 * kept: only a short hash of it, in memory, for one minute.
 */
import { createHash } from 'node:crypto';

const WINDOW_MS = 60_000;
const MAX_KEYS = 10_000;
const hits = new Map<string, { start: number; count: number }>();

function visitor(request: Request): string {
  const ip = (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || request.headers.get('x-real-ip') || 'unknown';
  return createHash('sha256').update(ip).digest('hex').slice(0, 16);
}

/** A 429 when this visitor went past `limit` calls of `bucket` in the current minute, else null. */
export function tooMany(request: Request, bucket: string, limit: number, now = Date.now()): Response | null {
  const key = bucket + ':' + visitor(request);
  const hit = hits.get(key);
  if (!hit || now - hit.start >= WINDOW_MS) {
    hits.delete(key);
    hits.set(key, { start: now, count: 1 });
    while (hits.size > MAX_KEYS) hits.delete(hits.keys().next().value!);
    return null;
  }
  if (++hit.count <= limit) return null;
  const wait = Math.ceil((hit.start + WINDOW_MS - now) / 1000);
  return new Response('Too many requests', { status: 429, headers: { 'Retry-After': String(wait) } });
}
