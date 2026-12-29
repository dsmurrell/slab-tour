// The judging panel for rides on the force-based wave. It scores what happened, the way the bodyboard rule books ask:
// radical, controlled manoeuvres in the critical section, with speed, power and flow; variety and difficulty count,
// ride length and the number of moves do not. Five judges, high and low dropped, the rest averaged.
import { MOVES, type MoveId } from './moves';
import { Rng, clamp } from './math';

export interface JudgedMove { id: MoveId; /** 0..1: height, completeness of the rotation, cleanliness of the landing. */ quality: number; landed: boolean; /** 0..1: how steep and close to the breaking curl the section was. */ critical: number; t: number }
export interface RideFacts {
  moves: JudgedMove[]; /** Seconds riding. */ time: number; /** Mean ground speed over wave speed: about 1 trimming, 1.6 racing. */ pace: number;
  /** Seconds fully under the lip, how deep (0 at the doorway .. 1 far back), and whether the rider came out riding. */ barrel: number; depth: number; exit: boolean;
  /** Share of the ride spent near the curl rather than out on the flat shoulder. */ pocket: number; wiped: boolean; /** Crest height of the wave, metres, and the day's biggest. */ size: number; best: number; /** Finished after the horn or under an interference call. */ voided?: boolean;
}
export const emptyFacts = (): RideFacts => ({ moves: [], time: 0, pace: 0, barrel: 0, depth: 0, exit: false, pocket: 0, wiped: false, size: 1, best: 1 });
export interface Line { label: string; points: number; note?: string }
export interface Scorecard { score: number; judges: number[]; raw: number; lines: Line[]; band: 'Poor' | 'Average' | 'Good' | 'Excellent'; best: JudgedMove | null }
/** Each further move counts for less: judges reward the best, not the most. */
const RANK_W = [1, 0.85, 0.6, 0.4, 0.25, 0.15, 0.1];
export const JUDGE = { scale: 4.2, /** Repeating a move is worth this much of it, then this much. */ repeat: [1, 0.55, 0.3, 0.15], unlanded: 0.2, /** Every move is worth this much more than its base says. */ moves: 1.6, barrelPerSec: 0.8, barrelCap: 3.4, exit: 0.9, flow: 1.3, noise: 0.22 };
export const bandOf = (s: number): Scorecard['band'] => (s < 3 ? 'Poor' : s < 5.5 ? 'Average' : s < 8 ? 'Good' : 'Excellent');
/** Raw points to the 0..10 scale: quick at first, then harder and harder; a ten needs nearly everything. */
export const toScore = (raw: number) => Math.min(10, 10.5 * (1 - Math.exp(-Math.max(0, raw) / JUDGE.scale)));
export function moveWorth(m: JudgedMove, nth: number) { const d = MOVES[m.id]; return JUDGE.moves * d.base * (0.4 + 0.6 * clamp(m.quality)) * (0.65 + 0.35 * clamp(m.critical)) * (m.landed ? 1 : JUDGE.unlanded) * (JUDGE.repeat[nth] ?? 0.1); }

/** The unjudged value of a ride and where it came from. */
export function appraise(f: RideFacts): { raw: number; lines: Line[]; best: JudgedMove | null } {
  const lines: Line[] = [], seen = new Map<MoveId, number>(); let best: JudgedMove | null = null, bestPts = 0;
  const worth = f.moves.filter(m => m.id !== 'tube' && m.id !== 'combo').map(m => { const n = seen.get(m.id) ?? 0; seen.set(m.id, n + 1); return { m, pts: moveWorth(m, n) }; }).sort((a, b) => b.pts - a.pts);
  let raw = 0; worth.forEach((w, i) => { const pts = w.pts * (RANK_W[i] ?? 0.06); raw += pts; if (w.pts > bestPts) { bestPts = w.pts; best = w.m; } if (i < 4) lines.push({ label: MOVES[w.m.id].name, points: pts, note: !w.m.landed ? 'not landed' : w.m.quality > 0.8 ? 'clean' : w.m.critical > 0.75 ? 'critical section' : undefined }); });
  // variety: a second and third different kind of move are each worth a little on top
  const kinds = new Set(worth.filter(w => w.m.landed).map(w => w.m.id)).size; if (kinds > 1) { const v = 0.25 * Math.min(3, kinds - 1); raw += v; lines.push({ label: 'Variety', points: v }); }
  if (f.barrel > 0.35) { const pts = Math.min(JUDGE.barrelCap, JUDGE.barrelPerSec * f.barrel * (0.5 + 1.0 * clamp(f.depth))) * (f.exit ? 1 : 0.55) + (f.exit ? JUDGE.exit : 0); raw += pts; lines.push({ label: 'Barrel', points: pts, note: `${f.barrel.toFixed(1)} s${f.exit ? ', made it out' : ''}` }); if (pts > bestPts) { bestPts = pts; best = { id: 'tube', quality: clamp(f.depth), landed: f.exit, critical: 1, t: 0 }; } }
  // speed, power and flow: only counts on a wave that was actually ridden
  if (f.time > 2) { const flow = JUDGE.flow * clamp(f.time / 6) * (0.45 * clamp((f.pace - 0.8) / 0.9) + 0.55 * clamp(f.pocket)); raw += flow; lines.push({ label: 'Speed and flow', points: flow }); }
  if (f.wiped) { const cut = raw * 0.3; raw -= cut; lines.push({ label: 'Wiped out', points: -cut }); }
  // bigger waves score more for the same riding, relative to what the day is offering
  const size = 0.8 + 0.2 * clamp(f.size / Math.max(0.1, f.best), 0.5, 1.15) / 1; raw *= size; if (Math.abs(size - 0.97) > 0.03) lines.push({ label: size > 0.97 ? 'Set wave' : 'Small one', points: raw - raw / size });
  return { raw, lines, best };
}
/** Five judges. `seed` fixes their opinions for this ride so a replay or another client agrees. */
export function judge(f: RideFacts, seed: number): Scorecard {
  const a = appraise(f); if (f.voided) return { score: 0, judges: [0, 0, 0, 0, 0], raw: a.raw, lines: a.lines, band: 'Poor', best: a.best };
  const base = toScore(a.raw), r = new Rng(seed ^ 0x5bd1e995), judges: number[] = []; for (let i = 0; i < 5; i++) judges.push(Math.round(clamp(base + r.norm() * JUDGE.noise * (0.5 + base / 10), 0, 10) * 10) / 10);
  const s = [...judges].sort((x, y) => x - y), score = Math.round((s[1] + s[2] + s[3]) / 3 * 100) / 100; return { score, judges, raw: a.raw, lines: a.lines, band: bandOf(score), best: a.best };
}
/** Running estimate for the HUD, before the judges see it. */
export const liveScore = (f: RideFacts) => toScore(appraise(f).raw);
