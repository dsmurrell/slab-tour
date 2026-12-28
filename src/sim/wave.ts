// One breaking wave, described in the wave's own moving frame.
// x runs along the crest in the direction the wave peels (the rider travels toward +x).
// Each slice x breaks at time T(x); the curl is where T(x) == now.
import { Rng, clamp, lerp, smooth } from './math';

export type WaveKind = 'beach' | 'point' | 'reef' | 'slab' | 'wedge' | 'shore';
export interface WaveSpec {
  kind: WaveKind;
  /** Face height in metres. */ H: number;
  /** Rideable length in metres. */ len: number;
  /** Typical peel speed, m/s. */ peel: number;
  /** 0 crumbly .. 1 square barrel. */ hollow: number;
  /** 0 soft .. 1 heavy: lip throw, foam tolerance, wipeout cost. */ power: number;
  /** 0..1: how many fast and closing sections. */ racy: number;
  /** 0..1: side-wave peaks that run along the wave. */ wedge: number;
  /** 0..1: shallow reef danger. */ reef: number;
}
export interface Sample {
  /** Local face height. */ H: number;
  /** Tangent angle at the crest, radians. */ phiTop: number;
  /** Break progress: <=0 unbroken, 0..1 lip falling, >1 whitewater. */ b: number;
  /** Seconds until this slice breaks (negative once broken). */ until: number;
  /** 0 shoulder .. 1 right at the curl. */ p: number;
  /** Seconds the lip takes to fall. */ tau: number;
  /** Peel speed here. */ peel: number;
  /** Arc length of the face from trough to crest. */ S: number;
  /** True if the falling lip leaves a tube you can ride. */ tube: boolean;
  /** Hollowness here. */ hol: number;
  /** Extra height from a passing wedge peak, 0..1. */ bump: number;
}
export const newSample = (): Sample => ({ H: 1, phiTop: 1, b: 0, until: 9, p: 0, tau: 1, peel: 7, S: 2, tube: false, hol: 0, bump: 0 });

export const FACE_POW = 1.3;
/** Height reached per metre of arc for a face whose crest angle is phiTop. */
export function riseFactor(phiTop: number) { let s = 0; const n = 12; for (let i = 0; i < n; i++) s += Math.sin(phiTop * Math.pow((i + 0.5) / n, FACE_POW)); return s / n; }

export interface Peak { x0: number; v: number; amp: number; w: number; }
export type SectionKind = 'wall' | 'bowl' | 'racy' | 'close';
export interface Section { x: number; len: number; kind: SectionKind; }

export class Wave {
  readonly n: number; readonly H: Float32Array; readonly peel: Float32Array; readonly hol: Float32Array; readonly T: Float32Array;
  readonly peaks: Peak[] = []; readonly sections: Section[] = [];
  readonly len: number; readonly pad = 40;
  /** Overall quality 0..1, used by forecasts and judging scale. */ quality = 0.5;
  constructor(readonly spec: WaveSpec, readonly seed: number) {
    const r = new Rng(seed * 7919 + 13); this.len = spec.len; const n = this.n = Math.ceil(spec.len + this.pad + 60);
    const H = this.H = new Float32Array(n), P = this.peel = new Float32Array(n), Ho = this.hol = new Float32Array(n); this.T = new Float32Array(n);
    // lay out sections
    let x = 0; const first = r.range(26, 40); this.sections.push({ x: 0, len: first, kind: 'wall' }); x = first; let last: SectionKind = 'wall';
    while (x < spec.len) {
      const u = r.next(); let kind: SectionKind = 'wall';
      const pc = spec.racy * 0.2, pr = spec.racy * 0.38, pb = 0.2 + spec.hollow * 0.3;
      if (u < pc && last !== 'close' && x > 50) kind = 'close'; else if (u < pc + pr && last !== 'racy') kind = 'racy'; else if (u < pc + pr + pb && last !== 'bowl') kind = 'bowl';
      const len = kind === 'close' ? r.range(9, 15) : kind === 'racy' ? r.range(16, 28) : kind === 'bowl' ? r.range(16, 26) : r.range(18, 38);
      this.sections.push({ x, len, kind }); x += len; last = kind;
    }
    for (const s of this.sections) for (let i = Math.floor(s.x); i < Math.min(n, s.x + s.len); i++) {
      const k = s.kind; P[i] = spec.peel * (k === 'close' ? 3.2 : k === 'racy' ? 1.45 : k === 'bowl' ? 0.74 : 1);
      H[i] = spec.H * (k === 'bowl' ? 1.14 : k === 'racy' ? 0.94 : 1); Ho[i] = clamp(spec.hollow + (k === 'bowl' ? 0.2 : k === 'close' ? 0.1 : k === 'racy' ? -0.1 : -0.25));
    }
    // slow swell-scale variation, then the run-out at the end
    const ph = r.range(0, 6), ph2 = r.range(0, 6);
    for (let i = 0; i < n; i++) {
      if (!P[i]) { P[i] = spec.peel * 2.6; H[i] = spec.H; Ho[i] = spec.hollow; }
      H[i] *= 1 + 0.07 * Math.sin(i * 0.05 + ph) + 0.04 * Math.sin(i * 0.13 + ph2);
      const e = (i - spec.len) / 26; if (e > 0) { H[i] *= lerp(1, 0.45, smooth(e)); P[i] = lerp(P[i], spec.peel * 2.6, smooth(e * 2)); }
    }
    blur(P, 3); blur(H, 4); blur(Ho, 3);
    let t = 0; for (let i = 0; i < n; i++) { this.T[i] = t; t += 1 / P[i]; }
    // wedge peaks: bumps that travel against the peel and jack the wave where they pass
    if (spec.wedge > 0) { let px = r.range(45, 70); while (px < spec.len + 60) { this.peaks.push({ x0: px, v: r.range(2.5, 4.5), amp: spec.wedge * r.range(0.35, 0.6), w: r.range(6, 9) }); px += r.range(48, 85) / (0.5 + spec.wedge); } }
    const bowls = this.sections.filter(s => s.kind === 'bowl').length, closes = this.sections.filter(s => s.kind === 'close').length;
    this.quality = clamp(0.35 + bowls * 0.07 - closes * 0.06 + (r.next() - 0.5) * 0.2 + spec.hollow * 0.15);
  }
  /** Time at which slice x starts to break. */
  breakTime(x: number) { const n = this.n; if (x <= 0) return x / this.peel[0]; if (x >= n - 1) return this.T[n - 1] + (x - (n - 1)) / this.peel[n - 1]; const i = Math.floor(x), f = x - i; return this.T[i] + (this.T[i + 1] - this.T[i]) * f; }
  /** Position of the curl at time t. */
  curl(t: number) { const T = this.T, n = this.n; if (t <= 0) return t * this.peel[0]; if (t >= T[n - 1]) return n - 1 + (t - T[n - 1]) * this.peel[n - 1]; let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (T[m] <= t) lo = m; else hi = m; } return lo + (t - T[lo]) / (T[hi] - T[lo]); }
  private at(a: Float32Array, x: number) { const n = this.n; if (x <= 0) return a[0]; if (x >= n - 1) return a[n - 1]; const i = Math.floor(x), f = x - i; return a[i] + (a[i + 1] - a[i]) * f; }
  bumpAt(x: number, t: number) { let b = 0; for (const p of this.peaks) { const d = (x - (p.x0 - p.v * t)) / p.w; if (d > -3 && d < 3) b += p.amp * Math.exp(-d * d); } return b; }
  sectionAt(x: number): SectionKind { for (const s of this.sections) if (x >= s.x && x < s.x + s.len) return s.kind; return 'close'; }
  sample(x: number, t: number, o: Sample): Sample {
    const sp = this.spec, until = this.breakTime(x) - t, peel = this.at(this.peel, x), bump = this.bumpAt(x, t);
    const hol = clamp(this.at(this.hol, x) + bump * 0.5), tau = 0.35 + 1.15 * hol;
    const p = until > 0 ? clamp(1 - until / 2.6) : 1, near = until > 0 ? smooth(1 - until / 9) : 1;
    const grow = smooth(clamp((t + 2.5) / 2.5)); // the wave stands up as the ride starts
    o.H = this.at(this.H, x) * (0.5 + 0.5 * near) * (1 + bump) * (0.6 + 0.4 * grow);
    o.phiTop = lerp(0.62 + 0.2 * hol + 0.25 * Math.min(1, bump * 2), 1.6, p * Math.sqrt(p));
    o.until = until; o.p = p; o.tau = tau; o.peel = peel; o.b = until < 0 ? -until / tau : 0; o.hol = hol; o.bump = bump;
    o.S = o.H / riseFactor(o.phiTop); o.tube = hol > 0.5 && tau * peel > 2.4 && sp.H * hol > 0.9;
    return o;
  }
  /** Face slope angle at face coordinate v (0 trough .. 1 crest). */
  static slope(s: Sample, v: number) { return v <= 0 ? 0 : s.phiTop * Math.pow(Math.min(v, 1), FACE_POW); }
  /** Highest face coordinate with head room under the falling lip. */
  static roof(s: Sample) { return s.b <= 0 ? 1 : Math.max(0.2, 0.93 - 0.62 * Math.min(1, s.b)); }
}
function blur(a: Float32Array, r: number) { const n = a.length, o = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let j = -r; j <= r; j++) { const k = i + j; if (k >= 0 && k < n) { s += a[k]; c++; } } o[i] = s / c; } a.set(o); }

/** Cross-section of the wave at one slice, shared by the renderer and by anything that needs the rider's 3D position.
 *  z is distance in front of the crest (toward the beach), y is height. */
export const LIP_ROWS = 20, FACE_ROWS = 26, FLAT_ROWS = 5;
export const ROWS = FLAT_ROWS + FACE_ROWS + 1 + LIP_ROWS;
/** Fills zs/ys (length ROWS) for the slice. Rows: flat water in front, then the face (v 0..1), then the lip sheet. */
export function profile(s: Sample, zs: Float32Array, ys: Float32Array, wob = 0) {
  const H = s.H, S = s.S, n = FACE_ROWS; let z = 0, y = 0; const fz = new Array<number>(n + 1), fy = new Array<number>(n + 1); fz[0] = 0; fy[0] = 0;
  for (let i = 0; i < n; i++) { const a = s.phiTop * Math.pow((i + 0.5) / n, FACE_POW), d = S / n; z -= Math.cos(a) * d; y += Math.sin(a) * d; fz[i + 1] = z; fy[i + 1] = y; }
  const z0 = -z; // shift so the crest is at z=0 and the trough is in front
  const b = s.b, col = b > 1 ? smooth((b - 1) / 0.45) : 0, Hf = H * (0.78 - 0.34 * clamp((b - 1.2) / 3)) * (1 + wob * 0.12);
  const push = col * H * 0.62; // the whitewater pile slides out over the flats; keep the flat rows clear of it
  for (let i = 0; i < FLAT_ROWS; i++) { const k = (FLAT_ROWS - i) / FLAT_ROWS; zs[i] = z0 + push + k * k * 46 + k * 4; ys[i] = 0; }
  for (let i = 0; i <= n; i++) {
    let zz = fz[i] + z0, yy = fy[i];
    if (col > 0) { const v = i / n, fzz = zz + Math.sin(v * Math.PI) * H * 0.3 * (1 + wob * 0.3) + H * 0.25, fyy = Hf * Math.pow(v, 0.7); zz = lerp(zz, fzz, col); yy = lerp(yy, fyy, col); }
    zs[FLAT_ROWS + i] = zz; ys[FLAT_ROWS + i] = yy;
  }
  // lip: a hook of radius r that throws forward, then a curtain that falls to the trough as it grows
  const grow = b > 0 ? smooth(Math.min(1, b / 0.8)) : 0, r = (0.2 + 0.26 * s.hol) * H, L = (Math.PI * r + 0.95 * H) * clamp(s.hol * 1.6, 0.1, 1) * grow, maxA = 1.5 * Math.PI + 0.22;
  let lz = fz[n] + z0, ly = fy[n]; const base = FLAT_ROWS + n;
  for (let j = 1; j <= LIP_ROWS; j++) {
    const d = L / LIP_ROWS, a = Math.min(maxA, s.phiTop + ((j - 0.5) * d) / r); lz -= Math.cos(a) * d; ly += Math.sin(a) * d;
    let zz = lz, yy = ly;
    if (col > 0) { const ww = j / LIP_ROWS; zz = lerp(zz, zs[base] - ww * H * 0.55, col); yy = lerp(yy, Hf * (1 - 0.35 * ww), col); }
    const floor = 0.16 + 0.04 * (LIP_ROWS - j); if (yy < floor) yy = floor; // never lie flat on the sea: that z-fights
    zs[base + j] = zz; ys[base + j] = yy;
  }
}
/** Position on the face for face coordinate v (may be <0 on the flats). Returns [z, y, slopeAngle]. */
export function facePoint(s: Sample, v: number, out: [number, number, number]) {
  const n = 16, S = s.S; let z = 0, y = 0, zc = 0, yc = 0; const vv = clamp(v, 0, 1);
  for (let i = 0; i < n; i++) { const a = s.phiTop * Math.pow((i + 0.5) / n, FACE_POW), d = S / n, c = Math.cos(a) * d, sn = Math.sin(a) * d; const f = clamp(vv * n - i); z -= c * f; y += sn * f; zc -= c; yc += sn; }
  out[0] = z - zc + (v < 0 ? -v * S : 0); out[1] = y; out[2] = Wave.slope(s, v); return out;
}
