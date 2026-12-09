/**
 * Looks up the public Twitch ids of the demo's channels and writes
 * channels.json, so the demo export carries real channel ids like a real
 * one (avatars, emotes and current names then load as for anyone).
 * Needs TWITCH_CLIENT_ID and TWITCH_CLIENT_SECRET in the environment
 * (Bun reads .env.local). Run with `bun scripts/demo/ids.ts`, then
 * `bun scripts/demo/generate.ts`.
 */
import { writeFileSync } from 'node:fs';
import { PERSONAS } from './personas';

const id = process.env.TWITCH_CLIENT_ID;
const secret = process.env.TWITCH_CLIENT_SECRET;
if (!id || !secret) throw new Error('TWITCH_CLIENT_ID and TWITCH_CLIENT_SECRET are needed.');

const tok = await fetch('https://id.twitch.tv/oauth2/token', {
  method: 'POST',
  body: new URLSearchParams({ client_id: id, client_secret: secret, grant_type: 'client_credentials' }),
}).then((r) => r.json() as Promise<{ access_token: string }>);

const logins = [...new Set(PERSONAS.flatMap((p) => p.watches.map((w) => w.login)))];
const out: Record<string, string> = {};
for (let i = 0; i < logins.length; i += 100) {
  const q = logins.slice(i, i + 100).map((l) => 'login=' + l).join('&');
  const j = (await fetch('https://api.twitch.tv/helix/users?' + q, {
    headers: { 'Client-Id': id, Authorization: 'Bearer ' + tok.access_token },
  }).then((r) => r.json())) as { data: { id: string; login: string }[] };
  for (const u of j.data) out[u.login] = u.id;
}
const missing = logins.filter((l) => !out[l]);
if (missing.length) console.warn('Not found on Twitch (renamed, banned or deleted):', missing.join(', '));
writeFileSync(new URL('./channels.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
console.log(Object.keys(out).length + ' ids written.');
