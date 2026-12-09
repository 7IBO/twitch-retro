/**
 * Writes the demo exports, one per language of the site, in the same files
 * and columns as a real Twitch data export, from a fixed seed so every run
 * gives the same bytes. Channels and categories are real and public; the
 * viewer, the hours and the messages are written here, and nothing comes
 * from anyone's export. Channel ids come from channels.json (written by
 * ids.ts); without it the parser groups channels by login.
 * Run with `bun scripts/demo/generate.ts`.
 */
import { zipSync, strToU8 } from 'fflate';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PERSONAS, type Persona } from './personas';

const DAY = 86400000;
const IDS_FILE = new URL('./channels.json', import.meta.url);
const IDS: Record<string, string> = existsSync(IDS_FILE) ? JSON.parse(readFileSync(IDS_FILE, 'utf8')) : {};
const END = Date.UTC(2026, 10, 30, 12, 0, 0);

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pad = (x: number) => String(x).padStart(2, '0');
const iso = (ms: number) => {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
};
// The export's "time" is US Pacific; a fixed eight hours is close enough here.
const pacific = (ms: number) => iso(ms - 8 * 3600000);
const cell = (v: string | number) => {
  const s = String(v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
const csv = (head: string[], rows: (string | number)[][]) => [head.join(','), ...rows.map((r) => r.map(cell).join(','))].join('\n') + '\n';

export function build(p: Persona) {
  const r = rng(p.seed);
  const pick = <T,>(a: readonly T[]) => a[Math.floor(r() * a.length)];
  const between = (a: number, b: number) => a + r() * (b - a);

  // Channels this persona watches, each with the years it was in favour.
  const channels = p.watches.map((c, i) => ({
    ...c,
    id: IDS[c.login] ?? '',
    weight: 1 / Math.pow(i + 1, 0.9),
  }));

  const watched: (string | number)[][] = [];
  const plays: (string | number)[][] = [];
  const chat: (string | number)[][] = [];
  const follow: (string | number)[][] = [];
  const unfollow: (string | number)[][] = [];
  const ads: (string | number)[][] = [];
  const bits: (string | number)[][] = [];
  const followed = new Set<string>();
  const seenCh = new Map<string, number>();

  const start = Date.UTC(2019, 0, 1);
  for (let d = start; d < END; d += DAY) {
    const y = new Date(d).getUTCFullYear();
    const rate = p.activity[y] ?? 0;
    if (r() > rate) continue;
    const pool = channels.filter((c) => y >= c.from && y <= (c.to ?? 2026));
    if (!pool.length) continue;
    // Now and then a marathon (a charity event, several tabs open at once): those days pass 24 h.
    const marathon = r() < 0.007;
    const sessions = marathon ? 5 + Math.floor(r() * 3) : 1 + Math.floor(r() * 3);
    for (let s = 0; s < sessions; s++) {
      const total = pool.reduce((a, c) => a + c.weight, 0);
      let x = r() * total;
      const c = pool.find((ch) => (x -= ch.weight) <= 0) ?? pool[0];
      const game = pick(c.games);
      const hour = pick(p.hours);
      const t = d + hour * 3600000 + Math.floor(r() * 3600000);
      const vod = r() < 0.12;
      const minutes = Math.round(marathon ? between(200, 330) : between(25, vod ? 120 : 260));
      const platform = r() < p.mobile ? pick(['android', 'ios'] as const) : r() < 0.08 ? 'tv' : 'web';
      const vodId = vod ? String(2000000000 + Math.floor(r() * 99999999)) : '';
      watched.push([iso(d).slice(0, 10), c.id, c.login, game, minutes, vod ? 'vod' : 'live', platform, vodId, p.login]);
      plays.push([pacific(t), iso(t), c.login, c.id, game, p.login, vod ? 'vod' : 'live', vodId ? 'v' + vodId : '', vod ? 'f' : 't']);
      if (r() < 0.25) {
        const ct = t + Math.floor(r() * minutes * 60000);
        plays.push([pacific(ct), iso(ct), c.login, c.id, game, p.login, 'clip', '', 'f']);
      }
      seenCh.set(c.login, (seenCh.get(c.login) ?? 0) + 1);
      if (!followed.has(c.login) && seenCh.get(c.login)! >= 3 && r() < 0.6) {
        followed.add(c.login);
        follow.push([pacific(t), iso(t), c.login, c.id, game]);
      }
      if (!vod && r() < p.chatty) {
        const n = 1 + Math.floor(r() * 6);
        for (let k = 0; k < n; k++) {
          const mt = t + Math.floor(r() * minutes * 60000);
          let body = pick(p.lines);
          let tags = '';
          if (r() < 0.35) {
            const e = pick(EMOTES);
            const at = Array.from(body).length + 1;
            body = body + ' ' + e.name;
            if (y >= 2023) tags = `emotes=${e.id}:${at}-${at + e.name.length - 1}`;
          }
          if (y >= 2023 && c.subbed) tags += (tags ? ';' : '') + `badge-info=subscriber/${Math.min(60, (y - c.from + 1) * 12)};badges=subscriber/12`;
          chat.push([pacific(mt), iso(mt), c.login, body, tags]);
        }
      }
      if (!vod && r() < 0.5) ads.push([pacific(t + 60000), iso(t + 60000), c.login, c.id]);
      if (!vod && r() < p.cheer) bits.push([pacific(t), iso(t), c.login, c.id, pick([100, 100, 250, 500, 1000, 5000])]);
    }
  }
  // A few channels dropped over the years.
  for (const c of channels.filter((ch) => ch.to && followed.has(ch.login))) {
    const t = Date.UTC(c.to! + 1, 2, 10, 20);
    unfollow.push([pacific(t), iso(t), c.login, c.id, c.games[0]]);
  }

  // Subscriptions: monthly periods on the channels marked as subbed.
  const subs: (string | number)[][] = [];
  for (const c of channels.filter((ch) => ch.subbed)) {
    let t = Date.UTC(c.from, Math.floor(r() * 6), 5);
    const last = Math.min(END, Date.UTC((c.to ?? 2026) + 1, 0, 1));
    while (t < last) {
      const kind = r();
      const paid = kind < 0.7, gift = kind >= 0.7 && kind < 0.82, prime = kind >= 0.82;
      subs.push([c.login, iso(t), iso(t + 30 * DAY), paid ? 't' : 'f', gift ? 't' : 'f', prime ? 't' : 'f']);
      t += 30 * DAY;
    }
  }

  // A few streams of their own, and a VOD for each.
  const broadcast: (string | number)[][] = [];
  const vods: (string | number)[][] = [];
  let vodN = 0;
  for (let d = Date.UTC(p.streams.from, 0, 1); d < Date.UTC(p.streams.to + 1, 0, 1); d += DAY) {
    if (r() > p.streams.rate) continue;
    const game = pick(p.streams.games);
    const t = d + p.streams.hour * 3600000;
    const minutes = Math.round(between(60, 200));
    broadcast.push([pacific(t), iso(t), game, minutes]);
    vods.push([String(1900000000 + p.idBase + vodN++), game, pacific(t), iso(t), pick(p.streams.titles), minutes * 60]);
  }

  const ownId = String(p.idBase);
  const files: Record<string, Uint8Array> = {
    'request/metadata.json': strToU8(JSON.stringify({ Username: p.login, UserID: ownId, StartTime: '2019-01-01T00:00:00Z', EndTime: new Date(END).toISOString() })),
    'request/account/info/login_rename.csv': strToU8(csv(['time', 'time_utc', 'old_login', 'new_login'], [])),
    'request/site_history/minute_watched.csv': strToU8(csv(['day', 'channel_id', 'channel_name', 'game_name', 'minutes_watched_unadjusted', 'content_mode', 'platform', 'vod_id', 'user_login'], watched)),
    'request/site_history/video_play.csv': strToU8(csv(['time', 'time_utc', 'channel', 'channel_id', 'game', 'login', 'content_mode', 'vod_id', 'live'], plays)),
    'request/site_history/chat_messages.csv': strToU8(csv(['time', 'time_utc', 'channel', 'body', 'filtered_tags'], chat)),
    'request/site_history/minute_broadcast.csv': strToU8(csv(['time', 'time_utc', 'game', 'minutes_broadcast'], broadcast)),
    'request/community/follows/follow.csv': strToU8(csv(['time', 'time_utc', 'channel', 'channel_id', 'channel_game'], follow)),
    'request/community/follows/unfollow.csv': strToU8(csv(['time', 'time_utc', 'channel', 'channel_id', 'channel_game'], unfollow)),
    'request/community/follows/follow_game.csv': strToU8(csv(['time', 'time_utc', 'game'], p.streams.games.slice(0, 2).map((g, i) => [pacific(Date.UTC(2019 + i, 3, 2)), iso(Date.UTC(2019 + i, 3, 2)), g]))),
    'request/commerce/subs/subscriptions.csv': strToU8(csv(['channel_login', 'access_start', 'access_end', 'is_paid', 'is_gift', 'is_prime_sub'], subs)),
    'request/commerce/bits/bits_cheered.csv': strToU8(csv(['time', 'time_utc', 'channel_login', 'channel_id', 'used_total'], bits)),
    'request/vod/vod_create.csv': strToU8(csv(['vod_id', 'game', 'time', 'time_utc', 'title', 'video_duration'], vods)),
    'request/ads/video_ad_impression.csv': strToU8(csv(['time', 'time_utc', 'channel', 'channel_id'], ads)),
    [`request/users/user/${ownId}.json`]: strToU8(JSON.stringify({ displayname: p.display })),
  };
  // What the landing page shows before the demo is opened.
  const perYear = new Map<number, number>();
  const perCh = new Map<string, number>();
  for (const w of watched) {
    const y = +String(w[0]).slice(0, 4);
    perYear.set(y, (perYear.get(y) ?? 0) + +w[4]);
    perCh.set(String(w[2]), (perCh.get(String(w[2])) ?? 0) + +w[4]);
  }
  const preview = {
    hours: Math.round([...perYear.values()].reduce((a, b) => a + b, 0) / 60),
    years: [...perYear].sort((a, b) => a[0] - b[0]).map(([y, m]) => ({ y, h: Math.round(m / 60) })),
    top: [...perCh].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([login, m]) => ({ login, id: IDS[login] ?? '', h: Math.round(m / 60) })),
  };
  // A fixed date in every entry, so the same seed always writes the same bytes.
  return { zip: zipSync(files, { level: 9, mtime: new Date(Date.UTC(2026, 11, 1)) }), preview };
}

// Global emotes with their public ids: the same for every Twitch user.
const EMOTES = [
  { id: '25', name: 'Kappa' },
  { id: '425618', name: 'LUL' },
  { id: '305954156', name: 'PogChamp' },
  { id: '354', name: '4Head' },
  { id: '58765', name: 'NotLikeThis' },
  { id: '41', name: 'Kreygasm' },
];

if (import.meta.main) {
  const out = process.argv[2] ?? 'public/demo';
  mkdirSync(out, { recursive: true });
  const previews: Record<string, unknown> = {};
  for (const p of PERSONAS) {
    const { zip, preview } = build(p);
    writeFileSync(join(out, p.lang + '.zip'), zip);
    previews[p.lang] = preview;
    console.log(p.lang, (zip.length / 1024).toFixed(0) + ' KB', preview.hours + ' h');
  }
  writeFileSync(
    'src/lib/demo-preview.ts',
    '// Written by scripts/demo/generate.ts: the figures of the demo exports, for the landing page.\nexport const DEMO_PREVIEW = ' +
      JSON.stringify(previews, null, 2) +
      ' as const;\n',
  );
}
