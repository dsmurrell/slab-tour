// Checks the TypeScript port of PEEL's wave model (src/peel) against values recorded from
// PEEL itself running in Chrome (tools/peel-fixture.mjs -> tests/fixtures/peel-wave.json).
import { describe, it, expect, afterAll } from 'vitest';
import raw from './fixtures/peel-wave.json?raw';
import { WaveField, breakPieceAt, type Wave, type Details } from '../src/peel/wave';
import { defaultWaveConfig, PEEL_WAVE_KEYS, H, G, type BreakPiece, type WaveConfig } from '../src/peel/config';
import { clamp, mul, smooth, mix, qrot, qaxis, qmul, qinv, qbasis, type Vec3 } from '../src/peel/vec';

type N3 = [number, number, number];
interface Fixture {
  meta: { version: string; waveSize: number; sessionMode: string; fixedStep: number };
  config: Record<string, number>;
  waves: { t: number; list: (Wave & { z: number })[] }[];
  reef: [number, number, number, number][];
  qs: number[];
  focus: [number, number | null][];
  surface: { t: number; x: number; rows: number[][] }[];
  fluid: { t: number; x: number; q: number; velocity: N3; geometricVelocity: N3; upface: N3; along: N3; speed: number; jetWeight: number; outflow: number }[];
  profiles: { t: number; id: number; x: number; wave: number | null; state: Details; contact: { tip: N3; receiving: N3; gap: number; touching: boolean; wave: number | null }; step: number; points: N3[] }[];
  closest: { p: N3; t: number; uGuess: number; position: N3; normal: N3; fluidVelocity: N3; distance: number; wave: number | null }[];
  lip: { t: number; id: number; x: number; tip: N3; receiving: N3; gap: number; touching: boolean; wave: number | null }[];
}
const fx = JSON.parse(raw) as Fixture;

// Tolerance. PEEL and the port run the same arithmetic in the same order on the same
// engine family (V8), so agreement is expected at rounding level. TOL is absolute error
// per component, relative to max(1, |reference|): 1e-9, three orders tighter than the
// 1e-6 asked for. Measured maxima are printed after the run.
const TOL = 1e-9;
const worst: Record<string, number> = {};
const err = (kind: string, got: number, want: number) => {
  const e = Math.abs(got - want) / Math.max(1, Math.abs(want));
  if (!(e <= (worst[kind] ?? -1))) worst[kind] = e; // also records NaN
  return e;
};
const errV = (kind: string, got: ArrayLike<number>, want: ArrayLike<number>) => { let m = 0; for (let i = 0; i < want.length; i++) m = Math.max(m, err(kind, got[i], want[i])); return m; };
const vsPeel = (kinds: string[]) => { for (const k of kinds) { expect(worst[k], k).toBeDefined(); expect(worst[k], k).toBeLessThanOrEqual(TOL); } };
afterAll(() => { console.log('max error vs PEEL (abs / max(1,|ref|)):', JSON.stringify(worst)); });

const field = () => new WaveField(fx.config as Partial<WaveConfig>);
const byId = (f: WaveField, t: number, id: number) => f.waves(t).find(w => w.id === id) ?? null;

describe('PEEL wave port: config', () => {
  it('fixture was recorded in Sets mode at 1x', () => {
    expect(fx.meta.sessionMode).toBe('sets'); expect(fx.meta.waveSize).toBe(1); expect(fx.meta.version).toBe('12.10-start-map');
    expect(fx.meta.fixedStep).toBe(H); expect(G).toBe(9.81);
  });
  it('defaults equal the live PEEL defaults, key for key', () => {
    const d = defaultWaveConfig() as unknown as Record<string, unknown>;
    expect(Object.keys(fx.config).sort()).toEqual([...PEEL_WAVE_KEYS].sort());
    for (const k of PEEL_WAVE_KEYS) expect(d[k], k).toBe(fx.config[k]);
    expect(d.scale).toBe(1); expect(d.breakPlan).toEqual([]); expect(d.breakStretch).toEqual({ scale: 1, offset: 0 });
  });
});

describe('PEEL wave port: matches PEEL', () => {
  it('set schedule (eventList): arrivals, gains, ids', () => {
    const f = field();
    for (const { t, list } of fx.waves) {
      const mine = f.waves(t);
      expect(mine.map(w => w.id), 't=' + t).toEqual(list.map(w => w.id));
      list.forEach((w, i) => {
        expect(mine[i].index).toBe(w.index); expect(mine[i].set).toBe(w.set);
        err('arrival', mine[i].arrival, w.arrival); err('gain', mine[i].gain, w.gain); err('crestZ', f.speed() * (t - mine[i].arrival), w.z);
      });
    }
    expect(fx.waves.some(w => w.list.length >= 3)).toBe(true);
    vsPeel(['arrival', 'gain', 'crestZ']);
  });

  it('reef signal and native break contour', () => {
    const f = field();
    for (const [x, incoming, response, contour] of fx.reef) {
      const r = f.fixedReef(x);
      err('reef', r[0], incoming); err('reef', r[1], response); err('breakContour', f.nativeBreakContour(x), contour);
    }
    vsPeel(['reef', 'breakContour']);
  });

  it('surface positions, normals and velocities on the focus wave', () => {
    const f = field();
    const focus = new Map(fx.focus);
    let n = 0;
    for (const cell of fx.surface) {
      const w = f.focusWave(cell.t);
      expect(w?.id ?? null).toBe(focus.get(cell.t));
      cell.rows.forEach((row, i) => {
        const q = clamp(fx.qs[i] / 22, 0, 1) * 22; // exactly what PEEL.sampleSurface does with u
        const s = f.surface(cell.x, q, cell.t, w), fl = f.fluid(s, cell.t);
        errV('position', s.p, row.slice(0, 3)); errV('normal', s.n, row.slice(3, 6));
        errV('fluidVelocity', fl.velocity, row.slice(6, 9)); errV('geometricVelocity', fl.geometricVelocity, row.slice(9, 12));
        n++;
      });
    }
    expect(n).toBeGreaterThan(5000);
    expect(new Set(fx.focus.map(a => a[1])).size).toBeGreaterThanOrEqual(3); // three different waves of the set
    vsPeel(['position', 'normal', 'fluidVelocity', 'geometricVelocity']);
  });

  it('covers unbroken, pitching, collapsed and faded columns', () => {
    const seen = { swell: 0, shoaling: 0, pitching: 0, thrown: 0, bore: 0, fading: 0, gone: 0 };
    for (const p of fx.profiles) {
      const d = p.state;
      if (d.age < 0 && d.shoal === 0) seen.swell++; else if (d.age < 0) seen.shoaling++;
      else if (d.curl < 1) seen.pitching++; else if (d.collapse < 1) seen.thrown++;
      else if (d.end === undefined) seen.bore++; else if (d.amp > 0) seen.fading++; else seen.gone++;
    }
    for (const [k, v] of Object.entries(seen)) expect(v, k).toBeGreaterThan(0);
  });

  it('profiles, column state (setDetails) and lip contact for chosen wave ids', () => {
    const f = field();
    for (const p of fx.profiles) {
      const w = byId(f, p.t, p.id);
      expect(w?.id ?? null, `t=${p.t} id=${p.id}`).toBe(p.wave);
      p.points.forEach((pt, i) => errV('profilePoint', f.point(p.x, (i * p.step) / 20, p.t, w), pt));
      const d = f.details(p.x, p.t, w) as unknown as Record<string, number | undefined>, ref = p.state as unknown as Record<string, number | undefined>;
      expect(Object.keys(d).sort()).toEqual(Object.keys(ref).sort());
      for (const k of Object.keys(ref)) err('details', d[k]!, ref[k]!);
      const c = f.lipContact(p.x, p.t, w);
      errV('lipContact', c.tip, p.contact.tip); errV('lipContact', c.receiving, p.contact.receiving); err('lipContact', c.gap, p.contact.gap);
      expect(c.touching).toBe(p.contact.touching);
    }
    for (const l of fx.lip) {
      const c = f.lipContact(l.x, l.t, byId(f, l.t, l.id));
      errV('lipContact', c.tip, l.tip); errV('lipContact', c.receiving, l.receiving); err('lipContact', c.gap, l.gap);
      expect(c.touching).toBe(l.touching); expect(c.wave).toBe(l.wave);
    }
    vsPeel(['profilePoint', 'details', 'lipContact']);
  });

  it('full fluid records: velocity, slip speed, jet weight, outflow, directions', () => {
    const f = field();
    for (const r of fx.fluid) {
      const s = f.surface(r.x, clamp(r.q / 22, 0, 1) * 22, r.t, f.focusWave(r.t)), fl = f.fluid(s, r.t);
      errV('fluidVelocity', fl.velocity, r.velocity); errV('geometricVelocity', fl.geometricVelocity, r.geometricVelocity);
      errV('fluidDirections', fl.upface, r.upface); errV('fluidDirections', fl.along, r.along);
      err('fluidScalars', fl.speed, r.speed); err('fluidScalars', fl.jetWeight, r.jetWeight); err('fluidScalars', fl.outflow, r.outflow);
    }
    expect(fx.fluid.some(r => r.jetWeight > 0.5)).toBe(true);
    vsPeel(['fluidDirections', 'fluidScalars']);
  });

  it('closest point (global search + Newton), signed distance and fluid there', () => {
    const f = field();
    let ocean = 0, onWave = 0, under = 0;
    for (const c of fx.closest) {
      const s = f.nearest(c.p, c.uGuess * 22, c.t, true), fl = f.fluid(s, c.t);
      expect(s.wave?.id ?? null).toBe(c.wave);
      errV('closestPosition', s.p, c.position); errV('closestNormal', s.n, c.normal); err('closestDistance', s.distance, c.distance);
      errV('closestFluid', fl.velocity, c.fluidVelocity);
      if (c.wave === null) ocean++; else onWave++;
      if (c.distance < 0) under++;
    }
    expect(ocean).toBeGreaterThan(3); expect(onWave).toBeGreaterThan(300); expect(under).toBeGreaterThan(100);
    vsPeel(['closestPosition', 'closestNormal', 'closestDistance', 'closestFluid']);
  });
});

describe('PEEL wave port: scale parameter (Froude dilation)', () => {
  const L = 0.5, c = Math.sqrt(L);
  const one = field(), half = new WaveField({ ...(fx.config as Partial<WaveConfig>), scale: L });
  const near = (a: number, b: number, tol = 1e-12) => expect(Math.abs(a - b), `${a} vs ${b}`).toBeLessThanOrEqual(tol * Math.max(1, Math.abs(b)));
  const nearV = (a: ArrayLike<number>, b: ArrayLike<number>, tol = 1e-12) => { for (let i = 0; i < b.length; i++) near(a[i], b[i], tol); };

  it('P_L(x, q, t) = L * P_1(x/L, q, t/sqrt(L)) for points, tangents, normals', () => {
    for (const t1 of [16, 23.2, 34.1, 36, 47, 58]) for (const x1 of [-240, -120, -20, 0, 20, 120, 240]) {
      const w1 = one.focusWave(t1), wL = half.focusWave(t1 * c);
      expect(wL!.id).toBe(w1!.id); near(wL!.arrival, w1!.arrival * c); expect(wL!.gain).toBe(w1!.gain);
      for (const q of [0, 2, 5.5, 8, 11, 12.5, 14, 18, 22]) {
        const a = one.surface(x1, q, t1, w1), b = half.surface(x1 * L, q, t1 * c, wL);
        nearV(b.p, mul(a.p, L)); nearV(b.dx, a.dx, 1e-9); nearV(b.dq, mul(a.dq, L), 1e-9); nearV(b.n, a.n, 1e-9);
        nearV(half.point(x1 * L, q, t1 * c, wL), mul(a.p, L));
        // velocities scale by sqrt(L)
        const fa = one.fluid(a, t1), fb = half.fluid(b, t1 * c);
        // 1e-7 here: t*sqrt(L)/sqrt(L) differs from t by an ulp, and at the strip edges (q = 0, 22) the
        // tangent dP/dq is ~3e-5 m long, so the normal there amplifies that ulp to ~4e-9 m/s. The same
        // jump appears at L = 1 when t is perturbed by one ulp; it is conditioning, not scaling.
        nearV(fb.velocity, mul(fa.velocity, c), 1e-7); nearV(fb.geometricVelocity, mul(fa.geometricVelocity, c), 1e-9); near(fb.speed, fa.speed * c, 1e-9);
        near(fb.jetWeight, fa.jetWeight, 1e-9);
      }
      const da = one.details(x1, t1, w1), db = half.details(x1 * L, t1 * c, wL);
      near(db.age, da.age * c); near(db.peak, da.peak * L); near(db.pitch!, da.pitch! * c);
      // dimensionless state is unchanged (t*sqrt(L)/sqrt(L) is not exact, hence a tolerance)
      near(db.curl, da.curl, 1e-9); near(db.collapse, da.collapse, 1e-9); near(db.amp, da.amp, 1e-9); near(db.shoal, da.shoal, 1e-9);
    }
  });

  it('scalars: speeds * sqrt(L), lengths * L, schedule * sqrt(L)', () => {
    near(half.speed(), one.speed() * c); near(half.waveSpeed(), one.waveSpeed() * c); near(half.span(), one.span() * L);
    for (const x of [-200, -30, 0, 45, 180]) { near(half.crest(x * L), one.crest(x) * L); near(half.breakLine(x * L, 1.07), one.breakLine(x, 1.07) * L); }
    for (const t1 of [0, 22, 40, 100, 400]) {
      const a = one.waves(t1), b = half.waves(t1 * c);
      expect(b.map(w => w.id)).toEqual(a.map(w => w.id));
      b.forEach((w, i) => { near(w.arrival, a[i].arrival * c); near(half.passage(w, 10 * L, 30 * L), one.passage(a[i], 10, 30) * c); });
    }
    expect(half.waves(40 * c)[0]).toBe(half.waves(40 * c)[0]); // but the wave objects are stable
  });

  it('closest point, height, water probe and lip contact follow the same identity', () => {
    for (const c1 of fx.closest.filter((_, i) => i % 7 === 0)) {
      const a = one.nearest(c1.p, c1.uGuess * 22, c1.t, true), b = half.nearest(mul(c1.p, L), c1.uGuess * 22, c1.t * c, true);
      expect(b.wave?.id ?? null).toBe(a.wave?.id ?? null);
      nearV(b.p, mul(a.p, L), 1e-9); nearV(b.n, a.n, 1e-9); near(b.distance, a.distance * L, 1e-9); near(b.euclidean, a.euclidean * L, 1e-9);
      nearV(half.fluid(b, c1.t * c).velocity, mul(one.fluid(a, c1.t).velocity, c), 1e-9);
      const pa = one.waterProbe(c1.p, c1.t), pb = half.waterProbe(mul(c1.p, L), c1.t * c);
      near(pb.distance, pa.distance * L, 1e-9); expect(half.insideWater(mul(c1.p, L), c1.t * c)).toBe(one.insideWater(c1.p, c1.t));
      near(half.heightAt(c1.p[0] * L, c1.p[2] * L, c1.t * c), one.heightAt(c1.p[0], c1.p[2], c1.t) * L, 1e-9);
    }
    const t1 = 23.2, w1 = one.focusWave(t1), wL = half.focusWave(t1 * c);
    const la = one.lipContact(0, t1, w1), lb = half.lipContact(0, t1 * c, wL);
    nearV(lb.tip, mul(la.tip, L)); near(lb.gap, la.gap * L); expect(lb.touching).toBe(la.touching);
  });

  it('the strip limits scale with L (250 m -> 125 m at L = 0.5), and L < 1 and L > 1 both work', () => {
    const t1 = 23.2;
    const z1 = one.crest(249) + one.speed() * (t1 - 22);
    expect(one.waveAt([249, 0, z1], t1)).not.toBeNull(); expect(one.waveAt([250, 0, z1], t1)).toBeNull();
    const zL = half.crest(124.5) + half.speed() * (t1 * c - 22 * c);
    expect(half.waveAt([124.5, 0, zL], t1 * c)).not.toBeNull();
    expect(half.waveAt([125, 0, zL], t1 * c)).toBeNull(); expect(half.waveAt([200, 0, zL], t1 * c)).toBeNull();
    expect(half.halfLength()).toBe(125);
    expect(half.heightAt(126, zL, t1 * c)).toBe(0); // flat ocean outside the strip
    // edge taper reaches zero amplitude at the scaled limit, and is untouched at 192 m * L
    expect(half.details(125, t1 * c, half.focusWave(t1 * c)).amp).toBe(0);
    for (const s of [0.3, 0.7, 2, 10]) {
      const f = new WaveField({ scale: s }), cs = Math.sqrt(s), w = f.focusWave(t1 * cs);
      const a = one.point(20, 9, t1, one.focusWave(t1)), b = f.point(20 * s, 9, t1 * cs, w);
      nearV(b, mul(a, s), 1e-9);
    }
    expect(() => new WaveField({ scale: 0 })).toThrow(); expect(() => new WaveField({ scale: -1 })).toThrow(); expect(() => new WaveField({ scale: NaN })).toThrow();
  });
});

describe('PEEL wave port: determinism and robustness', () => {
  it('two instances agree exactly, whatever the order of queries and cache state', () => {
    const a = new WaveField({ scale: 0.6 }), b = new WaveField({ scale: 0.6 });
    const pts: [number, number, number][] = [];
    for (let t = 10; t <= 50; t += 3.7) for (let x = -140; x <= 140; x += 35) for (let q = 0.5; q < 22; q += 2.3) pts.push([x, q, t]);
    const sampleAll = (f: WaveField, list: typeof pts) => list.map(([x, q, t]) => { const w = f.focusWave(t), s = f.surface(x, q, t, w); const c = f.nearest([s.p[0], s.p[1] + 0.2, s.p[2]], q, t); return [...s.p, ...s.n, ...f.fluid(s, t).velocity, ...c.p, c.distance, f.heightAt(x, s.p[2], t)]; });
    const ra = sampleAll(a, pts);
    b.nearest([0, 1, 0], 5, 33, true); // warm b's caches differently, then query in reverse order
    const rb = sampleAll(b, [...pts].reverse()).reverse();
    expect(rb).toEqual(ra);
    a.clearCaches();
    expect(sampleAll(a, pts)).toEqual(ra);
  });

  it('no NaN or infinity anywhere on a broad grid, at three scales', () => {
    let count = 0;
    const finite = (v: ArrayLike<number> | number, what: string) => { if (typeof v === 'number') { if (!Number.isFinite(v)) throw new Error('non-finite ' + what); } else for (let i = 0; i < v.length; i++) if (!Number.isFinite(v[i])) throw new Error('non-finite ' + what); count++; };
    for (const L of [1, 0.5, 0.3]) {
      const f = new WaveField({ scale: L }), c = Math.sqrt(L);
      for (let t1 = 0; t1 <= 140; t1 += 6.5) {
        const t = t1 * c;
        for (const w of [...f.waves(t), null]) for (let x1 = -260; x1 <= 260; x1 += 26) for (let q = 0; q <= 22; q += 1.375) {
          const x = x1 * L, s = f.surface(x, q, t, w), fl = f.fluid(s, t), d = f.details(x, t, w);
          finite(s.p, 'p'); finite(s.n, 'n'); finite(s.dx, 'dx'); finite(s.dq, 'dq'); finite(fl.velocity, 'velocity'); finite(fl.geometricVelocity, 'geom'); finite(fl.speed, 'speed');
          finite([d.curl, d.collapse, d.amp, d.age, d.shoal, d.impact, d.peak, d.life], 'details');
        }
        for (let x1 = -260; x1 <= 260; x1 += 40) for (let z1 = -520; z1 <= 380; z1 += 45) for (const y1 of [-3, -0.3, 0.4, 2.5, 6]) {
          const p: Vec3 = [x1 * L, y1 * L, z1 * L], s = f.nearest(p, 5.5, t, t1 % 13 === 0), fl = f.fluid(s, t);
          finite(s.p, 'nearest p'); finite(s.n, 'nearest n'); finite(s.distance, 'distance'); finite(s.euclidean, 'euclidean'); finite(fl.velocity, 'nearest velocity');
          if (y1 === 0.4) { finite(f.heightAt(p[0], p[2], t), 'heightAt'); finite(f.waterProbe(p, t).distance, 'probe'); }
        }
        for (let x1 = -250; x1 <= 250; x1 += 50) { finite(f.breakLine(x1 * L, 1.1), 'breakLine'); finite(f.crest(x1 * L), 'crest'); for (const w of f.waves(t)) { finite(f.lipContact(x1 * L, t, w).gap, 'lip'); finite(f.passage(w, x1 * L, 0), 'passage'); } }
      }
    }
    expect(count).toBeGreaterThan(100000);
  });

  it('flat ocean between strips is at rest at y = 0; a submerged point reads as water', () => {
    const f = new WaveField();
    const s = f.nearest([0, 0.7, 400], 5, 23.2);
    expect(s.ocean).toBe(true); expect(s.p).toEqual([0, 0, 400]); expect(s.distance).toBe(0.7); expect(f.fluid(s, 23.2).velocity).toEqual([0, 0, 0]);
    expect(f.insideWater([0, -0.5, 400], 23.2)).toBe(true); expect(f.insideWater([0, 0.5, 400], 23.2)).toBe(false);
    // inside the tube of a thrown column: air, though water is overhead
    const t = 23.2, w = f.focusWave(t)!;
    let x = 0; for (let k = -150; k <= 150; k += 2) { const d = f.details(k, t, w); if (d.curl > 0.9 && d.collapse === 0) { x = k; break; } }
    const face = f.point(x, 8, t, w), roof = f.point(x, 11, t, w);
    const mid: Vec3 = [x, (face[1] + roof[1]) / 2 + 0.2, Math.max(face[2], roof[2]) + 1.2];
    expect(f.details(x, t, w).curl).toBeGreaterThan(0.9);
    expect(f.insideWater(mid, t)).toBe(false);
    expect(f.insideWater([x, -1.5, mid[2]], t)).toBe(true);
  });

  it('an authored break contour moves the break line inside its pieces only', () => {
    const base = new WaveField();
    const b0 = base.breakLine(-40), b1 = base.breakLine(40);
    const piece: BreakPiece = [-40, 40, b0 + 10, b1 + 10, (b1 - b0) / 80, (b1 - b0) / 80];
    const f = new WaveField({ breakPlan: [piece] });
    expect(breakPieceAt(piece, 0)[0]).toBeCloseTo((b0 + b1) / 2 + 10, 9);
    expect(f.breakLine(-80)).toBe(base.breakLine(-80)); expect(f.breakLine(80)).toBe(base.breakLine(80));
    expect(Math.abs(f.breakLine(0) - breakPieceAt(piece, 0)[0])).toBeLessThan(1e-9);
    // later break line = the column breaks later
    const t = 23.2, w = base.focusWave(t)!;
    expect(f.details(0, t, f.focusWave(t)).age).toBeLessThan(base.details(0, t, w).age);
    const st = new WaveField({ breakStretch: { scale: 1.5, offset: 4 } });
    expect(st.breakLine(30)).toBeCloseTo(1.5 * base.nativeBreakContour(30) + 4 + (base.breakLine(30) - base.nativeBreakContour(30)), 9);
    expect(f.waves(30).map(w => w.id)).toEqual(base.waves(30).map(w => w.id));
  });

  it('vec helpers', () => {
    expect(smooth(0, 1, 0.5)).toBe(0.5); expect(mix(2, 4, 0.25)).toBe(2.5); expect(clamp(5, 0, 1)).toBe(1);
    const q = qaxis([0, 1, 0], Math.PI / 2), v = qrot(q, [1, 0, 0]);
    expect(v[0]).toBeCloseTo(0, 12); expect(v[2]).toBeCloseTo(-1, 12);
    const id = qmul(q, qinv(q)); expect(id[3]).toBeCloseTo(1, 12); expect(Math.hypot(id[0], id[1], id[2])).toBeCloseTo(0, 12);
    const b = qbasis([0, 0, -1], [0, 1, 0], [1, 0, 0]); for (let i = 0; i < 4; i++) expect(Math.abs(b[i]) - Math.abs(q[i])).toBeCloseTo(0, 12);
  });
});
