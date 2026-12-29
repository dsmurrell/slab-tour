// The eight surf spots (src/peel/spots.ts) and the wave-model extensions they use
// (mirror, spilling breaker, peak, trough, seeded sets). The PEEL-parity tests are in
// peel-wave.test.ts; here: the extensions are off by default, hold their identities,
// and every spot is a finite, coherent wave.
import { describe, it, expect } from 'vitest';
import { WaveField, breakPieceAt, waveHash, type Wave, type Pt2 } from '../src/peel/wave';
import { defaultWaveConfig, type WaveConfig } from '../src/peel/config';
import { PEEL_SPOTS, SPOT_IDS, breakContour, spotField, spotLineup, type SpotId } from '../src/peel/spots';
import { LOOKS } from '../src/peel/render/looks';
import type { Vec3 } from '../src/peel/vec';

const AVG: Wave = { arrival: 100, gain: 1, index: 0, set: 0, id: 0 };
/** Every wave that arrives in the first `span` seconds. */
function arrivals(f: WaveField, span = 240): Wave[] {
  const seen = new Map<number, Wave>();
  for (let t = 0; t <= span; t += 4) for (const w of f.waves(t)) if (!seen.has(w.id)) seen.set(w.id, w);
  return [...seen.values()].sort((a, b) => a.arrival - b.arrival);
}
/** How far the sheet folds back over itself in column x: 0 for a single-valued face. */
function overhang(f: WaveField, x: number, t: number, w: Wave): number {
  let low = Infinity, worst = 0;
  for (let q = 3; q <= 19; q += .05) { const z = f.point(x, q, t, w)[2]; worst = Math.max(worst, z - low); low = Math.min(low, z); }
  return worst;
}
const finite = (v: ArrayLike<number>) => { for (let i = 0; i < v.length; i++) if (!Number.isFinite(v[i])) return false; return true; };

describe('wave extensions: identity by default', () => {
  it('default config has every extension switched off', () => {
    const d = defaultWaveConfig();
    expect([d.mirror, d.curlMax, d.curlByHeight, d.collapseEnd, d.steepness, d.troughDepth, d.peakGain, d.shoulderFade, d.seed, d.setCountMin, d.setJitter, d.gainJitter, d.peakWander])
      .toEqual([false, 1, 0, 1.65, 1, 0, 0, 0, 0, 0, 0, 0, 0]);
    const f = new WaveField();
    expect(f.extended).toBe(false); expect(f.mirrored).toBe(false); expect(f.peelSign).toBe(1);
  });
  it('a default wave carries no extension fields and its break line is PEEL\'s', () => {
    const f = new WaveField(), w = f.waves(30)[0], d = f.details(10, 30, w);
    expect('shift' in w).toBe(false); expect('cap' in d).toBe(false); expect('foamQ' in d).toBe(false);
    for (const x of [-120, -7, 0, 33, 180]) { expect(f.breakLineOf(x, w)).toBe(f.breakLine(x, w.gain)); expect(f.peel(x, w)).toBeGreaterThan(0); }
    // PEEL's native peel speed is setPeel, up to the reef's wobble of the line.
    let sum = 0, n = 0; for (let x = -150; x <= 150; x += 5) { sum += f.speed() / f.peel(x, w); n++; }
    expect(f.speed() / (sum / n)).toBeCloseTo(defaultWaveConfig().setPeel, 0);
  });
  it('explicit identity values give bit-identical points', () => {
    const a = new WaveField(), d = defaultWaveConfig();
    const b = new WaveField({ mirror: false, curlMax: 1, curlByHeight: 0, collapseEnd: 1.65, steepness: 1, troughDepth: 0, peakGain: 0, shoulderFade: 0, seed: 0, peakX: 55, peakWidth: 9, fadeWidth: 7 });
    for (let t = 20; t < 60; t += 3.1) for (const w of a.waves(t)) for (const x of [-140, -33.3, 0, 18, 97]) for (const q of [2, 6.5, 9, 12.5, 16, 20]) {
      expect(b.point(x, q, t, w)).toEqual(a.point(x, q, t, w));
    }
    expect(b.waves(40)).toEqual(a.waves(40)); expect(d.breakPlan).toEqual([]);
  });
});

describe('mirror', () => {
  const tol = 9;
  for (const id of ['pipe', 'home', 'itacoa'] as SpotId[]) it(`${id}: the mirrored field at x is the plain field at -x with x negated`, () => {
    const wave = PEEL_SPOTS[id].wave;
    const P = new WaveField({ ...wave, mirror: false }), M = new WaveField({ ...wave, mirror: true });
    expect(M.peelSign).toBe(-P.peelSign);
    expect(M.speed()).toBe(P.speed()); expect(M.span()).toBe(P.span());
    const list = arrivals(P, 120), mine = arrivals(M, 120);
    expect(mine).toEqual(list);
    let checked = 0;
    // Each field is given its own Wave objects (a copied Wave is converted to native time again, which can cost the last bit).
    for (let i = 0; i < 4; i++) {
      const w = list[i], wm = mine[i], L = P.scale;
      for (const x of [-150 * L, -61.5 * L, -8 * L, 0, 23 * L, 110 * L]) {
        expect(M.crest(x)).toBe(P.crest(-x)); expect(M.breakLine(x, w.gain)).toBe(P.breakLine(-x, w.gain)); expect(M.breakLineOf(x, wm)).toBe(P.breakLineOf(-x, w));
        expect(M.passage(wm, x, 3)).toBe(P.passage(w, -x, 3));
        expect(M.peel(x, wm)).toBeCloseTo(-P.peel(-x, w), 6);
        for (const dt of [-2, .4, 1.1, 3, 7]) {
          const t = P.breakTime(-x, w) + dt;
          expect(M.details(x, t, wm)).toEqual(P.details(-x, t, w));
          for (const q of [3, 7.2, 10, 12.5, 15.5, 19]) {
            const a = M.surface(x, q, t, wm), b = P.surface(-x, q, t, w);
            expect(a.p).toEqual([-b.p[0], b.p[1], b.p[2]]);
            // dP/dx reverses with the parameter; dP/dq and the normal are plain reflections.
            for (let k = 1; k < 3; k++) expect(a.dx[k]).toBeCloseTo(-b.dx[k], tol);
            expect(a.dq[1]).toBeCloseTo(b.dq[1], tol); expect(a.dq[2]).toBeCloseTo(b.dq[2], tol);
            expect(a.n[0]).toBeCloseTo(-b.n[0], tol); expect(a.n[1]).toBeCloseTo(b.n[1], tol); expect(a.n[2]).toBeCloseTo(b.n[2], tol);
            const fa = M.fluid(a, t), fb = P.fluid(b, t);
            expect(fa.velocity[0]).toBeCloseTo(-fb.velocity[0], 7); expect(fa.velocity[1]).toBeCloseTo(fb.velocity[1], 7); expect(fa.velocity[2]).toBeCloseTo(fb.velocity[2], 7);
            expect(fa.speed).toBeCloseTo(fb.speed, tol);
            // A point off the surface: the closest point reflects too.
            const p: Vec3 = [b.p[0] + .13 * L, b.p[1] + .3 * L, b.p[2] + .2 * L];
            const ca = M.closest([-p[0], p[1], p[2]], q, t, undefined, 4, wm), cb = P.closest(p, q, t, undefined, 4, w);
            expect(ca.p[0]).toBeCloseTo(-cb.p[0], 6); expect(ca.p[1]).toBeCloseTo(cb.p[1], 6); expect(ca.p[2]).toBeCloseTo(cb.p[2], 6);
            expect(ca.distance).toBeCloseTo(cb.distance, 6);
            checked++;
          }
          const la = M.lipContact(x, t, wm), lb = P.lipContact(-x, t, w);
          expect(la.tip).toEqual([-lb.tip[0], lb.tip[1], lb.tip[2]]); expect(la.gap).toBe(lb.gap); expect(la.touching).toBe(lb.touching);
          expect(M.heightAt(x, P.crest(-x) + P.speed() * (t - w.arrival), t)).toBeCloseTo(P.heightAt(-x, P.crest(-x) + P.speed() * (t - w.arrival), t), tol);
        }
      }
    }
    expect(checked).toBeGreaterThan(500);
  });
  it('a right peels toward -x and a left toward +x on the ride', () => {
    for (const id of SPOT_IDS) {
      const s = PEEL_SPOTS[id], f = spotField(id), m = f.peelSign, mid = (s.ride.x0 + s.ride.x1) / 2, peak = m > 0 ? s.ride.x0 : s.ride.x1;
      expect(m, id).toBe(s.direction === 'left' ? 1 : -1);
      expect(Math.sign(f.peel(peak + m * (Math.abs(mid - peak) * .5), AVG)), id).toBe(m);
      // The peak breaks first: the ride side breaks later than the peak.
      expect(f.breakTime(mid, AVG), id).toBeGreaterThan(f.breakTime(peak, AVG));
    }
  });
});

describe('spots', () => {
  it('table is complete and coherent', () => {
    expect(Object.keys(PEEL_SPOTS).sort()).toEqual([...SPOT_IDS].sort());
    for (const id of SPOT_IDS) {
      const s = PEEL_SPOTS[id], f = spotField(id), half = f.halfLength();
      expect(Object.keys(LOOKS), id).toContain(s.look);
      expect(f.extended, id).toBe(true);
      expect(Math.abs(s.lineup.x), id).toBeLessThan(.77 * half);
      expect(s.lineup.x, id).toBeGreaterThanOrEqual(s.takeoff.x0); expect(s.lineup.x, id).toBeLessThanOrEqual(s.takeoff.x1);
      expect(s.lineup.z, id).toBeLessThan(0); expect(Math.sign(s.lineup.angle), id).toBe(f.peelSign);
      expect(Math.max(Math.abs(s.ride.x0), Math.abs(s.ride.x1)), id).toBeLessThanOrEqual(.78 * half);
      const l = spotLineup(id, f); expect(finite([l.x, l.z, l.heading]), id).toBe(true);
      // Contour: pieces cover the strip, touch, and join with matching value and slope.
      const plan = s.wave.breakPlan!;
      expect(plan[0][0]).toBe(-250); expect(plan[plan.length - 1][1]).toBe(250);
      for (let i = 0; i + 1 < plan.length; i++) {
        expect(plan[i][1], id).toBe(plan[i + 1][0]); expect(plan[i][1], id).toBeGreaterThan(plan[i][0]);
        const a = breakPieceAt(plan[i], plan[i][1]), b = breakPieceAt(plan[i + 1], plan[i + 1][0]);
        expect(a[0]).toBeCloseTo(b[0], 9); expect(a[1]).toBeCloseTo(b[1], 9);
      }
    }
  });

  it('breakContour: slopes are 1 / ratio on the straights, flat where a section closes out', () => {
    const plan = breakContour(.5, { peak: -10, ride: [[40, 1.25], [20, Infinity], [20, 2]], back: [[15, Infinity]] });
    const at = (xWorld: number) => { const x = xWorld / .5, p = plan.find(k => x >= k[0] && x <= k[1])!; return breakPieceAt(p, x); };
    expect(at(-10 + 20)[1]).toBeCloseTo(.8, 9); expect(at(-10 + 50)[1]).toBeCloseTo(0, 9); expect(at(-10 + 70)[1]).toBeCloseTo(.5, 9); expect(at(-20)[1]).toBeCloseTo(0, 9);
    expect(at(-10 + 20)[0] * .5).toBeCloseTo(16, 9);
    // The fillet at the peak dips nowhere below the corner it replaces by more than a metre.
    for (let x = -30; x < 80; x += .5) expect(at(x)[0] * .5).toBeGreaterThan(-1);
  });

  for (const id of SPOT_IDS) it(`${id}: finite everywhere, face height on target, hot path equals the bake's path`, () => {
    const s = PEEL_SPOTS[id], f = spotField(id, 3), L = f.scale, half = f.halfLength(), clock = f.timeScale, span = f.nativeSpan();
    let n = 0, crest = 0;
    for (let t = 0; t <= 150; t += 6.3) {
      const ws = f.waves(t), native = f.eventList(t / clock);
      expect(ws.length).toBe(native.length);
      for (let i = 0; i < ws.length; i++) {
        const w = ws[i], wn = native[i];
        for (let k = -6; k <= 6; k++) {
          const x = k * half / 6.1, d = f.details(x, t, w);
          expect(finite([d.curl, d.collapse, d.amp, d.age, d.shoal, d.peak, d.life, d.pitch!]), `${id} details`).toBe(true);
          expect(d.curl).toBeGreaterThanOrEqual(0); expect(d.curl).toBeLessThanOrEqual(1);
          // Reference path: what the renderer bakes (setDetails -> setControl -> columnEvaluator).
          const dn = f.setDetails(x / L, t / clock, wn), controls: Pt2[] = [];
          for (let j = 0; j < 25; j++) controls.push(f.setControl(j, dn, span));
          const ref = f.columnEvaluator(x / L, t / clock, wn, dn, controls, f.setColumnWidth(x / L, dn));
          for (const q of [.3, 2.5, 4.4, 6, 7.7, 9.1, 10.6, 12.5, 13.9, 15.2, 16.8, 18.3, 20.4, 21.8]) {
            const sm = f.surface(x, q, t, w), r = ref(q);
            expect(finite(sm.p) && finite(sm.n) && finite(sm.dx) && finite(sm.dq), `${id} surface x ${x} q ${q} t ${t}`).toBe(true);
            expect(Math.hypot(...sm.n)).toBeCloseTo(1, 9);
            expect(Math.abs(sm.p[0] - r[0] * L) + Math.abs(sm.p[1] - r[1] * L) + Math.abs(sm.p[2] - r[2] * L), `${id} hot path vs reference`).toBeLessThan(1e-9);
            crest = Math.max(crest, sm.p[1]); n++;
          }
          if (k % 3 === 0) {
            const z = f.crest(x) + f.speed() * (t - w.arrival), p: Vec3 = [x, .4 * s.face, z + .5 * s.face];
            const c = f.nearest(p, 8, t, true), fl = f.fluid(c, t), probe = f.waterProbe(p, t), lip = f.lipContact(x, t, w);
            expect(finite(c.p) && finite(c.n) && Number.isFinite(c.distance) && finite(fl.velocity) && Number.isFinite(probe.distance) && finite(lip.tip) && Number.isFinite(lip.gap), `${id} queries`).toBe(true);
            expect(Number.isFinite(f.heightAt(x, z, t))).toBe(true);
            expect(Math.hypot(...fl.velocity)).toBeLessThan(40);
          }
        }
      }
    }
    expect(n).toBeGreaterThan(2000);
    // Tallest crest seen is of the order of the advertised face (set waves are bigger than average).
    expect(crest, `${id} crest`).toBeGreaterThan(.8 * s.face); expect(crest, `${id} crest`).toBeLessThan(1.4 * s.face);
    // An average wave at the peak: crest-to-trough within 12 % of the advertised face.
    const peak = f.peelSign > 0 ? s.ride.x0 : s.ride.x1;
    let face = 0;
    for (let dt = -1; dt <= 3; dt += .1) { let hi = -9, lo = 9; for (let q = 0; q <= 22; q += .2) { const y = f.point(peak, q, f.breakTime(peak, AVG) + dt, AVG)[1]; hi = Math.max(hi, y); lo = Math.min(lo, y); } face = Math.max(face, hi - lo); }
    expect(Math.abs(face / s.face - 1), `${id} face ${face.toFixed(2)}`).toBeLessThan(.12);
  });

  it('the soft spot never throws a lip; the reef spots do', () => {
    const home = spotField('home', 2), s = PEEL_SPOTS.home;
    let worst = 0, caps = 0;
    for (const w of arrivals(home, 200)) for (let x = s.ride.x0 - 15; x <= s.ride.x1 + 15; x += 6) for (let dt = -.5; dt <= 9; dt += .25) {
      const t = home.breakTime(x, w) + dt, d = home.details(x, t, w);
      expect(d.cap).toBeLessThan(.3); caps++;
      worst = Math.max(worst, overhang(home, x, t, w));
      expect(home.lipContact(x, t, w).touching && d.collapse < .5).toBe(false);
    }
    expect(caps).toBeGreaterThan(1000);
    expect(worst, `home overhang ${worst}`).toBeLessThan(.04 * s.face);
    // Foam starts at the crest and runs down: the foam line descends monotonically after onset.
    const x = (s.ride.x0 + s.ride.x1) / 2; let last = 23;
    for (let dt = .05; dt < 8; dt += .2) { const d = home.details(x, home.breakTime(x, AVG) + dt, AVG); expect(d.foamQ!).toBeLessThanOrEqual(last + 1e-12); last = d.foamQ!; }
    expect(last).toBeLessThan(4);
    for (const id of ['arica', 'fronton', 'chopes', 'pipe'] as SpotId[]) {
      const f = spotField(id), r = PEEL_SPOTS[id].ride, xm = r.x0 + (r.x1 - r.x0) * (f.peelSign > 0 ? .35 : .65);
      const pitch = f.details(xm, f.breakTime(xm, AVG) + .01, AVG).pitch!;
      expect(overhang(f, xm, f.breakTime(xm, AVG) + .97 * pitch, AVG), id).toBeGreaterThan(.8 * PEEL_SPOTS[id].face);
      expect(f.lipContact(xm, f.breakTime(xm, AVG) + 1.02 * pitch, AVG).touching, id).toBe(true);
    }
  });

  it('a slab has a thicker lip and a deeper trough than Pipeline, relative to its size', () => {
    const measure = (id: SpotId) => {
      const f = spotField(id), r = PEEL_SPOTS[id].ride, x = r.x0 + (r.x1 - r.x0) * .35, t = f.breakTime(x, AVG) + .9 * f.details(x, f.breakTime(x, AVG) + .01, AVG).pitch!;
      let trough = 0; for (let q = 2; q < 9; q += .05) trough = Math.min(trough, f.point(x, q, t, AVG)[1]);
      // Lip thickness: from the inner skin of the roof (q = 10.5) to the nearest point of the outer skin.
      const a = f.point(x, 10.5, t, AVG); let lip = Infinity;
      for (let q = 13.5; q < 19; q += .02) { const b = f.point(x, q, t, AVG); lip = Math.min(lip, Math.hypot(a[1] - b[1], a[2] - b[2])); }
      return { trough: trough / PEEL_SPOTS[id].face, lip: lip / PEEL_SPOTS[id].face };
    };
    const pipe = measure('pipe'), chopes = measure('chopes'), fronton = measure('fronton');
    expect(chopes.trough).toBeLessThan(pipe.trough * 1.8); expect(chopes.trough).toBeLessThan(-.12);
    expect(chopes.lip).toBeGreaterThan(pipe.lip * 1.25); expect(fronton.lip).toBeGreaterThan(pipe.lip * 1.2);
  });
});

describe('sets: seeded and shared', () => {
  it('waveHash is a fixed function of its integers', () => {
    expect(waveHash(1, 0, 0, 1)).toBe(waveHash(1, 0, 0, 1));
    const v = [waveHash(1, 0, 0, 1), waveHash(1, 0, 0, 2), waveHash(2, 0, 0, 1), waveHash(1, 1, 0, 1), waveHash(1, 0, 1, 1)];
    expect(new Set(v).size).toBe(5);
    let sum = 0; for (let k = 0; k < 4000; k++) { const h = waveHash(9, k, k % 5, 3); expect(h).toBeGreaterThanOrEqual(0); expect(h).toBeLessThan(1); sum += h; }
    expect(sum / 4000).toBeGreaterThan(.47); expect(sum / 4000).toBeLessThan(.53);
  });
  for (const id of SPOT_IDS) it(`${id}: same seed gives the same waves, another seed different ones`, () => {
    const a = spotField(id, 7), b = spotField(id, 7), c = spotField(id, 8), cfg = a.config, clock = a.timeScale;
    const la = arrivals(a, 300), lc = arrivals(c, 300);
    // Query b in a different order and at other times first: no hidden state.
    b.waves(123.4); b.waves(5);
    expect(arrivals(b, 300)).toEqual(la);
    expect(lc.map(w => [w.arrival, w.gain, w.shift])).not.toEqual(la.map(w => [w.arrival, w.gain, w.shift]));
    const lb = arrivals(b, 300);
    for (let i = 0; i < 6; i++) for (const x of [-20, 0, 15]) for (const q of [6, 12.5]) {
      const t = la[i].arrival + 2.5; expect(b.point(x, q, t, lb[i])).toEqual(a.point(x, q, t, la[i]));
    }
    // Set rhythm: waves in a set one period apart, sets within their count range, strips never overlap.
    const period = cfg.wavePeriod * clock, sets = new Map<number, Wave[]>();
    for (const w of la) sets.set(w.set, [...(sets.get(w.set) ?? []), w]);
    const full = [...sets.entries()].filter(([k]) => k > 0 && k < Math.max(...sets.keys())).map(([, v]) => v);
    expect(full.length).toBeGreaterThan(1);
    for (const set of full) {
      expect(set.length).toBeGreaterThanOrEqual(cfg.setCountMin); expect(set.length).toBeLessThanOrEqual(cfg.setCount);
      for (let i = 1; i < set.length; i++) expect(set[i].arrival - set[i - 1].arrival).toBeCloseTo(period, 9);
    }
    for (let i = 1; i < la.length; i++) expect((la[i].arrival - la[i - 1].arrival) * a.speed()).toBeGreaterThan(2 * a.span() - 1e-9);
    for (const w of la) { expect(w.gain).toBeGreaterThan(.7); expect(w.gain).toBeLessThan(1.35); expect(Math.abs(w.shift ?? 0)).toBeLessThanOrEqual(cfg.peakWander * a.scale + 1e-12); }
    // Every wave lives until its foam is gone everywhere on the ride.
    const s = PEEL_SPOTS[id], w = la[2];
    for (const x of [s.ride.x0, (s.ride.x0 + s.ride.x1) / 2, s.ride.x1]) {
      const t = a.breakTime(x, w) + 2 * clock;
      expect(a.waves(t).some(v => v.id === w.id), `${id} wave alive at x ${x}`).toBe(true);
    }
  });
  it('config of a spot survives a round trip and the plain PEEL wave is untouched by spot fields', () => {
    const f = spotField('wedge', 4), g = new WaveField(f.config);
    expect(g.waves(50)).toEqual(f.waves(50));
    const cfg: WaveConfig = f.config; expect(cfg.seed).toBe(4); expect(cfg.mirror).toBe(false);
    expect(new WaveField().waves(30)).toEqual(new WaveField().waves(30));
  });
});
