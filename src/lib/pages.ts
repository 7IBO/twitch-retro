/**
 * The pages that have an address of their own, one per language, and what a
 * search engine reads on each. Everything else (the retrospective itself)
 * lives behind the hash of the home page, after an export is opened.
 * vite.config.ts prerenders each of them into its HTML file at build and
 * writes the sitemap from this list, so a new page is added here only.
 */
import type { Lang } from './i18n/index.svelte';
import { SITE } from './site';

export type PageId = 'home' | 'guide' | 'legal' | 'privacy';

type Meta = { path: string; title: string; description: string };

export const PAGES: Record<PageId, Record<Lang, Meta>> = {
  home: {
    fr: {
      path: '/',
      title: 'Ton bilan Twitch de toutes les années · Twitch Retro',
      description:
        "Ton récap Twitch depuis ton premier stream : heures, streamers, catégories, chat et emotes, année par année. Calculé dans ton navigateur depuis ton export.",
    },
    en: {
      path: '/en',
      title: 'Your all-time Twitch recap and stats · Twitch Retro',
      description:
        'Your Twitch recap since your first stream: hours, streamers, categories, chat and emotes, year by year. Computed in your browser from your data export.',
    },
  },
  guide: {
    fr: {
      path: '/telecharger-ses-donnees-twitch',
      title: 'Télécharger ses données Twitch, étape par étape',
      description:
        "Où demander l'export de ses données à Twitch, combien de temps l'attendre et ce que contient le fichier zip reçu par e-mail.",
    },
    en: {
      path: '/en/download-twitch-data',
      title: 'How to download your Twitch data, step by step',
      description:
        'Where to request your data export from Twitch, how long it takes to arrive and what the zip file sent by e-mail holds.',
    },
  },
  legal: {
    fr: { path: '/mentions-legales', title: 'Mentions légales · Twitch Retro', description: 'Éditeur, hébergement et marques du site Twitch Retro.' },
    en: { path: '/en/legal-notice', title: 'Legal notice · Twitch Retro', description: 'Publisher, hosting and trademarks of the Twitch Retro site.' },
  },
  privacy: {
    fr: {
      path: '/confidentialite',
      title: 'Confidentialité · Twitch Retro',
      description: "Ce que Twitch Retro lit dans ton export, ce qui quitte ton navigateur et ce qui n'est jamais gardé.",
    },
    en: {
      path: '/en/privacy',
      title: 'Privacy policy · Twitch Retro',
      description: 'What Twitch Retro reads in your export, what leaves your browser and what is never kept.',
    },
  },
};

export const LANGS: Lang[] = ['fr', 'en'];

/** The page and language an address shows; an unknown address shows the home page of its language. */
export function pageAt(pathname: string): { page: PageId; lang: Lang } {
  const path = pathname.replace(/\/+$/, '').replace(/\.html$/, '') || '/';
  for (const page of Object.keys(PAGES) as PageId[])
    for (const lang of LANGS) if (PAGES[page][lang].path === path || (path === '/index' && page === 'home' && lang === 'fr')) return { page, lang };
  return { page: 'home', lang: path === '/en' || path.startsWith('/en/') ? 'en' : 'fr' };
}

export const pathOf = (page: PageId, lang: Lang) => PAGES[page][lang].path;
export const urlOf = (page: PageId, lang: Lang) => `https://${SITE.host}${pathOf(page, lang)}`;
