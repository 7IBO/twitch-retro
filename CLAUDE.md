# Twitch Retro

An all-time Twitch retrospective built from the data export a user requests
from Twitch (Settings, Security and Privacy, "Download your data"). The zip is
read in the browser: hours, streamers, categories, calendar, chat and emotes,
follows, subs and ads, the user's own channel, and shareable PNG cards. French
and English.

This file and `docs/` hold what is needed to work on the app. The shared
rules come with the common kit, a plugin of Thibault's Claude account
(`socle:rules`, `socle:traps`); what is Twitch Retro's own in them (what
waits for Thibault, keys, CI, its gaps) is the memo `docs/regles.md`.
Everything in the repository is in English, but the French texts of
`src/lib/i18n/fr.ts`.

## Rules that are not discussed

1. **No credit to Claude or Anthropic** anywhere: no `Co-Authored-By`, no
   `Claude-Session`, no "Generated with", no session link, no "Requested by"
   block, in commits, PRs, GitHub comments, branch names. Never a `claude/`
   branch. A PR body is read again right after it is created. Enforced by
   `.githooks/commit-msg` and the CI (`scripts/commit-message.ts`).
2. **No secret in the repository or in memory.** Write a key's name and where
   it lives, never its value.
3. **Nothing irreversible without Thibault's word**: a change to
   production, but for a merge under his standing go (CI green, two
   reviews answered: `docs/regles.md`, « What waits for Thibault »), a
   spending, a public release, deleting data, a write that changes or
   erases stored data, accounts and keys, anything sent outside the
   project. Three gestures leave without his word once two independent
   reviews are answered, and he is told right after (his rule of
   29/12/2026): a legal text, an email to the users, rows added to a
   database that change nothing stored and can be taken out.
4. **Privacy is the product.** The export holds IPs, cities, devices, page
   views, an email and a phone number. They are never read, shown or sent
   (see "Privacy" below). A change that reads a new file or column says so in
   its PR and in `README.md`.
5. **Claude decides alone whatever can be undone, and moves on** (Thibault's
   instruction of 1/12/2026, for every thread, repository and Claude
   project). Each choice is questioned before it is coded, then Claude
   settles it, writes it where it lives ("settled on DD/MM, Thibault can
   reopen it") and carries on, with no decision card and no question. A
   thread never stops on a choice it can undo: it takes the best option,
   checks it (code, probes, browser, a review agent) and delivers. Only the
   irreversible waits for Thibault's written word: production
   (but for the standing go and the three gestures of rule 3), deleting
   data for good or in bulk, a write that changes or erases stored data,
   anything else sent outside the project, a spending, a publication,
   accounts and keys. That wait is a Linear ticket with his label, one
   sentence and a date.

## Stack and commands

- Svelte 5 (runes), Vite 8, TypeScript, no framework router (hash routes in
  `src/lib/state.svelte.ts`, prerendered pages in `src/lib/pages.ts`).
- `fflate` unzips in a Web Worker (`src/lib/worker.ts`, inlined at build).
- Two serverless functions for Vercel in `api/`, sharing code with the Vite
  dev and preview servers through `vite.config.ts`:
  - `api/enrich.ts` (`server/enrich.ts`): avatars, current logins, box art by
    id, VOD titles, chat badges, emotes from Twitch, 7TV, BTTV and FFZ.
  - `api/img.ts` (`server/img.ts`): image relay for the share card only
    (BTTV's CDN has no CORS header). Raster images only, never SVG, sent
    with `nosniff` and a sandbox CSP.
- Fonts are self-hosted (`@fontsource`), no third-party script.

```sh
npm install
npm run dev        # Vite dev server, /api/* served by vite.config.ts
npm run check      # svelte-check (types)
npm run build      # check + production build in dist/
npm run preview    # serves dist/ with /api/*
npm run check:all  # dashes, copy, ids, script tests (needs Bun)
```

Environment: `TWITCH_CLIENT_ID` and `TWITCH_CLIENT_SECRET` (a Twitch app,
client credentials flow). Locally in `.env.local` (ignored by git), in
production in the Vercel project settings. Without them the site still works,
without avatars, Twitch emotes or box art looked up by id.

## Privacy

- Only these files of the zip are decompressed: `metadata.json`,
  `login_rename.csv`, `minute_watched.csv`, `video_play.csv`,
  `chat_messages.csv`, `minute_broadcast.csv`, the follow files,
  `subscriptions.csv`, `bits_cheered.csv`, `vod_create.csv`,
  `video_ad_impression.csv` (date and channel of each ad) and
  `users/user/<id>.json`, of which only `displayname` is read with a pattern.
- In those files only the needed columns are sliced (`src/lib/csv.ts`): IP,
  city, region, ASN, device, browser never become strings. In
  `chat_messages.csv`, `filtered_tags` is read for emotes, badges, subscriber
  tenure and the login replied to only.
- What leaves the browser: to `/api/enrich`, the ids of the channels watched,
  followed or chatted in, game names and watched VOD ids (no times, counts
  or messages); image URLs to the public CDNs and, for the share card only,
  to `/api/img`. These ids are part of the user's history, so the landing
  page says so, and its toggle "Load avatars, box art and emotes" (the
  `offline` flag in `src/lib/state.svelte.ts`) turns all of it off. The zip
  itself never leaves the browser. The landing page's preview sends only
  the public ids of the demo's three top channels, unless images are off.
- The demo (`app.loadDemo`, `?demo` in the hash) loads `public/demo/<lang>.zip`
  through the same worker, following the site's language. The viewer is
  made up, the channels and games are real. Its invented VOD ids are never
  sent to `/api/enrich`, and it is never stored. After a change to the
  personas or the parser: `bun scripts/demo/generate.ts` (the tests check
  the archives match the script), and `bun scripts/demo/ids.ts` first when
  a channel is added.
- Storage: the zip can be kept in IndexedDB for 30 days (checked by default,
  deleted by "Change export"); preferences in `localStorage`. Nothing on a
  server. `/api/enrich` keeps an in-process cache of Twitch's public answers.
- `server/limit.ts` caps each visitor at 40 calls a minute to `/api/enrich`
  and 120 to `/api/img`, and at 500 Twitch calls and 3,000 emote provider
  calls a minute caused through enrich (the heaviest real first visit costs
  about 430 and 2,500, `tests/limit.test.ts`); each instance makes at most
  700 Twitch calls a minute, and `server/enrich.ts` stops optional calls
  (search, emotes, channel badges) when Twitch says fewer than 150 points
  are left in the app's bucket. A visitor is an HMAC of its address (its
  /64 for IPv6) with a key drawn at start, kept in memory about a minute
  (the privacy policy says so). A skipped or failed call is never cached.
  Vercel's firewall rate limit is billed per request, so it is not used
  (settled on 9/12, Thibault can reopen it).

## Data quirks of the Twitch export

- `time` columns are US Pacific time; `time_utc` is sometimes empty.
- Channels are grouped by `channel_id`; a login seen fewer than three times
  or on less than 1 % of a channel's rows is noise, not a former name.
- `follow.csv` repeats follows of a channel already followed (1 672 for one
  channel in the sample): only changes of state count.
- Cells starting with `@ + - =` are prefixed with `'` (spreadsheet guard).
- The same VOD appears as `v123` and `123`.
- Minutes are counted per device and per tab: days over 24 h are real.
- Box art by name only exists for old categories; recent ones need the
  game id from the API. A renamed category (CS:GO) keeps its art under its
  old name.
- Chat tags (emote ids, badges, replies) exist only for messages since 2023.

## Code map

| Path | What |
|---|---|
| `src/lib/worker.ts` | Unzip, CSV reading, channel registry and renames, all extraction |
| `src/lib/stats.ts` | Period filters, per-channel index, timelines, details |
| `src/lib/state.svelte.ts` | App state, routes, year and month filters, enrichment, storage |
| `src/lib/words.ts` | Emote matching (tags, channel sets, globals) and word cloud |
| `src/lib/card.ts` | Share card drawn on a canvas |
| `src/lib/i18n/` | `t()`: the English text is the key, `fr.ts` holds French |
| `src/pages/`, `src/components/` | One file per page, small shared components |
| `server/`, `api/` | Enrichment, image relay, `server/guard.ts` (403 for pages of other sites) and `server/limit.ts` (429 past a per-visitor limit) |
| `src/lib/site.ts` | Site name, host and public contact |
| `src/lib/pages.ts`, `src/lib/head.ts` | Pages with an address, their head and the sitemap |
| `scripts/demo/` | Demo exports: `personas.ts` (one viewer per language, real channels), `generate.ts` (seeded, writes `public/demo/<lang>.zip` and `src/lib/demo-preview.ts`), `ids.ts` (channel ids into `channels.json`, needs the Twitch keys) |
| `tests/` | Bun tests of the CSV reader, the demo exports and the API (guards, relay, failing upstream) |
| `docs/screenshots/` | README screenshots, taken in English from the live demo at 1280 px |
| `scripts/` | Copied checks: attribution, dashes, copy, ids |

## Conventions

- Code, comments, docs and commits are in English. Every visible text is
  written in English in the code, through `t('…')`, and translated in
  `src/lib/i18n/fr.ts` in the same PR; `plural(n, one, many)` translates both
  words. `npm run check:copy` reads every file of `src/`.
- Durations through `dur()`, numbers through `n()`, percentages through
  `pc()`: they follow the language.
- Filters (year, month) update the page in place; only a page change fades
  in and returns to the top.
- Design: graphite surfaces, one violet accent `#a970ff`, Inter and
  JetBrains Mono (`docs/design.md`).
- No Linear issue id in code, comments or docs (`npm run check:ids`).

## Routes

- Pages with an address, one per language (`src/lib/pages.ts`): the home
  page with the app (`/`, `/en`), the guide to download one's data, the
  legal notice and the privacy policy. The address decides the language.
  They are prerendered at build into their own HTML file (`src/prerender.ts`
  and the `pages` plugin of `vite.config.ts`), and `src/main.ts` mounts the
  app over that HTML once it knows the first screen. Code that runs when a
  module loads must not need a browser answer: the prerender stubs only
  `location`, `history`, `addEventListener` and `document`.
- Inside the home page, hash routes in English (`#/calendar`, `#/support`,
  `#/channel`, `#/share`); the French paths of the first version still open
  the same pages. The old `#/legal` and `#/privacy` are sent to the new
  addresses.
- SEO: `docs/seo.md` (titles, hreflang, sitemap written at build, journal).
  `public/` holds `og.png`, `robots.txt`, `site.webmanifest`, `404.html`.

## Git and pull requests

- Commit identity: `Thibault <71017357+7IBO@users.noreply.github.com>`.
- One branch per Linear issue (project "Twitch Retro", team THI), named by
  its `gitBranchName`. Conventional Commits in English.
- PR in draft from the first push, template in
  `.github/pull_request_template.md`, reviewers in `.claude/agents/`, marked
  ready once. CI runs on ready PRs only, in one job.
- Details: `docs/regles.md` and `socle:rules`.

## Deployment

- Vercel project `twitch-retro` (team 7ibo), linked to this repository:
  every push to `main` deploys production (when a merge may go: rule 3),
  previews are off (project setting), functions in `cdg1`. Domain `twitchretro.7ibo.dev` (CNAME to
  Vercel).
- `TWITCH_CLIENT_ID` and `TWITCH_CLIENT_SECRET` live in the Vercel project,
  set by Thibault.
- Legal notice (`/mentions-legales`) and privacy policy
  (`/confidentialite`) in `src/pages/Legal.svelte`: the publisher is
  Thibault's EI, like every app (rule of 24/11);
  public contact `hello@7ibo.dev` (`src/lib/site.ts`). A change in what is read or sent updates
  the privacy policy in the same PR. The policy's text does not make that
  PR wait for his word: it merges under rule 3, and he is told right after.
- After each deploy, the site is checked at 390 and 1280 px.
