/**
 * The two viewers of the demo: one for the French site, one for the English
 * site. The channels and categories are real and public; the viewer, the
 * hours and the messages are written by the script. Hours are UTC, rates are
 * the chance of a day with viewing.
 */
export interface Watch {
  login: string;
  games: string[];
  from: number;
  to?: number;
  subbed?: boolean;
}

export interface Persona {
  lang: 'fr' | 'en';
  login: string;
  display: string;
  seed: number;
  idBase: number;
  activity: Record<number, number>;
  hours: number[];
  mobile: number;
  chatty: number;
  cheer: number;
  lines: string[];
  watches: Watch[];
  /** A few streams of their own, so "My channel" is not empty. */
  streams: { from: number; to: number; rate: number; hour: number; games: string[]; titles: string[] };
}

const years = (a: number[]) => Object.fromEntries(a.map((v, i) => [2019 + i, v]));

export const PERSONAS: Persona[] = [
  {
    lang: 'fr',
    login: 'spectateur_demo',
    display: 'Spectateur_Demo',
    seed: 41,
    idBase: 990000100,
    activity: years([0.5, 0.78, 0.74, 0.7, 0.68, 0.66, 0.64, 0.6]),
    hours: [17, 18, 19, 20, 21, 22],
    mobile: 0.3,
    chatty: 0.45,
    cheer: 0.02,
    lines: ['GG', 'il est fou', 'bonne soirée le chat', 'clip !', 'le retour', 'trop propre', 'mdr', 'incroyable', 'on y croit', 'quelle game', 'bonjour bonjour', 'la tension'],
    watches: [
      { login: 'zerator', games: ['Trackmania', 'Just Chatting', 'Special Events'], from: 2019, subbed: true },
      { login: 'squeezie', games: ['Just Chatting', 'Fortnite', 'Special Events'], from: 2019, subbed: true },
      { login: 'kamet0', games: ['League of Legends', 'Just Chatting'], from: 2019, subbed: true },
      { login: 'ponce', games: ['Just Chatting', 'Minecraft', 'Mario Kart 8 Deluxe'], from: 2019 },
      { login: 'gotaga', games: ['Fortnite', 'Call of Duty: Warzone', 'VALORANT'], from: 2019 },
      { login: 'domingo', games: ['Just Chatting', 'Talk Shows & Podcasts'], from: 2020, subbed: true },
      { login: 'aminematue', games: ['Just Chatting', 'Grand Theft Auto V'], from: 2020 },
      { login: 'antoinedaniel', games: ['Just Chatting', 'Elden Ring', 'Lethal Company'], from: 2019 },
      { login: 'etoiles', games: ['League of Legends', 'Trackmania', 'Just Chatting'], from: 2019 },
      { login: 'mistermv', games: ['Retro', 'Just Chatting'], from: 2019 },
      { login: 'joueur_du_grenier', games: ['Retro', 'Just Chatting'], from: 2019, to: 2024 },
      { login: 'locklear', games: ['Just Chatting', 'Rocket League'], from: 2019, to: 2023 },
      { login: 'sardoche', games: ['League of Legends', 'Teamfight Tactics'], from: 2019, to: 2023 },
      { login: 'doigby', games: ['Just Chatting', 'Minecraft'], from: 2019 },
      { login: 'rivenzi', games: ['Just Chatting', 'League of Legends'], from: 2020 },
      { login: 'inoxtag', games: ['Just Chatting', 'Fortnite'], from: 2020, to: 2024 },
      { login: 'lebouseuh', games: ['Just Chatting', 'Minecraft'], from: 2019, to: 2022 },
      { login: 'bagherajones', games: ['Just Chatting', 'Art'], from: 2019 },
      { login: 'maghla', games: ['Just Chatting', 'Minecraft'], from: 2020 },
      { login: 'zacknani', games: ['Just Chatting', 'Talk Shows & Podcasts'], from: 2021 },
      { login: 'jltomy', games: ['Just Chatting', 'Teamfight Tactics'], from: 2019 },
      { login: 'michou', games: ['Fortnite', 'Just Chatting'], from: 2021 },
      { login: 'mastu', games: ['Just Chatting', 'Minecraft'], from: 2019 },
      { login: 'alphacast', games: ['Just Chatting', 'League of Legends'], from: 2019, to: 2022 },
      { login: 'kennystream', games: ['Just Chatting', 'Retro'], from: 2019, to: 2022 },
      { login: 'skyyart', games: ['Fortnite', "Tom Clancy's Rainbow Six Siege"], from: 2019 },
      { login: 'chowh1', games: ['Just Chatting', 'Talk Shows & Podcasts'], from: 2020 },
      { login: 'gobgg', games: ['League of Legends', 'Just Chatting'], from: 2019 },
      { login: 'terracid', games: ['Just Chatting', 'Grand Theft Auto V'], from: 2020 },
      { login: 'anyme023', games: ['Just Chatting', 'Grand Theft Auto V'], from: 2022 },
    ],
    streams: { from: 2020, to: 2021, rate: 0.06, hour: 19, games: ['Minecraft', 'Just Chatting', 'Fortnite'], titles: ['premier live, soyez sympas', 'on construit la base', 'soirée détente'] },
  },
  {
    lang: 'en',
    login: 'demo_viewer',
    display: 'Demo_Viewer',
    seed: 11,
    idBase: 990000200,
    activity: years([0.55, 0.8, 0.78, 0.72, 0.68, 0.66, 0.62, 0.6]),
    hours: [0, 1, 2, 3, 4, 20, 22, 23],
    mobile: 0.3,
    chatty: 0.45,
    cheer: 0.03,
    lines: ['no way', 'W', 'LMAOOO', 'chat is this real', 'gg', 'clip it', 'we are so back', 'hi chat', 'actually insane', 'L take', 'let him cook', 'one more game'],
    watches: [
      { login: 'xqc', games: ['Just Chatting', 'Grand Theft Auto V', 'Overwatch 2'], from: 2019, subbed: true },
      { login: 'kaicenat', games: ['Just Chatting', 'Special Events', 'Fortnite'], from: 2021, subbed: true },
      { login: 'hasanabi', games: ['Just Chatting', 'Talk Shows & Podcasts'], from: 2019 },
      { login: 'shroud', games: ['VALORANT', 'Counter-Strike', 'Escape from Tarkov'], from: 2019, subbed: true },
      { login: 'summit1g', games: ['Grand Theft Auto V', 'Counter-Strike', 'Sea of Thieves'], from: 2019 },
      { login: 'ludwig', games: ['Just Chatting', 'Special Events', 'Super Smash Bros. Melee'], from: 2019 },
      { login: 'pokimane', games: ['Just Chatting', 'VALORANT', 'Among Us'], from: 2019, to: 2024 },
      { login: 'lirik', games: ['Just Chatting', 'Lethal Company', 'Elden Ring'], from: 2019 },
      { login: 'sodapoppin', games: ['World of Warcraft', 'Just Chatting'], from: 2019 },
      { login: 'timthetatman', games: ['Call of Duty: Warzone', 'Fortnite'], from: 2019, to: 2022 },
      { login: 'moistcr1tikal', games: ['Just Chatting', 'Elden Ring'], from: 2020 },
      { login: 'mizkif', games: ['Just Chatting', 'Special Events'], from: 2019, to: 2023 },
      { login: 'tarik', games: ['VALORANT', 'Counter-Strike'], from: 2021 },
      { login: 'tenz', games: ['VALORANT'], from: 2020 },
      { login: 'emiru', games: ['Just Chatting', 'League of Legends'], from: 2021 },
      { login: 'extraemily', games: ['Just Chatting', 'Lethal Company'], from: 2022 },
      { login: 'jynxzi', games: ["Tom Clancy's Rainbow Six Siege"], from: 2023 },
      { login: 'caseoh_', games: ['Just Chatting', 'Lethal Company'], from: 2023 },
      { login: 'stableronaldo', games: ['Fortnite', 'Just Chatting'], from: 2023 },
      { login: 'valkyrae', games: ['Among Us', 'Just Chatting'], from: 2020, to: 2022 },
      { login: 'ninja', games: ['Fortnite'], from: 2019, to: 2020 },
      { login: 'nmplol', games: ['Just Chatting', 'World of Warcraft'], from: 2019 },
      { login: 'zackrawrr', games: ['World of Warcraft', 'Just Chatting'], from: 2021 },
      { login: 'quackity', games: ['Minecraft', 'Just Chatting'], from: 2020, to: 2022 },
      { login: 'tommyinnit', games: ['Minecraft'], from: 2020, to: 2022 },
      { login: 'sykkuno', games: ['Among Us', 'Grand Theft Auto V'], from: 2020, to: 2021 },
      { login: 'fanum', games: ['Just Chatting', 'Fortnite'], from: 2023 },
      { login: 'agent00', games: ['Just Chatting', 'NBA 2K25'], from: 2023 },
      { login: 'tfue', games: ['Fortnite'], from: 2019, to: 2020 },
      { login: 'cohhcarnage', games: ["Baldur's Gate 3", 'Elden Ring'], from: 2019 },
    ],
    streams: { from: 2020, to: 2021, rate: 0.06, hour: 2, games: ['Minecraft', 'Just Chatting', 'Among Us'], titles: ['first stream ever', 'chill night', 'building the base'] },
  },
];
