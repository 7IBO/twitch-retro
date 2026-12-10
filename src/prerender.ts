/**
 * Entry of the server build that vite.config.ts runs after the site's build:
 * renders a page with an address to HTML, so the text is in the page before
 * any JavaScript runs (search engines, link previews). The browser then
 * mounts the app over it (src/main.ts).
 */
import { render } from 'svelte/server';
import App from './App.svelte';
import { i18n, type Lang } from './lib/i18n/index.svelte';
import { app } from './lib/state.svelte';
import type { PageId } from './lib/pages';

export function renderPage(page: PageId, lang: Lang): string {
  i18n.lang = lang;
  app.booting = false;
  return render(App, { props: { page } }).body;
}
