/**
 * What a search engine and a link preview read in the head of each page with
 * an address (src/lib/pages.ts): title, description, canonical, the
 * alternate in the other language, Open Graph, and the JSON-LD of the app on
 * the home page. Written into the HTML at build by vite.config.ts, also by
 * the dev server, and checked by tests/seo.test.ts.
 */
import { LANGS, PAGES, urlOf, type PageId } from './pages';
import type { Lang } from './i18n/index.svelte';
import { SITE } from './site';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const LOCALE: Record<Lang, string> = { fr: 'fr_FR', en: 'en_GB' };

export function headFor(page: PageId, lang: Lang): string {
  const m = PAGES[page][lang];
  const other = LANGS.find((l) => l !== lang)!;
  const tags = [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
    `<link rel="canonical" href="${urlOf(page, lang)}" />`,
    ...LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${urlOf(page, l)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${urlOf(page, 'fr')}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE.name}" />`,
    `<meta property="og:url" content="${urlOf(page, lang)}" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:image" content="https://${SITE.host}/og.png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:locale" content="${LOCALE[lang]}" />`,
    `<meta property="og:locale:alternate" content="${LOCALE[other]}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ];
  if (page === 'home')
    tags.push(
      `<script type="application/ld+json">${JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: SITE.name,
        url: urlOf('home', lang),
        applicationCategory: 'EntertainmentApplication',
        operatingSystem: 'Any',
        inLanguage: lang,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
        description: m.description,
      }).replace(/</g, '\\u003c')}</script>`,
    );
  return tags.join('\n    ');
}

/** The sitemap: every page with an address, each with its alternates. */
export function sitemap(): string {
  const urls = (Object.keys(PAGES) as PageId[]).flatMap((page) =>
    LANGS.map(
      (lang) =>
        `  <url>\n    <loc>${urlOf(page, lang)}</loc>\n` +
        [...LANGS.map((l) => [l, urlOf(page, l)]), ['x-default', urlOf(page, 'fr')]]
          .map(([hl, href]) => `    <xhtml:link rel="alternate" hreflang="${hl}" href="${href}"/>\n`)
          .join('') +
        '  </url>',
    ),
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
}
