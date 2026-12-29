// Checks the TypeScript port of PEEL's board/rider rigid body (src/peel/board.ts) against
// trajectories recorded from PEEL itself running in Chrome
// (tools/peel-board-fixture.mjs -> tests/fixtures/peel-board.json): Sets mode, 1x, default
// settings, stock shortboard thruster, shark off, rider prone throughout.
//
// The simulation is a chaotic contact problem, so the comparison is: identical status
// transitions on identical steps, rounding-level agreement for the first ~2000 steps, and a
// bounded drift after that. Measured numbers are printed after the run.
import { describe, it, expect, afterAll } from 'vitest';
import raw from './fixtures/peel-board.json?raw';
import { Board, LINEUP, displacementForce, foilCoefficients, volumeFraction, type BoardInput, type BoardSnapshot, type Placement } from '../src/peel/board';
import { PEEL_BOARD_KEYS, PEEL_RIDER_KEYS, defaultBoardConfig, defaultRiderConfig, type BoardShape } from '../src/peel/boardConfig';
import { WaveField } from '../src/peel/wave';
import { H, type WaveConfig } from '../src/peel/config';
import { length, qrot, type Vec3 } from '../src/peel/vec';

interface Scenario {
  name: string; launch: Required<Omit<Placement, 'worldZ'>>; tick0: number; time0: number; timeEnd: number; steps: number; every: number;
  /** [fromStep, lean, trim, paddle], each holding until the next. */
  inputs: [number, number, number, number][];
  /** [step, status] status changes seen in PEEL. */
  events: [number, string][];
  initial: { position: Vec3; quaternion: number[]; velocity: Vec3; surfaceQ: number; deckPosition: Vec3 };
  records: number[][];
}
interface Fixture {
  meta: { version: string; waveSize: number; sessionMode: string; fixedStep: number; shark: boolean; boardType: string; finSetup: string; equipment: { totalMass: number; finCount: number } };
  config: Record<string, number>; waveKeys: string[]; fields: string[]; statusNames: string[]; scenarios: Scenario[];
}
const fx = JSON.parse(raw) as Fixture;
const col = Object.fromEntries(fx.fields.map((k, i) => [k, i])) as Record<string, number>;
const waveConfig = Object.fromEntries(fx.waveKeys.map(k => [k, fx.config[k]])) as Partial<WaveConfig>;
const scenario = (name: string) => { const s = fx.scenarios.find(s => s.name === name); if (!s) throw new Error('no scenario ' + name); return s; };
const inputAt = (sc: Scenario, i: number): BoardInput => {
  let seg = 0; while (seg + 1 < sc.inputs.length && sc.inputs[seg + 1][0] <= i) seg++;
  const [, lean, trim, paddle] = sc.inputs[seg]; return { lean, trim, paddle };
};

const posErr = (b: Board, r: number[]) => Math.hypot(b.p[0] - r[col.px], b.p[1] - r[col.py], b.p[2] - r[col.pz]);
const stateErr = (b: Board, r: number[]) => {
  let e = 0;
  for (let i = 0; i < 3; i++) e = Math.max(e, Math.abs(b.v[i] - r[col.vx + i]), Math.abs(b.omega[i] - r[col.wx + i]));
  for (let i = 0; i < 4; i++) e = Math.max(e, Math.abs(b.q[i] - r[col.qx + i]));
  return e;
};
/** Diagnostics PEEL exposes through getBoard(), in fixture column order. */
const diagnostics = (b: Board): Record<string, number> => ({
  surfaceQ: b.surfaceQ, wet: b.wet, roll: b.roll, trim: b.trim, waterSpeed: b.waterSpeed, contactDistance: b.contactDistance, hullImmersion: b.hullImmersion,
  lift: b.loads.lift, buoyancy: b.loads.buoyancy, drag: b.loads.drag, fin: b.loads.fin, rail: b.loads.rail, paddle: b.loads.paddle,
  effort: b.effort, cLean: b.controls.lean, cTrim: b.controls.trim, cPaddle: b.controls.paddle,
  recoveryTime: b.recoveryTime, recoveryStable: b.recoveryStable, headingTotal: b.headingTotal,
});

interface Replay { first: Record<string, number>; maxPos: number; maxState: number; maxDiag: number; maxDiagKey: string; events: [number, string][]; flags: number; earlyPos: number; earlyState: number }
const THRESHOLDS = ['1e-12', '1e-9', '1e-6', '1e-3'];
const EARLY = 1500; // steps over which agreement must be at rounding level
/**
 * Replays a scenario through the port from the same initial state.
 * exact = use PEEL's own clock (time0 + H + H + ...), otherwise the tick clock (tick / 180).
 */
function replay(sc: Scenario, exact: boolean): Replay {
  const field = new WaveField(waveConfig), b = new Board();
  b.reset(sc.launch, field, sc.tick0, exact ? sc.time0 : undefined);
  const out: Replay = { first: {}, maxPos: 0, maxState: 0, maxDiag: 0, maxDiagKey: '', events: [], flags: 0, earlyPos: 0, earlyState: 0 };
  let t = sc.time0, ri = 1, status: string = b.status;
  for (let i = 0; i < sc.steps; i++) {
    t += H;
    b.step(H, inputAt(sc, i), field, sc.tick0 + i + 1, exact ? t : undefined);
    if (b.status !== status) { status = b.status; out.events.push([i + 1, status]); }
    const r = sc.records[ri];
    if (r && r[col.n] === i + 1) {
      ri++;
      const e = posErr(b, r), se = stateErr(b, r);
      out.maxPos = Math.max(out.maxPos, e); out.maxState = Math.max(out.maxState, se);
      if (i + 1 <= EARLY) { out.earlyPos = Math.max(out.earlyPos, e); out.earlyState = Math.max(out.earlyState, se); }
      for (const th of THRESHOLDS) if (out.first[th] === undefined && !(e <= Number(th))) out.first[th] = i + 1;
      const d = diagnostics(b);
      for (const k in d) { const de = Math.abs(d[k] - r[col[k]]) / Math.max(1, Math.abs(r[col[k]])); if (!(de <= out.maxDiag)) { out.maxDiag = de; out.maxDiagKey = k; } }
      if (fx.statusNames[r[col.status]] !== b.status) out.flags++;
      if ((r[col.contact] === 1) !== b.contact) out.flags++;
      if ((r[col.needsRecovery] === 1) !== b.needsRecovery()) out.flags++;
    }
  }
  expect(ri).toBe(sc.records.length);
  if (exact) expect(t).toBe(sc.timeEnd);
  return out;
}

const report: string[] = [];
afterAll(() => { console.log('PEEL board parity (step at which position error first exceeds each threshold; records every ' + fx.scenarios[0].every + ' steps):\n' + report.join('\n')); });
const line = (sc: Scenario, mode: string, r: Replay) => report.push(
  `${sc.name.padEnd(16)} ${mode.padEnd(10)} steps ${sc.steps}  >1e-12 @${r.first['1e-12'] ?? 'never'}  >1e-9 @${r.first['1e-9'] ?? 'never'}  >1e-6 @${r.first['1e-6'] ?? 'never'}  >1e-3 @${r.first['1e-3'] ?? 'never'}` +
  `  max pos ${r.maxPos.toExponential(1)} m  max v/q/omega ${r.maxState.toExponential(1)}  max diag ${r.maxDiag.toExponential(1)} (${r.maxDiagKey})`);

describe('PEEL board port: config and geometry', () => {
  it('fixture was recorded in Sets mode at 1x, shark off, stock shortboard thruster', () => {
    expect(fx.meta.sessionMode).toBe('sets'); expect(fx.meta.waveSize).toBe(1); expect(fx.meta.version).toBe('12.10-start-map');
    expect(fx.meta.fixedStep).toBe(H); expect(fx.meta.shark).toBe(false);
    expect(fx.meta.boardType).toBe('shortboard'); expect(fx.meta.finSetup).toBe('thruster');
  });
  it('defaults equal the live PEEL defaults, key for key', () => {
    const b = defaultBoardConfig() as unknown as Record<string, unknown>, r = defaultRiderConfig() as unknown as Record<string, unknown>;
    for (const k of PEEL_BOARD_KEYS) expect(b[k], k).toBe(fx.config[k]);
    for (const k of PEEL_RIDER_KEYS) expect(r[k], k).toBe(fx.config[k]);
    const board = new Board();
    expect(board.mass).toBe(fx.meta.equipment.totalMass);
    expect(board.fins.length).toBe(fx.meta.equipment.finCount);
    expect(board.hull.length).toBe(21); expect(board.rails.length).toBe(10); expect(board.com).toBe(.20);
    // Inertia: the reference assembly reproduces PEEL's [10, 23, 29] exactly, then the prone factors apply.
    expect(board.inertiaBase.map(v => +v.toFixed(12))).toEqual([10, 23, 29]);
    expect(board.inertia(0).map(v => +v.toFixed(12))).toEqual([6.5, 25.76, 32.48]);
    expect(board.inertia(1).map(v => +v.toFixed(12))).toEqual([10, 23, 29]);
  });
  it('geometry comes from the config: finless, custom fins, custom outline, rider spheres', () => {
    expect(new Board({ finSetup: 'none' }).fins).toEqual([]);
    expect(new Board({ fins: [] }).fins).toEqual([]);
    expect(new Board({ finSetup: 'twin' }).fins.length).toBe(2);
    expect(new Board({ finSetup: 'single' }).fins.length).toBe(1);
    const fin = { local: [-.3, -.2, 0] as Vec3, area: .01, toe: 0, cant: 0, span: .1 };
    expect(new Board({ fins: [fin] }).fins).toEqual([fin]);
    const shape: BoardShape = { halfWidth: () => .25, rocker: x => .01 * x * x, rockerSlope: x => .02 * x };
    const b = new Board({ boardLength: 1.05, shape, hullStations: 4, railStations: [-.5, 0, .5] }, { comHeight: .12 });
    expect(b.hull.length).toBe(12); expect(b.rails.length).toBe(6); expect(b.com).toBe(.12);
    expect(b.patchQ.length).toBe(12);
    for (const p of b.hull) { expect(Math.abs(p.local[2])).toBeLessThanOrEqual(.25); expect(length(p.normal)).toBeCloseTo(1, 12); }
    expect(b.hull[0].local[0]).toBeCloseTo(-.86 * 1.05 / 2.18, 12);
    // Changing the config later rebuilds the geometry.
    b.configure({ hullStations: 5 }); expect(b.hull.length).toBe(15); expect(b.patchQ.length).toBe(15);
  });
  it('force-law helpers', () => {
    expect(volumeFraction(.2, .2)).toBe(0); expect(volumeFraction(-.2, .2)).toBeCloseTo(1, 14); expect(volumeFraction(0, .2)).toBeCloseTo(.5, 14);
    expect(foilCoefficients(0)).toEqual([0, .016]);
    expect(foilCoefficients(.1)[0]).toBeCloseTo(-foilCoefficients(-.1)[0], 14);
    expect(displacementForce({ n: [0, 1, 0], distance: -.1 }, 7)).toEqual([0, 7, 0]);
    const deep = displacementForce({ n: [.6, .8, 0], distance: -1 }, 7); expect(deep).toEqual([0, 7, 0]);
    const shallow = displacementForce({ n: [.6, .8, 0], distance: -.1 }, 10); expect(shallow[0]).toBeCloseTo(4.8, 12); expect(shallow[1]).toBeCloseTo(6.4, 12);
  });
});

describe('PEEL board port: matches PEEL', () => {
  it('reset() reproduces PEEL\'s placement exactly', () => {
    for (const sc of fx.scenarios) {
      const field = new WaveField(waveConfig), b = new Board();
      b.reset(sc.launch, field, sc.tick0, sc.time0);
      const r = sc.records[0];
      expect(posErr(b, r), sc.name).toBeLessThanOrEqual(1e-12);
      expect(stateErr(b, r), sc.name).toBeLessThanOrEqual(1e-12);
      expect(Math.abs(b.surfaceQ - sc.initial.surfaceQ), sc.name).toBeLessThanOrEqual(1e-12);
      for (let i = 0; i < 3; i++) expect(Math.abs(b.deck[i] - sc.initial.deckPosition[i])).toBeLessThanOrEqual(1e-12);
      expect(b.status).toBe('active'); expect(b.mode).toBe('prone'); expect(b.stand).toBe(0);
    }
  });

  // One test per scenario, on PEEL's own accumulated clock, so the only differences are rounding.
  for (const sc of fx.scenarios) {
    it(`trajectory "${sc.name}" (${sc.steps} steps, ${(sc.steps / 180).toFixed(0)} s)`, () => {
      const r = replay(sc, true); line(sc, 'peel clock', r);
      // Same wipeouts, recoveries and remounts on the same steps.
      expect(r.events).toEqual(sc.events);
      expect(r.flags).toBe(0);
      // Rounding-level agreement over the first EARLY steps, bounded drift afterwards.
      expect(r.earlyPos).toBeLessThanOrEqual(1e-10);
      expect(r.earlyState).toBeLessThanOrEqual(1e-9);
      expect(r.first['1e-9'] ?? Infinity).toBeGreaterThan(2000);
      expect(r.maxPos).toBeLessThanOrEqual(1e-4);
      expect(r.maxState).toBeLessThanOrEqual(1e-3);
      expect(Number.isFinite(r.maxDiag)).toBe(true);
    }, 120_000);
  }

  it('tick clock (t = tick / 180) stays with PEEL too', () => {
    // PEEL accumulates time by repeated += 1/180; the port derives it from the tick. The two
    // clocks differ by ~1e-12 s after 30 s, which perturbs the wave by about the same amount.
    for (const name of ['wipeout-recover']) {
      const sc = scenario(name), r = replay(sc, false); line(sc, 'tick clock', r);
      expect(r.events).toEqual(sc.events);
      expect(r.flags).toBe(0);
      expect(r.earlyPos).toBeLessThanOrEqual(1e-9);
      expect(r.maxPos).toBeLessThanOrEqual(1e-4);
    }
  }, 120_000);

  it('local error: resynchronised to PEEL at every record, each segment agrees', () => {
    // Removes chaotic accumulation: before each segment the rigid-body state and smoothed
    // controls are overwritten with PEEL's recorded values (hidden state such as the stroke
    // phase and per-patch warm starts stays the port's own), then `every` steps are compared.
    let worst = 0, worstAt = '';
    for (const name of ['wipeout-recover']) {
      const sc = scenario(name), field = new WaveField(waveConfig), b = new Board();
      b.reset(sc.launch, field, sc.tick0, sc.time0);
      let t = sc.time0, ri = 1;
      for (let i = 0; i < sc.steps; i++) {
        t += H;
        b.step(H, inputAt(sc, i), field, sc.tick0 + i + 1, t);
        const r = sc.records[ri];
        if (r && r[col.n] === i + 1) {
          ri++;
          const e = Math.max(posErr(b, r), stateErr(b, r));
          if (e > worst) { worst = e; worstAt = `${name} step ${i + 1}`; }
          expect(fx.statusNames[r[col.status]], `${name} step ${i + 1}`).toBe(b.status);
          const s = b.snapshot();
          s.p = [r[col.px], r[col.py], r[col.pz]]; s.v = [r[col.vx], r[col.vy], r[col.vz]];
          s.q = [r[col.qx], r[col.qy], r[col.qz], r[col.qw]]; s.omega = [r[col.wx], r[col.wy], r[col.wz]];
          s.surfaceQ = r[col.surfaceQ]; s.effort = r[col.effort];
          s.controls = { lean: r[col.cLean], trim: r[col.cTrim], paddle: r[col.cPaddle] };
          b.restore(s);
        }
      }
    }
    report.push(`local error (resync every record): max ${worst.toExponential(1)} at ${worstAt}`);
    expect(worst).toBeLessThanOrEqual(1e-8);
  }, 120_000);
});

// ---------------------------------------------------------------------------
// Properties of the port itself
// ---------------------------------------------------------------------------
const rng = (seed: number) => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const finite = (s: BoardSnapshot): boolean => [...s.p, ...s.v, ...s.q, ...s.omega, s.surfaceQ, ...s.patchQ, s.stroke, s.effort, s.wet, s.headWet,
  s.roll, s.trim, s.slip, s.waterSpeed, s.contactDistance, s.loads.lift, s.loads.buoyancy, s.loads.drag, s.loads.fin, s.loads.rail, s.loads.paddle, ...s.acceleration, ...s.loadPoint].every(Number.isFinite);

describe('PEEL board port: snapshot, determinism, robustness', () => {
  const sc = scenario('paddle-lean');
  // Start shortly before the first crest reaches the lineup so most steps are on the wave.
  const TICK0 = 3400, RUN = 420, SPLIT = 300;
  const drive = (b: Board, field: WaveField, from: number, to: number) => { for (let i = from; i < to; i++) b.step(H, inputAt(sc, i), field, TICK0 + i + 1); };

  it('snapshot() / restore() resume bit-identically, in a fresh Board with a fresh WaveField', () => {
    const fieldA = new WaveField(waveConfig), a = new Board();
    a.reset(LINEUP, fieldA, TICK0);
    drive(a, fieldA, 0, SPLIT);
    const snap = a.snapshot();
    expect(a.snapshot()).toEqual(snap);
    // The snapshot is a deep copy: stepping the board must not change it.
    const frozen = JSON.stringify(snap);
    drive(a, fieldA, SPLIT, RUN);
    expect(JSON.stringify(snap)).toBe(frozen);
    expect(a.snapshot()).not.toEqual(snap);
    // Restore the JSON round trip of the snapshot (what a network message would carry).
    const fieldB = new WaveField(waveConfig), b = new Board();
    b.restore(JSON.parse(frozen) as BoardSnapshot);
    drive(b, fieldB, SPLIT, RUN);
    expect(b.snapshot()).toEqual(a.snapshot());
    // And restoring over a board that has its own history works the same way.
    a.restore(snap); drive(a, fieldA, SPLIT, RUN);
    expect(a.snapshot()).toEqual(b.snapshot());
    expect(() => new Board({ hullStations: 3 }).restore(snap)).toThrow();
  }, 60_000);

  it('is deterministic: two runs from the same placement and inputs are identical', () => {
    const run = () => { const f = new WaveField(waveConfig), b = new Board(); b.reset(LINEUP, f, TICK0); drive(b, f, 0, SPLIT); return b.snapshot(); };
    expect(run()).toEqual(run());
  }, 60_000);

  it('reset() is placement only and step() does nothing before the first reset', () => {
    const field = new WaveField(waveConfig), b = new Board();
    const before = b.snapshot();
    b.step(H, { lean: 1, trim: 1, paddle: 1 }, field, 1);
    expect(b.snapshot()).toEqual(before); expect(b.status).toBe('ready');
    b.reset({ x: -30, worldZ: 4, angle: 90, speed: 3 }, field, 0);
    expect(b.p[0]).toBe(-30); expect(Math.abs(b.p[2] - 4)).toBeLessThan(.05); expect(b.waterSpeed).toBe(3);
    // Flat water at t = 0: heading 90 degrees from shoreward is straight down the line (+x), level.
    const F = qrot(b.q, [1, 0, 0]); expect(F[0]).toBeGreaterThan(.99); expect(length(b.v)).toBeCloseTo(3, 12);
    // Centre of mass sits COM - 0.085 m above the water; the deck reference is COM below it along the (pitched) deck normal.
    expect(b.p[1]).toBeCloseTo(.115, 12); expect(b.deck[1]).toBeCloseTo(.115 - .2 * Math.cos(.055), 9);
  });

  it('floats at rest on flat water', () => {
    const field = new WaveField(waveConfig), b = new Board();
    b.reset(LINEUP, field, 0);
    for (let i = 0; i < 900; i++) b.step(H, { lean: 0, trim: 0, paddle: 0 }, field, i + 1);
    expect(b.status).toBe('active'); expect(length(b.v)).toBeLessThan(.02); expect(length(b.omega)).toBeLessThan(.02);
    expect(b.deck[1]).toBeGreaterThan(-.2); expect(b.deck[1]).toBeLessThan(0);
    expect(qrot(b.q, [0, 1, 0])[1]).toBeGreaterThan(.99);
    // Buoyancy carries the weight.
    expect(b.loads.buoyancy / (b.mass * 9.81)).toBeGreaterThan(.9);
  });

  it('paddling on flat water moves the board forward and lean steers it', () => {
    const field = new WaveField(waveConfig);
    const run = (lean: number) => { const b = new Board(); b.reset(LINEUP, field, 0); for (let i = 0; i < 1260; i++) b.step(H, { lean, trim: 0, paddle: 1 }, field, i + 1); return b; };
    const straight = run(0), right = run(1), left = run(-1);
    expect(straight.paddleSpeed).toBeGreaterThan(1); expect(straight.paddleSpeed).toBeLessThan(4);
    expect(straight.loads.paddle).toBeGreaterThanOrEqual(0);
    // Lean right turns the heading one way, lean left the other.
    expect(Math.sign(right.headingTotal - straight.headingTotal)).toBe(-Math.sign(left.headingTotal - straight.headingTotal));
    expect(Math.abs(right.headingTotal - left.headingTotal)).toBeGreaterThan(.1);
  });

  it('no NaN and no numerical-safety stop over long random-input runs, with and without fins', () => {
    const cases: { seed: number; place: Placement; tick0: number; board?: ConstructorParameters<typeof Board>[0] }[] = [
      { seed: 1, place: LINEUP, tick0: 3300 },
      { seed: 2, place: { x: 18, z: 12, angle: 8, speed: 0 }, tick0: 3500 },
      { seed: 3, place: { x: -40, z: 0, angle: -60, speed: 4 }, tick0: 3000, board: { finSetup: 'none' } },
    ];
    const seen = new Set<string>(), RANDOM_STEPS = 2700; // 15 s each, new random input every 0.25 s
    for (const c of cases) {
      const field = new WaveField(waveConfig), b = new Board(c.board), rand = rng(c.seed);
      b.reset(c.place, field, c.tick0);
      let input: BoardInput = { lean: 0, trim: 0, paddle: 0 };
      for (let i = 0; i < RANDOM_STEPS; i++) {
        if (i % 45 === 0) input = { lean: rand() * 2 - 1, trim: rand() * 2 - 1, paddle: rand() < .6 ? 1 : rand() < .5 ? rand() : 0 };
        b.step(H, input, field, c.tick0 + i + 1);
        seen.add(b.status);
        if (i % 20 === 0 || i === RANDOM_STEPS - 1) {
          const s = b.snapshot();
          if (!finite(s)) throw new Error(`non-finite state: seed ${c.seed} step ${i + 1}`);
          expect(Math.abs(Math.hypot(...s.q) - 1)).toBeLessThan(1e-9);
          expect(length(s.v)).toBeLessThan(65);
        }
        expect(b.status).not.toBe('numerical safety');
      }
    }
    report.push('random-input runs visited statuses: ' + [...seen].join(', '));
  }, 180_000);
});
