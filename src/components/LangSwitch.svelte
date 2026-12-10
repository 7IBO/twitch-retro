<script lang="ts">
  import { i18n, type Lang } from '../lib/i18n/index.svelte';
  import { app } from '../lib/state.svelte';
  import { pathOf, type PageId } from '../lib/pages';
  import { slide } from '../lib/slide';

  let { page = 'home' }: { page?: PageId } = $props();

  // Each language has its own address, so the switch is a link a crawler can follow.
  // With an export open or being read, following it would reload the page and drop the export:
  // the language changes in place and the address is rewritten instead.
  function pick(e: MouseEvent, l: Lang) {
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (l === i18n.lang) return e.preventDefault();
    i18n.set(l);
    if (!app.data && !app.loading && !app.booting) return;
    e.preventDefault();
    history.replaceState(null, '', pathOf('home', l) + location.hash);
  }
</script>

<div class="seg lang-switch" role="group" aria-label="Langue / Language" use:slide>
  <a class:on={i18n.lang === 'fr'} href={pathOf(page, 'fr')} hreflang="fr" lang="fr" aria-current={i18n.lang === 'fr' ? 'page' : undefined} onclick={(e) => pick(e, 'fr')}>FR</a>
  <a class:on={i18n.lang === 'en'} href={pathOf(page, 'en')} hreflang="en" lang="en" aria-current={i18n.lang === 'en' ? 'page' : undefined} onclick={(e) => pick(e, 'en')}>EN</a>
</div>
