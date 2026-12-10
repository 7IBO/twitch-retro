import { build, defineConfig, loadEnv, type Plugin } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { headFor, sitemap } from './src/lib/head';
import { LANGS, PAGES, pageAt, type PageId } from './src/lib/pages';
import { enrich, TwitchUnavailable } from './server/enrich';
import { relayImage } from './server/img';

// Strict CSP on the built site: code from the site only. The only network
// calls are images from public CDNs (box art, avatars, emotes) and our own
// /api/enrich endpoint.
const IMG_HOSTS = [
  'https://static-cdn.jtvnw.net',
  'https://cdn.7tv.app',
  'https://cdn.betterttv.net',
  'https://cdn.frankerfacez.com',
];
const CSP = [
  "default-src 'self'",
  `img-src 'self' data: blob: ${IMG_HOSTS.join(' ')}`,
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self'",
  "font-src 'self' data:",
  "worker-src 'self' blob:",
  "connect-src 'self'",
  "form-action 'none'",
  "base-uri 'none'",
].join('; ');

const csp = (): Plugin => ({
  name: 'csp',
  apply: 'build',
  transformIndexHtml: (html) =>
    html.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`),
});

// The fonts are only requested once the CSS is parsed, so after a hard reload
// the page first paints in the fallback font. Preloading the two Latin files
// every page uses starts them with the HTML.
const PRELOAD_FONTS = [/\/inter-latin-wght-normal-[\w-]+\.woff2$/, /\/jetbrains-mono-latin-400-normal-[\w-]+\.woff2$/];

const preloadFonts = (): Plugin => ({
  name: 'preload-fonts',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: (html, ctx) => {
      const files = Object.keys(ctx.bundle ?? {}).map((f) => `/${f}`);
      const links = PRELOAD_FONTS.map((re) => files.find((f) => re.test(f)))
        .filter((f): f is string => !!f)
        .map((href) => `<link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin />`);
      if (links.length !== PRELOAD_FONTS.length) throw new Error('preload-fonts: a font file is missing from the bundle');
      return html.replace('<meta name="theme-color" content="#141415" />', `<meta name="theme-color" content="#141415" />\n    ${links.join('\n    ')}`);
    },
  },
});

/**
 * Each page with an address (src/lib/pages.ts) gets its own head, and at
 * build its own HTML file with the page already rendered, so search engines
 * and link previews read the text without running the app. /en/privacy is
 * written to en/privacy.html: vercel.json's cleanUrls serves it without the
 * extension. The sitemap is written from the same list.
 */
const pageFile = (page: PageId, lang: 'fr' | 'en') => (PAGES[page][lang].path === '/' ? 'index.html' : PAGES[page][lang].path.slice(1) + '.html');

const fill = (html: string, page: PageId, lang: 'fr' | 'en', body = '') =>
  html
    .replace('<html lang="fr">', `<html lang="${lang}">`)
    .replace('<!--head-->', headFor(page, lang))
    .replace('<!--body-->', body);

const pages = (): Plugin => {
  let outDir = '';
  return {
    name: 'pages',
    configResolved: (c) => void (outDir = resolve(c.root, c.build.outDir)),
    // The dev server answers every address with index.html: give it the head of the page asked for.
    transformIndexHtml: {
      order: 'pre',
      handler: (html, ctx) => {
        if (!ctx.server) return html;
        const { page, lang } = pageAt(new URL(ctx.originalUrl ?? '/', 'http://x').pathname);
        return fill(html, page, lang);
      },
    },
    // vite preview, like Vercel's cleanUrls: /en/privacy answers with en/privacy.html.
    configurePreviewServer: (s) =>
      void s.middlewares.use((req, _res, next) => {
        const path = (req.url ?? '/').split('?')[0].replace(/\/+$/, '');
        if (path && !path.includes('.') && existsSync(resolve(outDir, path.slice(1) + '.html'))) req.url = path + '.html' + (req.url ?? '').slice(path.length);
        next();
      }),
    async closeBundle() {
      // closeBundle also runs after a failed build: leave its error alone.
      if (!outDir || !existsSync(resolve(outDir, 'index.html'))) return;
      const ssrDir = resolve('node_modules/.prerender');
      await build({
        configFile: false,
        logLevel: 'warn',
        plugins: [svelte()],
        worker: { format: 'es' },
        ssr: { noExternal: true },
        build: { ssr: 'src/prerender.ts', outDir: ssrDir, emptyOutDir: true, rollupOptions: { output: { entryFileNames: 'prerender.mjs' } } },
      });
      // The app reads a few browser globals when its modules load; a page with an address needs none of their answers.
      const g = globalThis as Record<string, unknown>;
      const stubs: Record<string, unknown> = { location: { pathname: '/', hash: '', search: '' }, history: { replaceState() {} }, addEventListener: () => {}, document: { documentElement: {} } };
      const added = Object.keys(stubs).filter((k) => !(k in g));
      for (const k of added) g[k] = stubs[k];
      const { renderPage } = await import(pathToFileURL(resolve(ssrDir, 'prerender.mjs')).href);
      const template = readFileSync(resolve(outDir, 'index.html'), 'utf8');
      for (const page of Object.keys(PAGES) as PageId[])
        for (const lang of LANGS) {
          const file = resolve(outDir, pageFile(page, lang));
          mkdirSync(dirname(file), { recursive: true });
          writeFileSync(file, fill(template, page, lang, renderPage(page, lang)));
        }
      writeFileSync(resolve(outDir, 'sitemap.xml'), sitemap());
      for (const k of added) delete g[k];
      rmSync(ssrDir, { recursive: true, force: true });
    },
  };
};

/** Serves /api/enrich in dev and preview, like the Vercel function does in production. */
const api = (env: Record<string, string>): Plugin => {
  const handler = async (req: any, res: any, next: () => void) => {
    if (req.url?.startsWith('/api/img?') && req.method === 'GET') {
      const r = await relayImage(new URL(req.url, 'http://x').searchParams.get('u'));
      res.statusCode = r.status;
      r.headers.forEach((v: string, k: string) => res.setHeader(k, v));
      res.end(Buffer.from(await r.arrayBuffer()));
      return;
    }
    if (req.url !== '/api/enrich' || req.method !== 'POST') return next();
    let body = '';
    for await (const chunk of req) body += chunk;
    try {
      const input = JSON.parse(body);
      if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('not an object');
      const data = await enrich(input, env);
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(data));
    } catch (e) {
      res.statusCode = e instanceof TwitchUnavailable ? 503 : 400;
      res.end(e instanceof TwitchUnavailable ? 'Twitch unavailable' : 'Bad request');
    }
  };
  return {
    name: 'api',
    configureServer: (s) => void s.middlewares.use(handler),
    configurePreviewServer: (s) => void s.middlewares.use(handler),
  };
};

export default defineConfig(({ mode }) => ({
  plugins: [svelte(), pages(), csp(), preloadFonts(), api(loadEnv(mode, process.cwd(), 'TWITCH_'))],
  worker: { format: 'es' },
}));
