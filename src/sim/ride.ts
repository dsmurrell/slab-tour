// One ride on one wave. Pure simulation: no DOM, no graphics, same result for the same inputs.
import { Wave, newSample, type Sample } from './wave';
import { clamp, angDiff, wrapPi, TAU, lerp } from './math';
import { MOVES, type MoveId } from './moves';

export const DT = 1 / 120;
export interface Input { sx: number; sy: number; stall: boolean; spin: boolean; roll: boolean; flip: boolean; pop: boolean; }
export const noInput = (): Input => ({ sx: 0, sy: 0, stall: false, spin: false, roll: false, flip: false, pop: false });
/** Multipliers around 1 from the board and the rider's training. */
export interface RiderStats { speed: number; turn: number; pop: number; hold: number; balance: number; moves: ReadonlySet<MoveId>; }
export const baseStats = (moves: Iterable<MoveId> = Object.keys(MOVES) as MoveId[]): RiderStats => ({ speed: 1, turn: 1, pop: 1, hold: 1, balance: 1, moves: new Set(moves) });

export type WipeWhy = 'foam' | 'lip' | 'swallowed' | 'landing' | 'pit';
export type EndWhy = 'complete' | 'faded' | 'wipeout' | 'kickout';
export type Ev =
  | { k: 'move'; id: MoveId; name: string; pts: number; q: number; note?: string }
  | { k: 'launch'; vh: number; p: number; pop: boolean }
  | { k: 'land'; clean: boolean; foam: boolean }
  | { k: 'trick'; id: 'roll' | 'spin' | 'flip' | 'invert' }
  | { k: 'wipe'; why: WipeWhy }
  | { k: 'tubeIn' } | { k: 'tubeOut'; t: number; made: boolean }
  | { k: 'lip'; hard: number } | { k: 'denied'; id: MoveId } | { k: 'foam' } | { k: 'drop' }
  | { k: 'end'; why: EndWhy };
export interface Logged { id: MoveId; name: string; pts: number; q: number; t: number; note?: string }

type AirTrick = 'roll' | 'spin' | 'flip';
const TRICK_T: Record<AirTrick, number> = { roll: 0.62, spin: 0.58, flip: 0.92 };
const G = 9.2, G_AIR = 15, DRIVE = 8.6, DRAG = 0.03, LAUNCH_MIN = 3.1;

export class Ride {
  t = 0; x = 9; v = 0.86; V = 4.5; th = -0.75;
  mode: 'ride' | 'air' | 'wipe' | 'done' = 'ride';
  endWhy: EndWhy | null = null; wipeWhy: WipeWhy | null = null;
  readonly s: Sample = newSample(); readonly events: Ev[] = []; readonly log: Logged[] = [];
  raw = 0;
  // presentation state
  yaw = 0; rollA = 0; pitchA = 0; lean = 0; stalling = false; invert = 0;
  // face
  spinning: { ang: number; dir: number; dur: number; rev: boolean } | null = null;
  inTube = false; tubeT = 0; tubeDepth = 0; foamT = 0; inFoam = false;
  // air
  airH = 0; airVh = 0; airVx = 0; airT = 0; airMax = 0; airP = 0; airPop = false;
  cur: { id: AirTrick; ang: number; dir: number } | null = null; queued: { id: AirTrick; dir: number } | null = null;
  done: { id: AirTrick; dir: number }[] = []; invT = 0; invDone = false;
  wipeT = 0; doneT = 0; /** Highest air of the whole ride, metres. */ bestAir = 0;
  // bookkeeping
  dist = 0; vSum = 0; rideT = 0; pocketT = 0; maxV = 0; airs = 0; hurt = 0;
  private prev: Input = noInput(); private popT = -9; private slowT = 0; private counts = new Map<string, number>();
  private cb: { V: number; t: number } | null = null; private fwd = true; private upT = -9; private upV = 0; private lipT = -9;
  private x0: number;
  constructor(readonly wave: Wave, readonly st: RiderStats = baseStats()) { this.x0 = this.x; wave.sample(this.x, 0, this.s); this.events.push({ k: 'drop' }); }
  get H() { return this.s.H; }
  get sizeMult() { return clamp(Math.pow(this.wave.spec.H / 2.2, 0.55), 0.75, 1.6); }
  private has(id: MoveId) { return this.st.moves.has(id); }

  step(inp: Input) {
    if (this.mode === 'done') { this.t += DT; this.doneT += DT; return; }
    const dt = DT; this.t += dt; const pr = this.prev;
    const jSpin = inp.spin && !pr.spin, jRoll = inp.roll && !pr.roll, jFlip = inp.flip && !pr.flip, jPop = inp.pop && !pr.pop;
    if (jPop) this.popT = this.t;
    if (this.mode === 'ride') this.rideStep(inp, dt, jSpin);
    else if (this.mode === 'air') this.airStep(inp, dt, jSpin, jRoll, jFlip);
    else if (this.mode === 'wipe') { this.wipeT += dt; this.V *= 1 - 2.5 * dt; this.x += Math.min(this.V, this.s.peel) * dt * 0.5; this.rollA += 9 * dt; this.yaw += 5 * dt; if (this.wipeT > 1.7) this.finish('wipeout'); }
    this.prev = { ...inp };
  }

  private rideStep(inp: Input, dt: number, jSpin: boolean) {
    const st = this.st, w = this.wave, s = w.sample(this.x, this.t, this.s);
    // steering
    const mag = Math.hypot(inp.sx, inp.sy), th0 = this.th; let rate = st.turn * (2.5 + 2.6 / (1 + this.V / 7));
    if (this.spinning) rate *= 0.35; if (this.inFoam) rate *= 0.6;
    if (mag > 0.25) {
      let d = angDiff(Math.atan2(inp.sy, inp.sx), this.th);
      if (Math.abs(d) > 2.83) d = this.th > 0 ? -Math.abs(d) : Math.abs(d); // straight reversal: swing through down-the-line
      this.th = wrapPi(this.th + clamp(d, -rate * dt, rate * dt));
    } else {
      // hands off: settle into trim, and in the barrel hold a line under the roof
      const want = this.inTube ? clamp((Math.min(0.46, Wave.roof(s) - 0.16) - this.v) * 4, -0.7, 0.7) : this.v > 0.75 ? -0.25 : this.v < 0.3 ? 0.3 : 0;
      this.th = wrapPi(this.th + clamp(angDiff(want, this.th), -(this.inTube ? 2.2 : 0.9) * dt, (this.inTube ? 2.2 : 0.9) * dt));
    }
    const om = angDiff(this.th, th0) / dt; this.lean += (clamp(om / 3.2, -1, 1) - this.lean) * Math.min(1, 10 * dt);
    // speed
    const phi = Wave.slope(s, this.v), sl = Math.sin(phi), sn = Math.sin(this.th), cs = Math.cos(this.th);
    this.stalling = inp.stall && !this.spinning;
    const push = s.b > 0 && s.b < 1 && s.tube ? Math.max(sl, 0.85 + 0.3 * s.b) : sl; // the foam ball drives you through the barrel
    let a = -G * sl * sn + st.speed * DRIVE * push * (0.55 + 0.45 * s.p) - DRAG / (0.9 + 0.1 * st.speed) * this.V * this.V - 0.085 * Math.abs(om) * this.V;
    if (this.stalling) a -= 1.5 * this.V; if (this.spinning) a -= 0.25 * this.V;
    if (this.V < 3.6) a += 3;
    this.V = Math.max(0.5, this.V + a * dt);
    // move
    const plane = clamp(this.V / 6), carry = 3 * (1 - plane) + (this.v < 0 ? 5 * Math.min(1, -this.v * 5) : 0);
    const dx = this.V * cs * dt; this.x += dx; this.v += (this.V * sn + carry) / s.S * dt;
    this.dist = Math.max(this.dist, this.x - this.x0); this.rideT += dt; this.vSum += this.V * dt; if (s.p > 0.45) this.pocketT += dt; if (this.V > this.maxV) this.maxV = this.V;
    if (this.v < -0.32) { this.v = -0.32; if (this.th < 0) this.th *= 1 - 6 * dt; }
    // face spin
    if (jSpin && !this.spinning) { const rev = inp.sx < -0.3; if (rev && !this.has('rspin')) this.events.push({ k: 'denied', id: 'rspin' }); else this.spinning = { ang: 0, dir: rev ? -1 : 1, dur: 0.62 / (0.7 + 0.3 * st.turn), rev }; }
    if (this.spinning) { const sp = this.spinning; sp.ang += TAU / sp.dur * dt; this.yaw = sp.ang * sp.dir; if (sp.ang >= TAU) { this.spinning = null; this.yaw = 0; if (!this.inFoam) this.award(sp.rev ? 'rspin' : 'spin', clamp(0.55 + 0.5 * s.p + this.V / 40, 0.4, 1.25)); } }
    else this.yaw *= 1 - 12 * dt;
    this.rollA *= 1 - 10 * dt; this.pitchA *= 1 - 10 * dt; this.invert *= 1 - 10 * dt;
    // carves
    if (this.fwd && cs < -0.35) { this.fwd = false; this.cb = this.V > 5 ? { V: this.V, t: this.t } : null; }
    else if (!this.fwd && cs > 0.35) { this.fwd = true; if (this.cb && this.t - this.cb.t < 2.6 && !this.inFoam) this.award('cutback', clamp(this.cb.V / 11, 0.4, 1.1) * (0.65 + 0.5 * s.p)); this.cb = null; }
    if (this.th > 0.5 && this.v > 0.66) { this.upT = this.t; this.upV = this.V; }
    if (this.th < -0.5 && this.t - this.upT < 0.5 && this.v > 0.6 && this.t - this.lipT > 0.8 && this.upV > 5.5) { this.lipT = this.t; this.upT = -9; if (!this.inFoam) this.award('snap', clamp(this.upV / 10, 0.4, 1.15) * (0.6 + 0.6 * s.p)); }
    // the lip
    if (this.v >= 1) {
      const vu = this.V * sn;
      if (vu > LAUNCH_MIN && s.b < 0.25) { this.launch(vu, cs); return; }
      this.v = 1; if (this.th > 0) { if (vu > 1.5) this.events.push({ k: 'lip', hard: vu }); this.th = cs >= 0 ? -0.35 : -Math.PI + 0.35; this.V *= 0.9; }
    }
    // curl, tube, foam
    if (s.b <= 0) {
      if (this.inTube) this.tubeExit(true);
      if (this.inFoam) { this.inFoam = false; }
      this.foamT = Math.max(0, this.foamT - dt * 1.5);
    } else if (s.b < 1 && s.tube) {
      if (this.v > Wave.roof(s) + 0.04 * st.hold) {
        // drive up into a pitching lip and it throws you: the classic launch. Sit under it and it lands on you.
        const vu = this.V * sn; if (vu > 2 && s.b < 0.6) { this.launch(Math.max(vu, LAUNCH_MIN + 0.5), cs); return; }
        if (w.spec.power > 0.3) return this.wipe('lip'); this.enterFoam();
      }
      else if (s.b > 0.55 && this.v < 0.1) { if (w.spec.power > 0.3) return this.wipe('pit'); this.enterFoam(); } // where the lip lands
      else if (s.b > 0.35 && this.v > 0.1) {
        if (!this.inTube) { this.inTube = true; this.tubeT = 0; this.tubeDepth = 0; this.events.push({ k: 'tubeIn' }); } this.tubeT += dt; this.tubeDepth = Math.max(this.tubeDepth, s.b); this.foamT = 0; this.inFoam = false;
        // the barrel breathes: turbulence shoves you about, harder the deeper and longer you stay
        const wob = (0.25 + 0.9 * s.b + 0.12 * this.tubeT) * w.spec.power / st.hold; this.v += (Math.sin(this.t * 5.3 + this.x * 0.4) + 0.7 * Math.sin(this.t * 8.9 + 1.3)) * wob * 0.42 * dt;
      } else { if (this.inTube) this.tubeExit(true); this.inFoam = false; }
    } else {
      if (this.inTube) { if (s.b >= 1) { this.tubeExit(false); return this.wipe('swallowed'); } this.tubeExit(true); } // a barrel that pinches shut ahead of you spits you into the foam
      // low in front of the foam it shoves you along: that is the way round a closed section
      this.enterFoam(); this.foamT += dt * (this.v < 0.35 ? 0.35 : 1); const cap = (this.v < 0.35 ? w.spec.peel * 1.6 : Math.min(s.peel, w.spec.peel * 1.3) * 1.06) + 0.5;
      this.V += (cap - this.V) * (this.V > cap ? 2.2 : 3) * dt; if (this.v > 0.28) this.v -= 1.3 * dt; // and it shoves you down in front of it
      const soft = w.spec.power < 0.35; if (this.foamT > (soft ? 3.2 : lerp(2.3, 0.45, w.spec.power)) * (0.75 + 0.25 * st.hold)) return soft ? this.finish('faded') : this.wipe('foam');
    }
    // endings
    if (this.x > w.len + 18) return this.finish('complete');
    if ((this.V < 2.9 && this.v > 0.8) || s.until > 11) { this.slowT += dt; if (this.slowT > 0.9) return this.finish('faded'); } else this.slowT = Math.max(0, this.slowT - dt);
  }

  private enterFoam() { if (!this.inFoam) { this.inFoam = true; this.events.push({ k: 'foam' }); } }
  private tubeExit(made: boolean) {
    this.inTube = false; const t = this.tubeT; this.events.push({ k: 'tubeOut', t, made });
    if (t < 0.3) return; const q = 3.1 * (1 - Math.exp(-t / 2.1)) * (0.55 + 0.9 * this.tubeDepth) * (made ? 1 : 0.3);
    this.award('tube', q, (made ? '' : 'no exit, ') + t.toFixed(1) + 's', t < 0.7 ? 'Cover-up' : t > 2.2 ? 'Deep Barrel' : 'Barrel');
  }

  private launch(vu: number, cs: number) {
    const s = this.s, st = this.st, pw = this.wave.spec.power;
    const pop = this.t - this.popT < 0.2; let vh = (vu * 0.8 * (0.5 + 0.5 * s.p) + 3.3 * s.p * (0.55 + 0.6 * pw)) * st.pop * clamp(0.62 + 0.17 * this.wave.spec.H, 0.8, 1.25) + 2.4 * Math.min(1, s.bump * 2.2); if (pop) vh *= 1.2;
    this.mode = 'air'; this.airH = 0; this.airVh = vh; this.airVx = cs >= 0 ? Math.max(cs * this.V * 0.9, Math.min(s.peel, this.wave.spec.peel * 1.3) * (0.8 + 0.3 * s.p)) : Math.min(cs, -0.3) * this.V * 0.9; this.airT = 0; this.airMax = 0; this.airP = s.p; this.airPop = pop;
    this.cur = null; this.queued = null; this.done = []; this.invT = 0; this.invDone = false; this.spinning = null; this.yaw = 0; this.inFoam = false; this.airs++;
    this.events.push({ k: 'launch', vh, p: s.p, pop });
  }
  private canStart(id: AirTrick, dir: number): MoveId | null {
    const r = this.done.filter(d => d.id === 'roll').length, sp = this.done.filter(d => d.id === 'spin').length;
    if (id === 'roll') { if (!this.has('rollo')) return 'rollo'; if (r >= 1 && !this.has('drollo')) return 'drollo'; if (sp >= 1 && !this.has('ars')) return 'ars'; }
    if (id === 'spin') { if (r >= 1) return this.has('ars') ? null : 'ars'; if (sp >= 1 && !this.has('air720')) return 'air720'; if (dir < 0 && !this.has('airrev')) return 'airrev'; if (dir > 0 && !this.has('airfwd')) return 'airfwd'; }
    if (id === 'flip' && !this.has('backflip')) return 'backflip';
    return null;
  }
  private airStep(inp: Input, dt: number, jSpin: boolean, jRoll: boolean, jFlip: boolean) {
    this.airT += dt; this.airH += this.airVh * dt; this.airVh -= G_AIR * dt; this.x += this.airVx * dt; if (this.airH > this.airMax) { this.airMax = this.airH; if (this.airH > this.bestAir) this.bestAir = this.airH; }
    if (!this.airPop && this.airT < 0.1 && this.t - this.popT < 0.05) { this.airPop = true; this.airVh *= 1.12; this.events.push({ k: 'launch', vh: this.airVh, p: this.airP, pop: true }); }
    const want: AirTrick | null = jRoll ? 'roll' : jSpin ? 'spin' : jFlip ? 'flip' : null;
    if (want) { const dir = want === 'spin' && inp.sx < -0.3 ? -1 : 1, no = this.canStart(want, dir); if (no) this.events.push({ k: 'denied', id: no }); else if (!this.cur) this.startTrick(want, dir); else this.queued = { id: want, dir }; }
    if (this.cur) {
      const c = this.cur; c.ang += TAU / (TRICK_T[c.id] / (0.8 + 0.2 * this.st.balance)) * dt; const a = Math.min(c.ang, TAU) * c.dir;
      if (c.id === 'roll') this.rollA = a; else if (c.id === 'spin') this.yaw = a; else this.pitchA = a;
      if (c.ang >= TAU) { this.done.push({ id: c.id, dir: c.dir }); this.cur = null; this.rollA = this.yaw = this.pitchA = 0; if (this.queued) { const q = this.queued; this.queued = null; if (!this.canStart(q.id, q.dir)) this.startTrick(q.id, q.dir); } }
    } else if (inp.stall && this.has('invert') && !this.invDone) { this.invT += dt; this.invert = Math.min(1, this.invert + 7 * dt); if (this.invT > 0.02 && this.invT - dt <= 0.02) this.events.push({ k: 'trick', id: 'invert' }); }
    else { if (this.invT > 0.28) this.invDone = true; else if (!inp.stall) this.invT = 0; this.invert = Math.max(0, this.invert - 7 * dt); }
    if (this.airH <= 0 && this.airVh < 0) this.land();
  }
  private startTrick(id: AirTrick, dir: number) { this.cur = { id, ang: 0, dir }; this.invert = 0; if (this.invT > 0.28) this.invDone = true; this.events.push({ k: 'trick', id }); }

  private land() {
    const s = this.wave.sample(this.x, this.t, this.s), bal = this.st.balance; let q = 1, sketchy = false;
    if (this.cur) { const f = this.cur.ang / TAU, need = 0.78 - 0.06 * (bal - 1) * 5; if (f < need) { this.mode = 'ride'; return this.wipe('landing'); } if (f < 0.93) { sketchy = true; q *= 0.55; } this.done.push({ id: this.cur.id, dir: this.cur.dir }); this.cur = null; }
    if (this.invert > 0.55) { this.mode = 'ride'; return this.wipe('landing'); }
    if (this.invT > 0.28) this.invDone = true;
    const foam = s.b > 0; this.mode = 'ride'; this.v = foam ? 0.3 : 0.8; const vd = 2.5 + Math.abs(this.airVh) * 0.45;
    this.V = Math.max(5, Math.hypot(this.airVx, vd)) * (sketchy ? 0.7 : 1); this.th = Math.atan2(-vd, this.airVx); this.rollA = this.yaw = this.pitchA = 0; this.invert = 0; this.fwd = this.airVx >= 0; this.upT = -9; this.lipT = this.t;
    if (foam && s.b >= 1 && this.wave.spec.power > 0.75 && this.airMax > 1.2) { /* heavy landing in the pit */ q *= 0.8; }
    if (foam) { this.foamT = 0; this.enterFoam(); }
    // name what happened
    const r = this.done.filter(d => d.id === 'roll').length, spf = this.done.filter(d => d.id === 'spin' && d.dir > 0).length, spr = this.done.filter(d => d.id === 'spin' && d.dir < 0).length, sp = spf + spr, fl = this.done.filter(d => d.id === 'flip').length, inv = this.invDone ? 1 : 0;
    let id: MoveId = 'air', name = '', base = 0; const n = r + sp + fl + inv;
    if (n === 0 && this.airMax < 0.5) return; // a hop, not a move
    if (n === 0) { id = 'air'; base = MOVES.air.base * clamp(0.5 + this.airMax / 2.2, 0.5, 1.6); name = this.airMax > 2.4 ? 'Big Air' : 'Air'; }
    else if (r === 1 && n === 1) id = 'rollo'; else if (r === 2 && n === 2) id = 'drollo'; else if (r === 1 && sp === 1 && n === 2) id = 'ars';
    else if (sp === 1 && n === 1) id = spr ? 'airrev' : 'airfwd'; else if (sp === 2 && n === 2) id = 'air720'; else if (fl === 1 && n === 1) id = 'backflip'; else if (inv === 1 && n === 1) id = 'invert';
    else { id = 'combo'; const parts: string[] = []; if (inv) { parts.push('Invert'); base += MOVES.invert.base; } if (fl) { parts.push(fl > 1 ? 'Double Backflip' : 'Backflip'); base += MOVES.backflip.base * fl; } if (r) { parts.push(r > 1 ? (r > 2 ? 'Triple' : 'Double') + ' Rollo' : 'Rollo'); base += MOVES.rollo.base * r * 1.05; } if (sp) { parts.push(sp > 1 ? 'Air ' + sp * 360 : spr ? 'Air Reverse' : 'Air Forward'); base += MOVES.airfwd.base * sp; } name = parts.join(' to '); base *= 1.2; }
    if (!base) base = MOVES[id].base; if (!name) name = MOVES[id].name;
    q *= (0.5 + 0.75 * this.airP) * clamp(0.8 + this.airMax / 6, 0.8, 1.35) * (foam && r === 0 ? 0.85 : 1);
    this.events.push({ k: 'land', clean: !sketchy, foam });
    this.award(id, q, sketchy ? 'sketchy landing' : this.airP > 0.75 ? 'critical section' : undefined, name, base);
  }

  private award(id: MoveId, q: number, note?: string, name = MOVES[id].name, base = MOVES[id].base) {
    const key = id === 'combo' ? name : id, n = this.counts.get(key) ?? 0; this.counts.set(key, n + 1);
    const rep = [1, 0.6, 0.35, 0.2, 0.1, 0.05][Math.min(n, 5)], pts = base * q * rep * this.sizeMult;
    if (n >= 1 && !note) note = 'repeat';
    this.raw += pts; const m = { id, name, pts, q, t: this.t, note }; this.log.push(m); this.events.push({ k: 'move', ...m });
  }
  private wipe(why: WipeWhy) {
    if (this.inTube) this.tubeExit(false);
    this.mode = 'wipe'; this.wipeT = 0; this.wipeWhy = why; this.cur = null; this.spinning = null; this.inFoam = true;
    const sp = this.wave.spec; this.hurt = sp.reef * (0.4 + 0.6 * sp.power) * (why === 'landing' ? 0.7 : 1);
    this.events.push({ k: 'wipe', why });
  }
  /** Leave the wave on purpose. */
  kickOut() { if (this.mode === 'ride' && !this.inFoam && !this.inTube) this.finish('kickout'); }
  private finish(why: EndWhy) { if (this.mode === 'done') return; if (this.inTube) this.tubeExit(false); this.mode = 'done'; this.endWhy = why; this.events.push({ k: 'end', why }); }
  /** True while a move made right now would not count (airborne trick underway etc). */
  get airTimeLeft() { if (this.mode !== 'air') return 0; const d = this.airVh * this.airVh + 2 * G_AIR * this.airH; return (this.airVh + Math.sqrt(Math.max(0, d))) / G_AIR; }
}

export interface Card { score: number; judges: number[]; raw: number; flow: number; moves: Logged[]; why: EndWhy; best: Logged | null; lines: string[] }
/** Judges reward the best few moves, not the number of them: each further move counts for less. */
const RANK_W = [1, 1, 0.8, 0.6, 0.4, 0.25, 0.15, 0.1];
export function rawOf(log: readonly Logged[]) { const p = log.map(m => m.pts).sort((a, b) => b - a); let s = 0; for (let i = 0; i < p.length; i++) s += p[i] * (RANK_W[i] ?? 0.05); return s; }
/** Unjudged running estimate of the wave score, for the HUD. */
export function liveScore(r: Ride) { const sp = r.wave.spec, avgV = r.rideT > 0 ? r.vSum / r.rideT : 0; const flow = (0.5 * clamp(r.dist / sp.len) + 0.5 * clamp((avgV - 5) / 6) + 0.45 * clamp(r.pocketT / Math.max(4, r.rideT))) * r.sizeMult; return toScore(rawOf(r.log) + flow, scaleFor(r)); }
export const SCORE_K = 8.5;
/** Raw points to the 0-10 scale: steep at first, then harder and harder, with a ten just reachable. */
export const toScore = (raw: number, scale = 1) => Math.min(10, 10.4 * (1 - Math.exp(-Math.max(0, raw) / (SCORE_K * scale))));
/** Judges rescale to the conditions: a bigger, hollower wave offers more, so it takes more to impress. */
export const scaleFor = (r: Ride) => r.sizeMult * (1 + 0.55 * clamp((r.wave.spec.hollow - 0.3) / 0.6));
/** Turn a finished ride into a judged score out of 10. */
export function judge(r: Ride, seed = 1): Card {
  const sp = r.wave.spec, avgV = r.rideT > 0 ? r.vSum / r.rideT : 0, made = r.endWhy !== 'wipeout';
  const lenQ = clamp(r.dist / sp.len), flow = (0.5 * lenQ + 0.5 * clamp((avgV - 5) / 6) + 0.45 * clamp(r.pocketT / Math.max(4, r.rideT))) * r.sizeMult * (made ? 1 : 0.45);
  let raw = rawOf(r.log) + flow;
  const score0 = toScore(raw, scaleFor(r));
  let h = seed * 2654435761 >>> 0; const judges: number[] = [];
  for (let i = 0; i < 5; i++) { h = Math.imul(h ^ (h >>> 13), 1274126177) + i * 7919 >>> 0; const n = ((h & 1023) / 1023 + ((h >>> 10) & 1023) / 1023 - 1) * 0.45; judges.push(clamp(Math.round((score0 + n) * 10) / 10, 0.1, 10)); }
  const srt = [...judges].sort((a, b) => a - b), score = Math.round((srt[1] + srt[2] + srt[3]) / 3 * 100) / 100;
  const best = r.log.reduce<Logged | null>((a, b) => (!a || b.pts > a.pts ? b : a), null), lines: string[] = [];
  const kinds = new Set(r.log.map(m => m.name)).size;
  if (!made) lines.push('Did not finish the wave'); if (best) lines.push('Best move: ' + best.name);
  if (kinds >= 4) lines.push('Good variety'); else if (r.log.length >= 3 && kinds <= 2) lines.push('Repeated moves score less');
  if (r.pocketT / Math.max(1, r.rideT) > 0.5) lines.push('Stayed in the critical section'); else if (r.rideT > 6 && r.pocketT / r.rideT < 0.2) lines.push('Too far out on the shoulder');
  if (r.log.length === 0 && made) lines.push('No scoring moves');
  return { score, judges, raw, flow, moves: r.log, why: r.endWhy ?? 'complete', best, lines };
}
