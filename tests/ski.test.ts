import { describe, expect, it } from 'vitest';
import { Session, DT } from '../src/peel/session';
import { crestAt } from '../src/peel/skiRoute';
import { spotSurf } from '../src/sim/surfSetup';

/** Calls the ski from (dx, dz) x wave scale off the take-off at time t0 and follows the trip as it is really driven. */
function trip(id: string, size: number, dx: number, dz: number, t0: number) {
  const u = spotSurf(id, 5, size), f = u.field, S = new Session(f, ['a'], { side: u.side, lineup: u.lineup }, Math.round(t0 / DT)), me = S.surfer('a'), [x0, z0] = S.spot(0), L = S.L;
  me.board.reset({ x: x0 + u.side * dx * L, worldZ: z0 + dz * L, angle: 180, speed: 0 }, f, S.tick); (me as { phase: string }).phase = 'inside'; expect(S.callSki(me)).toBe(true);
  const was = new Map<number, boolean>(); let broken = 0, highest = 0, towed = 0, fastest = 0, last: number[] | null = null;
  for (let i = 0; i < 180 * 60 && (me.phase as string) !== 'lineup'; i++) {
    S.step({}); if ((me.phase as string) !== 'ski') continue; towed += DT; if (S.tick % 9) continue; const [x, , z] = me.board.p; if (last) fastest = Math.max(fastest, Math.hypot(x - last[0], z - last[1]) / (9 * DT)); last = [x, z];
    for (const w of f.waves(S.t)) { const before = S.t < f.passage(w, x, z), b = was.get(w.id); was.set(w.id, before); if (b !== undefined && b !== before) { const h = crestAt(f, w, x, z); highest = Math.max(highest, h.high); if (h.broken) broken++; } }
  }
  return { phase: me.phase as string, broken, highest, towed, fastest, big: crestAt(f, f.waves(60)[0], x0, z0 + 25 * L).high, at: Math.hypot(me.board.p[0] - x0, me.board.p[2] - z0) };
}
describe('the jet ski', () => {
  for (const [id, size] of [['home', 1], ['chopes', 1.5], ['wedge', 1], ['pipe', 2]] as const) it(`takes the rider round the waves, never through one: ${id} x${size}`, () => {
    for (const t0 of [33, 46, 59]) for (const [dx, dz] of [[-40, 50], [20, 15], [80, 100]]) { const r = trip(id, size, dx, dz, t0); expect(r.phase).toBe('lineup'); expect(r.at).toBeLessThan(2); expect(r.broken).toBe(0); expect(r.highest).toBeLessThan(0.66 * r.big); expect(r.towed).toBeLessThan(28); expect(r.fastest).toBeLessThan(45); }
  }, 30000);
  it('holds off while a wave is about to land on the rider', () => { const r = trip('pipe', 2, -40, 100, 98); expect(r.phase).toBe('lineup'); expect(r.broken).toBe(0); }, 30000);
});
