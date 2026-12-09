<script lang="ts">
  /** Menu of the made-up streamers: a button that opens a list, Escape or a click outside closes it. */
  import { app } from '../lib/state.svelte';
  import { DEMOS } from '../lib/demo';
  import { t } from '../lib/i18n/index.svelte';
  import { ChevronDown, Check } from '@lucide/svelte';

  let open = $state(false);
  let root: HTMLDivElement | undefined = $state();
  const current = $derived(DEMOS.find((d) => d.login === app.demo) ?? DEMOS[0]);
  function hue(s: string) {
    let x = 0;
    for (let i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) >>> 0;
    return x % 360;
  }
  function pick(login: string) {
    open = false;
    if (login !== app.demo) void app.loadDemo(login);
  }
</script>

<svelte:window
  onclick={(e) => open && root && !root.contains(e.target as Node) && (open = false)}
  onkeydown={(e) => e.key === 'Escape' && (open = false)}
/>

<div class="demo-picker" bind:this={root}>
  <button class="demo-current" aria-haspopup="menu" aria-expanded={open} onclick={() => (open = !open)}>
    <span class="avatar initials" style:--s="28px" style:--h={hue(current.login)} aria-hidden="true">{current.display[0]}</span>
    <span class="demo-name">{current.display}</span>
    <span class="demo-blurb">{t(current.blurb)}</span>
    <ChevronDown size={16} strokeWidth={1.5} />
  </button>
  {#if open}
    <ul class="demo-menu" role="menu" aria-label={t('Demo streamer')}>
      {#each DEMOS as d (d.login)}
        <li role="none">
          <button role="menuitemradio" aria-checked={d.login === current.login} onclick={() => pick(d.login)}>
            <span class="avatar initials" style:--s="28px" style:--h={hue(d.login)} aria-hidden="true">{d.display[0]}</span>
            <span class="demo-item"><span>{d.display}</span><small>{t(d.blurb)}</small></span>
            {#if d.login === current.login}<Check size={16} strokeWidth={1.5} />{/if}
          </button>
        </li>
      {/each}
    </ul>
  {/if}
</div>
