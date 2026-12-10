<script lang="ts">
  import { app } from '../lib/state.svelte';
  import { Upload, Lock, Play, ExternalLink } from '@lucide/svelte';
  import { DEMO_PREVIEW } from '../lib/demo-preview';
  import { i18n } from '../lib/i18n/index.svelte';
  import { n } from '../lib/format';
  import { t } from '../lib/i18n/index.svelte';
  import LangSwitch from '../components/LangSwitch.svelte';
  import { pathOf } from '../lib/pages';

  let over = $state(false);
  let input: HTMLInputElement | undefined = $state();

  function pick(f?: File | null) {
    if (f) void app.load(f);
  }
  // The figures of the demo export of the site's language, written by scripts/demo/generate.ts.
  const pv = $derived(DEMO_PREVIEW[i18n.lang]);
  const peak = $derived(Math.max(...pv.years.map((y) => y.h)));
  // Avatars of the three channels shown: their public ids only, and only when images are on.
  let users = $state<Record<string, { avatar: string; displayName: string }>>({});
  $effect(() => {
    const ids = pv.top.map((r) => r.id).filter(Boolean);
    if (app.offline || !ids.length) return;
    void fetch('/api/enrich', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ channels: ids }) })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => j?.users && (users = j.users))
      .catch(() => {});
  });
</script>

<div class="landing">
  <header class="landing-top">
    <div class="brand"><span class="brand-mark" aria-hidden="true"></span>Twitch Retro</div>
    <LangSwitch />
  </header>

  <main class="hero">
    <div class="hero-text">
      <h1>{t('All your Twitch years, since your very first stream')}</h1>
      <p class="lead">{t('Your hours, streamers and chat, year by year, from the data Twitch keeps on you.')}</p>

      <ol class="steps">
        <li>
          <span class="step-n">1</span>
          <div class="step-body">
            <p class="step-title">{t('Request your data from Twitch')}</p>
            <p class="step-text">{t('In Security and Privacy, press “Download your data”. Twitch sends it by e-mail, often after a few days, sometimes weeks.')}</p>
            <div class="step-actions">
              <a class="btn" href="https://www.twitch.tv/settings/security" target="_blank" rel="noopener noreferrer">{t('Open Twitch settings')}<ExternalLink size={14} strokeWidth={1.5} /></a>
              <a class="step-link" href={pathOf('guide', i18n.lang)}>{t('Step by step guide')}</a>
            </div>
          </div>
        </li>
        <li>
          <span class="step-n">2</span>
          <div class="step-body">
            <p class="step-title">{t('Meanwhile, see what it looks like')}</p>
            {#if app.loading && app.demo}
              <div class="demo-busy" aria-live="polite"><span>{t('Opening the demo')}</span><span class="progress" aria-hidden="true"><span></span></span></div>
            {:else}
              <button class="btn primary" onclick={() => app.loadDemo()} disabled={!!app.loading}><Play size={16} strokeWidth={1.5} />{t('See the demo')}</button>
            {/if}
            {#if app.demoError}<p class="error">{app.demoError}</p>{/if}
          </div>
        </li>
        <li>
          <span class="step-n">3</span>
          <div class="step-body">
            <p class="step-title">{t('Got the zip? Drop it here')}</p>
            {#if app.loading && !app.demo}
              <div class="drop busy" aria-live="polite"><span>{t('Reading your export')}</span><span class="progress" aria-hidden="true"><span></span></span></div>
            {:else}
              <button
                class="drop"
                class:over
                onclick={() => input?.click()}
                ondragover={(e) => { e.preventDefault(); over = true; }}
                ondragleave={() => (over = false)}
                ondrop={(e) => { e.preventDefault(); over = false; pick(e.dataTransfer?.files[0]); }}
              >
                <Upload size={18} strokeWidth={1.5} />
                <span><strong>{t('Choose the .zip file')}</strong> {t('or drop it here')}</span>
              </button>
              <input bind:this={input} type="file" accept=".zip,application/zip" hidden onchange={(e) => pick(e.currentTarget.files?.[0])} />
            {/if}
            {#if app.error}<p class="error">{app.error}</p>{/if}
            <label class="toggle">
              <input type="checkbox" checked={!app.offline} onchange={(e) => app.setOffline(!e.currentTarget.checked)} />
              <span>{t('Load avatars, box art and emotes')}</span>
            </label>
            <label class="toggle">
              <input type="checkbox" checked={app.remember} onchange={(e) => app.setRemember(e.currentTarget.checked)} />
              <span>{t('Keep the export in this browser for 30 days')}</span>
            </label>
            <p class="step-note"><Lock size={14} strokeWidth={1.5} />{t('The zip is read in your browser. For images, only channel and VOD ids and game names go to our server: untick the first box and nothing leaves.')}</p>
          </div>
        </li>
      </ol>
    </div>

    <figure class="hero-preview">
      <button class="pv-window" onclick={() => app.loadDemo()} disabled={!!app.loading} aria-label={t('Open the demo')}>
        <span class="pv-head"><span>{t('Overview')}</span><span class="pv-years">{t('All')} · {pv.years.slice(-3).map((y) => y.y).join(' · ')}</span></span>
        <span class="pv-figure"><span class="pv-big">{n(pv.hours)}</span> {t('hours watched')}</span>
        <span class="pv-bars">
          {#each pv.years as y (y.y)}
            <span class="pv-bar" class:hi={y.h === peak} style:height="{(y.h / peak) * 100}%"><i>{y.y}</i></span>
          {/each}
        </span>
        <span class="pv-rows">
          {#each pv.top as r, i (r.login)}
            <span class="pv-row"><span class="pv-n">{i + 1}</span>{#if users[r.id]?.avatar}<img class="pv-av" src={users[r.id].avatar} alt="" width="28" height="28" referrerpolicy="no-referrer" />{:else}<span class="pv-av" style:--h={i * 110 + 20}>{r.login[0].toUpperCase()}</span>{/if}<span class="pv-name">{users[r.id]?.displayName || r.login}</span><span class="pv-meter"><span style:width="{(r.h / pv.top[0].h) * 100}%"></span></span><span class="pv-h">{n(r.h)} h</span></span>
          {/each}
        </span>
      </button>
      <figcaption>{t('Demo data.')}</figcaption>
    </figure>
  </main>

  <footer class="landing-foot">
    <a href={pathOf('guide', i18n.lang)}>{t('Download your Twitch data')}</a>
    <a href={pathOf('legal', i18n.lang)}>{t('Legal notice')}</a>
    <a href={pathOf('privacy', i18n.lang)}>{t('Privacy')}</a>
    <span>{t('Not affiliated with Twitch.')}</span>
  </footer>
</div>
