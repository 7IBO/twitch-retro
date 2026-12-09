// Vercel serverless function: image relay for the share card (see server/img.ts).
import { relayImage } from '../server/img.js';
import { fromOtherSite } from '../server/guard.js';
import { tooMany } from '../server/limit.js';

export async function GET(request: Request): Promise<Response> {
  if (fromOtherSite(request)) return new Response('Forbidden', { status: 403 });
  // A share card draws at most a few dozen relayed images.
  const limited = tooMany(request, 'img', 120);
  if (limited) return limited;
  return relayImage(new URL(request.url).searchParams.get('u'));
}
