import '@fontsource-variable/inter';
import '@fontsource/jetbrains-mono/400.css';
import './style.css';
import { mount } from 'svelte';
import App from './App.svelte';
import { pageAt, pathOf } from './lib/pages';
import { savedLang } from './lib/i18n/index.svelte';
import { app } from './lib/state.svelte';

const here = pageAt(location.pathname);
// The legal pages were #/legal and #/privacy (and their French paths) before they had addresses of their own.
const old = /^#\/(legal|mentions-legales|privacy|confidentialite)\/?$/.exec(location.hash)?.[1];
// Every old link pointed at the French home page: a visitor who picked English gets the English page.
const oldLang = here.page === 'home' && here.lang === 'fr' ? (savedLang() ?? 'fr') : here.lang;
const moved = old ? pathOf(old === 'legal' || old === 'mentions-legales' ? 'legal' : 'privacy', oldLang) + location.search : null;
// Someone who picked English goes back to it from the French home page. Only a choice made on
// this site counts, never the browser's language, so a crawler always gets the page it asked for.
const english = here.page === 'home' && here.lang === 'fr' && savedLang() === 'en' ? pathOf('home', 'en') + location.search + location.hash : null;

if (moved || english) location.replace(moved ?? english!);
else {
  // index.html holds this page prerendered (vite.config.ts): it stays until the app knows its first screen.
  const target = document.getElementById('app')!;
  void app.decided.then(() => {
    target.textContent = '';
    mount(App, { target, props: { page: here.page } });
  });
}
