// Sets-mode wave model, ported from PEEL (CC0), build "12.10-start-map".
// Source line references are to peel.js. Formulas, constants and the order of
// floating-point operations are kept as in the source so results can be compared
// number for number with PEEL running in a browser.
//
// The surface is a parametric sheet P(x, q, t): for each alongshore x, a uniform
// cubic B-spline in the (z, y) plane through 25 control points, q in [0, 22].
// X = down the line, Y = up, Z = shoreward. SI units.
//
// Differences from PEEL, all deliberate:
//  - No module state. One WaveField owns a config and its caches; time and the
//    wave are always passed in (PEEL: `sim.time`, `evalWave` default arguments).
//  - Sets mode only. Practice mode, the reef spline editor and the contour editor
//    are not ported. The break-contour maths is kept as plain config data.
//  - `config.scale` (L) replaces the enlarged-wave wrappers. Methods whose names
//    start with `set`/`native`, plus `eventList`, `reefBreakLine`, `fixedReef`,
//    `cachedColumn`, `columnEvaluator`, `oceanSurface`, `waveAtPoint`,
//    `lineupSurface` and `stanceWaterProbe`, work in NATIVE (L = 1) units and
//    are PEEL's functions (same arithmetic, see "Speed" below). The short-named methods (`waves`, `point`,
//    `surface`, `nearest`, `fluid`, ...) take and return WORLD units and apply
//    P_L(x, q, t) = L * P_1(x/L, q, t/sqrt(L)). L may be any positive number.

// Speed: a board step makes ~40 closest-point queries, each of which builds a
// dozen columns. The hot path (`Col`, `build*`, `ev`, `surf`, `closestCore`) does
// the same floating-point operations in the same order as the PEEL functions it
// replaces, so results are bit-identical; it only avoids repeated work (reef
// signal, config constants, unused control points) and per-call allocation.
// `setDetails`, `setControl`, `columnEvaluator` and friends remain as the plain
// reference versions for the renderer and the tests.

import { G, POST_BREAK_RUNOUT, STRIP_HALF, defaultWaveConfig } from './config';
import type { BreakPiece, BreakStretch, WaveConfig } from './config';
import { PI, TAU, add, clamp, cross, dot, length, mix, mul, project, smooth, sub, unit } from './vec';
import type { Vec3 } from './vec';

export type Pt2 = readonly [number, number];

/** One crest of a set. `arrival` is when its reference line reaches z = crest(x). */
export interface Wave {
  arrival: number;
  /** Height multiplier for this wave (middle of a set is biggest). */
  gain: number;
  /** Position within the set, 0-based. */
  index: number;
  /** Set number, 0-based. */
  set: number;
  /** set * 16 + index. */
  id: number;
  /** Only with config.peakWander: this wave's peak and break line are moved this far along x. */
  shift?: number;
}

/** Break state of one column (x) of one wave at one time. */
export interface Details {
  /** 0 = unbroken, 1 = lip fully thrown. */
  curl: number;
  /** 0..1, barrel -> bore. */
  collapse: number;
  /** Height multiplier applied to the profile. */
  amp: number;
  /** Seconds since this column started to break (negative before). */
  age: number;
  /** 0 = open-ocean swell, 1 = fully shoaled. */
  shoal: number;
  impact: number;
  /** Local peak height, m. */
  peak: number;
  life: number;
  /** Lip flight time, s. Absent when there is no wave. */
  pitch?: number;
  /** Terminal fade, present only when below 1: blends back to a plain swell. */
  end?: number;
  /** Present only with config.curlMax / curlByHeight: the most `curl` reaches in this column. Below about .5 the column spills instead of throwing. */
  cap?: number;
  /** With `cap`: foam covers the sheet from this q up to the crest (22 = none yet, 3 = the whole face). */
  foamQ?: number;
}

/** A point of the sheet with tangents and normal. */
export interface Sample {
  p: Vec3;
  /** dP/dx. */
  dx: Vec3;
  /** dP/dq. Points up the face, toward offshore. */
  dq: Vec3;
  /** Unit normal, pointing out of the water. */
  n: Vec3;
  x: number;
  q: number;
  wave: Wave | null;
  /** True for the flat ocean between wave strips. */
  ocean?: true;
  /** Signed distance of the query point along the normal; positive = air. */
  distance?: number;
  /** Unsigned distance from the query point. */
  euclidean?: number;
}
export type ClosestSample = Sample & { distance: number; euclidean: number };

export interface Fluid {
  /** Water velocity at the surface sample, world frame. */
  velocity: Vec3;
  /** Velocity of the sheet point at fixed (x, q). */
  geometricVelocity: Vec3;
  upface: Vec3;
  along: Vec3;
  /** Tangential slip speed along the face. */
  speed: number;
  jetWeight: number;
  outflow: number;
}

export interface LipContact {
  tip: Vec3;
  receiving: Vec3;
  gap: number;
  touching: boolean;
  wave: number | null;
}

/** A column closure: q -> point, plus the buried-lip test. */
export interface Column {
  (q: number): Vec3;
  buried(q: number, point: Vec3): boolean;
}

// --- Profile control polygons (lines 52-89): 25 x [z, y], metres at crest height 5.61.
export const SH: readonly Pt2[] = [
  [370, 0], [200, 0], [30, -.01], [14, -.12], [9, -.25], [5.2, -.18],
  [2.2, .58], [.55, 1.90], [.0, 3.4], [-.30, 4.40], [-.60, 4.95],
  [-.85, 5.24], [-1.12, 5.48], [-1.43, 5.61], [-1.78, 5.66], [-2.15, 5.66],
  [-2.55, 5.60], [-3.10, 5.48], [-4.05, 5.12], [-7.2, 4.05], [-13.2, 2.3],
  [-22, .60], [-30, .03], [-200, 0], [-370, 0],
];
export const BR: readonly Pt2[] = [
  [370, 0], [200, 0], [30, -.02], [14, -.18], [8.4, -.34], [3.6, -.31],
  [.40, .46], [-1.25, 1.95], [-1.55, 3.70], [-.35, 5.08], [1.75, 5.43],
  [3.65, 4.91], [4.82, 3.12], [4.94, -.62], [5.23, -.60], [5.40, 2.94],
  [4.94, 4.89], [2.9, 5.94], [.0, 5.94], [-5.5, 4.65], [-12.2, 2.30],
  [-22, .50], [-30, .03], [-200, 0], [-370, 0],
];
export const BO: readonly Pt2[] = [
  [370, 0], [200, 0], [30, -.02], [18, -.12], [13.0, .04], [10.7, .24],
  [9.2, .48], [8.3, .85], [7.65, 1.30], [7.05, 1.87], [6.6, 2.48],
  [6.12, 3.14], [5.63, 3.80], [5.14, 4.42], [4.62, 4.99], [4.09, 5.43],
  [3.587, 5.764], [1.042, 6.532], [-2.15, 5.625], [-5.81, 4.220], [-12.2, 2.231],
  [-23, .485], [-30, .03], [-200, 0], [-370, 0],
];
const ROUND_OVERRIDES: Record<number, Pt2> = {
  7: [-1.28, 1.84], 8: [-1.54, 3.36], 9: [-.82, 4.82], 10: [1.02, 5.58], 11: [3.03, 5.19],
  12: [4.48, 3.65], 13: [4.85, -.62], 14: [5.28, -.60], 15: [5.64, 3.38], 16: [4.66, 5.37],
  17: [2.49, 6.26], 18: [-.28, 5.96], 19: [-5.10, 4.51],
};
export const ROUND_BR: readonly Pt2[] = BR.map((p, j) => ROUND_OVERRIDES[j] ?? p);

// --- Break-contour pieces (lines 188-208). Pure; native metres.
const IDENTITY_BREAK_STRETCH: BreakStretch = Object.freeze({ scale: 1, offset: 0 });

export function breakPieceIndex(x: number, list: readonly BreakPiece[]): number {
  if (!list.length || x < list[0][0] || x > list[list.length - 1][1]) return -1;
  let lo = 0, hi = list.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (list[mid][1] < x) lo = mid + 1; else hi = mid; }
  return lo < list.length && x >= list[lo][0] ? lo : -1;
}
/** Extent [lo, hi] of the run of touching pieces that contains piece i. */
export function breakPieceUnion(i: number, list: readonly BreakPiece[]): [number, number] {
  let a = i, b = i;
  while (a > 0 && Math.abs(list[a - 1][1] - list[a][0]) < 1e-8) a--;
  while (b < list.length - 1 && Math.abs(list[b][1] - list[b + 1][0]) < 1e-8) b++;
  return [list[a][0], list[b][1]];
}
/** [value, slope] of a Hermite piece at x. */
export function breakPieceAt(p: BreakPiece, x: number): [number, number] {
  const h = p[1] - p[0], t = clamp((x - p[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
  return [
    (2 * t3 - 3 * t2 + 1) * p[2] + (t3 - 2 * t2 + t) * h * p[4] + (-2 * t3 + 3 * t2) * p[3] + (t3 - t2) * h * p[5],
    (6 * t2 - 6 * t) * (p[2] - p[3]) / h + (3 * t2 - 4 * t + 1) * p[4] + (3 * t2 - 2 * t) * p[5],
  ];
}
export function breakPieceDelta(x: number, base: number, list: readonly BreakPiece[]): number {
  const i = breakPieceIndex(x, list);
  if (i < 0) return 0;
  const target = breakPieceAt(list[i], x)[0], [lo, hi] = breakPieceUnion(i, list);
  const width = Math.min(8, (hi - lo) * .2);
  let w = 1;
  if (lo > -STRIP_HALF) w *= smooth(lo, lo + width, x);
  if (hi < STRIP_HALF) w *= 1 - smooth(hi - width, hi, x);
  return (target - base) * w;
}
/** What to add to the native contour `base` at x to get the authored, stretched one. */
export function breakPlanDelta(
  x: number, base: number, list: readonly BreakPiece[], stretch: BreakStretch = IDENTITY_BREAK_STRETCH,
): number {
  const delta = breakPieceDelta(x, base, list);
  if ((stretch.scale === 1 && stretch.offset === 0) || x < -STRIP_HALF || x > STRIP_HALF) return delta;
  return stretch.scale * (base + delta) + stretch.offset - base;
}

/** At >= 50 % remaining envelope the full surface; by 18 % only a mound (line 512). */
export function remnantFold(remaining: number): number {
  return remaining >= .50 ? 1 : remaining <= .18 ? 0 : smooth(.18, .50, remaining);
}

/** Bernoulli throughflow speed in the wave frame, softly floored (line 414). */
export function transportSpeed(E: number, height: number): number {
  const h = E * E - 2 * G * Math.max(-.25, height), floor = 1.8, soft = .035 * E * E;
  const u = (h - floor) / soft;
  return Math.sqrt(floor + soft * (u > 30 ? u : Math.log1p(Math.exp(u))));
}

/**
 * How much each control drops per unit of config.troughDepth: the trough (3..7) and,
 * in the thrown profile only, the lip tip (12..15) so that it still lands in the water.
 */
const TROUGH = [0, 0, 0, .3, .75, 1, .7, .25, 0, 0, 0, 0, .35, .95, .95, .35, 0, 0, 0, 0, 0, 0, 0, 0, 0];
/** Deterministic integer hash of (seed, set, wave, salt) -> [0, 1). Integer maths only: the same on every engine. */
export function waveHash(seed: number, k: number, j: number, salt: number): number {
  let h = Math.imul((seed | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(k + 1, 0xc2b2ae35) ^ Math.imul(j + 1, 0x27d4eb2f) ^ Math.imul(salt + 1, 0x165667b1);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
/** q from which foam covers a spilling column: creeps over the crest while it feathers, then runs down the face. */
function spillFoamQ(age: number, pitch: number, collapse: number): number {
  return age <= 0 ? 22 : mix(mix(18, 12.8, smooth(0, 1, age / pitch)), 3, smooth(0, .9, collapse));
}

const NO_WAVE: Details = { curl: 0, collapse: 0, amp: 0, age: -100, shoal: 0, impact: 0, peak: 0, life: 0 };

/** One column (x, t, wave) of the sheet: break state plus lazily built controls. */
class Col {
  x = 0; t = 0;
  /** x in the un-mirrored model. */
  xm = 0;
  /** Spilling extension: curl cap, spill weight 0..1, foam line. Identity: 1, 0, 22. */
  cap = 1; spill = 0; foamQ = 22;
  // Depend on x (and the wave's gain) only.
  r0 = 0; r1 = 0; crest = 0; envelope = 0; edge = 0; peak = 0; pitch = 0; breakLine = 0;
  // Break state at t. `end` is 1 when the terminal fade is absent.
  curl = 0; collapse = 0; amp = 0; shoal = 0; end = 1; hasEnd = false;
  width = 0; center = 0;
  // Shared by all 25 controls.
  steep = 0; czf = 0; cyf = 0; blend = 0; fill = 0;
  /** foldedInner(9..12), valid when blend != 0. */
  fiz = new Float64Array(4); fiy = new Float64Array(4);
  /** Bit j set = control j is in cz/cy. */
  have = 0;
  cz = new Float64Array(25); cy = new Float64Array(25);
  /** sin(x * 1.11 - t * 1.81), NaN until needed. */
  sinA = NaN;
  /** z of the column at q = 7 and q = .015 for `buried`, NaN until needed. */
  frontZ = NaN; edgeZ = NaN;
  /** In the (t, wave) column map; otherwise owned by whoever built it. */
  cached = false;
}

/** Per-config tables for the controls (the parts of setControl that depend on j only). */
interface ControlTables {
  fz: Float64Array; swellY: Float64Array; sz: Float64Array; sy: Float64Array; bz: Float64Array; by: Float64Array;
  inZ: Float64Array; inY: Float64Array; targetZ: Float64Array; targetY: Float64Array;
  r16: number; r17: number; t140: number; t094: number; t065: number; t018: number;
}

export class WaveField {
  private cfg: WaveConfig;
  /** L and sqrt(L). */
  private L = 1;
  private clock = 1;
  // Caches. All are pure memos: clearing them never changes a result.
  private eventCacheTime = NaN;
  private eventCache: Wave[] = [];
  private sectionCache = new Map<number, Map<string, Map<number, Column>>>();
  private memoT = NaN;
  private memoW: Wave | null | undefined = undefined;
  private memoColumns: Map<number, Column> | null = null;
  // Config-derived constants (see derive()).
  private mir = 1; private peaked = false; private spilling = false; private varied = false; private ext = false; private late = 0; private tailExtra = 0;
  private W1 = 0; private S = 0; private SP = 0; private edit = false; private powH = 0; private lag = 0;
  private tab!: ControlTables;
  // Hot-path column store: columns of ONE (t, wave), keyed by x, plus a free list.
  private colT = NaN; private colW: Wave | null | undefined = undefined; private colArrival = NaN; private colGain = NaN;
  private cols = new Map<number, Col>();
  private pool: Col[] = [];
  private stash: { w: Wave | null | undefined; arrival: number; gain: number; cols: Map<number, Col> }[] = [];
  private recycle(cols: Map<number, Col>): void { const pool = this.pool; if (pool.length < 256) for (const c of cols.values()) { c.cached = false; if (pool.length < 256) pool.push(c); else break; } }
  private fdA = new Col(); private fdB = new Col();
  // Scratch results of ev() and surf().
  private ey = 0; private ez = 0;
  private s1 = 0; private s2 = 0; private sx0 = 0; private sx1 = 0; private sx2 = 0; private sq0 = 0; private sq1 = 0; private sq2 = 0;
  private scaledWaveEvents = new WeakMap<Wave, Wave>();
  private nativeWaveEvents = new WeakMap<Wave, Wave>();
  private scaledSamples = new WeakMap<Sample, Sample>();

  constructor(config: Partial<WaveConfig> = {}) {
    this.cfg = defaultWaveConfig();
    this.setConfig(config);
  }

  /** A copy of the current config. */
  get config(): WaveConfig {
    const c = this.cfg;
    return { ...c, breakPlan: c.breakPlan.map(p => [...p] as BreakPiece), breakStretch: { ...c.breakStretch } };
  }

  /** Replace some config values and drop every cache. */
  setConfig(patch: Partial<WaveConfig>): void {
    const next = { ...this.cfg, ...patch };
    if (!(next.scale > 0) || !Number.isFinite(next.scale)) throw new RangeError('Wave scale must be a positive number.');
    next.breakPlan = next.breakPlan.map(p => [...p] as BreakPiece);
    next.breakStretch = { ...next.breakStretch };
    this.cfg = next;
    this.L = next.scale;
    this.clock = Math.sqrt(next.scale);
    this.derive();
    this.clearCaches();
  }

  /** Everything that depends on the config only. Same expressions as the PEEL functions. */
  private derive(): void {
    const cfg = this.cfg, s = cfg.breakStretch;
    this.W1 = Math.sqrt(G * (1.25 * cfg.height + 1.6)) * cfg.phaseScale;
    this.S = this.W1 * cfg.setSpeedScale;
    this.SP = this.S * cfg.wavePeriod * .475;
    this.edit = cfg.breakPlan.length > 0 || s.scale !== 1 || s.offset !== 0;
    this.powH = Math.pow(cfg.height / 5.3, .62);
    this.lag = cfg.setPeel * cfg.reefLag;
    this.mir = cfg.mirror ? -1 : 1;
    if (cfg.mirror) this.lag = -this.lag;
    this.peaked = cfg.peakGain !== 0 || cfg.shoulderFade !== 0;
    this.spilling = cfg.curlMax !== 1 || cfg.curlByHeight !== 0;
    this.varied = cfg.setCountMin > 0 || cfg.setJitter !== 0 || cfg.gainJitter !== 0 || cfg.peakWander !== 0;
    this.late = cfg.collapseEnd - 1.65;
    this.ext = cfg.mirror || cfg.steepness !== 1 || this.peaked || this.spilling || this.varied || this.late !== 0 || cfg.troughDepth !== 0 || cfg.seed !== 0;
    this.tailExtra = 0;
    const span = this.SP, f = () => new Float64Array(25);
    const t: ControlTables = { fz: f(), swellY: f(), sz: f(), sy: f(), bz: f(), by: f(), inZ: f(), inY: f(), targetZ: f(), targetY: f(), r16: 0, r17: 0, t140: 0, t094: 0, t065: 0, t018: 0 };
    const thick = cfg.outerFullness * (1 + .28 * (cfg.lipThickness - 1));
    t.r16 = .92 * thick; t.r17 = 1.18 * thick; t.t140 = 1.40 * thick; t.t094 = .94 * thick; t.t065 = .65 * thick; t.t018 = .18 * thick;
    const crown = this.roundedOutside(17, 0, 0, 1, 1, 1), front = this.roundedOutside(16, 0, 0, 1, 1, 1);
    for (let j = 0; j < 25; j++) {
      const sh = SH[j], br = ROUND_BR[j];
      let sz = sh[0], sy = sh[1];
      if (j < 3) { sz = span; sy = 0; } else if (j > 21) { sz = -span; sy = 0; }
      else if (j === 3) sz = Math.min(18, span * .72);
      else if (j === 21) sz = -Math.min(23, span * .76);
      const fz = j < 3 ? span : j > 21 ? -span : (14 - j) * span / (j <= 14 ? 13 : 9);
      const swellY = j < 3 || j > 21 ? 0 : 5.61 * Math.exp(-Math.pow(fz / (span * .385), 2)) * (1 - smooth(.73, 1, Math.abs(fz) / span));
      let bz = mix(BR[j][0], br[0], cfg.roundness), by = mix(BR[j][1], br[1], cfg.roundness);
      t.inZ[j] = bz; t.inY[j] = by;
      if (j < 3) { bz = span; by = 0; } else if (j > 21) { bz = -span; by = 0; }
      else if (j === 3) bz = Math.min(18, span * .72);
      else if (j === 21) bz = -Math.min(23, span * .76);
      if (j >= 14 && j <= 18) { const a = (j - 14) * .46, k = (cfg.lipThickness - 1) * .28; bz += Math.cos(a) * k; by += Math.sin(a) * k; }
      if (cfg.troughDepth !== 0 && TROUGH[j] !== 0) { const k = cfg.troughDepth * TROUGH[j]; if (j <= 7) sy -= .35 * k; by -= k; }
      t.fz[j] = fz; t.swellY[j] = swellY; t.sz[j] = sz; t.sy[j] = sy; t.bz[j] = bz; t.by[j] = by;
      const shift = (front[0] - 3.587047701363427) * smooth(3, 12, j);
      t.targetZ[j] = BO[j][0] + shift; t.targetY[j] = BO[j][1] * crown[1] / 6.734227682985562;
    }
    this.tab = t;
    // An authored or slow wave can break later than PEEL's fixed lifetime allows: keep it alive until its foam is gone.
    if (this.ext) {
      let last = -Infinity;
      for (let x = -STRIP_HALF; x <= STRIP_HALF; x += 5) last = Math.max(last, this.reefBreakLine(x, 1 - Math.abs(cfg.setVariation) - Math.abs(cfg.gainJitter)));
      const need = (last + Math.abs(cfg.peakWander) * 2) / this.S + cfg.pitchTime * 1.4 + 2.5 + Math.max(0, this.late) + cfg.foamLife * POST_BREAK_RUNOUT + 2;
      this.tailExtra = Math.max(0, need - Math.max(350 / this.S, STRIP_HALF / cfg.setPeel + cfg.foamLife * POST_BREAK_RUNOUT + 12));
    }
  }

  /** Multiplier on PEEL's height envelope at un-mirrored x: the take-off peak and the fading shoulders. */
  private shape(xm: number): number {
    const c = this.cfg;
    let f = 1;
    if (c.peakGain !== 0) f += c.peakGain * Math.exp(-Math.pow((xm - c.peakX) / c.peakWidth, 2));
    if (c.shoulderFade !== 0) f *= 1 - c.shoulderFade * (1 - Math.exp(-Math.pow((xm - c.peakX) / c.fadeWidth, 2)));
    return f;
  }
  /** Most `curl` reaches in a column of this relative height (gain * envelope). */
  private curlCap(rel: number): number {
    const c = this.cfg;
    return clamp(c.curlMax + c.curlByHeight * (rel - 1), .04, 1);
  }

  clearCaches(): void {
    this.sectionCache.clear();
    this.cols.clear(); this.stash.length = 0; this.pool.length = 0; this.colT = NaN; this.colW = undefined;
    this.memoT = NaN; this.memoW = undefined; this.memoColumns = null;
    this.eventCacheTime = NaN; this.eventCache = [];
    this.scaledWaveEvents = new WeakMap(); this.nativeWaveEvents = new WeakMap();
    this.scaledSamples = new WeakMap();
  }

  // =====================================================================
  // NATIVE (L = 1) model. PEEL's functions, same names.
  // =====================================================================

  /** Phase speed, m/s (line 587). */
  waveSpeed1(): number { return this.W1; }
  /** Crest speed toward shore, m/s (line 234). */
  setSpeed(): number { return this.S; }
  /** Half-width in z of one wave strip (line 235). */
  setSpan(): number { return this.SP; }

  /** Seeded alongshore reef signal (line 540, without the authored spline). */
  reefRaw(xi: number): number {
    const cfg = this.cfg;
    if (this.mir < 0) xi = -xi;
    const a = TAU * (xi + cfg.reefOffset) / cfg.reefScale, seed = cfg.reefSeed * .731;
    return .64 * Math.sin(a + seed) + .25 * Math.sin(a * 1.731 + seed * 1.37 + 1.2) + .11 * cfg.reefRough * Math.sin(a * 3.173 + seed * .63 - 1.5);
  }
  /** [raw, lagged response] (line 237). */
  fixedReef(x: number): [number, number] {
    const cfg = this.cfg;
    const r = this.reefRaw(x), d = this.mir < 0 ? -(cfg.setPeel * cfg.reefLag) : cfg.setPeel * cfg.reefLag;
    return [r, .55 * r + .30 * this.reefRaw(x - d) + .15 * this.reefRaw(x - 2 * d)];
  }
  /** Crest line in plan: z offset of the crest reference at x (line 238). */
  setCrest(x: number): number {
    const cfg = this.cfg;
    if (this.mir < 0) return cfg.crestSkew * -x - .00029 * cfg.crestCurve * x * x + cfg.reefStrength * cfg.reefBend * this.reefRaw(x);
    return cfg.crestSkew * x - .00029 * cfg.crestCurve * x * x + cfg.reefStrength * cfg.reefBend * this.reefRaw(x);
  }

  private nativeContourSpeed(): number {
    const p = this.cfg;
    return Math.sqrt(G * (1.25 * p.height + 1.6)) * p.phaseScale * p.setSpeedScale;
  }
  /** The break line of a gain-1 wave before any authored contour (line 180, sets branch). */
  nativeBreakContour(x: number, shift = 0): number {
    const p = this.cfg, xm = this.mir < 0 ? -x : x;
    const r = this.reefRaw(x), v = p.setPeel, lag = this.mir < 0 ? -(v * p.reefLag) : v * p.reefLag;
    const response = .55 * r + .30 * this.reefRaw(x - lag) + .15 * this.reefRaw(x - 2 * lag), C = this.nativeContourSpeed();
    const stage = xm - p.breakShift - 9 * p.reefStrength * p.reefFocus * response;
    let env = (.80 + .20 * Math.exp(-Math.pow(x / p.shoulderLength, 2))) * (1 + p.reefStrength * p.reefHeight * r);
    if (this.peaked) env *= this.shape(xm - shift);
    return C * stage / p.setPeel + (p.height / .80 + p.tide - p.height * env / p.breakIndex) / p.reefSlope;
  }
  private hasBreakEdit(): boolean { return this.edit; }
  private stretchedSetExtraTime(): number {
    const cfg = this.cfg, s = cfg.breakStretch;
    if (s.scale === 1 && s.offset === 0) return this.tailExtra;
    const C = this.nativeContourSpeed(), base = Math.max(350 / C, STRIP_HALF / cfg.setPeel + cfg.foamLife * POST_BREAK_RUNOUT + 12);
    return Math.max(0, s.scale - 1) * base + Math.abs(s.offset) / C + this.tailExtra;
  }
  /** Seconds after its arrival for which a wave exists (native). The renderer bakes up to here. */
  nativeTail(): number {
    const cfg = this.cfg;
    return Math.max(350 / this.S, STRIP_HALF / cfg.setPeel + cfg.foamLife * POST_BREAK_RUNOUT + 12) + this.stretchedSetExtraTime();
  }

  /** Waves alive at time t, sorted by arrival (line 239). */
  eventList(t: number): Wave[] {
    if (this.eventCacheTime === t) return this.eventCache;
    const cfg = this.cfg;
    const result: Wave[] = [], count = Math.round(cfg.setCount), cycle = count * cfg.wavePeriod + cfg.setLull;
    const firstArrival = cfg.firstArrival;
    const originalFirst = Math.max(0, Math.floor((t - firstArrival) / cycle) - 1), extra = this.stretchedSetExtraTime();
    const first = extra === 0 ? originalFirst : Math.max(0, Math.floor((t - firstArrival) / cycle) - 1 - Math.ceil(extra / cycle)), last = originalFirst + 3;
    const varied = this.varied, seed = cfg.seed;
    for (let k = first; k <= last; k++) for (let j = 0; j < count; j++) {
      // Seeded set-to-set variation: a set may start late within its lull and be short of waves.
      let n = count, late = 0;
      if (varied) {
        late = cfg.setJitter * cfg.setLull * waveHash(seed, k, 0, 1);
        const least = Math.min(count, Math.round(cfg.setCountMin));
        if (least > 0) n = least + Math.floor(waveHash(seed, k, 0, 2) * (count - least + 1));
        if (j >= n) continue;
      }
      const arrival = varied ? firstArrival + k * cycle + j * cfg.wavePeriod + late : firstArrival + k * cycle + j * cfg.wavePeriod, age = t - arrival;
      if (extra === 0) { if (age < -530 / this.setSpeed() || age > Math.max(350 / this.setSpeed(), STRIP_HALF / cfg.setPeel + cfg.foamLife * POST_BREAK_RUNOUT + 12)) continue; }
      else if (age < -530 / this.setSpeed() - extra || age > Math.max(350 / this.setSpeed(), STRIP_HALF / cfg.setPeel + cfg.foamLife * POST_BREAK_RUNOUT + 12) + extra) continue;
      // The middle of a set is stronger; seeded, bounded set-to-set variation.
      const envelope = Math.sin(PI * (j + .7) / (n + .4));
      const variation = .75 * Math.sin(k * 1.71 + j * 2.13 + cfg.reefSeed * .13);
      const gain = 1 + cfg.setVariation * (.85 * envelope - .48 + .22 * variation);
      if (varied) {
        const wave: Wave = { arrival, gain: gain + cfg.gainJitter * (2 * waveHash(seed, k, j, 3) - 1), index: j, set: k, id: k * 16 + j };
        if (cfg.peakWander !== 0) wave.shift = cfg.peakWander * (2 * waveHash(seed, k, j, 4) - 1);
        result.push(wave);
        continue;
      }
      result.push({ arrival, gain, index: j, set: k, id: k * 16 + j });
    }
    result.sort((a, b) => a.arrival - b.arrival);
    this.eventCacheTime = t;
    return this.eventCache = result;
  }
  /** The wave whose age is nearest 1.6 s (line 257). PEEL's default wave. */
  setFocusWave(t: number): Wave | null {
    const waves = this.eventList(t);
    let best: Wave | null = null, score = 1e9;
    for (const w of waves) { const a = t - w.arrival; const s = Math.abs(a - 1.6); if (s < score) { best = w; score = s; } }
    return best;
  }

  /** Approach distance along z at which column x starts to break (line 262). */
  reefBreakLine(x: number, gain = 1, shift = 0): number {
    const cfg = this.cfg, xm = this.mir < 0 ? -x : x;
    const r = this.fixedReef(x), e = cfg.reefStrength;
    let envelope = (.80 + .20 * Math.exp(-Math.pow(x / cfg.shoulderLength, 2))) * (1 + e * cfg.reefHeight * r[0]);
    if (this.peaked) envelope *= this.shape(xm - shift);
    const peak = cfg.height * gain * envelope;
    const threshold = (cfg.height / .80 + cfg.tide - peak / cfg.breakIndex) / cfg.reefSlope;
    const delayedX = xm - cfg.breakShift - 9 * e * cfg.reefFocus * r[1];
    const original = this.setSpeed() * delayedX / cfg.setPeel + threshold;
    if (!this.hasBreakEdit()) return original;
    return original + breakPlanDelta(shift === 0 ? xm : clamp(xm - shift, -STRIP_HALF, STRIP_HALF), this.nativeBreakContour(x, shift), cfg.breakPlan, cfg.breakStretch);
  }
  /** `reefBreakLine` for one wave: its gain and its own shift along x. */
  waveBreakLine(x: number, w: Wave): number { return this.reefBreakLine(x, w.gain, w.shift ?? 0); }

  /** Break state of column x of wave w at time t (line 272). */
  setDetails(x: number, t: number, w: Wave | null): Details {
    if (!w) return { ...NO_WAVE };
    const cfg = this.cfg;
    const r = this.fixedReef(x), e = cfg.reefStrength, shift = w.shift ?? 0;
    let envelope = (.80 + .20 * Math.exp(-Math.pow(x / cfg.shoulderLength, 2))) * (1 + e * cfg.reefHeight * r[0]);
    if (this.peaked) envelope *= this.shape((this.mir < 0 ? -x : x) - shift);
    const peak = cfg.height * w.gain * envelope;
    const age = (this.setSpeed() * (t - w.arrival) - this.reefBreakLine(x, w.gain, shift)) / this.setSpeed();
    const pitch = cfg.pitchTime * Math.sqrt(Math.max(.25, peak / cfg.height));
    const shoal = smooth(-cfg.shoalLength / this.setSpeed(), 0, age);
    let curl = clamp(age / pitch, 0, 1);
    const collapse = smooth(pitch + .10, pitch + cfg.collapseEnd, age);
    const lifeAge = this.late === 0 ? age : age - this.late;
    const life = 1 - smooth(pitch + 2.5, pitch + 2.5 + cfg.foamLife * POST_BREAK_RUNOUT, lifeAge);
    const edge = smooth(-STRIP_HALF, -192, x) * (1 - smooth(192, STRIP_HALF, x));
    const amp = w.gain * envelope * mix(cfg.swellRatio, 1, shoal) * life * edge;
    // The fully sized evolution is returned verbatim above the terminal loss threshold.
    const end = remnantFold(edge * life);
    if (this.spilling) {
      const cap = this.curlCap(w.gain * envelope);
      if (cap < 1) curl *= cap;
      const d: Details = { curl, collapse, amp, age, shoal, impact: smooth(.96, 1, curl) * (end < 1 ? end : 1), peak, pitch, life, cap, foamQ: spillFoamQ(age, pitch, collapse) };
      if (end < 1) d.end = end;
      return d;
    }
    if (end < 1) return { curl, collapse, amp, age, shoal, impact: smooth(.96, 1, curl) * end, peak, pitch, life, end };
    return { curl, collapse, amp, age, shoal, impact: smooth(.96, 1, curl), peak, pitch, life };
  }
  /** [curl, collapse, amp] with the terminal fade applied (line 291). */
  setInfo(x: number, t: number, w: Wave | null): [number, number, number] {
    const d = this.setDetails(x, t, w);
    return d.end === undefined ? [d.curl, d.collapse, d.amp] : [d.curl * d.end, d.collapse * d.end, d.amp];
  }

  // --- profile construction (lines 99-129) ---
  private foldedInner(j: number, cz: number, cy: number): [number, number] {
    const b = BR[j], r = ROUND_BR[j], s = SH[j], cfg = this.cfg;
    return [mix(s[0], mix(b[0], r[0], cfg.roundness), cz), mix(s[1], mix(b[1], r[1], cfg.roundness), cy)];
  }
  /** Rebuilds controls 16-19 from the inner arch so the roof is not a flat shelf. */
  private roundedOutside(j: number, z: number, y: number, cz: number, cy: number, fold: number): [number, number] {
    if (j < 16 || j > 19) return [z, y];
    const blend = smooth(.12, .78, fold);
    if (blend === 0) return [z, y];
    const cfg = this.cfg;
    const thick = cfg.outerFullness * (1 + .28 * (cfg.lipThickness - 1));
    let tx: number, ty: number;
    if (j === 16 || j === 17) {
      const k = 27 - j, p = this.foldedInner(k, cz, cy), a = this.foldedInner(k - 1, cz, cy), b = this.foldedInner(k + 1, cz, cy);
      const dz = b[0] - a[0], dy = b[1] - a[1], len = Math.max(.0001, Math.hypot(dz, dy));
      const radius = (j === 16 ? .92 : 1.18) * thick;
      tx = p[0] - dy / len * radius; ty = p[1] + dz / len * radius;
    } else if (j === 18) {
      const p = this.foldedInner(9, cz, cy);
      tx = p[0] - 1.40 * thick; ty = p[1] + .94 * thick;
    } else { tx = z - .65 * thick; ty = y - .18 * thick; }
    return [mix(z, tx, blend), mix(y, ty, blend)];
  }
  /** Blends controls 3-15 toward the bore profile BO as the column collapses. */
  private postBreakControl(j: number, z: number, y: number, co: number, cap = 1): [number, number] {
    if (co <= 0) return [z, y];
    const fill = smooth(0, .82, co);
    if (cap < 1) {
      // A lip that never landed leaves no crown to keep: the whole section becomes the bore, a little lower.
      const T = this.tab;
      return [mix(z, T.targetZ[j], fill), mix(y, T.targetY[j] * mix(.88, 1, cap), fill)];
    }
    if (j >= 16) return [z, y * (1 - .03 * fill)];
    const crown = this.roundedOutside(17, 0, 0, 1, 1, 1), front = this.roundedOutside(16, 0, 0, 1, 1, 1);
    const shift = (front[0] - 3.587047701363427) * smooth(3, 12, j);
    const targetZ = BO[j][0] + shift, targetY = BO[j][1] * crown[1] / 6.734227682985562;
    return [mix(z, targetZ, fill), mix(y, targetY, fill)];
  }

  /**
   * Control point j (0..24) of a column, as [z, y] in profile metres (line 292).
   * `d` needs only shoal, curl, collapse and end, all dimensionless, so world or
   * native details both work. `span` is the NATIVE half-width, `setSpan()`.
   */
  setControl(j: number, d: Details, span: number): [number, number] {
    const cfg = this.cfg;
    const sh = SH[j], br = ROUND_BR[j];
    let sz = sh[0], sy = sh[1];
    // All three terminal control points coincide with the edge of the strip.
    if (j < 3) { sz = span; sy = 0; } else if (j > 21) { sz = -span; sy = 0; }
    else if (j === 3) sz = Math.min(18, span * .72);
    else if (j === 21) sz = -Math.min(23, span * .76);
    const fz = j < 3 ? span : j > 21 ? -span : (14 - j) * span / (j <= 14 ? 13 : 9);
    const swellY = j < 3 || j > 21 ? 0 : 5.61 * Math.exp(-Math.pow(fz / (span * .385), 2)) * (1 - smooth(.73, 1, Math.abs(fz) / span));
    const steep = cfg.steepness === 1 ? smooth(.04, 1, d.shoal) : smooth(.04, 1, d.shoal) * cfg.steepness;
    const unbrokenZ = mix(fz, sz, steep), unbrokenY = mix(swellY, sy, steep);
    let bz = mix(BR[j][0], br[0], cfg.roundness), by = mix(BR[j][1], br[1], cfg.roundness);
    if (j < 3) { bz = span; by = 0; } else if (j > 21) { bz = -span; by = 0; }
    else if (j === 3) bz = Math.min(18, span * .72);
    else if (j === 21) bz = -Math.min(23, span * .76);
    if (j >= 14 && j <= 18) { const a = (j - 14) * .46, k = (cfg.lipThickness - 1) * .28; bz += Math.cos(a) * k; by += Math.sin(a) * k; }
    let unY = unbrokenY;
    if (cfg.troughDepth !== 0 && TROUGH[j] !== 0) { const k = cfg.troughDepth * TROUGH[j]; if (j <= 7) unY = mix(swellY, sy - .35 * k, steep); by -= k; }
    const c = d.curl, cz = c * (2 - c), cy = c * c;
    let z = mix(unbrokenZ, bz, cz), y = mix(unY, by, cy);
    if (j >= 16 && j <= 19) [z, y] = this.roundedOutside(j, z, y, cz, cy, c);
    // Collapse is already post-impact. Preserve the outer-crown height through the join.
    if (d.collapse > 0 && j >= 3 && j <= 20) [z, y] = this.postBreakControl(j, z, y, d.collapse, d.cap);
    // Blend the WHOLE old cross-section with a single-valued swell.
    if (d.end !== undefined) { z = mix(fz, z, d.end); y = mix(swellY, y, d.end); }
    return [z, y];
  }

  /** Barrel/face width factor applied to profile z for column x (lines 341-342). */
  setColumnWidth(x: number, d: Details): number {
    const cfg = this.cfg, r = this.fixedReef(x);
    const fullWidth = Math.pow(cfg.height / 5.3, .62) * mix(1, cfg.hollow * (1 + cfg.reefStrength * cfg.reefPinch * r[1]), d.curl) * cfg.faceWidth;
    return d.end === undefined ? fullWidth : mix(1, fullWidth, d.end);
  }

  /** q -> [x, y, z] for one column from its 25 controls (line 320). */
  columnEvaluator(x: number, t: number, w: { arrival: number }, d: Details, controls: readonly Pt2[], width: number): (q: number) => Vec3 {
    const cfg = this.cfg;
    const center = this.setCrest(x) + this.setSpeed() * (t - w.arrival), xr = x;
    if (this.mir < 0) x = -x;
    return (q: number): Vec3 => {
      q = clamp(q, 0, 22);
      const j = Math.min(21, Math.floor(q)), a = q - j, b = 1 - a;
      const ww = [b * b * b / 6, (3 * a * a * a - 6 * a * a + 4) / 6, (-3 * a * a * a + 3 * a * a + 3 * a + 1) / 6, a * a * a / 6];
      let z = 0, y = 0;
      for (let k = 0; k < 4; k++) { z += ww[k] * controls[j + k][0]; y += ww[k] * controls[j + k][1]; }
      const support = smooth(.5, 3.5, q) * (1 - smooth(18.5, 21.5, q));
      z = z * mix(1, width, support) + center;
      const rough = cfg.chop * (.015 * Math.sin(x * 1.11 - t * 1.81) + .008 * Math.sin(x * 2.64 + q * .81 - t * 2.4)) * support * d.shoal * (d.end === undefined ? 1 : d.end);
      const turbulence = d.collapse * (d.end === undefined ? 1 : d.end) * support * smooth(-.1, 1, y) * (.105 * Math.sin(x * 1.24 + q * .35 - t * 3.8) + .045 * Math.sin(x * 2.54 - q * .54 + t * 4.2));
      y = (y + rough + turbulence) * cfg.height / 5.61 * d.amp;
      return [xr, y, z];
    };
  }

  // --- hot path: columns without closures or tuples -------------------------

  /** The parts of a column that depend on x and the wave's gain only. */
  private buildX(c: Col, x: number, w: Wave | null): void {
    const cfg = this.cfg, d = this.lag, e = cfg.reefStrength;
    const r0 = this.reefRaw(x), r1 = .55 * r0 + .30 * this.reefRaw(x - d) + .15 * this.reefRaw(x - 2 * d);
    const xm = this.mir < 0 ? -x : x;
    c.x = x; c.xm = xm; c.r0 = r0; c.r1 = r1;
    c.crest = cfg.crestSkew * xm - .00029 * cfg.crestCurve * x * x + e * cfg.reefBend * r0;
    if (!w) { c.envelope = 0; c.edge = 0; c.peak = 0; c.pitch = 0; c.breakLine = 0; c.cap = 1; return; }
    let envelope = (.80 + .20 * Math.exp(-Math.pow(x / cfg.shoulderLength, 2))) * (1 + e * cfg.reefHeight * r0);
    const shift = w.shift === undefined ? 0 : w.shift;
    if (this.peaked) envelope *= this.shape(xm - shift);
    const peak = cfg.height * w.gain * envelope;
    const threshold = (cfg.height / .80 + cfg.tide - peak / cfg.breakIndex) / cfg.reefSlope;
    const delayedX = xm - cfg.breakShift - 9 * e * cfg.reefFocus * r1;
    const run = this.S * delayedX / cfg.setPeel;
    let line = run + threshold;
    // nativeBreakContour(x) is `run` plus the gain-1 threshold.
    if (this.edit) line = line + breakPlanDelta(shift === 0 ? xm : clamp(xm - shift, -STRIP_HALF, STRIP_HALF), run + (cfg.height / .80 + cfg.tide - cfg.height * envelope / cfg.breakIndex) / cfg.reefSlope, cfg.breakPlan, cfg.breakStretch);
    c.cap = this.spilling ? this.curlCap(w.gain * envelope) : 1;
    c.envelope = envelope; c.peak = peak; c.breakLine = line;
    c.pitch = cfg.pitchTime * Math.sqrt(Math.max(.25, peak / cfg.height));
    c.edge = smooth(-STRIP_HALF, -192, x) * (1 - smooth(192, STRIP_HALF, x));
  }
  /** Break state at t (setDetails), width, centre and what the controls share. */
  private buildT(c: Col, t: number, w: Wave | null): void {
    const cfg = this.cfg, S = this.S;
    c.t = t; c.have = 0; c.sinA = NaN; c.frontZ = NaN; c.edgeZ = NaN;
    let arrival = t;
    if (!w) { c.curl = 0; c.collapse = 0; c.amp = 0; c.shoal = 0; c.end = 1; c.hasEnd = false; c.spill = 0; c.foamQ = 22; }
    else {
      arrival = w.arrival;
      const pitch = c.pitch, age = (S * (t - w.arrival) - c.breakLine) / S;
      const shoal = smooth(-cfg.shoalLength / S, 0, age);
      c.curl = clamp(age / pitch, 0, 1);
      c.collapse = smooth(pitch + .10, pitch + cfg.collapseEnd, age);
      if (c.cap < 1) { c.curl *= c.cap; c.spill = 1 - smooth(.3, .7, c.cap); c.foamQ = spillFoamQ(age, pitch, c.collapse); } else { c.spill = 0; c.foamQ = 22; }
      const life = 1 - smooth(pitch + 2.5, pitch + 2.5 + cfg.foamLife * POST_BREAK_RUNOUT, this.late === 0 ? age : age - this.late);
      c.amp = w.gain * c.envelope * mix(cfg.swellRatio, 1, shoal) * life * c.edge;
      c.shoal = shoal;
      const end = remnantFold(c.edge * life);
      if (end < 1) { c.end = end; c.hasEnd = true; } else { c.end = 1; c.hasEnd = false; }
    }
    const curl = c.curl;
    const fullWidth = this.powH * mix(1, cfg.hollow * (1 + cfg.reefStrength * cfg.reefPinch * c.r1), curl) * cfg.faceWidth;
    c.width = c.hasEnd ? mix(1, fullWidth, c.end) : fullWidth;
    c.center = c.crest + S * (t - arrival);
    c.steep = cfg.steepness === 1 ? smooth(.04, 1, c.shoal) : smooth(.04, 1, c.shoal) * cfg.steepness;
    const czf = c.czf = curl * (2 - curl), cyf = c.cyf = curl * curl;
    const blend = c.blend = smooth(.12, .78, curl);
    if (blend !== 0) {
      const T = this.tab, fiz = c.fiz, fiy = c.fiy;
      for (let i = 0; i < 4; i++) { const s = SH[9 + i]; fiz[i] = mix(s[0], T.inZ[9 + i], czf); fiy[i] = mix(s[1], T.inY[9 + i], cyf); }
    }
    c.fill = c.collapse > 0 ? smooth(0, .82, c.collapse) : 0;
  }
  /** Control point j of a column (setControl with the column's details and setSpan()). */
  private buildControl(c: Col, j: number): void {
    const T = this.tab, fz = T.fz[j], sw = T.swellY[j], steep = c.steep;
    let z = mix(mix(fz, T.sz[j], steep), T.bz[j], c.czf), y = mix(mix(sw, T.sy[j], steep), T.by[j], c.cyf);
    if (j >= 16 && j <= 19 && c.blend !== 0) {
      const fiz = c.fiz, fiy = c.fiy;
      let tx: number, ty: number;
      if (j === 16 || j === 17) {
        // foldedInner(k - 1), (k), (k + 1) with k = 27 - j; fiz/fiy hold j = 9..12.
        const k = 18 - j, dz = fiz[k + 1] - fiz[k - 1], dy = fiy[k + 1] - fiy[k - 1], len = Math.max(.0001, Math.hypot(dz, dy));
        const radius = j === 16 ? T.r16 : T.r17;
        tx = fiz[k] - dy / len * radius; ty = fiy[k] + dz / len * radius;
      } else if (j === 18) { tx = fiz[0] - T.t140; ty = fiy[0] + T.t094; }
      else { tx = z - T.t065; ty = y - T.t018; }
      z = mix(z, tx, c.blend); y = mix(y, ty, c.blend);
    }
    if (c.collapse > 0 && j >= 3 && j <= 20) {
      const fill = c.fill;
      if (c.cap < 1) { z = mix(z, T.targetZ[j], fill); y = mix(y, T.targetY[j] * mix(.88, 1, c.cap), fill); }
      else if (j >= 16) y = y * (1 - .03 * fill);
      else { z = mix(z, T.targetZ[j], fill); y = mix(y, T.targetY[j], fill); }
    }
    if (c.hasEnd) { z = mix(fz, z, c.end); y = mix(sw, y, c.end); }
    c.cz[j] = z; c.cy[j] = y; c.have |= 1 << j;
  }

  /** The column of (x, t, w) from the store, built on first use. */
  private col(x: number, t: number, w: Wave | null): Col {
    const cols0 = this.cols;
    if (t !== this.colT || w !== this.colW || (w !== null && (w.arrival !== this.colArrival || w.gain !== this.colGain))) {
      this.recycle(cols0); cols0.clear();
      this.colT = t; this.colW = w; this.colArrival = w ? w.arrival : NaN; this.colGain = w ? w.gain : NaN;
    }
    const cols = this.cols;
    let c = cols.get(x);
    if (!c) {
      // On overflow the old columns are dropped, never recycled: a caller may hold one.
      if (cols.size >= 4096) cols.clear();
      c = this.pool.pop() || new Col();
      this.buildX(c, x, w); this.buildT(c, t, w);
      c.cached = true; cols.set(x, c);
    }
    return c;
  }

  /** Point of the column at q: y in `ey`, z in `ez` (columnEvaluator). */
  private ev(c: Col, q: number): void {
    q = clamp(q, 0, 22);
    const j = Math.min(21, Math.floor(q)), a = q - j, b = 1 - a;
    const need = 15 << j;
    if ((c.have & need) !== need) for (let k = j; k < j + 4; k++) if (!(c.have & (1 << k))) this.buildControl(c, k);
    const w0 = b * b * b / 6, w1 = (3 * a * a * a - 6 * a * a + 4) / 6, w2 = (-3 * a * a * a + 3 * a * a + 3 * a + 1) / 6, w3 = a * a * a / 6;
    const cz = c.cz, cy = c.cy;
    let z = 0, y = 0;
    z += w0 * cz[j]; y += w0 * cy[j];
    z += w1 * cz[j + 1]; y += w1 * cy[j + 1];
    z += w2 * cz[j + 2]; y += w2 * cy[j + 2];
    z += w3 * cz[j + 3]; y += w3 * cy[j + 3];
    const support = smooth(.5, 3.5, q) * (1 - smooth(18.5, 21.5, q));
    this.ez = z * mix(1, c.width, support) + c.center;
    const cfg = this.cfg, x = c.xm, t = c.t, end = c.end;
    // A zero factor makes the term +-0, and y is never -0 here, so the sines can be skipped.
    let rough = 0, turbulence = 0;
    if (support !== 0) {
      if (cfg.chop !== 0 && c.shoal !== 0 && end !== 0) {
        let sinA = c.sinA;
        if (sinA !== sinA) sinA = c.sinA = Math.sin(x * 1.11 - t * 1.81);
        rough = cfg.chop * (.015 * sinA + .008 * Math.sin(x * 2.64 + q * .81 - t * 2.4)) * support * c.shoal * end;
      }
      const k = c.collapse * end * support * smooth(-.1, 1, y);
      if (k !== 0) turbulence = k * (.105 * Math.sin(x * 1.24 + q * .35 - t * 3.8) + .045 * Math.sin(x * 2.54 - q * .54 + t * 4.2));
    }
    this.ey = (y + rough + turbulence) * cfg.height / 5.61 * c.amp;
  }
  /** z only of the column at q. */
  private evZ(c: Col, q: number): number {
    q = clamp(q, 0, 22);
    const j = Math.min(21, Math.floor(q)), a = q - j, b = 1 - a;
    const need = 15 << j;
    if ((c.have & need) !== need) for (let k = j; k < j + 4; k++) if (!(c.have & (1 << k))) this.buildControl(c, k);
    const w0 = b * b * b / 6, w1 = (3 * a * a * a - 6 * a * a + 4) / 6, w2 = (-3 * a * a * a + 3 * a * a + 3 * a + 1) / 6, w3 = a * a * a / 6;
    const cz = c.cz;
    let z = 0;
    z += w0 * cz[j]; z += w1 * cz[j + 1]; z += w2 * cz[j + 2]; z += w3 * cz[j + 3];
    const support = smooth(.5, 3.5, q) * (1 - smooth(18.5, 21.5, q));
    return z * mix(1, c.width, support) + c.center;
  }
  /**
   * After impact the jet and the receiving ocean are a UNION of water. An
   * immersed lip tip is an internal interface; it must not replace the trough
   * under a board with a downward-facing skin. Overwrites `ey`/`ez`.
   */
  private buried(c: Col, q: number, py: number, pz: number): boolean {
    if (c.amp < .01 || c.curl < .85 || q < 8.5 || q > 18.5 || py > this.cfg.height * .12) return false;
    if (c.frontZ !== c.frontZ) { c.frontZ = this.evZ(c, 7); c.edgeZ = this.evZ(c, .015); }
    if (pz < c.frontZ || pz > c.edgeZ) return false;
    let lo = .015, hi = 7;
    for (let i = 0; i < 13; i++) { const mid = (lo + hi) / 2; if (this.evZ(c, mid) > pz) lo = mid; else hi = mid; }
    this.ev(c, (lo + hi) / 2);
    return py < this.ey + .012;
  }
  /** setSurface without the normal: point in s1/s2, dP/dx in sx*, dP/dq in sq*. */
  private surf(c: Col, q: number, w: Wave | null): void {
    const x = c.x, t = c.t, A = this.fdA, B = this.fdB;
    this.ev(c, q); this.s1 = this.ey; this.s2 = this.ez;
    this.buildX(A, x + .05, w); this.buildT(A, t, w); this.ev(A, q);
    const ay = this.ey, az = this.ez;
    this.buildX(B, x - .05, w); this.buildT(B, t, w); this.ev(B, q);
    this.sx0 = (A.x - B.x) * 10; this.sx1 = (ay - this.ey) * 10; this.sx2 = (az - this.ez) * 10;
    const lo = Math.max(.00001, q - .003), hi = Math.min(21.99999, q + .003), inv = 1 / (hi - lo);
    this.ev(c, hi);
    const hy = this.ey, hz = this.ez;
    this.ev(c, lo);
    this.sq0 = (x - x) * inv; this.sq1 = (hy - this.ey) * inv; this.sq2 = (hz - this.ez) * inv;
  }
  /** The Sample of the last surf(c, q, w). */
  private sample(c: Col, q: number, w: Wave | null): Sample {
    const dx: Vec3 = [this.sx0, this.sx1, this.sx2], dq: Vec3 = [this.sq0, this.sq1, this.sq2];
    return { p: [c.x, this.s1, this.s2], dx, dq, n: unit(cross(dx, dq)), x: c.x, q, wave: w };
  }

  /** Memoised column closure for exact (t, wave, x) (line 333). */
  cachedColumn(x: number, t: number, w: Wave | null): Column {
    let columns: Map<number, Column>;
    if (this.memoColumns && this.memoT === t && this.memoW === w) columns = this.memoColumns;
    else {
      let bucket = this.sectionCache.get(t);
      if (!bucket) {
        bucket = new Map();
        this.sectionCache.set(t, bucket);
        if (this.sectionCache.size > 7) this.sectionCache.delete(this.sectionCache.keys().next().value!);
      }
      const key = w ? w.id + ':' + w.arrival + ':' + w.gain : 'none';
      let found = bucket.get(key);
      if (!found) { found = new Map(); bucket.set(key, found); }
      columns = found;
      this.memoT = t; this.memoW = w; this.memoColumns = columns;
    }
    let c = columns.get(x);
    if (!c) {
      // A column of its own: the closure outlives the hot-path store.
      const own = new Col();
      this.buildX(own, x, w); this.buildT(own, t, w);
      const fn = ((q: number): Vec3 => { this.ev(own, q); return [x, this.ey, this.ez]; }) as Column;
      fn.buried = (q: number, point: Vec3): boolean => this.buried(own, q, point[1], point[2]);
      c = fn;
      if (columns.size >= 2048) columns.delete(columns.keys().next().value!);
      columns.set(x, c);
    }
    return c;
  }

  /** Sheet point at (x, q) (line 360). */
  setCorePoint(x: number, q: number, t: number, w: Wave | null): Vec3 {
    const c = this.col(x, t, w);
    this.ev(c, q);
    return [c.x, this.ey, this.ez];
  }
  /** Point, tangents (central differences) and normal (line 361). */
  setSurface(x: number, q: number, t: number, w: Wave | null): Sample {
    const c = this.col(x, t, w);
    this.surf(c, q, w);
    const s = this.sample(c, q, w);
    s.x = x; s.p[0] = c.x;
    return s;
  }
  /** The flat ocean between strips: y = 0 (line 366, sets branch). */
  oceanSurface(p: Vec3): ClosestSample {
    return { p: [p[0], 0, p[2]], dx: [1, 0, 0], dq: [0, 0, -1], n: [0, 1, 0], x: p[0], q: 2, wave: null, ocean: true, distance: p[1], euclidean: Math.abs(p[1]) };
  }
  /** The wave whose strip contains p, or null (line 371). */
  waveAtPoint(p: Vec3, t: number): Wave | null {
    if (Math.abs(p[0]) >= 249.99) return null;
    const z = p[2] - this.setCrest(p[0]), span = this.SP, S = this.S;
    let best: Wave | null = null, dmin = Infinity;
    for (const w of this.eventList(t)) { const d = Math.abs(z - S * (t - w.arrival)); if (d < span && d < dmin) { best = w; dmin = d; } }
    return best;
  }

  /**
   * Closest sheet point to p by safeguarded Gauss-Newton from q = guess (line 377).
   * `w` undefined = pick the wave at p; null = flat ocean.
   */
  setClosest(p: Vec3, guess: number, t: number, range: readonly [number, number] = [.03, 21.97], iterations = 3, w?: Wave | null): ClosestSample {
    if (w === undefined) w = this.waveAtPoint(p, t);
    if (!w) return this.oceanSurface(p);
    return this.closestCore(p, guess, t, range[0], range[1], iterations, w);
  }
  private closestCore(p: Vec3, guess: number, t: number, r0: number, r1: number, iterations: number, w: Wave): ClosestSample {
    const cfg = this.cfg, p0 = p[0], p1 = p[1], p2 = p[2];
    let x = p0, q = clamp(guess, r0, r1);
    let c = this.col(x, t, w);
    // A crest can move underneath a nearly stationary board. Never trust an old
    // spline parameter after the face has moved away from it.
    this.ev(c, q);
    const startY = this.ey, startZ = this.ez;
    if (this.buried(c, q, startY, startZ) || Math.abs(startZ - p2) > 1.5 || Math.abs(startY - p1) > 2.5) {
      let best = Infinity;
      for (let k = .05; k < 22; k += .40) {
        this.ev(c, k);
        const y = this.ey, z = this.ez, dd = this.buried(c, k, y, z) ? Infinity : (c.x - p0) ** 2 + (y - p1) ** 2 + (z - p2) ** 2;
        if (dd < best) { q = k; best = dd; }
      }
    }
    // `fresh`: the scratch surface is the one at the current (c, q).
    let fresh = false;
    for (let k = 0; k < Math.max(3, iterations); k++) {
      this.surf(c, q, w); fresh = true;
      const sx0 = this.sx0, sx1 = this.sx1, sx2 = this.sx2, sq0 = this.sq0, sq1 = this.sq1, sq2 = this.sq2;
      const rx = p0 - c.x, ry = p1 - this.s1, rz = p2 - this.s2;
      const e = sx0 * sx0 + sx1 * sx1 + sx2 * sx2, f = sx0 * sq0 + sx1 * sq1 + sx2 * sq2, g = sq0 * sq0 + sq1 * sq1 + sq2 * sq2;
      const a = rx * sx0 + ry * sx1 + rz * sx2, b = rx * sq0 + ry * sq1 + rz * sq2, det = Math.max(1e-9, e * g - f * f);
      const dx = clamp((g * a - f * b) / det, -2, 2), dq = clamp((e * b - f * a) / det, -1, 1);
      const old = (c.x - p0) ** 2 + (this.s1 - p1) ** 2 + (this.s2 - p2) ** 2;
      if (dx * dx + dq * dq < 1e-10) break;
      // Backtracking matters near a pitching jet: unconstrained Newton steps
      // bounce between opposite skins, manufacturing metres of penetration.
      let accepted = false;
      for (let scale = 1; scale >= .03125; scale *= .5) {
        const xx = x + dx * scale, qq = clamp(q + dq * scale, r0, r1);
        let trial = c;
        if (xx !== x) { trial = this.pool.pop() || new Col(); trial.cached = false; this.buildX(trial, xx, w); this.buildT(trial, t, w); }
        this.ev(trial, qq);
        const y = this.ey, z = this.ez;
        if (!this.buried(trial, qq, y, z) && (trial.x - p0) ** 2 + (y - p1) ** 2 + (z - p2) ** 2 <= old + 1e-10) {
          if (trial !== c) { if (!c.cached) this.pool.push(c); c = trial; }
          x = xx; q = qq; accepted = true; fresh = false; break;
        }
        if (trial !== c) this.pool.push(trial);
      }
      if (!accepted) break;
    }
    if (!fresh) this.surf(c, q, w);
    const out = this.sample(c, q, w) as ClosestSample;
    // Keep the final column for the fluid query that usually follows.
    if (!c.cached) { c.cached = true; if (this.cols.size >= 4096) this.cols.clear(); this.cols.set(c.x, c); }
    const n = out.n, ox = p0 - c.x, oy = p1 - this.s1, oz = p2 - this.s2;
    out.distance = ox * n[0] + oy * n[1] + oz * n[2];
    out.euclidean = Math.sqrt((c.x - p0) ** 2 + (this.s1 - p1) ** 2 + (this.s2 - p2) ** 2);
    // No air pockets exist far below the receiving water.
    if (p1 < -cfg.height * .18 - .15 - cfg.troughDepth * cfg.height / 5.61) out.distance = -out.euclidean;
    return out;
  }
  /** `setClosest` on the wave at p, optionally with a global search over q first (line 406). */
  setNearest(p: Vec3, guess: number, t: number, global = false): ClosestSample {
    const w = this.waveAtPoint(p, t);
    if (!w) return this.oceanSurface(p);
    let q = guess;
    if (global) {
      let best = Infinity;
      const c = this.col(p[0], t, w);
      for (let a = .05; a <= 21.95; a += .35) {
        this.ev(c, a);
        const y = this.ey, z = this.ez, d = this.buried(c, a, y, z) ? Infinity : (p[1] - y) ** 2 + (p[2] - z) ** 2;
        if (d < best) { best = d; q = a; }
      }
    }
    return this.closestCore(p, q, t, .015, 21.985, global ? 5 : 3, w);
  }

  /**
   * Water velocity at a surface sample from the surface's normal motion plus a
   * prescribed tangential slip (line 423). Sets mode: carrier = [0, 0, C].
   */
  private materialFlow(s: Sample, geom: Vec3, C: number, carrier: Vec3, fold: number, collapse: number, peak: number, spill = 0, foamQ = 22): Fluid {
    const cfg = this.cfg;
    const up = unit(s.dq), along = unit(project(s.dx, up));
    const jet = smooth(.5, .94, fold) * (1 - smooth(.60, 1, collapse));
    const skin = smooth(6.2, 8.3, s.q) * (1 - smooth(18, 19.4, s.q));
    const head = G * cfg.height * cfg.lipJet ** 2;
    const base = transportSpeed(this.waveSpeed1(), s.p[1]);
    const jetSpeed = Math.sqrt(head + 2 * G * Math.max(0, peak - s.p[1]));
    let speed = mix(base, jetSpeed, jet * skin);
    const flat = 1 - smooth(.04, .75, Math.max(0, s.p[1]));
    speed = mix(speed, C, flat * (1 - jet * skin));
    const sign = 1 - 2 * smooth(12.25, 12.75, s.q) * jet;
    let tangent = mul(up, sign);
    const cap = jet * Math.exp(-Math.pow((s.q - 12.50) / .63, 4));
    tangent = unit(add(mul(tangent, 1 - cap), mul(unit([0, -1, .22]), cap)));
    // Tangential remeshing is not water transport. Keep the EXACT normal motion
    // of the visible surface and prescribe only the material slip.
    const normal = mul(s.n, dot(sub(geom, carrier), s.n));
    let velocity = add(add(carrier, normal), mul(tangent, speed));
    // Scale material current, not geometric contact velocity. (Sets: the frame is at rest.)
    const worldV = add(velocity, [0, 0, 0]);
    velocity = add(velocity, mul(project(worldV, s.n), cfg.flowScale - 1));
    let roller = collapse * smooth(.15, 1, s.p[1]) * smooth(2, 5, s.q) * (1 - smooth(18, 21, s.q));
    // A spilling column pushes only where its foam already is.
    if (spill !== 0) roller *= mix(1, smooth(foamQ - 1.2, foamQ + .4, s.q), spill);
    velocity = add(velocity, mul(project([0, 0, C * .28 * roller], s.n), cfg.flowScale));
    return { velocity, geometricVelocity: geom, upface: up, along, speed, jetWeight: jet * skin, outflow: cap };
  }
  /** Water velocity at a native surface sample (line 448). */
  setFluid(s: Sample, t: number): Fluid {
    if (s.ocean) return { velocity: [0, 0, 0], geometricVelocity: [0, 0, 0], upface: unit(s.dq), along: unit(s.dx), speed: 0, jetWeight: 0, outflow: 0 };
    const w = s.wave, c = this.col(s.x, t, w), A = this.fdA, x = c.x, C = this.S;
    // The same column 2 ms later and earlier: everything that depends on x only is shared.
    A.x = x; A.xm = c.xm; A.cap = c.cap; A.r0 = c.r0; A.r1 = c.r1; A.crest = c.crest; A.envelope = c.envelope; A.edge = c.edge; A.peak = c.peak; A.pitch = c.pitch; A.breakLine = c.breakLine;
    this.buildT(A, t + .002, w); this.ev(A, s.q);
    const y = this.ey, z = this.ez;
    this.buildT(A, t - .002, w); this.ev(A, s.q);
    const geom: Vec3 = [(x - x) * 250, (y - this.ey) * 250, (z - this.ez) * 250];
    return this.materialFlow(s, geom, C, [0, 0, C], c.curl * c.end, c.collapse * c.end, c.peak, c.spill, c.foamQ);
  }

  /** Lip tip (q = 12.5) against the receiving water directly below it (line 454). */
  setLipContact(x: number, t: number, w: Wave | null): LipContact {
    const c = this.col(x, t, w);
    this.ev(c, 12.5);
    const tip: Vec3 = [c.x, this.ey, this.ez];
    let lo = 1.5, hi = 6;
    for (let i = 0; i < 15; i++) { const q = (lo + hi) / 2; if (this.evZ(c, q) > tip[2]) lo = q; else hi = q; }
    this.ev(c, (lo + hi) / 2);
    const receiving: Vec3 = [c.x, this.ey, this.ez];
    return { tip, receiving, gap: tip[1] - receiving[1], touching: tip[1] <= receiving[1], wave: w?.id ?? null };
  }

  /**
   * Highest non-buried surface point directly above plan point (x, z) (line 1104).
   * About 90 point evaluations. For placement, cameras and remote players, not
   * for ride contact: the contact solver is the folded-surface `setClosest`.
   */
  lineupSurface(x: number, z: number, t: number): ClosestSample {
    const w = this.waveAtPoint([x, 0, z], t);
    if (!w) return this.oceanSurface([x, 0, z]);
    const c = this.col(x, t, w);
    let previous = this.evZ(c, .015), previousQ = .015, best: Sample | null = null;
    for (let q = .265; q <= 22.015; q += .25) {
      const qq = Math.min(q, 21.985), point = this.evZ(c, qq);
      if ((previous - z) * (point - z) <= 0) {
        let lo = previousQ, hi = qq;
        const sgn = previous >= z;
        for (let k = 0; k < 19; k++) { const m = (lo + hi) / 2; if ((this.evZ(c, m) >= z) === sgn) lo = m; else hi = m; }
        const v = (lo + hi) / 2;
        this.ev(c, v);
        const py = this.ey;
        if (!this.buried(c, v, py, this.ez) && (!best || py > best.p[1])) best = this.setSurface(x, v, t, w);
      }
      previous = point; previousQ = qq;
    }
    const result = (best || this.oceanSurface([x, 0, z])) as ClosestSample;
    result.distance = 0; result.euclidean = 0;
    return result;
  }

  /**
   * Signed distance to water that keeps the air pocket under the roof as air:
   * winding count over the whole folded cross-section (line 1290). Negative = in
   * water. About 180 point evaluations.
   */
  stanceWaterProbe(p: Vec3, t: number): { distance: number; n: Vec3 } {
    const w = this.waveAtPoint(p, t);
    if (!w) { const s = this.oceanSurface(p); return { distance: s.distance, n: s.n }; }
    const c = this.col(p[0], t, w), p1 = p[1], p2 = p[2];
    const firstZ = this.evZ(c, .015), lastZ = this.evZ(c, 21.985);
    if (p2 > Math.max(firstZ, lastZ) || p2 < Math.min(firstZ, lastZ)) {
      const s = this.oceanSurface(p); return { distance: s.distance, n: s.n };
    }
    this.ev(c, .015);
    let winding = 0, best = Infinity, bestQ = .015, ay = this.ey, az = this.ez, qa = .015;
    for (let i = 1; i <= 176; i++) {
      const qb = i === 176 ? 21.985 : i * .125;
      this.ev(c, qb);
      const by = this.ey, bz = this.ez, dy = by - ay, dz = bz - az;
      const u = clamp(((p1 - ay) * dy + (p2 - az) * dz) / Math.max(1e-16, dy * dy + dz * dz), 0, 1);
      const dd = (p1 - ay - u * dy) ** 2 + (p2 - az - u * dz) ** 2;
      if (dd < best) { best = dd; bestQ = mix(qa, qb, u); }
      if ((az > p2) !== (bz > p2)) {
        let lo = qa, hi = qb;
        const side = az > p2;
        for (let k = 0; k < 9; k++) { const mid = (lo + hi) * .5; if ((this.evZ(c, mid) > p2) === side) lo = mid; else hi = mid; }
        this.ev(c, (lo + hi) * .5);
        if (this.ey > p1) winding += side ? 1 : -1;
      }
      ay = by; az = bz; qa = qb;
    }
    // Refine distance/normal with the existing query, from the globally selected branch.
    const s = this.closestCore(p, bestQ, t, .015, 21.985, 6, w);
    return { distance: (winding > 0 ? -1 : 1) * length(sub(p, s.p)), n: s.n };
  }

  // =====================================================================
  // WORLD API. Froude dilation by L = config.scale (lines 599-651, 1008-1055):
  //   P_L(x, q, t) = L * P_1(x/L, q, t/sqrt(L)); velocities * sqrt(L).
  // At L = 1 each method calls the native one with its arguments untouched.
  // =====================================================================

  private toNativeWave<T extends Wave | null | undefined>(w: T): T {
    if (!w || this.L === 1) return w;
    let r = this.nativeWaveEvents.get(w);
    if (!r) { r = { ...w, arrival: w.arrival / this.clock }; if (w.shift !== undefined) r.shift = w.shift / this.L; this.nativeWaveEvents.set(w, r); this.scaledWaveEvents.set(r, w); }
    return r as T;
  }
  private toWorldWave<T extends Wave | null>(w: T): T {
    if (!w || this.L === 1) return w;
    let r = this.scaledWaveEvents.get(w);
    if (!r) { r = { ...w, arrival: w.arrival * this.clock }; if (w.shift !== undefined) r.shift = w.shift * this.L; this.scaledWaveEvents.set(w, r); this.nativeWaveEvents.set(r, w); }
    return r as T;
  }
  private scaledSample<T extends Sample>(s: T): T {
    const L = this.L;
    if (L === 1) return s;
    // dx = dP/dx and the normal are dimensionless; dq = dP/dq is a length.
    const r: T = { ...s, p: mul(s.p, L), dq: mul(s.dq, L), x: s.x * L, wave: this.toWorldWave(s.wave) };
    if (s.distance !== undefined) r.distance = s.distance * L;
    if (s.euclidean !== undefined) r.euclidean = s.euclidean * L;
    this.scaledSamples.set(r, s);
    return r;
  }
  private nativeSample(s: Sample): Sample {
    const L = this.L;
    return this.scaledSamples.get(s) || { ...s, p: mul(s.p, 1 / L), dq: mul(s.dq, 1 / L), x: s.x / L, wave: this.toNativeWave(s.wave) };
  }

  /** The Froude length scale L. */
  get scale(): number { return this.L; }
  /** sqrt(L): world time = native time * timeScale; same factor for velocities. */
  get timeScale(): number { return this.clock; }
  /** Half-length of the strip along x, world metres. No wave exists beyond it. */
  halfLength(): number { return STRIP_HALF * this.L; }

  /** Crest speed toward shore (+z), m/s. */
  speed(): number { return this.L === 1 ? this.setSpeed() : this.setSpeed() * this.clock; }
  /** Phase speed, m/s. */
  waveSpeed(): number { return this.L === 1 ? this.waveSpeed1() : this.waveSpeed1() * this.clock; }
  /** Half-width in z of one wave strip, m. */
  span(): number { return this.L === 1 ? this.setSpan() : this.setSpan() * this.L; }
  /** z of the crest reference line at x. */
  crest(x: number): number { return this.L === 1 ? this.setCrest(x) : this.setCrest(x / this.L) * this.L; }
  /** Approach distance at which column x starts to break, for a wave of this gain. */
  breakLine(x: number, gain = 1): number { return this.L === 1 ? this.reefBreakLine(x, gain) : this.reefBreakLine(x / this.L, gain) * this.L; }

  /** True when any spot extension is in use (anything PEEL's own wave does not have). */
  get extended(): boolean { return this.ext; }
  /**
   * Native z, relative to the crest line, of the line along which the still water has
   * PEEL's reference depth: the seabed the renderer shows. PEEL's plane for PEEL's wave,
   * otherwise it follows the break line of a gain-1 wave.
   */
  seabedLine(x: number): number {
    const cfg = this.cfg;
    if (!this.ext) return this.S * (x - cfg.breakShift) / Math.max(.1, cfg.setPeel);
    return this.reefBreakLine(clamp(x, -STRIP_HALF, STRIP_HALF)) - (cfg.height / .80 + cfg.tide - cfg.height / cfg.breakIndex) / cfg.reefSlope;
  }
  /** True when the wave is reflected in x (config.mirror). */
  get mirrored(): boolean { return this.mir < 0; }
  /**
   * +1 when the wave as a whole peels toward +x (a left for a rider facing shore, PEEL's
   * wave), -1 when it is mirrored (a right). On a peak the local direction differs:
   * see `peel`.
   */
  get peelSign(): number { return this.mir; }
  /** Approach distance at which column x of this particular wave starts to break (its gain and shift). */
  breakLineOf(x: number, w: Wave): number {
    if (this.L === 1) return this.waveBreakLine(x, w);
    return this.reefBreakLine(x / this.L, w.gain, (w.shift ?? 0) / this.L) * this.L;
  }
  /** World z at which column x of wave w starts to break. */
  breakZ(x: number, w: Wave): number { return this.crest(x) + this.breakLineOf(x, w); }
  /** World time at which column x of wave w starts to break. */
  breakTime(x: number, w: Wave): number { return w.arrival + this.breakLineOf(x, w) / this.speed(); }
  /**
   * Velocity along x, m/s, of the edge of the breaking section of wave w at x: positive
   * = the curl is travelling toward +x there. +-Infinity where a stretch breaks at once
   * (a closeout). The open face lies on the side the curl travels toward.
   */
  peel(x: number, w: Wave): number {
    const h = .5 * this.L, slope = (this.breakLineOf(x + h, w) - this.breakLineOf(x - h, w)) / (2 * h);
    return slope === 0 ? Infinity : this.speed() / slope;
  }

  /** Waves alive at time t, sorted by arrival. Do not mutate the result. */
  waves(t: number): Wave[] {
    if (this.L === 1) return this.eventList(t);
    return this.eventList(t / this.clock).map(w => this.toWorldWave(w));
  }
  /** The wave whose age is nearest 1.6 s native (PEEL's default wave for sampling). */
  focusWave(t: number): Wave | null { return this.L === 1 ? this.setFocusWave(t) : this.toWorldWave(this.setFocusWave(t / this.clock)); }
  /** The wave whose strip contains p, or null on flat ocean. */
  waveAt(p: Vec3, t: number): Wave | null {
    if (this.L === 1) return this.waveAtPoint(p, t);
    return this.toWorldWave(this.waveAtPoint(mul(p, 1 / this.L), t / this.clock));
  }
  /** Time at which the crest reference of w passes plan point (x, z) (line 3740). */
  passage(w: Wave, x: number, z: number): number { return w.arrival + (z - this.crest(x)) / this.speed(); }

  /** Break state of column x of wave w. age and pitch in seconds, peak in metres. */
  details(x: number, t: number, w: Wave | null): Details {
    if (this.L === 1) return this.setDetails(x, t, w);
    const d = this.setDetails(x / this.L, t / this.clock, this.toNativeWave(w));
    return { ...d, age: d.age * this.clock, peak: d.peak * this.L, ...(d.pitch === undefined ? {} : { pitch: d.pitch * this.clock }) };
  }
  /** [curl, collapse, amp] with the terminal fade applied. */
  info(x: number, t: number, w: Wave | null): [number, number, number] {
    return this.L === 1 ? this.setInfo(x, t, w) : this.setInfo(x / this.L, t / this.clock, this.toNativeWave(w));
  }
  /**
   * Control point j of a column as [z, y] in NATIVE profile metres, for the
   * renderer's bake. `span` is `nativeSpan()`. Multiply by `scale` for world.
   */
  control(j: number, d: Details, span: number): [number, number] { return this.setControl(j, d, span); }
  /** `setSpan()`: the span argument that `control` expects. */
  nativeSpan(): number { return this.setSpan(); }

  /** Sheet point at (x, q). */
  point(x: number, q: number, t: number, w: Wave | null): Vec3 {
    if (this.L === 1) return this.setCorePoint(x, q, t, w);
    return mul(this.setCorePoint(x / this.L, q, t / this.clock, this.toNativeWave(w)), this.L);
  }
  /** Sheet point with tangents and normal. */
  surface(x: number, q: number, t: number, w: Wave | null): Sample {
    if (this.L === 1) return this.setSurface(x, q, t, w);
    return this.scaledSample(this.setSurface(x / this.L, q, t / this.clock, this.toNativeWave(w)));
  }
  /** Closest sheet point to p starting from q = guess. `w` undefined = wave at p. */
  closest(p: Vec3, guess: number, t: number, range: readonly [number, number] = [.03, 21.97], iterations = 3, w?: Wave | null): ClosestSample {
    if (this.L === 1) return this.setClosest(p, guess, t, range, iterations, w);
    return this.scaledSample(this.setClosest(mul(p, 1 / this.L), guess, t / this.clock, range, iterations, this.toNativeWave(w)));
  }
  /**
   * The standard contact query: closest point on the wave at p (or flat ocean),
   * warm-started at guessQ. `global` first searches all q in the column of p.
   */
  nearest(p: Vec3, guessQ: number, t: number, global = false): ClosestSample {
    if (this.L === 1) return this.setNearest(p, guessQ, t, global);
    return this.scaledSample(this.setNearest(mul(p, 1 / this.L), guessQ, t / this.clock, global));
  }
  /** Water velocity at a sample returned by `surface`, `closest` or `nearest`. */
  fluid(s: Sample, t: number): Fluid {
    if (this.L === 1) return this.setFluid(s, t);
    const f = this.setFluid(this.nativeSample(s), t / this.clock), c = this.clock;
    return { ...f, velocity: mul(f.velocity, c), geometricVelocity: mul(f.geometricVelocity, c), speed: f.speed * c };
  }
  /** Highest non-buried surface point above plan point (x, z). ~90 point evals. */
  surfaceAbove(x: number, z: number, t: number): ClosestSample {
    if (this.L === 1) return this.lineupSurface(x, z, t);
    return this.scaledSample(this.lineupSurface(x / this.L, z / this.L, t / this.clock));
  }
  /** Height of the highest non-buried surface above plan point (x, z). */
  heightAt(x: number, z: number, t: number): number { return this.surfaceAbove(x, z, t).p[1]; }
  /** Signed distance to water (negative = submerged) respecting the air pocket. */
  waterProbe(p: Vec3, t: number): { distance: number; n: Vec3 } {
    if (this.L === 1) return this.stanceWaterProbe(p, t);
    const r = this.stanceWaterProbe(mul(p, 1 / this.L), t / this.clock);
    return { distance: r.distance * this.L, n: r.n };
  }
  /** True when p is in water; the tube's air pocket counts as air. */
  insideWater(p: Vec3, t: number): boolean { return this.waterProbe(p, t).distance < 0; }
  /** Lip tip against the receiving water below it. */
  lipContact(x: number, t: number, w: Wave | null): LipContact {
    if (this.L === 1) return this.setLipContact(x, t, w);
    const r = this.setLipContact(x / this.L, t / this.clock, this.toNativeWave(w)), L = this.L;
    return { ...r, tip: mul(r.tip, L), receiving: mul(r.receiving, L), gap: r.gap * L };
  }
}
