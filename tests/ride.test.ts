import { describe, it, expect } from 'vitest';
import { Wave, newSample, profile, facePoint, ROWS } from '../src/sim/wave';
import { Ride, judge, baseStats, noInput, toScore, rawOf, liveScore, type Input } from '../src/sim/ride';
import { Bot } from '../src/sim/bot';
import { SPOTS } from '../src/sim/spots';
import { START_MOVES, MOVES, type MoveId } from '../src/sim/moves';

const run = (spot: number, seed: number, skill = 0.8, moves?: MoveId[]) => { const ride = new Ride(new Wave(SPOTS[spot].wave, seed), baseStats(moves)), bot = new Bot(ride, skill, seed); while (ride.mode !== 'done' && ride.t < 200) { ride.step(bot.step()); ride.events.length = 0; } return ride; };
const drive = (ride: Ride, f: (r: Ride) => Partial<Input>, max = 200) => { const inp = noInput(); const evs: string[] = []; while (ride.mode !== 'done' && ride.t < max) { Object.assign(inp, { sx: 0, sy: 0, spin: false, roll: false, flip: false, pop: false, stall: false }, f(ride)); ride.step(inp); for (const e of ride.events) evs.push(e.k === 'move' ? 'move:' + e.id : e.k === 'wipe' ? 'wipe:' + e.why : e.k); ride.events.length = 0; } return evs; };

describe('wave', () => {
  it('is the same for the same seed and differs between seeds', () => { const a = new Wave(SPOTS[2].wave, 7), b = new Wave(SPOTS[2].wave, 7), c = new Wave(SPOTS[2].wave, 8); expect([...a.T]).toEqual([...b.T]); expect([...a.T]).not.toEqual([...c.T]); });
  it('peels forward in time and curl() inverts breakTime()', () => { for (const sp of SPOTS) { const w = new Wave(sp.wave, 3); let last = -1; for (let t = 0; t < 30; t += 0.5) { const c = w.curl(t); expect(c).toBeGreaterThan(last); last = c; expect(w.breakTime(c)).toBeCloseTo(t, 3); } } });
  it('gives finite geometry everywhere, before, during and after breaking', () => { const s = newSample(), zs = new Float32Array(ROWS), ys = new Float32Array(ROWS), fp: [number, number, number] = [0, 0, 0];
    for (const sp of SPOTS) { const w = new Wave(sp.wave, 5); for (let x = -30; x < w.len + 80; x += 7) for (const t of [0, 3, 12, 40]) { w.sample(x, t, s); profile(s, zs, ys, 0.5); for (let i = 0; i < ROWS; i++) { expect(Number.isFinite(zs[i])).toBe(true); expect(ys[i]).toBeGreaterThanOrEqual(0); } facePoint(s, 0.5, fp); expect(fp.every(Number.isFinite)).toBe(true); expect(s.H).toBeGreaterThan(0); } } });
  it('only soft waves lack barrels; slabs have them', () => { const tube = (i: number) => { const w = new Wave(SPOTS[i].wave, 2), s = newSample(); let n = 0; for (let x = 20; x < w.len; x += 2) if (w.sample(x, w.breakTime(x) + 0.4, s).tube) n++; return n; }; expect(tube(0)).toBe(0); expect(tube(6)).toBeGreaterThan(40); });
});
describe('ride', () => {
  it('is deterministic', () => { const a = run(3, 11), b = run(3, 11); expect(a.t).toBe(b.t); expect(a.x).toBe(b.x); expect(a.log.map(m => m.name)).toEqual(b.log.map(m => m.name)); expect(judge(a, 4).score).toBe(judge(b, 4).score); });
  it('never produces NaN and always ends, at every spot', () => { for (let sp = 0; sp < SPOTS.length; sp++) for (let seed = 1; seed <= 6; seed++) { const r = run(sp, seed, seed / 7); expect(r.mode).toBe('done'); expect(Number.isFinite(r.x + r.v + r.V + r.th + r.raw)).toBe(true); const c = judge(r, seed); expect(c.score).toBeGreaterThanOrEqual(0); expect(c.score).toBeLessThanOrEqual(10); } });
  it('lets a player who only holds forward finish the home wave without scoring much', () => { for (let seed = 1; seed <= 5; seed++) { const r = new Ride(new Wave(SPOTS[0].wave, seed), baseStats(START_MOVES)); drive(r, () => ({ sx: 1 })); expect(r.endWhy).not.toBe('wipeout'); expect(judge(r).score).toBeLessThan(2.5); } });
  it('launches off the lip, and a roll needs the lesson', () => {
    const fly = (moves: MoveId[]) => { const r = new Ride(new Wave(SPOTS[2].wave, 4), baseStats(moves)); let pressed = false; return drive(r, q => q.mode === 'air' ? { roll: !pressed && (pressed = true) } : q.t < 0.9 ? { sx: 0.7, sy: -0.7 } : q.t < 1.6 ? { sx: 1 } : { sx: 0.4, sy: 1, pop: q.v > 0.9 }, 6); };
    const a = fly([...START_MOVES, 'rollo']); expect(a).toContain('launch'); expect(a).toContain('trick'); const b = fly(START_MOVES); expect(b).toContain('launch'); expect(b).toContain('denied'); expect(b).not.toContain('trick');
  });
  it('a trick started too late is a wipeout', () => { const r = new Ride(new Wave(SPOTS[2].wave, 4), baseStats()); const ev = drive(r, q => q.mode === 'air' ? { flip: q.airTimeLeft < 0.3 } : q.t < 0.9 ? { sx: 0.7, sy: -0.7 } : q.t < 1.6 ? { sx: 1 } : { sx: 0.4, sy: 1 }, 8); expect(ev).toContain('wipe:landing'); });
  it('scores barrels at hollow spots and exits them', () => { let made = 0; for (let seed = 1; seed <= 8; seed++) { const r = run(6, seed, 0.9); if (r.log.some(m => m.id === 'tube' && !m.note?.startsWith('no exit'))) made++; } expect(made).toBeGreaterThanOrEqual(6); });
  it('better riders score more on average', () => { const avg = (sk: number) => { let s = 0; for (let seed = 1; seed <= 16; seed++) s += judge(run(4, seed, sk), seed).score; return s / 16; }; expect(avg(0.9)).toBeGreaterThan(avg(0.2)); });
  it('learned moves are what make big scores possible', () => { const avg = (m?: MoveId[]) => { let s = 0; for (let seed = 1; seed <= 12; seed++) s += judge(run(2, seed, 0.85, m), seed).score; return s / 12; }; expect(avg()).toBeGreaterThan(avg(START_MOVES) + 0.8); });
});
describe('judging', () => {
  it('is monotonic, bounded and can reach ten', () => { let last = -1; for (let r = 0; r < 60; r += 0.5) { const s = toScore(r); expect(s).toBeGreaterThanOrEqual(last); last = s; } expect(toScore(0)).toBe(0); expect(toScore(200)).toBe(10); });
  it('values the best few moves over many small ones', () => { const mk = (pts: number[]) => pts.map((p, i) => ({ id: 'air' as MoveId, name: 'x', pts: p, q: 1, t: i })); expect(rawOf(mk([3, 3]))).toBeGreaterThan(rawOf(mk(new Array(12).fill(0.5)))); });
  it('drops the high and low judge and stays near the live estimate', () => { const r = run(5, 3); const c = judge(r, 9); expect(c.judges).toHaveLength(5); expect(Math.abs(c.score - liveScore(r))).toBeLessThan(0.6); });
  it('every move has a name and instructions', () => { for (const m of Object.values(MOVES)) { expect(m.name.length).toBeGreaterThan(2); expect(m.how.length).toBeGreaterThan(8); } });
});
