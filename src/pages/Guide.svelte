<script lang="ts">
  import { i18n, t } from '../lib/i18n/index.svelte';
  import { pathOf } from '../lib/pages';
  import LangSwitch from '../components/LangSwitch.svelte';
  import { ExternalLink } from '@lucide/svelte';

  // The steps follow Twitch's settings as they were on the date shown at the bottom: reread them then.
  const SETTINGS = 'https://www.twitch.tv/settings/security';
  const fr = $derived(i18n.lang === 'fr');
</script>

<div class="landing">
  <header class="landing-top">
    <a class="brand" href={pathOf('home', i18n.lang)}><span class="brand-mark" aria-hidden="true"></span>Twitch Retro</a>
    <LangSwitch page="guide" />
  </header>

  <main class="legal">
    <p><a href={pathOf('home', i18n.lang)}>{t('Back to the site')}</a></p>
    {#if fr}
      <h1>Télécharger ses données Twitch</h1>
      <p>
        Twitch garde l'historique de ton compte : ce que tu as regardé, tes messages dans le chat, tes follows, tes abonnements.
        Tout le monde peut en demander une copie. Voici où cliquer, combien de temps attendre et ce que tu reçois.
      </p>
      <h2>Demander l'export</h2>
      <ol>
        <li>Connecte-toi sur twitch.tv dans un navigateur.</li>
        <li>Ouvre les paramètres, onglet <strong>Sécurité et confidentialité</strong>.</li>
        <li>Plus bas, dans la partie sur la confidentialité, appuie sur <strong>Télécharger vos données</strong>.</li>
        <li>Laisse toutes les catégories cochées : une catégorie décochée manque dans le zip, et rien ne le signale.</li>
        <li>Envoie la demande.</li>
      </ol>
      <a class="btn" href={SETTINGS} target="_blank" rel="noopener noreferrer">Ouvrir les paramètres Twitch<ExternalLink size={14} strokeWidth={1.5} /></a>
      <h2>Combien de temps attendre</h2>
      <p>
        Twitch envoie un lien par e-mail, à l'adresse de ton compte. Il arrive souvent après quelques jours, parfois après
        plusieurs semaines. En attendant, la <a href="{pathOf('home', 'fr')}#/?demo">démo</a> montre ce que donne un export.
      </p>
      <h2>Ce que contient le zip</h2>
      <p>Un fichier .zip de fichiers texte (CSV et JSON), un par sujet. On y trouve entre autres :</p>
      <ul>
        <li>les minutes regardées, chaîne par chaîne et catégorie par catégorie ;</li>
        <li>les vidéos et les VOD lancées ;</li>
        <li>tes messages dans le chat, avec leurs emotes et tes badges ;</li>
        <li>tes follows et unfollows, tes abonnements, tes bits ;</li>
        <li>les publicités vues, chaîne par chaîne ;</li>
        <li>ta propre chaîne, si tu as déjà streamé.</li>
      </ul>
      <p>
        Le zip contient aussi des données sensibles : adresses IP, villes, appareils, navigateurs, ton e-mail et ton numéro
        de téléphone. Ne le partage pas tel quel. Twitch Retro ne les lit pas : seuls les fichiers et les colonnes utiles
        sont ouverts, dans ton navigateur, et le zip n'est envoyé à aucun serveur
        (<a href={pathOf('privacy', 'fr')}>confidentialité</a>).
      </p>
      <h2>Ensuite</h2>
      <p>Dépose le zip tel quel, sans le décompresser, sur la page d'accueil : tes années Twitch s'affichent.</p>
      <a class="btn primary" href={pathOf('home', 'fr')}>Ouvrir mon export</a>
      <p class="muted small guide-date">Page relue le 10 décembre 2026. Twitch peut changer ses menus entre-temps.</p>
    {:else}
      <h1>How to download your Twitch data</h1>
      <p>
        Twitch keeps the history of your account: what you watched, your chat messages, your follows, your subs. Anyone can
        request a copy. Here is where to click, how long to wait and what you get.
      </p>
      <h2>Request the export</h2>
      <ol>
        <li>Sign in on twitch.tv in a browser.</li>
        <li>Open the settings, <strong>Security and Privacy</strong> tab.</li>
        <li>Further down, in the privacy part, press <strong>Download your data</strong>.</li>
        <li>Leave every category ticked: an unticked category is missing from the zip, and nothing tells you.</li>
        <li>Send the request.</li>
      </ol>
      <a class="btn" href={SETTINGS} target="_blank" rel="noopener noreferrer">Open Twitch settings<ExternalLink size={14} strokeWidth={1.5} /></a>
      <h2>How long it takes</h2>
      <p>
        Twitch sends a link by e-mail, to your account's address. It often comes after a few days, sometimes after several
        weeks. Meanwhile, the <a href="{pathOf('home', 'en')}#/?demo">demo</a> shows what an export looks like.
      </p>
      <h2>What the zip holds</h2>
      <p>A .zip of text files (CSV and JSON), one per subject. Among them:</p>
      <ul>
        <li>the minutes watched, channel by channel and category by category;</li>
        <li>the videos and VODs played;</li>
        <li>your chat messages, with their emotes and your badges;</li>
        <li>your follows and unfollows, your subs, your bits;</li>
        <li>the ads seen, channel by channel;</li>
        <li>your own channel, if you ever streamed.</li>
      </ul>
      <p>
        The zip also holds sensitive data: IP addresses, cities, devices, browsers, your e-mail and your phone number. Do not
        share it as it is. Twitch Retro does not read them: only the files and columns it needs are opened, in your browser,
        and the zip is sent to no server (<a href={pathOf('privacy', 'en')}>privacy</a>).
      </p>
      <h2>Then</h2>
      <p>Drop the zip as it is, without unzipping it, on the home page: your Twitch years appear.</p>
      <a class="btn primary" href={pathOf('home', 'en')}>Open my export</a>
      <p class="muted small guide-date">Page checked on 10 December 2026. Twitch may change its menus in the meantime.</p>
    {/if}
  </main>

  <footer class="landing-foot">
    <a href={pathOf('legal', i18n.lang)}>{t('Legal notice')}</a>
    <a href={pathOf('privacy', i18n.lang)}>{t('Privacy')}</a>
    <span>{t('Not affiliated with Twitch.')}</span>
  </footer>
</div>
