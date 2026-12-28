// All game sound, synthesized live. No samples: noise beds, plucked strings and drums are computed into buffers on demand.
//
//   ride bed ─ tube filter/combs ─ underwater filter ┐
//   one-shots (fx) ──────────────────────────────────┼─ sfx volume ┐
//   shore ambience ──────────────────────────────────┘             ├─ master ─ compressor ─ soft clip ─ out
//   music players ─ underwater filter ─ duck ─ music volume ───────┘
import type { Ev } from '../sim/ride';

export type UiSound = 'move' | 'select' | 'back' | 'buy' | 'deny' | 'tab' | 'start' | 'score' | 'scoreBig' | 'horn' | 'win' | 'lose' | 'learn' | 'coin' | 'step';
export type Track = 'menu' | 'beach' | 'ride' | 'heat';
/** dir: spot.dir. The curl sits on the left of the screen when dir is 1, on the right when it is -1. */
export interface RideInfo { H: number; power: number; hollow: number; dir?: 1 | -1 }
export interface RideSound { mode: 'ride' | 'air' | 'wipe' | 'done'; V: number; p: number; b: number; inTube: boolean; inFoam: boolean; stalling: boolean; lean: number; airH: number; H: number; curlDist: number }

type Ctx = AudioContext | OfflineAudioContext;
type Noise = 'white' | 'pink' | 'brown';
type Inst = 'nylon' | 'electric' | 'mute' | 'bass' | 'rhodes' | 'marimba' | 'bell';
type Drum = 'kick' | 'snare' | 'rim' | 'hat' | 'open' | 'shaker' | 'tom' | 'chuck' | 'clap';

const MAX_VOICES = 34, TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const fin = (v: number, d = 0) => Number.isFinite(v) ? v : d; // one NaN in an AudioParam throws, or silences a filter for good
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T>(a: readonly T[]) => a[Math.random() * a.length | 0];
const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

// ───────────────────────── buffer synthesis ─────────────────────────

/** Seamless looping noise, normalised to a fixed RMS so layer gains mean the same thing for every colour. */
function noiseBuf(c: Ctx, kind: Noise, secs: number) {
  const sr = c.sampleRate, n = Math.floor(secs * sr), f = Math.floor(0.25 * sr), buf = c.createBuffer(2, n, sr), tmp = new Float32Array(n + f);
  for (let ch = 0; ch < 2; ch++) {
    let b0 = 0, b1 = 0, b2 = 0, br = 0;
    for (let i = 0; i < n + f; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'white') tmp[i] = w;
      else if (kind === 'pink') { b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913; tmp[i] = b0 + b1 + b2 + w * 0.1848; }
      else { br = br * 0.996 + w * 0.06; tmp[i] = br; }
    }
    const o = buf.getChannelData(ch); let e = 0;
    for (let i = 0; i < n; i++) { let v = tmp[i]; if (i < f) { const k = i / f * Math.PI / 2; v = v * Math.sin(k) + tmp[n + i] * Math.cos(k); } o[i] = v; e += v * v; }
    const g = 0.2 / Math.sqrt(e / n); for (let i = 0; i < n; i++) o[i] *= g;
  }
  return buf;
}
/** Looping smooth random control signal (-1..1, about 7 wobbles a second): makes water churn instead of hiss evenly. */
function wobbleBuf(c: Ctx) {
  const sr = c.sampleRate, n = sr * 9, buf = c.createBuffer(1, n, sr), o = buf.getChannelData(0);
  for (const [knots, amp] of [[63, 0.65], [207, 0.35]]) {
    const k = Array.from({ length: knots }, () => Math.random() * 2 - 1);
    for (let i = 0; i < n; i++) { const x = i / n * knots, j = x | 0, f = x - j, s = f * f * (3 - 2 * f); o[i] += amp * (k[j] + (k[(j + 1) % knots] - k[j]) * s); }
  }
  return buf;
}
function reverbBuf(c: Ctx, secs: number, dark: number, pre: number) {
  const sr = c.sampleRate, n = Math.floor(secs * sr), p = Math.floor(pre * sr), buf = c.createBuffer(2, n, sr);
  for (let ch = 0; ch < 2; ch++) { const o = buf.getChannelData(ch); let lp = 0, e = 0; for (let i = p; i < n; i++) { const t = (i - p) / (n - p), k = lerp(0.7, dark, t); lp += ((Math.random() * 2 - 1) - lp) * k; o[i] = lp * Math.pow(1 - t, 2) * Math.exp(-3.2 * t); e += o[i] * o[i]; } const g = 1 / Math.sqrt(e); for (let i = 0; i < n; i++) o[i] *= g; }
  return buf;
}
/** Karplus-Strong plucked string: a burst of noise circulating in a tuned, slightly lossy delay line. */
function pluck(f: number, sr: number, secs: number, bright: number, damp: number, t60: number, pickAt: number) {
  const n = Math.floor(secs * sr), y = new Float32Array(n), N = sr / f, d = damp * 0.5, L = Math.floor(N - d - 0.2), fr = N - d - L, C = (1 - fr) / (1 + fr), g = Math.pow(0.001, 1 / (f * t60));
  const ex = new Float32Array(L); let lp = 0, m = 0; for (let i = 0; i < L; i++) { lp += ((Math.random() * 2 - 1) - lp) * bright; ex[i] = lp; m += lp; } m /= L;
  const pk = Math.max(1, Math.floor(L * pickAt)); let x1 = 0, ax = 0, ay = 0;
  for (let i = 0; i < n; i++) {
    const e = i < L ? (ex[i] - m) - 0.8 * (ex[(i - pk + L) % L] - m) : 0, x = i >= L ? y[i - L] : 0, lo = g * ((1 - d) * x + d * x1); x1 = x;
    const a = C * lo + ax - C * ay; ax = lo; ay = a; y[i] = e + a; // the all-pass supplies the fractional delay that keeps it in tune
  }
  return y;
}
function tone(inst: Inst, f: number, sr: number): Float32Array {
  if (inst === 'nylon') return pluck(f, sr, 2.2, 0.32, 0.75, 2.6, 0.22);
  if (inst === 'electric') return pluck(f, sr, 2.2, 0.62, 0.35, 3.4, 0.13);
  if (inst === 'mute') return pluck(f, sr, 0.35, 0.4, 0.9, 0.32, 0.16);
  const secs = inst === 'bass' ? 1.3 : inst === 'rhodes' ? 2.4 : inst === 'bell' ? 2 : 0.8, n = Math.floor(secs * sr), y = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / sr, p = TAU * f * t;
    if (inst === 'bass') y[i] = (Math.sin(p) + 0.45 * Math.sin(2 * p) * Math.exp(-t * 5) + 0.22 * Math.sin(3 * p) * Math.exp(-t * 9)) * Math.exp(-t * 2.4);
    else if (inst === 'rhodes') y[i] = Math.sin(p + 1.1 * Math.exp(-t * 4) * Math.sin(p)) * Math.exp(-t * 1.9) + 0.12 * Math.sin(p * 7) * Math.exp(-t * 16);
    else if (inst === 'marimba') y[i] = Math.sin(p) * Math.exp(-t * 7) + 0.28 * Math.sin(3.93 * p) * Math.exp(-t * 22) + 0.08 * Math.sin(9.2 * p) * Math.exp(-t * 45);
    else y[i] = Math.sin(p) * Math.exp(-t * 3) + 0.35 * Math.sin(2.76 * p) * Math.exp(-t * 6) + 0.16 * Math.sin(5.4 * p) * Math.exp(-t * 11);
  }
  return y;
}
function drum(k: Drum, sr: number): Float32Array {
  const secs = { kick: 0.4, snare: 0.28, rim: 0.09, hat: 0.07, open: 0.32, shaker: 0.11, tom: 0.4, chuck: 0.07, clap: 0.22 }[k], n = Math.floor(secs * sr), y = new Float32Array(n);
  let ph = 0, lp = 0, hp = 0, w1 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr, w = Math.random() * 2 - 1; hp = w - w1; w1 = w; lp += (w - lp) * 0.25;
    if (k === 'kick') { ph += TAU * (46 + 95 * Math.exp(-t * 32)) / sr; y[i] = Math.sin(ph) * Math.exp(-t * 9) + lp * 0.5 * Math.exp(-t * 200); }
    else if (k === 'tom') { ph += TAU * (92 + 60 * Math.exp(-t * 18)) / sr; y[i] = Math.sin(ph) * Math.exp(-t * 9) + lp * 0.25 * Math.exp(-t * 60); }
    else if (k === 'snare') { ph += TAU * (178 + 60 * Math.exp(-t * 40)) / sr; y[i] = Math.sin(ph) * 0.6 * Math.exp(-t * 20) + (w * 0.5 + hp * 0.2) * Math.exp(-t * 17); }
    else if (k === 'rim') y[i] = (Math.sin(TAU * 1650 * t) + 0.6 * Math.sin(TAU * 830 * t)) * Math.exp(-t * 75) + lp * 0.3 * Math.exp(-t * 150);
    else if (k === 'hat') y[i] = hp * Math.exp(-t * 70);
    else if (k === 'open') y[i] = hp * Math.exp(-t * 13);
    else if (k === 'shaker') y[i] = (hp * 0.6 + w * 0.2) * Math.min(1, t * 45) * Math.exp(-Math.max(0, t - 0.022) * 48);
    else if (k === 'chuck') y[i] = (lp + w * 0.25) * Math.exp(-t * 60);
    else y[i] = (w * 0.5 + lp) * (Math.exp(-(t % 0.011) * 160) * (t < 0.033 ? 1 : 0) + (t >= 0.033 ? Math.exp(-(t - 0.033) * 26) : 0));
  }
  return y;
}
function finish(y: Float32Array, sr: number) { // equal peak, and a short fade so a buffer never ends on a step
  let m = 1e-6; for (const v of y) m = Math.max(m, Math.abs(v)); const f = Math.floor(0.012 * sr), n = y.length;
  for (let i = 0; i < n; i++) y[i] *= 0.9 / m * Math.min(1, (n - 1 - i) / f); return y;
}

// ───────────────────────── one-shot voice ─────────────────────────

/** A short-lived group of nodes that unplugs itself when its last source ends. */
class Voice {
  readonly nodes: AudioNode[] = []; readonly out: GainNode; dying = false; private srcs: AudioScheduledSourceNode[] = []; private live = 0;
  constructor(readonly a: GameAudio, readonly c: Ctx, readonly prio: number, private set: Set<Voice>) { this.out = this.add(c.createGain()); set.add(this); }
  add<T extends AudioNode>(n: T): T { this.nodes.push(n); return n; }
  private src<T extends AudioScheduledSourceNode>(s: T): T { this.add(s); this.srcs.push(s); this.live++; s.onended = () => { if (--this.live <= 0) this.free(); }; return s; }
  noise(k: Noise, t: number, dur: number, rate = 1) { const s = this.src(this.c.createBufferSource()); s.buffer = this.a.noise(k); s.loop = true; s.playbackRate.value = rate; s.start(t, Math.random() * 4); s.stop(t + dur); return s; }
  osc(type: OscillatorType, f: number, t: number, dur: number) { const o = this.src(this.c.createOscillator()); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(t + dur); return o; }
  play(b: AudioBuffer, t: number, rate = 1) { const s = this.src(this.c.createBufferSource()); s.buffer = b; s.playbackRate.value = rate; s.start(t); return s; }
  filt(type: BiquadFilterType, f: number, q = 0.7) { const n = this.add(this.c.createBiquadFilter()); n.type = type; n.frequency.value = f; n.Q.value = q; return n; }
  gain(v: number) { const g = this.add(this.c.createGain()); g.gain.value = v; return g; }
  pan(x: number) { const p = this.add(this.c.createStereoPanner()); p.pan.value = clamp(x, -1, 1); return p; }
  env(t: number, atk: number, peak: number, dec: number, hold = 0) {
    const g = this.gain(0), p = g.gain, e = t + atk + hold; p.setValueAtTime(0, t); p.linearRampToValueAtTime(peak, t + atk); if (hold) p.setValueAtTime(peak, e);
    p.exponentialRampToValueAtTime(Math.max(1e-5, peak * 0.002), e + dec); p.linearRampToValueAtTime(0, e + dec + 0.01); return g;
  }
  /** Exponential moves through [seconds after t, value] points. */
  sweep(p: AudioParam, t: number, pts: [number, number][]) { p.setValueAtTime(pts[0][1], t + pts[0][0]); for (let i = 1; i < pts.length; i++) p.exponentialRampToValueAtTime(pts[i][1], t + pts[i][0]); }
  /** Connect left to right and into the voice output. */
  chain(...n: AudioNode[]) { for (let i = 0; i < n.length; i++) n[i].connect(n[i + 1] ?? this.out); }
  /** The workhorse: one enveloped, filtered burst of noise. f is a frequency or a sweep. */
  burst(k: Noise, t: number, type: BiquadFilterType, f: number | [number, number][], q: number, atk: number, peak: number, dec: number, hold = 0, pan?: number) {
    const s = this.noise(k, t, atk + hold + dec + 0.03), fl = this.filt(type, typeof f === 'number' ? f : f[0][1], q); if (typeof f !== 'number') this.sweep(fl.frequency, t, f);
    const e = this.env(t, atk, k === 'brown' ? peak : peak * 2.8, dec, hold); /* filtering bright noise throws most of its energy away */ if (pan === undefined) this.chain(s, fl, e); else this.chain(s, fl, e, this.pan(pan)); return fl;
  }
  /** Pitched thud: a sine that drops from f0 to f1. */
  thud(t: number, f0: number, f1: number, peak: number, dec: number) { const o = this.osc('sine', f0, t, dec + 0.03); this.sweep(o.frequency, t, [[0, f0], [dec * 0.6, f1]]); this.chain(o, this.env(t, 0.003, peak, dec)); }
  kill(t: number) { if (this.dying) return; this.dying = true; this.out.gain.setTargetAtTime(0, t, 0.012); for (const s of this.srcs) try { s.stop(t + 0.07); } catch { /* already ended */ } }
  free() { for (const n of this.nodes) n.disconnect(); for (const s of this.srcs) s.onended = null; this.nodes.length = 0; this.srcs.length = 0; this.set.delete(this); }
}

/** Long-lived group (ride bed, ambience, one music track): fades in, fades out, then is freed by tick(). */
class Bed {
  readonly nodes: AudioNode[] = []; readonly out: GainNode; private srcs: AudioScheduledSourceNode[] = []; private last = new Map<AudioParam, number>(); endAt = Infinity;
  constructor(readonly a: GameAudio, readonly c: Ctx, to: AudioNode, fadeIn: number) { this.out = this.add(c.createGain()); const g = this.out.gain, t = c.currentTime; g.setValueAtTime(0, t); g.linearRampToValueAtTime(1, t + fadeIn); this.out.connect(to); }
  add<T extends AudioNode>(n: T): T { this.nodes.push(n); return n; }
  gain(v: number, to?: AudioNode) { const g = this.add(this.c.createGain()); g.gain.value = v; if (to) g.connect(to); return g; }
  filt(type: BiquadFilterType, f: number, q = 0.7, to?: AudioNode) { const n = this.add(this.c.createBiquadFilter()); n.type = type; n.frequency.value = f; n.Q.value = q; if (to) n.connect(to); return n; }
  loop(b: AudioBuffer, rate = 1) { const s = this.add(this.c.createBufferSource()); s.buffer = b; s.loop = true; s.playbackRate.value = rate; s.start(0, Math.random() * b.duration * 0.9); this.srcs.push(s); return s; }
  osc(type: OscillatorType, f: number) { const o = this.add(this.c.createOscillator()); o.type = type; o.frequency.value = f; o.start(); this.srcs.push(o); return o; }
  /** noise -> filters -> churn -> level gain -> to. Returns the level gain, which starts silent. */
  layer(k: Noise, filters: BiquadFilterNode[], wob: AudioNode | null, depth: number, to: AudioNode, rate = 1) {
    let n: AudioNode = this.loop(this.a.noise(k), rate); for (const f of filters) { n.connect(f); n = f; }
    if (wob) { const vca = this.gain(1), d = this.gain(depth, undefined); wob.connect(d); d.connect(vca.gain); n.connect(vca); n = vca; }
    const g = this.gain(0, to); n.connect(g); return g;
  }
  /** Smoothly head for a value. Skips changes too small to hear so the automation list stays short. */
  set(p: AudioParam, v: number, tc = 0.06) { const o = this.last.get(p); if (o !== undefined && Math.abs(v - o) <= Math.abs(o) * 0.004 + 1e-5) return; this.last.set(p, v); p.setTargetAtTime(v, this.c.currentTime, tc); }
  fade(secs: number) { if (this.endAt < Infinity) return; const t = this.c.currentTime, g = this.out.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0, t, secs / 5); this.endAt = t + secs; }
  free() { for (const s of this.srcs) try { s.stop(); } catch { /* not started */ } for (const n of this.nodes) n.disconnect(); this.nodes.length = 0; this.srcs.length = 0; this.last.clear(); }
}

// ───────────────────────── ride soundscape ─────────────────────────

class RideBed extends Bed {
  readonly side: number; private t0 = -1; private thump = 0.8; private drip = 0.2; private bub = 0; private wasTube = false;
  readonly tubeIn: GainNode; private dryLP: BiquadFilterNode; private wet: GainNode; private water: GainNode;
  private roarPan: StereoPannerNode; private hissPan: StereoPannerNode; private bed: GainNode; private deep: GainNode; private mid: GainNode; private crash: GainNode; private midF: BiquadFilterNode; private deepF: BiquadFilterNode;
  private hiss: GainNode; private hissF: BiquadFilterNode; private chat: GainNode; private chatW: AudioBufferSourceNode; private spray: GainNode; private foam: GainNode; private fizz: GainNode; private drag: GainNode;
  private wind: GainNode; private windF: BiquadFilterNode; private drone: GainNode; private churn: GainNode;
  constructor(a: GameAudio, c: Ctx, to: AudioNode, readonly o: Required<RideInfo>) {
    super(a, c, to, 0.7); this.side = -o.dir;
    const wob = a.wobble(), w1 = this.loop(wob, 0.35), w2 = this.loop(wob, 1.3), w3 = this.chatW = this.loop(wob, 3);
    // tube: the open sound closes down through dryLP while short combs and a small room take over
    this.dryLP = this.filt('lowpass', 18000, 0.5, this.out); this.water = this.gain(1, this.dryLP);
    this.wet = this.gain(0, this.out); this.tubeIn = this.gain(0.5); const thin = this.filt('highpass', 170, 0.5); this.tubeIn.connect(thin); // no bass in the combs: hollow, not boomy
    this.water.connect(this.tubeIn);
    const room = this.add(c.createConvolver()); room.normalize = false; room.buffer = a.room(); const rf = this.filt('lowpass', 2600, 0.6, this.wet); room.connect(rf); thin.connect(room);
    for (const [ms, x] of [[8.3, -0.5], [11.9, 0.5]] as const) { const d = this.add(c.createDelay(0.05)), fb = this.gain(0.66), lp = this.filt('lowpass', 2300, 0.4), pn = this.add(c.createStereoPanner()); d.delayTime.value = ms / 1000 * (0.7 + o.H * 0.14); pn.pan.value = x; thin.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(pn); pn.connect(this.wet); }
    // breaking wave
    this.roarPan = this.add(c.createStereoPanner()); this.roarPan.connect(this.water); this.roarPan.pan.value = this.side * 0.6;
    this.deepF = this.filt('lowpass', 110, 0.8); this.midF = this.filt('bandpass', 700, 0.45);
    this.deep = this.layer('brown', [this.deepF], w2, 0.45, this.roarPan, 0.8); this.mid = this.layer('pink', [this.midF], w2, 0.3, this.roarPan); this.crash = this.layer('white', [this.filt('highpass', 1900, 0.5), this.filt('lowpass', 7500, 0.4)], w3, 0.5, this.roarPan, 0.9);
    this.bed = this.layer('pink', [this.filt('lowpass', 420, 0.4), this.filt('highpass', 45, 0.5)], w1, 0.4, this.water, 0.7);
    // board on water
    this.hissPan = this.add(c.createStereoPanner()); this.hissPan.connect(this.water);
    this.hissF = this.filt('bandpass', 1500, 0.55); this.hiss = this.layer('white', [this.hissF], w2, 0.18, this.hissPan);
    this.chat = this.layer('pink', [this.filt('bandpass', 240, 1.1)], w3, 0.95, this.hissPan, 1.1); this.spray = this.layer('white', [this.filt('highpass', 2800, 0.6)], w3, 0.35, this.hissPan, 1.05);
    this.foam = this.layer('pink', [this.filt('lowpass', 620, 0.9), this.filt('highpass', 70, 0.5)], w3, 0.8, this.water, 0.9); this.fizz = this.layer('white', [this.filt('bandpass', 5200, 0.6)], w2, 0.4, this.water); this.drag = this.layer('pink', [this.filt('bandpass', 480, 1.6)], w3, 0.8, this.hissPan);
    // these skip the water group: they are what is left when the water goes away
    this.windF = this.filt('bandpass', 600, 0.8); this.wind = this.layer('pink', [this.windF], w2, 0.35, this.out); this.churn = this.layer('brown', [this.filt('lowpass', 420, 1.2)], w3, 0.85, this.out, 1.4);
    this.drone = this.gain(0, this.out); const f0 = 74 - o.H * 7; for (const [m, g] of [[1, 0.5], [1.007, 0.5], [2.02, 0.16]]) { const os = this.osc('sine', f0 * m); os.connect(this.gain(g, this.drone)); }
    const air = this.loop(a.noise('pink')), res = this.filt('bandpass', f0 * 3.1, 9, this.gain(1.6, this.drone)); air.connect(res);
  }
  update(s: RideSound, dt: number) {
    const now = this.c.currentTime; dt = clamp(fin(dt), 0, 0.1);
    const a = this.a, V = clamp(fin(s.V) / 13, 0, 1.15), H = clamp(fin(s.H, 2), 0.5, 5), pw = this.o.power, sz = Math.pow(clamp(H / 3.7, 0.2, 1.2), 0.8), cd = fin(s.curlDist, 20), lean = clamp(Math.abs(fin(s.lean)));
    const near = cd > 0 ? Math.exp(-cd / 9) : Math.exp(cd / 25), tube = s.inTube, air = s.mode === 'air', wipe = s.mode === 'wipe', done = s.mode === 'done', ride = s.mode === 'ride', foam = ride && s.inFoam;
    // small sounds that ride on top of the continuous layers
    if ((ride || air) && near > 0.3 && (this.thump -= dt * (0.5 + near)) < 0) { this.thump = rnd(0.45, 1.25); a.lipThump(near * sz * (0.45 + 0.55 * pw) * (air ? 0.4 : 1), this.side * (tube ? 0.2 : 0.55)); }
    if (tube && (this.drip -= dt) < 0) { this.drip = rnd(0.07, 0.34); a.drip(); }
    if (wipe && (this.bub -= dt) < 0) { this.bub = rnd(0.03, 0.11); a.bubble(); }
    if (now - this.t0 < 0.03 && tube === this.wasTube) return; this.t0 = now; this.wasTube = tube; // 30 Hz is plenty with smoothing
    const quiet = done ? 0.3 : 1, slow = done ? 0.7 : 0.09, loud = (0.08 + 0.92 * near) * (0.4 + 0.6 * sz) * (0.55 + 0.45 * pw) * quiet;
    this.set(this.water.gain, air ? lerp(0.5, 0.26, clamp(fin(s.airH) / 1.6)) : wipe ? 0.8 : 1, air ? 0.07 : 0.05);
    this.set(this.bed.gain, 0.42 * quiet, 0.3);
    this.set(this.deep.gain, 0.85 * loud * Math.pow(near, 0.6) * (tube ? 0.5 : 1), slow * 1.5); this.set(this.deepF.frequency, 230 - 90 * near * sz, 0.2);
    this.set(this.mid.gain, 1.75 * loud, slow); this.set(this.midF.frequency, 950 - 520 * near * (0.5 + 0.5 * sz), 0.2);
    this.set(this.crash.gain, 0.62 * loud * (0.5 + 0.5 * clamp(fin(s.p))), slow);
    this.set(this.roarPan.pan, this.side * (tube ? 0.12 : 0.78 - 0.4 * near), 0.15);
    // planing
    const on = ride ? 1 : 0, sp = Math.pow(V, 1.5);
    this.set(this.hiss.gain, on * (0.03 + 0.62 * sp) * (foam ? 0.35 : 1) * (s.stalling ? 0.6 : 1), ride ? 0.07 : 0.025); this.set(this.hissF.frequency, 750 + 3300 * V + 500 * lean, 0.09);
    this.set(this.chat.gain, on * (0.08 + 0.75 * V * V) * (foam ? 1.8 : 1), 0.05); this.set(this.chatW.playbackRate, 1.5 + 5 * V, 0.1);
    this.set(this.spray.gain, on * lean * lean * 0.55 * (0.15 + V) * (foam ? 0.4 : 1), 0.045); this.set(this.hissPan.pan, clamp(fin(s.lean), -1, 1) * -0.45 * this.side, 0.1);
    this.set(this.foam.gain, foam ? 1.25 * (0.6 + 0.4 * sz) : 0, 0.08); this.set(this.fizz.gain, foam ? 0.5 : wipe ? 0.12 : 0, foam ? 0.1 : 0.4); this.set(this.drag.gain, on * (s.stalling ? 0.55 * (0.3 + V) : 0), 0.06);
    // air and underwater
    this.set(this.wind.gain, air ? 0.5 + 0.5 * clamp(fin(s.airH) / 2) : on * 0.16 * sp, air ? 0.09 : 0.06); this.set(this.windF.frequency, air ? 620 + 380 * clamp(fin(s.airH) / 2.5) : 420, 0.15);
    this.set(this.churn.gain, wipe ? 1.7 : 0, wipe ? 0.12 : 0.35);
    // enclosure
    this.set(this.dryLP.frequency, tube ? 850 : 18000, tube ? 0.12 : 0.05); this.set(this.wet.gain, tube ? 1.1 : 0, tube ? 0.12 : 0.16); this.set(this.drone.gain, tube ? 0.13 * (0.6 + 0.4 * this.o.hollow) : 0, tube ? 0.35 : 0.15);
  }
}

// ───────────────────────── shore ambience ─────────────────────────

class Shore extends Bed {
  private wave = 0.3; private gull = 5; private last0: number;
  constructor(a: GameAudio, c: Ctx, to: AudioNode) {
    super(a, c, to, 1.8); const w = this.loop(a.wobble(), 0.12), w2 = this.loop(a.wobble(), 0.3); this.last0 = c.currentTime;
    this.layer('brown', [this.filt('lowpass', 260, 0.4)], w, 0.4, this.out, 0.7).gain.value = 0.1; this.layer('pink', [this.filt('bandpass', 560, 0.7)], w2, 0.7, this.out, 0.8).gain.value = 0.09;
  }
  tick() {
    const t = this.c.currentTime, dt = t - this.last0; this.last0 = t; if (this.endAt < Infinity) return;
    if ((this.wave -= dt) < 0) { this.wave = rnd(4.2, 7.5); this.a.shoreWave(this.out); }
    if ((this.gull -= dt) < 0) { this.gull = rnd(11, 32); this.a.gulls(this.out); }
  }
}

// ───────────────────────── music ─────────────────────────

const QUAL: Record<string, number[]> = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], maj9: [0, 4, 11, 14], add9: [0, 4, 7, 14], '6': [0, 4, 7, 9], sus4: [0, 5, 7], '7sus4': [0, 5, 7, 10], m9: [0, 3, 10, 14] };
const NOTE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10];
interface Chord { root: number; tones: number[] }
const chord = (s: string): Chord => { const m = /^([A-G])([#b]?)(.*)$/.exec(s)!, r = (NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? 11 : 0)) % 12; return { root: r, tones: QUAL[m[3]].map(q => (r + q) % 12) }; };
/** Sections are 8 bars, one chord a bar. Tunes are two bars of 16ths in scale degrees; the player varies and answers them.
 *  form: section letter plus energy 0-3, so a full pass runs two to three minutes before anything repeats. */
interface Song { bpm: number; swing: number; key: number; scale: number[]; /** MIDI note of the tune's degree 0. */ tonic: number; vol: number; /** Stem levels: guitar, lead, bass, drums, pad. */ mix: [number, number, number, number, number]; sec: Record<string, string>; form: string; tune: Record<string, [string, string]> }
const SONGS: Record<Track, Song> = {
  menu: { bpm: 80, swing: 0.2, key: 2, scale: MAJ, tonic: 62, vol: 1.05, mix: [0.95, 0.62, 0.5, 2.6, 0.4], form: 'A0 A1 B1 A2 C1 B2 A2 C2 B1 C0',
    sec: { A: 'Dmaj7 Dmaj7 Gmaj7 Gmaj7 Bm7 A6 Gmaj7 A7sus4', B: 'Gmaj7 A6 F#m7 Bm7 Em7 A7sus4 Dmaj9 Dmaj7', C: 'Bm7 F#m7 Gmaj7 Dadd9 Em7 F#m7 Gmaj7 A7sus4' },
    tune: { A: ['....4.5.4...2.....1.2...4.......', '....4.5.7...5...4...2.1...0.....'], B: ['7...6.4...5.....4...2.1...2.....', '7...8.7...4.....5.4.2...1.......'], C: ['..2.4...7...6.4...4.2...1.......', '..2.4...5.4.2...1...2...0.......'] } },
  beach: { bpm: 96, swing: 0.12, key: 7, scale: MAJ, tonic: 67, vol: 0.9, mix: [1.35, 0.76, 0.57, 0.65, 0.36], form: 'A1 A2 B2 A2 C1 B2 C2 A1 B3 A0',
    sec: { A: 'G Cadd9 G D Em7 Cadd9 G Dsus4', B: 'Cadd9 D G Em7 Cadd9 D G G', C: 'Am7 Bm7 Cadd9 D Am7 Bm7 Cadd9 Dsus4' },
    tune: { A: ['0.2.4...2.4.5...4...2.0...1.....', '0.2.4...2.4.7...5...4.2...4.....'], B: ['..7.7.5.4...2...4.5.4.2...0.....', '..7.7.8.7...4...5.4.2.1...0.....'], C: ['4...5.4.2.......2...4.2.1.......', '4...5.7.4.......5.4.2...1.......'] } },
  ride: { bpm: 126, swing: 0, key: 4, scale: MIN, tonic: 64, vol: 1.15, mix: [1.5, 1.15, 0.42, 0.52, 0.42], form: 'A1 A2 B2 A2 C2 B3 A1 C2 A3 B2 C1',
    sec: { A: 'Em Em G D Em Em C D', B: 'C D Em G C D Em Em', C: 'Am Em C G Am Em F B7' },
    tune: { A: ['0.0.2.3.4.4.3.2.0...2...4.......', '0.0.2.3.4.4.6.4.7...6.4...2.....'], B: ['7...6.4.5...4.2.3...2.0...2.....', '7...8.7.6...4...3.4.3.2...0.....'], C: ['4.4.4.5.4.2.0...0.2.3.4...2.....', '4.4.4.5.7.5.4...3.2.0.2...0.....'] } },
  heat: { bpm: 142, swing: 0, key: 9, scale: MIN, tonic: 57, vol: 1.1, mix: [2.2, 1.18, 0.43, 0.43, 0.43], form: 'A1 B2 A2 C2 A3 B2 C3 A1 D1 C3',
    sec: { A: 'Am Am F G Am Am F E7', B: 'Dm Am F G Dm F E7 E7', C: 'F G Am Am F G C E7', D: 'Am Am Am Am F F G E7' },
    tune: { A: ['0.....2.0...4...3.2...0.........', '0.....2.0...4...5.4...2.........'], B: ['3...3.4.5...4...2.....0.2.......', '3...3.4.5...7...6.....4.........'], C: ['4...4.5.4...2...4...6...7.......', '7...6...5...4...2.4...2.0.......'], D: ['0...........2...............4...', '0...........4...............3...'] } },
};
// Pattern letters: guitar digits pick a string of the voicing; D/U strum down/up, x is a muted slap. Drums: capital = accent.
const PICK = ['0.2.1.3.0.2.3.1.', '0..2.3.1.2.3..1.', '0.3.2.1.4.2.3.1.', '0.2.3.4.3.2.1.2.'], STRUM = ['D...D.xU..U.x.U.', 'D..UD.xU.UD.x.DU', 'D...x.DU..DUx...'];

class Player extends Bed {
  readonly song: Song; readonly voices = new Set<Voice>(); intensity = 0.5; private next: number; private step = 0; private bar = 0; private form: { s: string; e: number }[]; private fi = 0; private pass = 0;
  private gtr: GainNode; private lead: GainNode; private low: GainNode; private kit: GainNode; private padF: BiquadFilterNode; private verb: GainNode; private L: AudioNode; private R: AudioNode;
  private ch: Chord = chord('C'); private vo: number[] = []; private mid = 62; private pick = 0; private leadInst: Inst = 'nylon'; private sing = true; private line: (number | null)[] = [];
  constructor(a: GameAudio, c: Ctx, to: AudioNode, hall: AudioNode, readonly track: Track, fadeIn: number) {
    super(a, c, to, fadeIn); const sg = this.song = SONGS[track], warm = track === 'menu' || track === 'beach'; this.next = c.currentTime + 0.12; this.form = sg.form.split(' ').map(x => ({ s: x[0], e: +x[1] }));
    const mix = this.gain(sg.vol, this.out), tape = this.filt('lowpass', warm ? 6200 : 9500, 0.4, mix); this.verb = this.gain(warm ? 0.3 : 0.2, hall);
    // the send follows the fader, so a faded-out track leaves no reverb behind
    this.out.connect(this.verb);
    const [mg, ml, mb, md, mp] = sg.mix; this.gtr = this.gain(mg); const body = this.filt('peaking', 210, 0.9); body.gain.value = 3; const cut = this.filt('highpass', 95, 0.5, body); this.gtr.connect(cut); body.connect(tape);
    const pl = this.add(c.createStereoPanner()), pr = this.add(c.createStereoPanner()); pl.pan.value = -0.4; pr.pan.value = 0.4; pl.connect(this.gtr); pr.connect(this.gtr); this.L = pl; this.R = pr;
    // surf tremolo on the lead
    this.lead = this.gain(ml); const trem = this.gain(1, tape), lfo = this.osc('sine', warm ? 4.2 : 6.3); lfo.connect(this.gain(warm ? 0.12 : 0.3, undefined)).connect(trem.gain); this.lead.connect(trem);
    this.low = this.gain(mb, mix); this.kit = this.gain(md, tape); this.padF = this.filt('lowpass', warm ? 750 : 950, 0.6, this.gain(mp, tape)); const breathe = this.osc('sine', 0.07); breathe.connect(this.gain(180, undefined)).connect(this.padF.frequency);
  }
  tick(ahead: number) {
    const now = this.c.currentTime, s16 = 60 / this.song.bpm / 4; if (this.next < now - 0.05) this.next = now + 0.03; // came back from a stall: skip the gap, do not rush to catch up
    while (this.next < now + ahead && this.next < this.endAt) { const sw = this.step & 1 ? this.song.swing * s16 : 0; this.play(this.next + sw, s16); this.next += s16; if (++this.step === 16) { this.step = 0; if (++this.bar === 8) { this.bar = 0; if (++this.fi === this.form.length) { this.fi = 0; this.pass++; } } } }
  }
  private note(i: Inst, m: number, t: number, g: number, to: AudioNode, len = 0) { if (g < 0.004) return; const v = new Voice(this.a, this.c, 0, this.voices), b = this.a.tone(i, m); v.out.gain.value = g; const s = v.play(b.buf, t, b.rate * rnd(0.9988, 1.0012)); v.chain(s); if (len) { v.out.gain.setValueAtTime(g, t); v.out.gain.setTargetAtTime(0, t + len, 0.025); s.stop(t + len + 0.2); } /* bass notes must stop, or fast lines turn to mud */ v.out.connect(to); }
  private hit(d: Drum, t: number, g: number, rate = 1) { const v = new Voice(this.a, this.c, 0, this.voices); v.out.gain.value = g * rnd(0.88, 1.08); v.chain(v.play(this.a.drum(d), t, rate * rnd(0.985, 1.015))); v.out.connect(this.kit); }
  private pads(t: number, dur: number, g: number) { const v = new Voice(this.a, this.c, 0, this.voices), e = v.env(t, dur * 0.22, g, dur * 0.75, dur * 0.66); for (const m of this.vo.slice(1, 5)) for (const d of [-6, 6]) { const o = v.osc('sawtooth', mtof(m), t, dur * 1.66); o.detune.value = d + rnd(-2, 2); o.connect(e); } e.connect(v.out); v.out.connect(this.padF); }
  /** Bass note plus four chord tones, in whichever inversion moves the hand least. */
  private voice(c: Chord) {
    let best: number[] = [], bd = 1e9;
    for (let lo = 52; lo < 64; lo++) { if (!c.tones.includes(lo % 12)) continue; const v = [lo]; for (let m = lo + 2; v.length < 4; m++) if (c.tones.includes(m % 12)) v.push(m); const av = (v[0] + v[3]) / 2, d = Math.abs(av - this.mid) + 0.35 * Math.abs(av - 62); if (d < bd) { bd = d; best = v; } }
    this.mid = (best[0] + best[3]) / 2; return [40 + (c.root + 8) % 12, ...best];
  }
  private degree(d: number) { return this.song.tonic + 12 * Math.floor(d / 7) + this.song.scale[d % 7]; }
  /** Write the next two bars of tune: statement, answer, statement, then a thinner ending. */
  private compose(sec: string) {
    const [q, an] = this.song.tune[sec], half = this.bar / 2, src = half % 2 ? an : q, out: (number | null)[] = [];
    for (let i = 0; i < 32; i++) { const ch = src[i]; let d = ch === '.' ? null : parseInt(ch, 16); if (d !== null) { if (i % 8 && Math.random() < 0.1) d = null; else if (i % 4 === 2 && Math.random() < 0.15) d = Math.max(0, d + pick([-1, 1])); if (half === 3 && i > 20) d = null; } out.push(d); }
    this.line = out;
  }
  private play(t: number, s16: number) {
    const st = this.step, bar = this.bar, f = this.form[this.fi], trk = this.track, warm = trk === 'menu' || trk === 'beach', e = clamp(Math.round(f.e + (this.intensity - 0.5) * 2.4), 0, 3), last = bar === 7, hum = () => rnd(0, 0.006);
    if (st === 0) {
      if (bar === 0) { this.pick = Math.random() * 4 | 0; this.sing = e >= 1 && (this.fi + this.pass) % 4 !== 0; this.leadInst = trk === 'menu' ? pick(['rhodes', 'nylon']) : trk === 'beach' ? pick(['marimba', 'nylon', 'rhodes']) : 'electric'; }
      this.ch = chord(this.song.sec[f.s].split(' ')[bar]); this.vo = this.voice(this.ch); if (bar % 2 === 0) this.compose(f.s);
      if (e >= 1 || warm) this.pads(t, s16 * 16, warm ? 0.026 + 0.006 * e : 0.016 + 0.006 * e);
    }
    const v = this.vo;
    // guitar
    if (trk === 'menu' || (trk === 'beach' && e === 0)) { const c = PICK[this.pick][st]; if (c !== '.') this.note('nylon', v[+c], t + hum(), (c === '0' ? 0.3 : 0.23) * rnd(0.8, 1.1), +c % 2 ? this.L : this.R); }
    else if (trk === 'beach') {
      const c = STRUM[this.pick % 3][st]; if (c === 'x') this.hit('chuck', t, 0.2);
      else if (c !== '.') { const up = c === 'U', ns = up ? v.slice(2).reverse() : v; ns.forEach((m, i) => this.note('nylon', m, t + i * 0.011 + hum(), (up ? 0.1 : 0.155) * rnd(0.85, 1.1), i % 2 ? this.L : this.R)); }
    } else if (trk === 'ride') {
      if (st % 2 === 0) this.note('mute', v[st % 8 === 6 ? 2 : 0] + 12, t + hum(), 0.24 * (st % 8 ? 0.75 : 1), this.L);
      if (e >= 2 && (st === 4 || st === 12 || (st === 14 && bar % 2 === 1))) v.slice(2).forEach((m, i) => this.note('electric', m, t + i * 0.007, 0.085, this.R));
    } else { const arp = [1, 3, 2, 4, 3, 2, 4, 3][st % 8]; if (e >= 1) this.note('mute', v[arp] + 12, t + hum(), 0.15 * (st % 4 ? 0.7 : 1), st % 2 ? this.L : this.R); if (e >= 2 && st === 0) v.slice(1).forEach((m, i) => this.note('electric', m, t + i * 0.009, 0.09, this.R)); }
    // tune
    const d = this.line[(bar % 2) * 16 + st];
    if (this.sing && d !== null && d !== undefined) {
      let m = this.degree(d); if (st % 8 === 0) for (const k of [0, -1, 1, -2, 2]) if (this.ch.tones.includes((m + k + 120) % 12)) { m += k; break; } // strong beats agree with the chord
      const lv = { nylon: 0.36, rhodes: 0.15, marimba: 0.24, electric: 0.2, mute: 0, bass: 0, bell: 0 }[this.leadInst]; this.note(this.leadInst, m, t + hum() * 1.5, lv * (st % 4 ? 0.8 : 1) * rnd(0.85, 1.08), this.lead); if (trk === 'heat' && e === 3) this.note('electric', m + 12, t, 0.09, this.lead);
    }
    // bass
    const b = v[0] - (v[0] > 45 ? 12 : 0), fifth = this.ch.tones.includes((this.ch.root + 7) % 12) ? 7 : 12, B = (m: number, g: number, n: number) => this.note('bass', m, t, g, this.low, s16 * n);
    if (warm) { if (e >= 1) { if (st === 0) B(b, 0.24, 8); else if (st === 10) B(b + (bar % 2 ? fifth : 0), 0.18, 3.5); else if (st === 14 && Math.random() < 0.4) B(b + fifth, 0.14, 1.6); } }
    else if (trk === 'ride') { if (st % 2 === 0) B(b + (st === 6 || st === 14 ? 12 : st === 12 && bar % 2 ? fifth : 0), st % 8 ? 0.15 : 0.2, 1.4); }
    else if (st % 4 !== 1) B(b + (st % 8 === 6 ? 12 : 0), st % 4 ? 0.12 : 0.19, st % 4 ? 0.8 : 1.5);
    // drums
    const fill = last && e >= 2 && st >= 10;
    if (trk === 'menu') { if (e >= 1) this.hit('shaker', t, st % 4 === 2 ? 0.085 : st % 2 ? 0.03 : 0.05); if (e >= 2) { if (st === 0 || (st === 10 && bar % 2)) this.hit('kick', t, 0.24); if (st === 4 || st === 12) this.hit('rim', t, 0.08); } }
    else if (trk === 'beach') { if (e >= 1) this.hit('shaker', t, st % 4 === 2 ? 0.1 : st % 2 ? 0.035 : 0.055); if (e >= 1 && (st === 0 || st === 8 || (st === 7 && bar % 2))) this.hit('kick', t, 0.26); if (e >= 2 && (st === 4 || st === 12)) this.hit(e === 3 ? 'snare' : 'rim', t, e === 3 ? 0.12 : 0.1); if (e >= 2 && last && st >= 13) this.hit('tom', t, 0.12, 1.5 - (st - 13) * 0.18); }
    else {
      const heat = trk === 'heat'; if (heat ? st % 4 === 0 : st === 0 || st === 10 || (st === 8 && e >= 3) || (st === 7 && bar % 2 === 1)) this.hit('kick', t, 0.34);
      if (fill) { if (st % 2 === 0 || Math.random() < 0.6) this.hit(st < 13 ? 'snare' : 'tom', t, 0.15, 1.35 - (st - 10) * 0.07); } else if ((st === 4 || st === 12) && (e >= 2 || heat)) { this.hit('snare', t, 0.2); if (e === 3) this.hit('clap', t, 0.09); }
      if (st % 2 === 0) this.hit(st % 8 === 6 && e >= 2 ? 'open' : 'hat', t, (st % 4 ? 0.085 : 0.055) * (e >= 1 ? 1 : 0.6)); else if (heat && e >= 2) this.hit('hat', t, 0.03); if (bar === 0 && st === 0 && e >= 2) this.hit('open', t, 0.13, 0.7);
      if (heat && e >= 1 && [3, 6, 11, 14].includes(st)) this.hit('tom', t, 0.1, st % 4 === 3 ? 1.3 : 1);
    }
  }
  override free() { for (const v of [...this.voices]) { v.kill(this.c.currentTime); v.free(); } super.free(); }
}

// ───────────────────────── engine ─────────────────────────

interface Core { c: Ctx; fx: GainNode; amb: GainNode; sfx: GainNode; mus: GainNode; duck: GainNode; master: GainNode; hall: GainNode; mhall: GainNode; under: BiquadFilterNode; musUnder: BiquadFilterNode; ride: GainNode; out: AudioNode }

export class GameAudio {
  private k: Core | null = null; private vol = { master: 1, sfx: 1, music: 1 }; private muted = false; private held = false; private failed = false; private paused = false;
  private bufs = new Map<string, AudioBuffer>(); private voices = new Set<Voice>(); private gates = new Map<string, number>(); private timer = 0; private warm: (() => unknown)[] = [];
  private ride: RideBed | null = null; private beds = new Set<Bed>(); private shore: Shore | null = null; private player: Player | null = null; private want: Track | 'none' = 'none'; private wantI = 0.5; private wantAmb = false; private info: Required<RideInfo> = { H: 2, power: 0.5, hollow: 0.5, dir: 1 };
  private riding = false; private chainN = 0; private foot = 1;
  /** Tests pass an OfflineAudioContext (then call tick() themselves). The game passes nothing. */
  constructor(private readonly opt: { ctx?: Ctx } = {}) {}

  // ── lifecycle ──
  unlock() {
    if (this.failed) return;
    if (!this.k) try { this.build(); } catch (e) { this.failed = true; this.k = null; console.warn('Audio unavailable', e); return; }
    this.wake();
  }
  private wake() { const c = this.k?.c; if (c && !this.opt.ctx && !this.held && c.state !== 'running') void (c as AudioContext).resume().catch(() => { /* no gesture yet: the next unlock() retries */ }); }
  suspend() { this.held = true; const c = this.k?.c; if (c && !this.opt.ctx && c.state === 'running') void (c as AudioContext).suspend().catch(() => { /* closing */ }); }
  resume() { this.held = false; this.wake(); }
  /** Pause menu: hush the sea and soften the music, but keep interface sounds alive (unlike suspend). */
  pause(on: boolean) { this.paused = on; const k = this.k; if (!k) return; const t = k.c.currentTime; k.ride.gain.setTargetAtTime(on ? 0 : 1, t, 0.08); k.duck.gain.setTargetAtTime(on ? 0.45 : 1, t, 0.12); }
  setVolume(kind: 'master' | 'sfx' | 'music', v: number) { this.vol[kind] = clamp(fin(v)); this.applyVol(); }
  mute(on: boolean) { this.muted = on; this.applyVol(); }
  private applyVol() { const k = this.k; if (!k) return; const t = k.c.currentTime, q = (v: number) => v * v; /* square law: a half-way slider sounds half as loud */ k.master.gain.setTargetAtTime(this.muted ? 0 : q(this.vol.master), t, 0.03); k.sfx.gain.setTargetAtTime(q(this.vol.sfx), t, 0.03); k.mus.gain.setTargetAtTime(q(this.vol.music), t, 0.03); }
  /** For tests and meters. */
  get context() { return this.k?.c ?? null; }
  get output() { return this.k?.out ?? null; }
  stats() { let n = 0; for (const v of this.voices) n += v.nodes.length; for (const b of this.beds) { n += b.nodes.length; if (b instanceof Player) for (const v of b.voices) n += v.nodes.length; } return { voices: this.voices.size, beds: this.beds.size, nodes: n, buffers: this.bufs.size }; }

  private build() {
    const W = globalThis as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext }, AC = W.AudioContext ?? W.webkitAudioContext; if (!this.opt.ctx && !AC) { this.failed = true; return; }
    const c: Ctx = this.opt.ctx ?? new AC!({ latencyHint: 'interactive' }), g = (v: number, to?: AudioNode) => { const n = c.createGain(); n.gain.value = v; if (to) n.connect(to); return n; }, lp = (to: AudioNode) => { const n = c.createBiquadFilter(); n.type = 'lowpass'; n.frequency.value = 20000; n.Q.value = 0.5; n.connect(to); return n; };
    // The clip curve is straight up to 0.6 and bends to 0.94: whatever arrives, the output cannot reach full scale.
    const clip = c.createWaveShaper(), N = 4097, cv = new Float32Array(N); for (let i = 0; i < N; i++) { const x = (i / (N - 1) * 2 - 1) * 3, a = Math.abs(x); cv[i] = Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.34 * Math.tanh((a - 0.6) / 0.34)); } clip.curve = cv; clip.connect(c.destination);
    const pre = g(1 / 3, clip), comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 14; comp.ratio.value = 3.5; comp.attack.value = 0.006; comp.release.value = 0.2; const trim = g(0.62, pre); comp.connect(trim); // trim undoes the compressor's built-in make-up gain
    const master = g(0, comp), sfx = g(1, master), mus = g(1, master), duck = g(1, mus), under = lp(sfx), musUnder = lp(duck), ride = g(1, under), fx = g(1, sfx), amb = g(1, sfx);
    const ir = reverbBuf(c, 1.9, 0.12, 0.012), hallTo = (to: AudioNode) => { const v = c.createConvolver(); v.normalize = false; v.buffer = ir; v.connect(to); return g(0.5, v); };
    this.k = { c, fx, amb, sfx, mus, duck, master, hall: hallTo(sfx), mhall: hallTo(duck), under, musUnder, ride, out: clip };
    this.applyVol(); if (this.paused) this.pause(true);
    if (!this.opt.ctx) this.timer = setInterval(() => this.tick(), 50) as unknown as number; // only wakes the scheduler; notes are placed on the audio clock
    const span = (i: Inst, lo: number, hi: number) => { for (let m = lo; m <= hi; m += 3) this.warm.push(() => this.tone(i, m)); };
    span('electric', 57, 87); span('mute', 51, 75); span('rhodes', 48, 81); span('bell', 72, 105); span('bass', 33, 54); for (const d of ['tom', 'clap', 'open', 'hat', 'snare', 'rim', 'chuck', 'shaker', 'kick'] as const) this.warm.push(() => this.drum(d)); span('nylon', 39, 81); span('marimba', 60, 93); // popped from the end
    if (this.wantAmb) this.ambience('beach'); if (this.want !== 'none') { const t = this.want; this.want = 'none'; this.music(t, this.wantI); }
  }
  /** Schedules music and ambience ahead of time and frees finished groups. Runs itself; public for offline tests. */
  tick() {
    const k = this.k; if (!k) return; const t = k.c.currentTime; if (this.held) return;
    if (!this.opt.ctx) this.warm.pop()?.(); // one instrument buffer per wake-up, so the first big move never costs a frame
    const hidden = typeof document !== 'undefined' && document.hidden && !this.opt.ctx;
    for (const b of [...this.beds]) { if (t > b.endAt + 0.05) { b.free(); this.beds.delete(b); } else if (b instanceof Player) b.tick(hidden ? 1.6 : 0.28); else if (b instanceof Shore) b.tick(); }
  }
  dispose() { clearInterval(this.timer); for (const b of this.beds) b.free(); this.beds.clear(); for (const v of [...this.voices]) v.free(); const c = this.k?.c; this.k = null; this.ride = null; this.player = null; this.shore = null; if (c && 'close' in c) void c.close(); }

  // ── buffers, made on first use ──
  private buf(key: string, make: (c: Ctx) => AudioBuffer) { let b = this.bufs.get(key); if (!b) this.bufs.set(key, b = make(this.k!.c)); return b; }
  noise(n: Noise) { return this.buf(n, c => noiseBuf(c, n, n === 'white' ? 5 : 6.7)); }
  wobble() { return this.buf('wobble', wobbleBuf); }
  room() { return this.buf('room', c => reverbBuf(c, 0.42, 0.3, 0.004)); }
  private mono(key: string, f: (sr: number) => Float32Array) { return this.buf(key, c => { const y = finish(f(c.sampleRate), c.sampleRate), b = c.createBuffer(1, y.length, c.sampleRate); b.getChannelData(0).set(y); return b; }); }
  /** One buffer covers three semitones: enough to sound natural, a third of the memory. */
  tone(i: Inst, m: number) { const r = Math.round(m / 3) * 3; return { buf: this.mono(i + r, sr => tone(i, mtof(r), sr)), rate: Math.pow(2, (m - r) / 12) }; }
  drum(d: Drum) { return this.mono(d, sr => drum(d, sr)); }

  // ── one-shots ──
  private shot(prio: number, o: { to?: AudioNode; gain?: number; verb?: number; at?: number }, fn: (v: Voice, t: number) => void) {
    const k = this.k; if (!k || this.held) return; let live = 0, low: Voice | null = null; for (const v of this.voices) if (!v.dying) { live++; if (!low || v.prio < low.prio) low = v; } // sets keep insertion order, so ties give the oldest
    if (live >= MAX_VOICES) { if (!low || low.prio > prio) return; low.kill(k.c.currentTime); }
    const v = new Voice(this, k.c, prio, this.voices), t = k.c.currentTime + 0.004 + (o.at ?? 0); v.out.gain.value = o.gain ?? 1; v.out.connect(o.to ?? k.fx); if (o.verb) { const s = v.gain(o.verb); v.out.connect(s); s.connect(k.hall); }
    fn(v, t);
  }
  private gate(key: string, secs: number) { const t = this.k?.c.currentTime ?? 0, l = this.gates.get(key) ?? -9; if (t - l < secs) return false; this.gates.set(key, t); return true; }
  private notes(i: Inst, ms: number[], gap: number, gain: number, o: { verb?: number; at?: number; prio?: number; pan?: number } = {}) { this.shot(o.prio ?? 2, { gain, verb: o.verb ?? 0.25, at: o.at }, (v, t) => ms.forEach((m, j) => { const b = this.tone(i, m); v.chain(v.play(b.buf, t + j * gap, b.rate), v.pan((o.pan ?? 0) + (j % 2 ? 0.18 : -0.18))); })); }
  /** Pentatonic note n in the key of whatever music is playing, so rewards always sound in tune with it. */
  private penta(n: number) { const s = this.player?.song, minor = s?.scale === MIN, p = minor ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9]; return 60 + (((s?.key ?? 7) + 5) % 12) - 5 + p[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5); }

  lipThump(k: number, pan: number) { this.shot(0, { gain: clamp(k) * 0.8 }, (v, t) => { const p = pan + rnd(-0.15, 0.15), f = rnd(70, 105); v.burst('brown', t, 'lowpass', [[0, f * 4], [0.35, f]], 0.8, 0.03, 0.9, rnd(0.45, 0.8), 0, p); v.burst('white', t + 0.05, 'bandpass', rnd(1600, 3200), 0.5, 0.06, 0.13, rnd(0.3, 0.6), 0, p); }); }
  drip() { this.shot(0, { gain: rnd(0.03, 0.1), verb: 0.9 }, (v, t) => { const f = rnd(900, 2300), o = v.osc('sine', f, t, 0.1); v.sweep(o.frequency, t, [[0, f], [0.05, f * rnd(1.3, 1.9)]]); v.chain(o, v.env(t, 0.002, 1, 0.07), v.pan(rnd(-0.8, 0.8))); }); }
  bubble() { this.shot(0, { gain: rnd(0.05, 0.16) }, (v, t) => { const f = rnd(170, 620), d = rnd(0.04, 0.11), o = v.osc('sine', f, t, d + 0.03); v.sweep(o.frequency, t, [[0, f], [d, f * rnd(1.4, 2.3)]]); v.chain(o, v.env(t, 0.008, 1, d), v.pan(rnd(-0.7, 0.7))); }); }
  shoreWave(to: AudioNode) { // swell, break, wash up the sand, hiss back down
    this.shot(1, { to, gain: rnd(0.65, 1) }, (v, t) => {
      const up = rnd(1.4, 2.2), pan = rnd(-0.5, 0.5), wash = rnd(2.2, 3.4), pn = v.pan(pan); pn.pan.linearRampToValueAtTime(-pan * 0.5, t + up + wash); pn.connect(v.out);
      const lay = (k: Noise, f: [number, number][], q: number, type: BiquadFilterType, at: number, a: number, g: number, d: number) => { const s = v.noise(k, t + at, a + d + 0.05), fl = v.filt(type, f[0][1], q), e = v.env(t + at, a, g, d); v.sweep(fl.frequency, t + at, f); s.connect(fl); fl.connect(e); e.connect(pn); };
      lay('brown', [[0, 120], [up, 420], [up + 1.6, 130]], 0.6, 'lowpass', 0, up, 0.24, 2.4); lay('pink', [[0, 350], [up, 1500], [up + wash, 520]], 0.4, 'lowpass', up * 0.25, up * 0.8, 0.62, wash * 1.3); lay('white', [[0, 2600], [wash, 5200]], 0.5, 'bandpass', up * 0.85, 0.7, 0.22, wash * 1.5); });
  }
  gulls(to: AudioNode) {
    const n = 2 + (Math.random() * 4 | 0), f0 = rnd(1050, 1450), pan = rnd(-0.8, 0.8); this.shot(1, { to, gain: rnd(0.012, 0.03), verb: 0.8 }, (v, t0) => { let t = t0; const p = v.pan(pan); p.connect(v.out); for (let i = 0; i < n; i++) { // a "kee-ow": quick rise, long fall, a little rasp
      const d = i === 0 ? rnd(0.4, 0.6) : rnd(0.2, 0.32), o = v.osc('sawtooth', f0, t, d + 0.03), f = f0 * rnd(0.95, 1.06); v.sweep(o.frequency, t, [[0, f * 0.75], [d * 0.2, f * 1.3], [d, f * 0.72]]); const bp = v.filt('bandpass', f * 1.9, 1.6), e = v.env(t, 0.03, 1, d - 0.03); o.connect(bp); bp.connect(e); e.connect(p); t += d + rnd(0.05, 0.16); } });
  }
  private whoosh(prio: number, gain: number, f: [number, number][], atk: number, dec: number, pan0 = 0, pan1 = 0, q = 0.9, verb = 0.15, at = 0) { this.shot(prio, { gain: gain * 2.1, verb, at }, (v, t) => { const s = v.noise('pink', t, atk + dec + 0.03), fl = v.filt('bandpass', f[0][1], q), p = v.pan(pan0); v.sweep(fl.frequency, t, f); p.pan.setValueAtTime(pan0, t); p.pan.linearRampToValueAtTime(pan1, t + atk + dec); v.chain(s, fl, v.env(t, atk, 1, dec), p); }); }
  /** Head goes under: sea and music shut down to a murmur, then open again as you surface. */
  private submerge(secs: number) { const k = this.k; if (!k) return; const t = k.c.currentTime; for (const [p, lo] of [[k.under.frequency, 230], [k.musUnder.frequency, 320]] as const) { p.cancelScheduledValues(t); p.setTargetAtTime(lo, t + 0.1, 0.05); p.setTargetAtTime(20000, t + secs, 0.22); } }
  private surface() { const k = this.k; if (!k) return; const t = k.c.currentTime; for (const p of [k.under.frequency, k.musUnder.frequency]) { p.cancelScheduledValues(t); p.setTargetAtTime(20000, t, 0.05); } }

  // ── ride ──
  rideStart(o: RideInfo) {
    const k = this.k; this.info = { H: fin(o.H, 2), power: clamp(fin(o.power, 0.5)), hollow: clamp(fin(o.hollow, 0.5)), dir: o.dir ?? 1 }; this.chainN = 0; if (!k) { this.riding = true; return; }
    this.rideStop(); this.riding = true; this.surface(); const r = this.ride = new RideBed(this, k.c, k.ride, this.info); this.beds.add(r); k.fx.connect(r.tubeIn);
  }
  rideStop() { this.riding = false; const r = this.ride, k = this.k; if (!r || !k) return; this.ride = null; k.fx.disconnect(r.tubeIn); r.fade(0.9); }
  rideUpdate(s: RideSound, dt: number) { if (!this.k || this.held || !this.riding) return; if (!this.ride) this.rideStart(this.info); /* unlocked mid-ride */ this.ride!.update(s, dt); }

  event(e: Ev) {
    if (!this.k || this.held) return; const { H, power: pw, dir } = this.info, sz = clamp(H / 3.7, 0.3, 1.1), side = -dir;
    switch (e.k) {
      case 'move': { // the reward climbs with the score, and with each move linked in the same ride
        const k = clamp(e.pts / 3.6), n = 2 + Math.round(k * 4), base = 3 + Math.min(4, this.chainN++) + Math.round(k * 2), big = e.pts >= 2; const seq = Array.from({ length: n }, (_, i) => this.penta(base + i));
        this.notes('marimba', seq, 0.062, 0.4 + 0.14 * k, { at: 0.07, prio: 3 }); this.notes('bell', seq.slice(-2).map(m => m + 12), 0.062, 0.035 + 0.08 * k, { at: 0.07 + 0.062 * (n - 2), verb: 0.5, prio: 2 });
        if (big) { const at = 0.07 + 0.062 * n; this.notes('rhodes', [0, 2, 4].map(i => this.penta(base + i - 5)), 0.012, 0.17, { at, verb: 0.5, prio: 3 }); this.shot(3, { gain: 0.5, at }, (v, t) => { v.thud(t, 110, 42, 0.8, 0.5); v.burst('white', t, 'highpass', [[0, 4000], [0.8, 9000]], 0.6, 0.02, 0.16, 0.9); }); this.notes('bell', [5, 7, 9, 10].map(i => this.penta(base + i)), 0.075, 0.07, { at: at + 0.12, verb: 0.7 }); }
        break; }
      case 'launch': { if (!e.pop && !this.gate('launch', 0.15)) break; const k = clamp(e.vh / 9); // water tearing off the rail, then a rising rush
        this.shot(2, { gain: 0.9 + 0.5 * k }, (v, t) => { v.burst('white', t, 'bandpass', [[0, 1500], [0.28, 5200]], 0.5, 0.012, 0.55, 0.34, 0, side * 0.2); v.burst('pink', t, 'bandpass', [[0, 260], [0.4, 1100 + 600 * k]], 1.1, 0.05, 0.8, 0.4); });
        if (e.pop) this.shot(3, { gain: 0.65 }, (v, t) => { v.thud(t, 210, 75, 0.9, 0.16); v.burst('white', t, 'highpass', 3000, 0.6, 0.002, 0.3, 0.09); const o = v.osc('triangle', 300, t, 0.24); v.sweep(o.frequency, t, [[0, 300], [0.2, 820]]); v.chain(o, v.env(t, 0.01, 0.12, 0.2)); }); break; }
      case 'trick':
        if (e.id === 'roll') this.whoosh(2, 0.95, [[0, 420], [0.2, 1500], [0.5, 500]], 0.2, 0.32, side * 0.7, -side * 0.7);
        else if (e.id === 'spin') for (let i = 0; i < 2; i++) this.whoosh(2, 0.8, [[0, 800], [0.09, 2300], [0.22, 900]], 0.09, 0.15, i ? 0.6 : -0.6, i ? -0.6 : 0.6, 1.2, 0.15, i * 0.17);
        else if (e.id === 'flip') this.whoosh(2, 1, [[0, 300], [0.3, 2000], [0.7, 380]], 0.3, 0.42, 0, 0, 1.1, 0.25); else this.whoosh(2, 0.8, [[0, 1300], [0.35, 380]], 0.08, 0.32, 0, 0, 1.4, 0.3); break;
      case 'land':
        this.shot(3, { gain: 1.7 * (0.75 + 0.25 * sz), verb: 0.08 }, (v, t) => {
          if (e.foam) { v.burst('brown', t, 'lowpass', [[0, 900], [0.4, 160]], 0.7, 0.012, 1.4, 0.5); v.burst('white', t, 'bandpass', 3600, 0.4, 0.03, 0.4, 0.6); v.thud(t, 110, 48, 0.7, 0.26); }
          else { v.thud(t, 170, 52, 0.95, 0.24); v.burst('white', t, 'lowpass', [[0, 6500], [0.12, 1100]], 0.7, 0.002, 0.85, 0.13); v.burst('white', t + 0.015, 'highpass', 2600, 0.5, 0.03, e.clean ? 0.34 : 0.2, 0.5); }
          if (!e.clean) { v.thud(t + 0.13, 130, 60, 0.55, 0.16); v.burst('pink', t + 0.13, 'lowpass', 1500, 0.8, 0.003, 0.8, 0.12, 0, 0.3); v.burst('pink', t + 0.25, 'bandpass', 700, 1.2, 0.004, 0.6, 0.1, 0, -0.3); } }); break;
      case 'wipe': {
        const k = 0.65 + 0.35 * pw; this.chainN = 0; this.submerge(1.5);
        this.shot(5, { gain: k * 0.95, verb: 0.12 }, (v, t) => { v.thud(t, 135, 34, 1.1, 0.8); v.burst('brown', t, 'lowpass', [[0, 1700], [0.25, 420], [1.1, 90]], 0.8, 0.004, 2, 1.2); v.burst('white', t, 'lowpass', [[0, 9000], [0.18, 1500], [0.6, 260]], 0.6, 0.002, 0.8, 0.6); if (e.why === 'landing') v.burst('white', t, 'bandpass', 1300, 1, 0.001, 0.8, 0.07); v.thud(t + 0.24, 80, 32, 0.5 + 0.4 * sz, 0.7); });
        this.shot(4, { gain: 0.42, at: 1.45 }, (v, t) => { v.burst('white', t, 'bandpass', [[0, 700], [0.22, 3600], [0.7, 2400]], 0.5, 0.12, 0.6, 0.6); v.burst('pink', t + 0.1, 'lowpass', 900, 0.6, 0.05, 0.6, 0.4); }); break; } // break the surface
      case 'tubeIn': this.whoosh(3, 0.85, [[0, 2600], [0.5, 260]], 0.12, 0.55, side * 0.6, 0, 0.8, 0.3); this.shot(2, { gain: 0.35, verb: 0.3 }, (v, t) => v.thud(t, 95, 46, 1, 0.7)); break;
      case 'tubeOut':
        if (e.made) { const k = clamp(0.35 + e.t / 2.5); // the spit: compressed air and mist blasting out past the rider
          this.shot(4, { gain: 0.5 + 0.45 * k, verb: 0.2 }, (v, t) => { for (const p of [-0.75, 0.75]) v.burst('white', t + (p > 0 ? 0.03 : 0), 'bandpass', [[0, 500], [0.16, 2600], [0.5 + k, 1300]], 0.45, 0.09, 0.75, 0.45 + 0.7 * k, 0, p); v.burst('pink', t, 'lowpass', [[0, 260], [0.14, 1700], [0.7, 300]], 0.8, 0.07, 1.1, 0.75); v.burst('white', t + 0.12, 'highpass', 5000, 0.5, 0.2, 0.2 * k, 0.9 + 0.7 * k); });
        } else this.shot(3, { gain: 0.7 }, (v, t) => { v.burst('brown', t, 'lowpass', [[0, 800], [0.4, 110]], 1, 0.02, 1.8, 0.5); v.thud(t, 100, 38, 0.6, 0.4); }); break;
      case 'lip': { if (!this.gate('lip', 0.18)) break; const k = clamp(e.hard / 7, 0.25, 1); this.shot(2, { gain: 0.7 + 0.7 * k }, (v, t) => { v.burst('white', t, 'bandpass', [[0, 1200], [0.3, 4200]], 0.5, 0.006, 0.6, 0.38); v.burst('pink', t, 'lowpass', 800, 0.7, 0.003, 0.9, 0.16); v.thud(t, 140, 62, 0.5 * k, 0.15); }); break; }
      case 'denied': if (this.gate('denied', 0.2)) this.notes('marimba', [this.penta(0), this.penta(0) - 1], 0.09, 0.34, { verb: 0.05 }); break;
      case 'foam': if (this.gate('foam', 0.3)) this.shot(2, { gain: 0.7 }, (v, t) => { v.burst('brown', t, 'lowpass', [[0, 260], [0.2, 800], [0.8, 180]], 0.7, 0.1, 1.4, 0.7); v.burst('white', t, 'bandpass', 4200, 0.5, 0.1, 0.35, 0.8); }); break;
      case 'drop': this.whoosh(3, 1, [[0, 350], [0.5, 1700], [1.1, 700]], 0.45, 0.8, side * 0.4, 0, 0.6, 0.15); this.shot(2, { gain: 0.5, at: 0.5 }, (v, t) => { v.burst('white', t, 'bandpass', 3000, 0.5, 0.05, 0.4, 0.5); v.thud(t, 90, 45, 0.6, 0.35); }); break;
      case 'end': this.chainN = 0; if (e.why === 'complete' || e.why === 'kickout') { this.whoosh(3, 0.7, [[0, 500], [0.3, 1900], [1, 500]], 0.25, 0.8, side * 0.5, -side * 0.4, 0.6, 0.35); this.notes('rhodes', [0, 2, 5].map(i => this.penta(i)), 0.11, 0.16, { at: 0.25, verb: 0.5 }); } else if (e.why === 'faded') this.notes('rhodes', [this.penta(2), this.penta(0)], 0.2, 0.15, { at: 0.1, verb: 0.4 }); break;
    }
  }

  // ── interface ──
  ui(name: UiSound) {
    if (!this.k || this.held) return; const p = (n: number) => this.penta(n), N = this.notes.bind(this);
    switch (name) {
      case 'move': if (this.gate('uimove', 0.03)) N('marimba', [p(5)], 0, 0.36, { verb: 0.06 }); break;
      case 'tab': N('marimba', [p(3), p(5)], 0.045, 0.26, { verb: 0.08 }); break;
      case 'select': N('marimba', [p(5), p(7)], 0.055, 0.34, { verb: 0.15 }); this.shot(2, { gain: 0.16 }, (v, t) => v.burst('white', t, 'bandpass', 2600, 0.8, 0.002, 0.5, 0.05)); break;
      case 'back': N('marimba', [p(5), p(3)], 0.06, 0.3, { verb: 0.1 }); break;
      case 'deny': N('marimba', [p(1), p(1) - 1], 0.1, 0.36, { verb: 0.05 }); break;
      case 'start': N('nylon', [p(0), p(2), p(3), p(5), p(7)], 0.05, 0.34, { verb: 0.3, prio: 3 }); this.whoosh(3, 0.7, [[0, 300], [0.5, 2600], [1.2, 700]], 0.45, 0.8, -0.5, 0.5, 0.5, 0.3); break;
      case 'coin': N('bell', [p(8), p(10)], 0.07, 0.24, { verb: 0.2 }); break;
      case 'buy': this.shot(3, { gain: 0.4 }, (v, t) => { v.thud(t, 170, 80, 0.7, 0.12); v.burst('white', t, 'highpass', 3800, 0.7, 0.002, 0.25, 0.06); }); N('bell', [p(7), p(9), p(10)], 0.06, 0.16, { verb: 0.25, at: 0.05 }); N('nylon', [p(0), p(2), p(5)], 0.015, 0.25, { at: 0.17 }); break;
      case 'score': this.shot(3, { gain: 0.4 }, (v, t) => { v.thud(t, 190, 90, 0.6, 0.1); v.burst('white', t, 'bandpass', 2200, 1, 0.002, 0.4, 0.05); }); N('rhodes', [p(2), p(5)], 0.03, 0.2, { verb: 0.3 }); break;
      case 'scoreBig': this.shot(4, { gain: 0.6 }, (v, t) => { v.thud(t, 120, 40, 0.9, 0.5); v.burst('white', t, 'highpass', [[0, 3500], [1, 8500]], 0.5, 0.01, 0.22, 1.1); }); N('rhodes', [p(0), p(2), p(3), p(5)], 0.02, 0.2, { verb: 0.45, prio: 3 }); N('bell', [p(5), p(7), p(8), p(10), p(12)], 0.07, 0.13, { verb: 0.5, at: 0.05, prio: 3 }); break;
      case 'learn': N('nylon', [0, 2, 4, 5, 7, 9].map(p), 0.08, 0.34, { verb: 0.4, prio: 3 }); N('bell', [p(10), p(12), p(15)], 0.09, 0.12, { verb: 0.6, at: 0.48, prio: 3 }); N('rhodes', [p(0), p(2), p(3)], 0.01, 0.17, { verb: 0.4, at: 0.48, prio: 3 }); break;
      case 'win': { const c = [p(0), p(2), p(3), p(5)]; N('nylon', [p(3), p(3), p(5), p(7)], 0.13, 0.38, { prio: 4, verb: 0.3 }); N('rhodes', c, 0.015, 0.24, { at: 0.52, verb: 0.5, prio: 4 }); N('nylon', [p(-5), ...c, p(7)], 0.018, 0.32, { at: 0.52, verb: 0.4, prio: 4 }); N('bell', [7, 8, 10, 12, 13, 15].map(p), 0.09, 0.12, { at: 0.6, verb: 0.6, prio: 3 }); this.shot(4, { gain: 0.55, at: 0.52 }, (v, t) => { v.thud(t, 120, 42, 0.9, 0.5); v.burst('white', t, 'highpass', 5000, 0.5, 0.01, 0.22, 1.4); }); break; }
      case 'lose': N('rhodes', [p(5), p(3), p(2), p(0)], 0.24, 0.22, { verb: 0.5, prio: 4 }); N('nylon', [p(-5), p(-3), p(0)], 0.03, 0.26, { verb: 0.4, at: 0.98, prio: 4 }); break;
      case 'horn': this.shot(5, { gain: 0.24, verb: 0.35 }, (v, t) => { const lp = v.filt('lowpass', 700, 1.2), e = v.env(t, 0.05, 1, 0.3, 1.25); v.sweep(lp.frequency, t, [[0, 700], [0.12, 2800], [1.3, 2300], [1.6, 700]]); for (const [f, g] of [[233, 0.5], [294.5, 0.42], [349, 0.34], [117, 0.3]]) for (const d of [-7, 7]) { const o = v.osc('sawtooth', f, t, 1.64); o.detune.value = d; v.sweep(o.frequency, t, [[0, f * 0.93], [0.07, f], [1.3, f], [1.6, f * 0.96]]); const og = v.gain(g * 0.5); o.connect(og); og.connect(lp); } v.chain(lp, e); }); break;
      case 'step': this.foot = -this.foot; this.shot(1, { gain: rnd(0.8, 1.05) }, (v, t) => { const f = rnd(0.85, 1.15), pan = this.foot * 0.15; v.burst('pink', t, 'lowpass', 520 * f, 0.7, 0.012, 1, 0.09, 0, pan); v.burst('white', t + 0.035, 'bandpass', 3100 * f, 0.7, 0.03, 0.2, 0.1, 0, pan); }); break;
    }
  }

  // ── music and ambience ──
  music(track: Track | 'none', intensity = 0.5) {
    this.wantI = clamp(fin(intensity, 0.5)); const same = this.want === track; this.want = track; const k = this.k; if (!k) return;
    if (this.player && same) { this.player.intensity = this.wantI; return; }
    const old = this.player; this.player = null; old?.fade(1.8); if (track === 'none') return;
    const p = this.player = new Player(this, k.c, k.musUnder, k.mhall, track, old ? 1.4 : 0.4); p.intensity = this.wantI; this.beds.add(p);
  }
  ambience(kind: 'beach' | 'none') { this.wantAmb = kind === 'beach'; const k = this.k; if (!k) return; if (kind === 'beach') { if (!this.shore) this.beds.add(this.shore = new Shore(this, k.c, k.amb)); } else if (this.shore) { this.shore.fade(1.8); this.shore = null; } }
}
