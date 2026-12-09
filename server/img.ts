/**
 * Image relay for the share card only. BTTV's CDN sends no CORS header, so the
 * browser cannot draw its emotes on a canvas and still export it. Only public
 * images from the hosts below are relayed; nothing is stored.
 */
const HOSTS = new Set(['static-cdn.jtvnw.net', 'cdn.7tv.app', 'cdn.betterttv.net', 'cdn.frankerfacez.com']);

const allowed = (url: URL) =>
  url.protocol === 'https:' && url.port === '' && !url.username && !url.password && HOSTS.has(url.hostname);
const MAX_BYTES = 5_000_000;

// Raster formats only. An SVG served from this origin could run script if
// someone opened the relay's URL directly, so it is never relayed.
const TYPES = new Set(['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/avif']);

export async function relayImage(raw: string | null): Promise<Response> {
  let url: URL;
  try {
    url = new URL(raw ?? '');
  } catch {
    return new Response('Bad request', { status: 400 });
  }
  if (!allowed(url)) return new Response('Forbidden', { status: 403 });
  // Redirects are followed by hand, so that each hop stays on the hosts above.
  let r: Response | null = null;
  for (let hop = 0; hop < 3; hop++) {
    r = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(8000) }).catch(() => null);
    const next = r && r.status >= 300 && r.status < 400 ? r.headers.get('location') : null;
    if (!next) break;
    url = new URL(next, url);
    if (!allowed(url)) return new Response('Forbidden', { status: 403 });
    r = null;
  }
  const type = (r?.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
  if (!r?.ok || !TYPES.has(type)) return new Response('Not found', { status: 404 });
  if (Number(r.headers.get('content-length') ?? 0) > MAX_BYTES) return new Response('Too large', { status: 413 });
  const body = await r.arrayBuffer();
  if (body.byteLength > MAX_BYTES) return new Response('Too large', { status: 413 });
  return new Response(body, {
    headers: {
      'Content-Type': type,
      'Cache-Control': 'public, max-age=86400',
      // Vercel's CDN keeps it too, so a card drawn again does not wake the function.
      'CDN-Cache-Control': 'public, max-age=86400',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    },
  });
}
