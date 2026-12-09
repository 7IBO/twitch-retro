// Vercel serverless function. Same handler as the dev server (vite.config.ts).
import { enrich, TwitchUnavailable } from '../server/enrich.js';
import { fromOtherSite } from '../server/guard.js';
import { spender, tooMany } from '../server/limit.js';

export async function POST(request: Request): Promise<Response> {
  if (fromOtherSite(request)) return new Response('Forbidden', { status: 403 });
  // A visit sends about a dozen calls in its first minute (emotes come in batches of 30 channels).
  const limited = tooMany(request, 'enrich', 40);
  if (limited) return limited;
  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > 200_000) return new Response('Too large', { status: 413 });
    body = JSON.parse(text);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('not an object');
  } catch {
    return new Response('Bad request', { status: 400 });
  }
  try {
    const data = await enrich(body as Parameters<typeof enrich>[0], process.env, spender(request));
    return Response.json(data, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    if (e instanceof TwitchUnavailable) return new Response('Twitch unavailable', { status: 503 });
    throw e;
  }
}
