# SEO

What search engines and link previews read on Twitch Retro, and where it
is written. The shared rules are `socle:seo` (7IBO/socle `code/seo.md`).

## Where each item is written

| Item | Where |
|---|---|
| Pages with an address, title, description | `src/lib/pages.ts` (`PAGES`) |
| Canonical, hreflang (fr, en, x-default), Open Graph, JSON-LD | `src/lib/head.ts`, written into each page's HTML by the `pages` plugin of `vite.config.ts` |
| Prerendered body | `src/prerender.ts`, rendered at build by the same plugin |
| noindex | `public/404.html` only; the retrospective itself lives behind the hash of the home page and is never a separate address |
| Structured data | `WebApplication` on the two home pages (`src/lib/head.ts`) |
| Sitemap | written at build from `PAGES` (`dist/sitemap.xml`), with alternates |
| robots.txt | `public/robots.txt`: the `*` group, then the shared groups of `code/seo.md` (AI training robots welcome, SEO tools and scrapers refused). A `Disallow` added to `*` is copied into the training group |
| Share card (1200 × 630) | `public/og.png`, the same for every page |
| Clean addresses | `vercel.json`: `cleanUrls` serves `/en/privacy` from `en/privacy.html`, `trailingSlash: false` sends `/en/` to `/en` with a 308 |
| Old addresses | `#/legal`, `#/privacy` and their French paths are hashes, which never reach the server: `src/main.ts` replaces them with the new addresses |
| Checks | `tests/seo.test.ts` (titles at most 60 characters, descriptions 160, canonical and alternates on every page, JSON-LD parses, sitemap lists each page once) |

## Addresses

| Page | French | English |
|---|---|---|
| Home (the app) | `/` | `/en` |
| Guide: download your Twitch data | `/telecharger-ses-donnees-twitch` | `/en/download-twitch-data` |
| Legal notice | `/mentions-legales` | `/en/legal-notice` |
| Privacy policy | `/confidentialite` | `/en/privacy` |

The address decides the language. The language a visitor picks is kept,
and only sends them from `/` to `/en`; the browser's language never
redirects, so a crawler gets the page it asked for (settled on 10/12,
Thibault can reopen it). `x-default` is the French page.

A new page is added to `PAGES` and nowhere else: its HTML file, head and
sitemap entry follow. The guide's steps follow Twitch's settings; reread
them, and the date at the bottom of `src/pages/Guide.svelte`, by 10/06/2027.

## Journal

One line per change of an SEO variable: date, variable, before, after.

- 10/12/2026: rendering, client only → prerendered at build. Language,
  one address → `/` and `/en` with hreflang. Legal pages, hashes → real
  addresses. New guide pages. Home title, « Twitch Retro : toutes tes
  années Twitch, depuis ton premier stream » → « Ton bilan Twitch de toutes
  les années · Twitch Retro ». Several variables in one release, against
  the shared rule: the site had no impression yet (`site:` empty on
  10/12), so there is nothing to attribute a change to.
- 29/12/2026: robots.txt, one `*` group → the shared groups added: AI
  training robots welcome with a 10 s delay, SEO tools, Chinese engines
  and scrapers refused.
