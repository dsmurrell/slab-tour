// CPU bake of each visible wave into a float texture, ported from PEEL (CC0),
// `curveTexture`, peel.js lines 3651-3686. The shaders read the wave only from here.
//
// One texture per wave, CURVE_COLS x (CURVE_ROWS + 1) RGBA32F, one row per 1.25 m
// of native x over +-250 m:
//   columns 0-24  control point j of the column: [z, y, 0, 0], profile metres
//   column 25     [curl * end, collapse * end, amp, shoal * end]
//   column 26     [width, setCrest(x), end, foam line q of a spilling column (22 = none)]
//   column 27     [lip tip z relative to the strip centre, tip y - foot y, foot y, spill weight 0..1]
//   column 28     impact of this column, fixed per wave: [time, foot z, foot y, gap]
// Everything is in NATIVE (L = 1) units and native time; the shaders apply L.
//
// The terminal fade (`end` < 1) is baked: setControl already blends the controls
// toward the plain swell, and width / curl / collapse / shoal carry `end`. PEEL
// switched to analytic GLSL for those columns; here there is no analytic GLSL.
//
// Not in PEEL: a row whose (shoal, curl, collapse, end) did not change since the
// last bake keeps its 25 controls (they depend on nothing else), which skips most
// of the work for waves that are still outside the break zone or already spent.

import * as THREE from 'three';
import { POST_BREAK_RUNOUT, STRIP_HALF, G } from '../config';
import type { WaveConfig } from '../config';
import type { Details, Pt2, Wave, WaveField } from '../wave';

export const CURVE_ROWS = 400, CURVE_COLS = 29;
/** Samples of setCrest over native x in [-CREST_HALF, CREST_HALF]. */
export const CREST_SAMPLES = 1024, CREST_HALF = 1000;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const smooth = (a: number, b: number, x: number) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); };

interface Item {
  tx: THREE.DataTexture;
  data: Float32Array;
  stamp: number;
  /** Per row: the 25 controls and the state they were built from. */
  controls: [number, number][][];
  key: Float64Array;
  impact: (readonly [number, number, number, number] | undefined)[];
}

export class CurveBaker {
  private items = new Map<number, Item>();
  private signature = '';
  private crest: THREE.DataTexture | null = null;
  /** setControl calls made by the last `texture` call (for profiling). */
  lastControls = 0;

  constructor(private field: WaveField) {}

  /** Call once per frame before `texture`; drops everything when the wave config changed. */
  sync(cfg: WaveConfig): void {
    const { scale: _scale, ...native } = cfg;
    const signature = JSON.stringify(native);
    if (signature === this.signature) return;
    this.signature = signature;
    for (const item of this.items.values()) item.tx.dispose();
    this.items.clear();
    this.crest?.dispose(); this.crest = null;
  }

  /** Per sample of native x: [setCrest(x), seabedLine(x)]. */
  crestTexture(): THREE.DataTexture {
    if (this.crest) return this.crest;
    const data = new Float32Array(CREST_SAMPLES * 2);
    for (let i = 0; i < CREST_SAMPLES; i++) { const x = -CREST_HALF + i * 2 * CREST_HALF / (CREST_SAMPLES - 1); data[i * 2] = this.field.setCrest(x); data[i * 2 + 1] = this.field.seabedLine(x); }
    const tx = new THREE.DataTexture(data, CREST_SAMPLES, 1, THREE.RGFormat, THREE.FloatType);
    tx.minFilter = tx.magFilter = THREE.NearestFilter; tx.generateMipmaps = false; tx.needsUpdate = true;
    return this.crest = tx;
  }

  private extraTime(cfg: WaveConfig): number {
    const s = cfg.breakStretch;
    if (s.scale === 1 && s.offset === 0) return 0;
    const C = Math.sqrt(G * (1.25 * cfg.height + 1.6)) * cfg.phaseScale * cfg.setSpeedScale;
    const base = Math.max(350 / C, STRIP_HALF / cfg.setPeel + cfg.foamLife * POST_BREAK_RUNOUT + 12);
    return Math.max(0, s.scale - 1) * base + Math.abs(s.offset) / C;
  }

  /**
   * The control-polygon texture of native wave `w` at native time `t`.
   * `live` = ids of the waves drawn this frame (others may be evicted).
   */
  texture(w: Wave, t: number, cfg: WaveConfig, live: readonly Wave[]): THREE.DataTexture {
    const f = this.field;
    let item = this.items.get(w.id);
    if (!item) {
      const data = new Float32Array((CURVE_ROWS + 1) * CURVE_COLS * 4);
      const tx = new THREE.DataTexture(data, CURVE_COLS, CURVE_ROWS + 1, THREE.RGBAFormat, THREE.FloatType);
      tx.minFilter = tx.magFilter = THREE.NearestFilter; tx.generateMipmaps = false; tx.name = 'Wave control polygon ' + w.id;
      item = {
        tx, data, stamp: NaN, impact: [], key: new Float64Array((CURVE_ROWS + 1) * 4).fill(NaN),
        controls: Array.from({ length: CURVE_ROWS + 1 }, () => Array.from({ length: 25 }, () => [0, 0] as [number, number])),
      };
      this.items.set(w.id, item);
    }
    const extra = this.extraTime(cfg), tail = Math.max(60, STRIP_HALF / cfg.setPeel + cfg.foamLife * POST_BREAK_RUNOUT + 12);
    const stamp = w.arrival + clamp(t - w.arrival, -48 - extra, Math.max(tail + extra, f.nativeTail()));
    this.lastControls = 0;
    if (item.stamp !== stamp) {
      const data = item.data, span = f.setSpan(), speed = f.setSpeed(), base = Math.pow(cfg.height / 5.3, .62);
      for (let i = 0; i <= CURVE_ROWS; i++) {
        const x = -STRIP_HALF + i * 2 * STRIP_HALF / CURVE_ROWS, d = f.setDetails(x, stamp, w), end = d.end ?? 1;
        const width = f.setColumnWidth(x, d), controls = item.controls[i], o = i * CURVE_COLS * 4, k = i * 4, key = item.key;
        if (key[k] !== d.shoal || key[k + 1] !== d.curl || key[k + 2] !== d.collapse || key[k + 3] !== end) {
          key[k] = d.shoal; key[k + 1] = d.curl; key[k + 2] = d.collapse; key[k + 3] = end;
          for (let j = 0; j < 25; j++) { const a = f.setControl(j, d, span), c = controls[j]; c[0] = a[0]; c[1] = a[1]; data[o + j * 4] = a[0]; data[o + j * 4 + 1] = a[1]; }
          this.lastControls += 25;
        }
        let p = o + 25 * 4;
        data[p] = d.curl * end; data[p + 1] = d.collapse * end; data[p + 2] = d.amp; data[p + 3] = d.shoal * end;
        p += 4;
        data[p] = width; data[p + 1] = f.setCrest(x); data[p + 2] = end; data[p + 3] = d.foamQ ?? 22;
        p += 4;
        const cap = d.cap ?? 1, spill = cap < 1 ? 1 - smooth(.3, .7, cap) : 0;
        // Lip tip against the receiving water: only read by the shaders once curl > .9.
        if (d.curl * end > .5) {
          const fn = f.columnEvaluator(x, stamp, w, d, controls as readonly Pt2[], width), tip = fn(12.5);
          let lo = 1.5, hi = 6;
          for (let n = 0; n < 9; n++) { const q = (lo + hi) / 2; if (fn(q)[2] > tip[2]) lo = q; else hi = q; }
          const foot = fn((lo + hi) / 2);
          data[p] = tip[2] - speed * (stamp - w.arrival); data[p + 1] = tip[1] - foot[1]; data[p + 2] = foot[1];
        } else { data[p] = 0; data[p + 1] = 1; data[p + 2] = 0; }
        data[p + 3] = spill;
        p += 4;
        let hit = item.impact[i];
        if (!hit) hit = item.impact[i] = this.impact(x, w, cfg, span, base);
        data[p] = hit[0]; data[p + 1] = hit[1]; data[p + 2] = hit[2]; data[p + 3] = hit[3];
      }
      item.tx.needsUpdate = true;
      item.stamp = stamp;
    }
    // Keep memory bounded over an indefinitely repeating session.
    if (this.items.size > 24) for (const [id, old] of this.items) {
      if (id !== w.id && !live.some(v => v.id === id)) { old.tx.dispose(); this.items.delete(id); if (this.items.size <= 20) break; }
    }
    return item.tx;
  }

  /** Where and when the lip of column x lands: [time, foot z, foot y, gap]. */
  private impact(x: number, w: Wave, cfg: WaveConfig, span: number, base: number): readonly [number, number, number, number] {
    const f = this.field, r = f.fixedReef(x);
    const onset = w.arrival + f.waveBreakLine(x, w) / f.setSpeed(), pd = f.setDetails(x, onset, w), hit = onset + (pd.pitch ?? 0), hd: Details = f.setDetails(x, hit, w);
    const hc = Array.from({ length: 25 }, (_, j) => f.setControl(j, hd, span)), hw = f.extended ? f.setColumnWidth(x, hd) : base * cfg.hollow * (1 + cfg.reefStrength * cfg.reefPinch * r[1]) * cfg.faceWidth;
    const hfn = f.columnEvaluator(x, hit, w, hd, hc, hw), htip = hfn(12.5);
    let lo = 1.5, hi = 6;
    for (let n = 0; n < 12; n++) { const q = (lo + hi) / 2; if (hfn(q)[2] > htip[2]) lo = q; else hi = q; }
    const hfoot = hfn((lo + hi) / 2);
    return [hit, hfoot[2], hfoot[1], htip[1] - hfoot[1]];
  }

  /**
   * [x, from, to] (native): the x where the lip is about to land (line 3713), and the
   * stretch relative to it over which spray is emitted. PEEL's wave: -46..20 m. A peak
   * or a closeout pitches on both sides or along a whole stretch: then the extent of the
   * columns whose lip is in the air.
   */
  spraySection(w: Wave, t: number): [number, number, number] {
    const f = this.field, wide = f.extended;
    let bx = 0, best = Infinity, lo = Infinity, hi = -Infinity;
    for (let x = -174; x <= 174; x += 2) {
      const d = f.setDetails(x, t, w), pitch = d.pitch ?? 0, v = Math.abs(d.age - pitch * .88);
      if (v < best) { best = v; bx = x; }
      if (wide && d.age > -.2 * pitch && d.age < pitch + .8) { if (x < lo) lo = x; if (x > hi) hi = x; }
    }
    if (!wide) return [bx, -46, 20];
    if (lo > hi) return f.mirrored ? [bx, -20, 46] : [bx, -46, 20];
    return [bx, lo - 8 - bx, hi + 8 - bx];
  }

  dispose(): void {
    for (const item of this.items.values()) item.tx.dispose();
    this.items.clear(); this.crest?.dispose(); this.crest = null; this.signature = '';
  }
}
