/**
 * The made-up streamers of the demo. Every login, channel and line below is
 * invented; only game names and global emotes are real, as in any export.
 * Hours are UTC, rates are the chance of a day with viewing or streaming.
 */
export interface Watch {
  login: string;
  games: string[];
  from: number;
  to?: number;
  subbed?: boolean;
}

export interface Persona {
  login: string;
  display: string;
  oldLogin?: string;
  lang: 'en' | 'ko' | 'es' | 'fr' | 'pt';
  blurb: string;
  seed: number;
  idBase: number;
  activity: Record<number, number>;
  hours: number[];
  mobile: number;
  chatty: number;
  cheer: number;
  lines: string[];
  watches: Watch[];
  streamsFrom: number;
  streamDays: Record<number, number>;
  streamHour: number;
  streamLength: [number, number];
  ownGames: string[];
  titles: string[];
  tail: number;
  syllables: string[];
  tailGames: string[];
}

const years = (a: number[]) => Object.fromEntries(a.map((v, i) => [2019 + i, v]));

export const PERSONAS: Persona[] = [
  {
    login: 'junehollow',
    display: 'JuneHollow',
    lang: 'en',
    blurb: 'Variety, English',
    seed: 11,
    idBase: 900000100,
    activity: years([0.55, 0.8, 0.78, 0.7, 0.66, 0.62, 0.6, 0.58]),
    hours: [0, 1, 2, 2, 3, 4, 19, 20],
    mobile: 0.25,
    chatty: 0.55,
    cheer: 0.02,
    lines: ['no way', 'that was so clean', 'chat is this real', 'gg', 'one more run', 'the music in this game', 'hi from Ohio', 'clip it', 'we are so back', 'lmao'],
    watches: [
      { login: 'mossbyte', games: ['Minecraft', 'Just Chatting'], from: 2019, subbed: true },
      { login: 'quietharbor', games: ['Elden Ring', 'Dark Souls III'], from: 2019, to: 2024 },
      { login: 'tinlanterngames', games: ['Hades', 'Hades II', 'Balatro'], from: 2020, subbed: true },
      { login: 'paperjetpack', games: ['Just Chatting', 'Lethal Company'], from: 2021 },
      { login: 'velvetcrow', games: ["Baldur's Gate 3", 'Divinity: Original Sin II'], from: 2022, subbed: true },
      { login: 'ozzy_and_the_frogs', games: ['Music'], from: 2019, to: 2021 },
      { login: 'grimmglade', games: ['Hollow Knight', 'Celeste'], from: 2020, to: 2023 },
      { login: 'saltyprism', games: ['Fortnite', 'Apex Legends'], from: 2019, to: 2022 },
      { login: 'kettlebellkate', games: ['Fitness & Health', 'Just Chatting'], from: 2021, to: 2024 },
      { login: 'nimbuswhale', games: ['Stardew Valley', 'Animal Crossing: New Horizons'], from: 2020 },
      { login: 'dusttrailtv', games: ['Red Dead Redemption 2'], from: 2019, to: 2020 },
      { login: 'rookfile', games: ['Chess'], from: 2021 },
      { login: 'cindertoast', games: ['Balatro', 'Slay the Spire'], from: 2024 },
      { login: 'lowtidelou', games: ['Just Chatting', 'Art'], from: 2023 },
    ],
    streamsFrom: 2019,
    streamDays: years([0.5, 0.68, 0.7, 0.7, 0.66, 0.64, 0.62, 0.6]),
    streamHour: 23,
    streamLength: [4, 8],
    ownGames: ['Just Chatting', 'Minecraft', 'Elden Ring', "Baldur's Gate 3", 'Lethal Company', 'Balatro', 'Hades II'],
    titles: ['cozy night, new seed', 'first time playing!!', 'blind run, no spoilers', 'subathon day 3', 'chat picks the build', 'finishing it tonight (maybe)'],
    tail: 180,
    syllables: ['moss','byte','pine','hollow','echo','rust','maple','fern','glim','nova','otter','quill','birch','loaf','wisp','cobalt'],
    tailGames: ['Just Chatting','Minecraft','Elden Ring','Fortnite','Valorant','Balatro','Lethal Company','Hades','Stardew Valley','Art','Music'],
  },
  {
    login: 'haneul_aim',
    display: 'Haneul_Aim',
    lang: 'ko',
    blurb: 'FPS, Korean',
    seed: 23,
    idBase: 900000200,
    activity: years([0.6, 0.72, 0.8, 0.82, 0.76, 0.7, 0.68, 0.64]),
    hours: [10, 11, 12, 13, 14, 15, 16],
    mobile: 0.35,
    chatty: 0.5,
    cheer: 0.03,
    lines: ['ㅋㅋㅋㅋㅋ', '와 미쳤다', '에임 뭐야', 'ㄱㄱ', '오늘도 화이팅', '클립 각', 'ㄷㄷ', '굿굿', '한판 더', '이게 되네'],
    watches: [
      { login: 'seolhwa_fps', games: ['VALORANT'], from: 2020, subbed: true },
      { login: 'dalbit_plays', games: ['Overwatch 2', 'Overwatch'], from: 2019, subbed: true },
      { login: 'cheongun_tv', games: ['PUBG: BATTLEGROUNDS'], from: 2019, to: 2022 },
      { login: 'mintcrosshair', games: ['VALORANT', 'Counter-Strike'], from: 2021 },
      { login: 'baram_live', games: ['Just Chatting', 'League of Legends'], from: 2019 },
      { login: 'haebaragi_gg', games: ['League of Legends'], from: 2020, to: 2024 },
      { login: 'sona_snipes', games: ['Apex Legends'], from: 2019, to: 2021 },
      { login: 'gureum_irl', games: ['Just Chatting'], from: 2022 },
      { login: 'jjangdol_fps', games: ['Counter-Strike', 'Counter-Strike: Global Offensive'], from: 2019 },
      { login: 'bamsae_play', games: ['Lost Ark', 'MapleStory'], from: 2021, to: 2023 },
      { login: 'nunsong_i', games: ['Overwatch 2'], from: 2023 },
      { login: 'tteok_bokki_tv', games: ['Just Chatting', 'Food & Drink'], from: 2020 },
    ],
    streamsFrom: 2019,
    streamDays: years([0.55, 0.7, 0.74, 0.76, 0.72, 0.7, 0.66, 0.64]),
    streamHour: 11,
    streamLength: [5, 9],
    ownGames: ['VALORANT', 'Overwatch 2', 'PUBG: BATTLEGROUNDS', 'Counter-Strike', 'Apex Legends'],
    titles: ['랭크 올리기', '시청자 내전', '오늘은 에임 연습부터', '레디언트 가자', '신규 요원 첫 판'],
    tail: 140,
    syllables: ['ha','neul','byul','dal','bom','sol','jin','min','gyu','ari','seo','yun','hwa','gang'],
    tailGames: ['VALORANT','Overwatch 2','League of Legends','Just Chatting','PUBG: BATTLEGROUNDS','MapleStory','Lost Ark'],
  },
  {
    login: 'charlaconlucia',
    display: 'CharlaConLucia',
    lang: 'es',
    blurb: 'Just Chatting, Spanish',
    seed: 37,
    idBase: 900000300,
    activity: years([0.4, 0.66, 0.7, 0.7, 0.72, 0.7, 0.66, 0.62]),
    hours: [17, 18, 19, 20, 21, 22],
    mobile: 0.5,
    chatty: 0.7,
    cheer: 0.02,
    lines: ['jajajaja', 'buenas noches chat', 'qué fuerte', 'te quiero mucho', 'saludos desde Lima', 'eso eso eso', 'me muero', 'clip ya', 'hoy hay directo largo?', 'qué guapa la gata'],
    watches: [
      { login: 'tertuliadenoche', games: ['Just Chatting'], from: 2019, subbed: true },
      { login: 'pimientoazul', games: ['Just Chatting', 'Minecraft'], from: 2019 },
      { login: 'lacasademarta', games: ['Just Chatting', 'Music'], from: 2020, subbed: true },
      { login: 'cumbiaenvivo', games: ['Music'], from: 2020, to: 2023 },
      { login: 'losdelquinto', games: ['Fortnite', 'Among Us'], from: 2020, to: 2022 },
      { login: 'nieblaycafe', games: ['ASMR', 'Just Chatting'], from: 2021 },
      { login: 'ruta_seis_tv', games: ['Travel & Outdoors', 'IRL'], from: 2022, subbed: true },
      { login: 'charcoldelsur', games: ['Grand Theft Auto V'], from: 2019, to: 2021 },
      { login: 'reina_de_bastos', games: ['Just Chatting', 'Talk Shows & Podcasts'], from: 2021 },
      { login: 'cocinaconpaco', games: ['Food & Drink'], from: 2022 },
      { login: 'marea_baja', games: ['The Sims 4'], from: 2023 },
      { login: 'quijotegamer', games: ['League of Legends'], from: 2019, to: 2020 },
    ],
    streamsFrom: 2019,
    streamDays: years([0.45, 0.66, 0.7, 0.72, 0.72, 0.7, 0.68, 0.66]),
    streamHour: 19,
    streamLength: [3, 6],
    ownGames: ['Just Chatting', 'Just Chatting', 'Talk Shows & Podcasts', 'Music', 'The Sims 4', 'Fortnite'],
    titles: ['charlando con vosotros', 'reacciono a vuestros vídeos', 'cocinamos juntos', 'noche de preguntas', 'hoy toca karaoke'],
    tail: 160,
    syllables: ['luna','sol','mar','pato','nube','rio','cafe','flor','gato','vida','sal','tango','risa','chispa'],
    tailGames: ['Just Chatting','Music','Fortnite','Minecraft','ASMR','Grand Theft Auto V','The Sims 4','Among Us'],
  },
  {
    login: 'lepetitchrono',
    display: 'LePetitChrono',
    oldLogin: 'chrono_lent',
    lang: 'fr',
    blurb: 'Speedrun, French',
    seed: 41,
    idBase: 900000400,
    activity: years([0.5, 0.74, 0.7, 0.66, 0.68, 0.66, 0.62, 0.6]),
    hours: [18, 19, 20, 21, 22, 23],
    mobile: 0.2,
    chatty: 0.6,
    cheer: 0.03,
    lines: ['propre', 'le skip mamma mia', 'reset ?', 'gg pour le PB', 'il est fou', 'oh non le crash', 'bonne soirée tout le monde', 'clip !', 'quel run', 'la route de la mort'],
    watches: [
      { login: 'chronoflan', games: ['Super Mario 64', 'Super Mario Odyssey'], from: 2019, subbed: true },
      { login: 'peluche_rapide', games: ['Celeste', 'Hollow Knight'], from: 2019 },
      { login: 'dameblanche_sr', games: ['The Legend of Zelda: Ocarina of Time'], from: 2020, subbed: true },
      { login: 'ratatouille_rta', games: ['Super Metroid', 'Retro'], from: 2019, to: 2022 },
      { login: 'courtbouillon', games: ['Just Chatting', 'Retro'], from: 2021 },
      { login: 'tartiflette_tas', games: ['Super Mario Bros.', 'Retro'], from: 2020 },
      { login: 'pigeonvoyageur', games: ['Portal 2', 'Portal'], from: 2019, to: 2021 },
      { login: 'lamarmottefute', games: ['Minecraft'], from: 2020, to: 2023 },
      { login: 'nuitdurun', games: ['Elden Ring', 'Dark Souls'], from: 2022, subbed: true },
      { login: 'aiguillesdutemps', games: ['Hollow Knight: Silksong', 'Hollow Knight'], from: 2025 },
      { login: 'cassoulet_glitch', games: ['Spyro the Dragon', 'Crash Bandicoot'], from: 2021 },
      { login: 'bretzel_sr', games: ['Celeste'], from: 2023 },
    ],
    streamsFrom: 2019,
    streamDays: years([0.5, 0.66, 0.66, 0.64, 0.62, 0.62, 0.6, 0.58]),
    streamHour: 18,
    streamLength: [4, 7],
    ownGames: ['Super Mario 64', 'Celeste', 'The Legend of Zelda: Ocarina of Time', 'Hollow Knight', 'Retro'],
    titles: ['PB ou dodo', 'any% en route vers le record', 'on apprend la route', 'marathon caritatif', 'reset jusqu’au sub 1h'],
    tail: 150,
    syllables: ['chrono','bulle','pomme','lutin','renard','givre','miel','plume','caillou','frite','orage','loupiot','brioche','tonnerre'],
    tailGames: ['Retro','Super Mario 64','Celeste','Just Chatting','Minecraft','Hollow Knight','Elden Ring'],
  },
  {
    login: 'vitorbaseline',
    display: 'VitorBaseline',
    lang: 'pt',
    blurb: 'Strategy, Portuguese',
    seed: 53,
    idBase: 900000500,
    activity: years([0, 0, 0, 0.5, 0.74, 0.78, 0.74, 0.7]),
    hours: [22, 23, 0, 1, 2, 3],
    mobile: 0.4,
    chatty: 0.55,
    cheer: 0.04,
    lines: ['kkkkkkk', 'que jogada', 'boa noite galera', 'ganhou fácil', 'mano que isso', 'tmj', 'bora mais uma', 'clipa isso', 'GG demais', 'tô passado'],
    watches: [
      { login: 'cabral_tatico', games: ['League of Legends', 'Teamfight Tactics'], from: 2022, subbed: true },
      { login: 'saudadesgg', games: ['Teamfight Tactics'], from: 2022 },
      { login: 'chimarrao_cs', games: ['Counter-Strike'], from: 2022, subbed: true },
      { login: 'pao_de_queijo_tv', games: ['Just Chatting'], from: 2022 },
      { login: 'golaco_fc', games: ['EA Sports FC 25', 'EA Sports FC 24'], from: 2023 },
      { login: 'marujo_macro', games: ['Age of Empires II: Definitive Edition'], from: 2022, to: 2024 },
      { login: 'tucanoverde', games: ['Minecraft', 'Just Chatting'], from: 2023 },
      { login: 'farofa_ranked', games: ['VALORANT'], from: 2022, to: 2023 },
      { login: 'samba_strats', games: ['Civilization VI', 'Civilization VII'], from: 2024 },
      { login: 'brisadomar', games: ['Music'], from: 2024 },
    ],
    streamsFrom: 2022,
    streamDays: years([0, 0, 0, 0.6, 0.7, 0.74, 0.72, 0.7]),
    streamHour: 23,
    streamLength: [4, 7],
    ownGames: ['League of Legends', 'Teamfight Tactics', 'Counter-Strike', 'Civilization VII', 'Age of Empires II: Definitive Edition'],
    titles: ['subindo pro mestre', 'ranked até cair', 'aulão de macro', 'x1 com inscritos', 'nova temporada, novo eu'],
    tail: 110,
    syllables: ['rafa','caju','brisa','sol','mano','gol','tatu','pipoca','onda','bala','farol','luar'],
    tailGames: ['League of Legends','Teamfight Tactics','Counter-Strike','Just Chatting','EA Sports FC 25','VALORANT'],
  },
];
