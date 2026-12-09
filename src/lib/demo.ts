/**
 * The made-up streamers of the demo, as the site lists them. Their exports
 * are written by scripts/demo/generate.ts into public/demo and are only
 * fetched when someone opens the demo.
 */
export const DEMOS = [
  { login: 'junehollow', display: 'JuneHollow', blurb: 'Variety, English' },
  { login: 'haneul_aim', display: 'Haneul_Aim', blurb: 'FPS, Korean' },
  { login: 'charlaconlucia', display: 'CharlaConLucia', blurb: 'Just Chatting, Spanish' },
  { login: 'lepetitchrono', display: 'LePetitChrono', blurb: 'Speedrun, French' },
  { login: 'vitorbaseline', display: 'VitorBaseline', blurb: 'Strategy, Portuguese' },
] as const;
