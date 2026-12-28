// The other riders, and the model that gives them wave scores.
// Rival scores depend on the rider, the spot, the round and the season. They never look at the player's scores.
import type { Spot } from './spots';
import type { WaveKind } from './wave';
import { Rng, clamp, hashStr, lerp } from './math';

export interface Rival {
  id: string; name: string; /** ISO country code. */ country: string;
  /** 0..1 in season 1. */ rating: number; style: string;
  /** -1..1 per wave type; missing means neutral. */ fit: Partial<Record<WaveKind, number>>;
  /** Locals only turn up in the home qualifier. */ local?: boolean;
}
export const RIVALS: readonly Rival[] = [
  { id: 'moana', name: 'Keoni Moana', country: 'US', rating: 0.97, style: 'Sits deep in the barrel and waits for the big sets.', fit: { reef: 1, slab: 0.6, beach: -0.4 } },
  { id: 'arrieta', name: 'Nuno Arrieta', country: 'ES', rating: 0.94, style: 'Launches early off square lips.', fit: { slab: 1, beach: -0.2 } },
  { id: 'teriitua', name: 'Manu Teriitua', country: 'PF', rating: 0.9, style: 'Calm in heavy water. Rarely falls.', fit: { slab: 0.9, reef: 0.5, wedge: -0.5 } },
  { id: 'caldas', name: 'Rafa Caldas', country: 'BR', rating: 0.88, style: 'Huge rolls off side waves.', fit: { wedge: 1, shore: 0.5, reef: -0.3 } },
  { id: 'vanwyk', name: 'Dirk van Wyk', country: 'ZA', rating: 0.84, style: 'Fast lines and big forwards.', fit: { reef: 0.5, beach: 0.3 } },
  { id: 'penrose', name: 'Jack Penrose', country: 'AU', rating: 0.81, style: 'Links two airs on one wave whenever he can.', fit: { slab: 0.5, shore: 0.3 } },
  { id: 'quispe', name: 'Mateo Quispe', country: 'CL', rating: 0.77, style: 'Grew up over shallow rock. Never backs off.', fit: { reef: 0.8, beach: -0.3 } },
  { id: 'loureiro', name: 'Tiago Loureiro', country: 'PT', rating: 0.74, style: 'Attacks closing sections.', fit: { beach: 0.9, slab: -0.4 } },
  { id: 'hale', name: 'Cody Hale', country: 'US', rating: 0.7, style: 'One big move, every wave.', fit: { shore: 1, wedge: 0.7, reef: -0.4 } },
  { id: 'maillard', name: 'Yann Maillard', country: 'RE', rating: 0.67, style: 'Smooth reverse spins and long rides.', fit: { reef: 0.4 } },
  { id: 'kuroda', name: 'Ren Kuroda', country: 'JP', rating: 0.63, style: 'Precise and tidy. Picks waves well.', fit: { beach: 0.4, slab: -0.2 } },
  { id: 'santana', name: 'Airam Santana', country: 'ES', rating: 0.6, style: 'Slab specialist who struggles in small surf.', fit: { slab: 1, beach: -0.7 } },
  { id: 'oconnell', name: 'Finn O\'Connell', country: 'IE', rating: 0.56, style: 'Happy in cold water and bad weather.', fit: { slab: 0.4, beach: 0.3, wedge: -0.3 } },
  { id: 'barreto', name: 'Caio Barreto', country: 'BR', rating: 0.53, style: 'Goes for everything. Lands about half.', fit: { wedge: 0.8 } },
  { id: 'ngata', name: 'Wiremu Ngata', country: 'NZ', rating: 0.49, style: 'Powerful carves, few airs.', fit: { point: 0.8, reef: 0.2, shore: -0.4 } },
  { id: 'leclerc', name: 'Hugo Leclerc', country: 'FR', rating: 0.45, style: 'Quick spins on small, fast waves.', fit: { beach: 0.7, slab: -0.6 } },
  { id: 'botha', name: 'Ruan Botha', country: 'ZA', rating: 0.41, style: 'New on tour. Strong but patchy.', fit: { shore: 0.5 } },
  { id: 'salazar', name: 'Diego Salazar', country: 'PE', rating: 0.37, style: 'Long rides, safe choices.', fit: { point: 0.7, reef: 0.3 } },
  { id: 'whitlock', name: 'Sam Whitlock', country: 'GB', rating: 0.33, style: 'Works hard on poor waves.', fit: { beach: 0.6, slab: -0.7 } },
  { id: 'fontana', name: 'Luca Fontana', country: 'IT', rating: 0.3, style: 'The youngest rider on tour.', fit: { beach: 0.3 } },
  { id: 'dunne', name: 'Pip Dunne', country: 'AU', rating: 0.2, style: 'Runs the kiosk at Sandy Lane. Knows every bank.', fit: { beach: 0.4 }, local: true },
  { id: 'marlow', name: 'Theo Marlow', country: 'AU', rating: 0.12, style: 'Good spins, no airs yet.', fit: {}, local: true },
  { id: 'okafor', name: 'Ike Okafor', country: 'AU', rating: 0.07, style: 'Started last summer. Learning fast.', fit: {}, local: true },
];
export const TOUR_RIVALS = RIVALS.filter(r => !r.local), LOCALS = RIVALS.filter(r => r.local);
const BY_ID = new Map(RIVALS.map(r => [r.id, r]));
export const rivalById = (id: string): Rival | undefined => BY_ID.get(id);
/** "Keoni Moana" -> "K. Moana", for the scoreboard. */
export const shortName = (n: string) => { const i = n.indexOf(' '); return i > 0 ? n[0] + '. ' + n.slice(i + 1) : n; };

/** Every number that sets how hard the rivals are. Run tools/season.ts to see the effect. */
export const RIVAL_CAL = {
  /** Typical wave score at each spot for a good rider with all moves. Refresh with `tools/season.ts par` after scoring changes. */
  par: { home: 7.0, sintra: 7.7, itacoa: 8.0, wedge: 7.6, arica: 7.9, fronton: 7.5, chopes: 7.8, pipe: 7.9 } as Record<string, number>,
  /** Used for a spot missing from the table. */ parDefault: 6,
  /** Mean wave score as a share of par, for rating 0 and rating 1. */ lo: 0.3, hi: 0.95,
  /** Added at fit = 1. */ fit: 0.5,
  /** Extra per round after the first: better heats, better waves. */ perRound: 0.12,
  /** Wave-to-wave spread for rating 0 and rating 1. */ sdLo: 1.4, sdHi: 1.0,
  /** Chance of a fall for rating 0 and rating 1, and what a fall scores. */ fallLo: 0.24, fallHi: 0.1, fallMin: 0.5, fallMax: 3,
  /** Day-to-day form: one draw per rider per heat. */ form: 0.35,
  min: 0.5, max: 10,
  /** Rating gain per season, up to a limit. */ seasonStep: 0.05, seasonMax: 0.25,
  /** Waves a rival rides in one heat. */ wavesMin: 3, wavesMax: 5,
};
/** Rating in a given season (1-based). May pass 1, which keeps the top riders improving too. */
export const ratingIn = (r: Rival, season: number) => r.rating + (r.local ? 0 : Math.min(RIVAL_CAL.seasonMax, RIVAL_CAL.seasonStep * Math.max(0, season - 1)));

/** One rival wave score. */
export function rivalScore(r: Rival, spot: Spot, season: number, round: number, form: number, rng: Rng) {
  const c = RIVAL_CAL, q = ratingIn(r, season), q1 = clamp(q);
  if (rng.chance(lerp(c.fallLo, c.fallHi, q1))) return round2(rng.range(c.fallMin, c.fallMax));
  const mean = (c.par[spot.id] ?? c.parDefault) * lerp(c.lo, c.hi, q) + c.fit * (r.fit[spot.wave.kind] ?? 0) + c.perRound * round + form;
  return round2(clamp(mean + rng.norm() * lerp(c.sdLo, c.sdHi, q1), c.min, c.max));
}
export interface RivalWave { /** Heat clock, seconds. */ t: number; score: number; }
/** All the waves a rival rides in one heat, in time order. Fixed by the heat seed before the player does anything. */
export function rivalHeat(r: Rival, spot: Spot, season: number, round: number, seconds: number, heatSeed: number): RivalWave[] {
  const rng = new Rng(heatSeed ^ hashStr(r.id)), n = rng.int(RIVAL_CAL.wavesMin, RIVAL_CAL.wavesMax), form = rng.norm() * RIVAL_CAL.form, out: RivalWave[] = [];
  for (let i = 0; i < n; i++) out.push({ t: Math.round((i + rng.range(0.15, 0.9)) / n * seconds), score: rivalScore(r, spot, season, round, form, rng) });
  return out;
}
export const round2 = (x: number) => Math.round(x * 100) / 100;
export interface Tally { waves: number[]; best: [number, number]; total: number }
/** Best two waves count. */
export function tally(waves: readonly number[]): Tally { const s = [...waves].sort((a, b) => b - a), a = s[0] ?? 0, b = s[1] ?? 0; return { waves: [...waves], best: [a, b], total: round2(a + b) }; }
/** Higher total first; a tie goes to the better single wave. */
export const byTally = (a: Tally, b: Tally) => b.total - a.total || b.best[0] - a.best[0];
