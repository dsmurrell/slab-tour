import { describe, it, expect } from 'vitest';
import { judge, emptyFacts, appraise, toScore, type RideFacts, type JudgedMove } from '../src/sim/judging';
const mv = (id: JudgedMove['id'], quality = 0.7, critical = 0.7, landed = true): JudgedMove => ({ id, quality, critical, landed, t: 0 });
const ride = (o: Partial<RideFacts>): RideFacts => ({ ...emptyFacts(), time: 10, pace: 1.3, pocket: 0.6, ...o });
describe('judging', () => {
  it('a straight ride to the shoulder is poor, and length does not rescue it', () => { const a = judge(ride({ pocket: 0.1, pace: 1 }), 1).score, b = judge(ride({ pocket: 0.1, pace: 1, time: 30 }), 1).score; expect(a).toBeLessThan(2.5); expect(Math.abs(a - b)).toBeLessThan(0.5); });
  it('lands in the right bands', () => {
    expect(judge(ride({ moves: [mv('cutback'), mv('spin')] }), 2).band).toBe('Average');
    expect(judge(ride({ moves: [mv('rollo', 0.8, 0.8), mv('spin'), mv('cutback')] }), 3).band).toBe('Good');
    const big = judge(ride({ moves: [mv('ars', 0.9, 0.9), mv('rollo', 0.85, 0.9), mv('invert', 0.8, 0.8)], barrel: 2.5, depth: 0.7, exit: true, pocket: 0.9, pace: 1.6 }), 4); expect(big.band).toBe('Excellent'); expect(big.score).toBeLessThanOrEqual(10);
  });
  it('rewards the best moves, not the number of them', () => { const one = appraise(ride({ moves: [mv('rollo', 0.9, 0.9)] })).raw, many = appraise(ride({ moves: Array.from({ length: 8 }, () => mv('spin', 0.5, 0.4)) })).raw; expect(one).toBeGreaterThan(many); });
  it('wants the landing, the critical section, and variety', () => { const r = (m: JudgedMove[]) => appraise(ride({ moves: m })).raw; expect(r([mv('rollo')])).toBeGreaterThan(r([mv('rollo', 0.7, 0.7, false)]) * 1.5); expect(r([mv('air', 0.7, 1)])).toBeGreaterThan(r([mv('air', 0.7, 0)])); expect(r([mv('rollo'), mv('invert')])).toBeGreaterThan(r([mv('rollo'), mv('rollo')])); });
  it('scores a deep barrel with an exit above a doorway cover-up', () => { const deep = judge(ride({ barrel: 3, depth: 0.9, exit: true }), 5).score, door = judge(ride({ barrel: 0.6, depth: 0.1, exit: true }), 5).score; expect(deep).toBeGreaterThan(5.5); expect(door).toBeLessThan(deep - 2); });
  it('five judges, high and low dropped, repeatable, and a void scores nothing', () => { const f = ride({ moves: [mv('rollo'), mv('spin')] }), a = judge(f, 9), b = judge(f, 9); expect(a).toEqual(b); expect(a.judges).toHaveLength(5); const s = [...a.judges].sort((x, y) => x - y); expect(a.score).toBeCloseTo((s[1] + s[2] + s[3]) / 3, 1); expect(judge({ ...f, voided: true }, 9).score).toBe(0); expect(toScore(1e9)).toBe(10); });
});
