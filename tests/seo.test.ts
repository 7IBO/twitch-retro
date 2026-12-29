import { describe, expect, test } from 'bun:test';
import { LANGS, PAGES, pageAt, pathOf, type PageId } from '../src/lib/pages';
import { headFor, sitemap } from '../src/lib/head';

const ids = Object.keys(PAGES) as PageId[];

describe('pages with an address', () => {
  test('each address opens its own page and language', () => {
    for (const page of ids) for (const lang of LANGS) expect(pageAt(pathOf(page, lang))).toEqual({ page, lang });
    expect(pageAt('/en/')).toEqual({ page: 'home', lang: 'en' });
    expect(pageAt('/index.html')).toEqual({ page: 'home', lang: 'fr' });
  });

  test('titles and descriptions fit a result line, and none is used twice', () => {
    const all = ids.flatMap((p) => LANGS.map((l) => PAGES[p][l]));
    for (const m of all) {
      expect(m.title.length).toBeLessThanOrEqual(60);
      expect(m.description.length).toBeLessThanOrEqual(160);
    }
    expect(new Set(all.map((m) => m.title)).size).toBe(all.length);
    expect(new Set(all.map((m) => m.path)).size).toBe(all.length);
  });

  test('every page names itself canonical and lists both languages and x-default', () => {
    for (const page of ids)
      for (const lang of LANGS) {
        const head = headFor(page, lang);
        expect(head).toContain(`<link rel="canonical" href="https://twitchretro.7ibo.dev${pathOf(page, lang)}" />`);
        for (const l of LANGS) expect(head).toContain(`hreflang="${l}" href="https://twitchretro.7ibo.dev${pathOf(page, l)}"`);
        expect(head).toContain(`hreflang="x-default" href="https://twitchretro.7ibo.dev${pathOf(page, 'fr')}"`);
      }
  });

  test('the JSON-LD of the home page parses', () => {
    for (const lang of LANGS) {
      const json = /<script type="application\/ld\+json">(.*?)<\/script>/.exec(headFor('home', lang))?.[1];
      expect(JSON.parse(json!)['@type']).toBe('WebApplication');
    }
  });

  test('the sitemap lists each page once', () => {
    const locs = [...sitemap().matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    expect(locs.length).toBe(ids.length * LANGS.length);
    expect(new Set(locs).size).toBe(locs.length);
  });

  // A robot named in a group of its own ignores the `*` group.
  test('robots.txt keeps the API closed to the robots it names and welcomes', async () => {
    const txt = await Bun.file('public/robots.txt').text();
    const rules = (group: string) => group.split('\n').filter((l) => l.startsWith('Disallow:'));
    const groupOf = (agent: string) => txt.split('\n\n').find((g) => g.split('\n').includes(`User-agent: ${agent}`))!;
    expect(rules(groupOf('*'))).toEqual(['Disallow: /api/']);
    expect(rules(groupOf('ClaudeBot'))).toEqual(rules(groupOf('*')));
    expect(rules(groupOf('AhrefsBot'))).toEqual(['Disallow: /']);
    expect(txt).toContain('Sitemap: https://twitchretro.7ibo.dev/sitemap.xml');
  });
});
