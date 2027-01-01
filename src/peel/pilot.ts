// The rider's hands: turns what the player asks for into rail, trim, paddle, kick, pop and rotation inputs for the board physics.
// Level 0 is every player: each turn and each push comes from a key being held, and with hands off the rider only glides where the water
// takes them. Level 1 is the computer riders only. It also rides by itself:
// pivoting to the take-off heading and keeping the nose up, holding a line on the face, turning off the top instead of going
// over the back, springing off the lip at the right moment, and winding a rotation up and stopping it after whole turns.
// Nothing here touches the board's state; it only chooses inputs. The little state it keeps can be snapshotted.
//
// Buttons (the first game's): Go = paddle and kick; on a wave a fresh press means "launch": go up and spring off the lip.
// Stick into the wave climbs, away drops; the last of its travel into the wave means "hit the lip and turn off the top" (a snap).
// Roll or Flip on the face = go up, launch and do it; anything pressed on the way up is done in that air too.
// Spin on the face = flat 360 (stick toward the curl = reverse). In the air: Spin = air forward (toward the curl = air reverse,
// twice = 720), Roll = El Rollo (twice = double), Roll then Spin = ARS, Flip = backflip, Stall held = invert.
import type { Bodyboard, BodyboardInput } from './bodyboard';
import type { MoveId } from '../sim/moves';
import { qrot } from './vec';

export interface Intent { /** Stick: x right, y up (forward), -1..1. */ sx: number; sy: number; /** Paddle and kick; on a wave, launch. */ go: boolean; stall: boolean; dive: boolean; spin?: boolean; roll?: boolean; flip?: boolean }
export const noIntent = (): Intent => ({ sx: 0, sy: 0, go: false, stall: false, dive: false, spin: false, roll: false, flip: false });
export interface AssistTuning {
  /** Face height held with the stick centred, 0 trough .. 1 lip. */ face: number;
  /** How far the stick moves that target. */ faceUp: number; faceDown: number;
  /** Stick travel beyond which the rider goes for the lip. */ hit: number;
  leanBase: number; leanP: number; leanD: number; /** Slow correction of leanBase, per second, and its limit. */ leanI: number; leanIMax: number; /** Lean per m/s of falling back up the face relative to the wave, and the most lean away from the wave the hands add. */ leanU: number; leanAway: number; /** Damping of a climb on vertical speed. */ leanD4: number;
  /** Direct riding: seconds for a held key to reach a working lean, that lean, and seconds more to reach a full one. */ leanIn: number; leanHeld: number; leanFull: number; /** Direct riding: heading a held key turns up to on the face and the least it stops at, degrees, how fast it may climb against the wave, m/s at scale 1, and the heading it carves back to. */ riseBy: number; riseHd: number; riseMax: number; backHd: number; /** How hard holding toward the wave works up the face, 0..1. */ climbHeld: number; /** The same limits while a key is only tapped, and seconds of holding before it turns into a climb, and for it to come on. */ lineBy: number; lineHd: number; digAfter: number; digIn: number;
  /** Take-off heading from shoreward toward the open face, degrees. */ takeoff: number; steerGain: number; catchTrim: number;
  /** Heading error beyond which the rider pivots on the spot before paddling, degrees. */ pivot: number;
  /** Face height at which a lip hit turns back (stick) or springs (launch). */ top: number; popFace: number;
  /** Lean away from the wave, and seconds (times sqrt(scale)), of the turn off the top. */ /** Heading at which the turn off the top is done, degrees. */ snapHd: number; snapLean: number; snapTime: number;
  /** Angle from the end of a rotation at which the rider starts to stop it, rad. */ settle: number;
  /** Bank held in an invert, rad. */ invert: number;
  /** Face height held while stalling for the barrel. */ stallFace: number; /** Share of a full push forward the rider makes on the face. */ forward: number; /** Depth behind the curl held while stalling in the tube, wave units (negative). */ tubeDeep: number;
  /** Seconds the rider looks ahead when judging the top, and the steepest heading of a climb, degrees. */ topLook: number; climbHd: number; /** Speed along the wave needed before a launch, m/s at scale 1 (times sqrt(scale)). */ launchSpeed: number; /** Lowest face position a launch run-up starts from, and the speed of falling behind the wave (m/s at scale 0.45) at which the rider springs at once rather than lose it. */ launchFace: number; popDrift: number; /** No climb for a top turn where the lip is already throwing: curl above this, or the broken section nearer than this many metres at scale 1. */ throwCurl: number; throwNear: number; /** Highest line held inside a breaking section. */ tubeFace: number; /** Heading a cutback carves round to, degrees from shoreward toward the open face (negative = back toward the curl). */ cutHd: number;
}
export const ASSIST: AssistTuning = {
  face: 0.34, faceUp: 0.36, faceDown: 0.28, hit: 0.85, leanBase: 0.3, leanP: 0.7, leanD: 0.15, leanI: 0.25, leanIMax: 0.25, leanU: 0.4, leanAway: 0.6, leanD4: 0.4, leanIn: 0.12, leanHeld: 0.4, leanFull: 0.8, riseBy: 6, riseHd: 100, riseMax: 6, backHd: -60, climbHeld: 1, lineBy: 2.5, lineHd: 70, digAfter: 0.4, digIn: 0.25,
  takeoff: 30, steerGain: 0.02, catchTrim: -0.4, pivot: 40, top: 0.8, popFace: 0.7, snapHd: 45, snapLean: 1, snapTime: 0.55, settle: 0.35, invert: 2.1, stallFace: 0.34, forward: 0.4, tubeDeep: -8, topLook: 0.25, climbHd: 80, launchSpeed: 6.4, launchFace: 0.14, throwCurl: 0.12, throwNear: 0.5, popDrift: 99, tubeFace: 0.2, cutHd: -25,
};
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2, opt_ars = 1.0;
/** Heading of the nose from shoreward toward +x, degrees. */
export const headingDeg = (b: Bodyboard) => { const F = qrot(b.q, [1, 0, 0]); return Math.atan2(F[0], F[2]) * 180 / Math.PI; };

export type PilotMode = 'wait' | 'line' | 'climb' | 'snap' | 'cut' | 'back' | 'spin' | 'air';
type B4 = [boolean, boolean, boolean, boolean]; type N3 = [number, number, number];
export interface PilotSnapshot { mode: PilotMode; clock: number; lean: number; popArmed: boolean; popSent: number; target: N3; spinTo: number; prev: B4; wasAir: boolean; buffer: N3; faceWas: number; faceRate: number; armed: number; sincePop?: number; heldInto?: number; over?: 1 | -1; queue?: N3 }

export class Pilot {
  /** 0 = the player's own hands, 1 = a computer rider's. */ level: 0 | 1 = 0; tune: AssistTuning = { ...ASSIST };
  /** Set by the session when a crest is about to reach the rider, so take-off help starts before the wave is underfoot. */ waveNear = false;
  /** Moves the rider knows; a button for any other does nothing. null = all. */ moves: ReadonlySet<MoveId> | null = null;
  /** What the assisted rider is doing. */ mode: PilotMode = 'wait';
  private clock = 0; private lean = 0; private popArmed = false; private popSent = 0;
  /** Rotation asked for in this air about [roll, yaw, pitch], rad. */ private target: N3 = [0, 0, 0];
  private spinTo = 0; private prev: B4 = [false, false, false, false]; private wasAir = false;
  /** Seconds since a trick button was pressed [spin, roll, flip]: a press on the way up counts at take-off. */ private buffer: N3 = [9, 9, 9];
  private faceWas = NaN; private faceRate = 0; private armed = 0; /** Seconds since the last spring off the lip. */ private sincePop = 9; /** Seconds the stick has been held toward the wave. */ private heldInto = 0; /** Which way a roll goes in this air, so that it turns over toward the beach with the lip. */ private over: 1 | -1 = 1; /** Presses made on the face for the launch to come [spin, roll, flip]. */ private queue: N3 = [0, 0, 0];

  reset(): void { this.mode = 'wait'; this.clock = 0; this.lean = 0; this.popArmed = false; this.popSent = 0; this.armed = 0; this.target = [0, 0, 0]; this.spinTo = 0; this.prev = [false, false, false, false]; this.wasAir = false; this.buffer = [9, 9, 9]; this.faceWas = NaN; this.faceRate = 0; this.sincePop = 9; this.heldInto = 0; this.over = 1; this.queue = [0, 0, 0]; }
  snapshot(): PilotSnapshot { return { mode: this.mode, clock: this.clock, lean: this.lean, popArmed: this.popArmed, popSent: this.popSent, armed: this.armed, target: [...this.target], spinTo: this.spinTo, prev: [...this.prev], wasAir: this.wasAir, buffer: [...this.buffer], faceWas: this.faceWas, faceRate: this.faceRate, sincePop: this.sincePop, heldInto: this.heldInto, over: this.over, queue: [...this.queue] }; }
  restore(s: PilotSnapshot): void { this.mode = s.mode; this.clock = s.clock; this.lean = s.lean; this.popArmed = s.popArmed; this.popSent = s.popSent; this.armed = s.armed ?? 0; this.target = [...s.target]; this.spinTo = s.spinTo; this.prev = [...s.prev]; this.wasAir = s.wasAir; this.buffer = [...s.buffer]; this.faceWas = s.faceWas; this.faceRate = s.faceRate; this.sincePop = s.sincePop ?? 9; this.heldInto = s.heldInto ?? 0; this.over = s.over ?? 1; this.queue = s.queue ? [...s.queue] : [0, 0, 0]; }
  private can(m: MoveId): boolean { return !this.moves || this.moves.has(m); }
  /** Add what a button press asks for to this air's rotation. */
  private ask(which: 0 | 1 | 2, side: number, toCurl: boolean): void {
    const g = this.target, rolls = Math.round(Math.abs(g[0]) / TAU), spins = Math.round(Math.abs(g[1]) / TAU);
    if (which === 1) { if (rolls === 0 ? this.can('rollo') : rolls === 1 && this.can('drollo')) g[0] += this.over * TAU; }
    else if (which === 2) { if (g[2] === 0 && this.can('backflip')) g[2] += TAU; }
    else if (spins === 0) { if (rolls > 0 ? this.can('ars') : this.can(toCurl ? 'airrev' : 'airfwd')) g[1] += (toCurl ? side : -side) * TAU; }
    else if (spins === 1 && this.can('air720')) g[1] += Math.sign(g[1]) * TAU;
  }

  /**
   * `side`: +1 when the open face is toward +x (the rider's left facing shore), -1 for a mirrored wave.
   * Call once per physics step (dt = 1/180 s): the assisted rider keeps time.
   */
  input(b: Bodyboard, it: Intent, side: 1 | -1 = 1, out: BodyboardInput = { lean: 0, trim: 0, paddle: 0 }, dt = 1 / 180): BodyboardInput {
    const go = it.go ? 1 : 0, r = b.ride, T = this.tune, toCurl = it.sx * side > 0.5;
    // A skip off the chop is not an air: only a spring, or a flight that lasts, takes the rider's mind off the wave.
    this.sincePop = r.popping > 0 ? 0 : this.sincePop + dt; const air = r.airborne && (this.wasAir || this.sincePop < 0.4 || r.airTime > (this.mode === 'snap' ? 0.5 : 0.14)) || this.wasAir && this.mode === 'air' && this.sincePop < 0.4; // (grazing the lip on the way out is still the same air)
    out.paddle = go; out.kick = go; out.stall = it.stall ? 1 : 0; out.dive = it.dive ? 1 : 0; out.lean = it.sx; out.trim = it.sy;
    out.pop = 0; out.spin = 0; out.roll = 0; out.flip = 0; out.assist = 1; out.drive = 0; out.station = 0; out.climb = 0; out.spring = 0; out.ease = 0;
    const now: B4 = [!!it.spin, !!it.roll, !!it.flip, it.go];
    const edge: B4 = [now[0] && !this.prev[0], now[1] && !this.prev[1], now[2] && !this.prev[2], now[3] && !this.prev[3]];
    this.prev = now;
    if (b.status !== 'active') { this.mode = 'wait'; this.wasAir = air; return out; }
    const k = Math.sqrt(b.scale);
    for (let i = 0; i < 3; i++) this.buffer[i] = edge[i] ? 0 : this.buffer[i] + dt;
    this.clock += dt;
    // Face height and how fast it is changing (the scan updates every few steps).
    const face = Number.isFinite(r.facePosition) ? r.facePosition : T.face;
    if (face !== this.faceWas) { if (Number.isFinite(this.faceWas)) this.faceRate += (clamp((face - this.faceWas) * 30, -3, 3) - this.faceRate) * 0.5; this.faceWas = face; }

    if (air && this.mode === 'spin') {
      // A skip off the water in the middle of a flat spin: keep it turning.
      out.spin = clamp((this.spinTo - r.turn) / 0.5, -1, 1); out.lean = 0; out.trim = -0.25; out.stall = 0; out.paddle = 0; out.kick = 0;
      return out;
    }
    if (air) {
      if (!this.wasAir) {
        this.mode = 'air'; this.target = [0, 0, 0]; this.wasAir = true;
        // The roll follows the board, not the wave: launched facing back at the curl, over toward the beach is the other way round.
        this.over = qrot(b.q, [1, 0, 0])[0] * side < -0.3 ? (-side as 1 | -1) : side;
        // Presses on the way up count as presses at take-off: roll first, so Roll then Spin is an ARS.
        for (const i of [1, 0, 2] as const) for (let n = Math.min(2, Math.max(this.queue[i], this.buffer[i] < 0.5 ? 1 : 0)); n > 0; n--) this.ask(i, side, toCurl);
        this.buffer = [9, 9, 9]; this.queue = [0, 0, 0];
      } else { if (edge[1]) this.ask(1, side, toCurl); if (edge[0]) this.ask(0, side, toCurl); if (edge[2]) this.ask(2, side, toCurl); }
      const rot = r.airRotation, want: N3 = [this.target[0], this.target[1], this.target[2]];
      // Invert: hold stall to lay the board over past vertical, let go to bring it back.
      if (it.stall && this.target[0] === 0 && this.can('invert')) want[0] = this.over * T.invert;
      out.stall = 0;
      // Doubles and two-axis moves are done tucked: faster.
      const big = Math.abs(want[0]) + Math.abs(want[1]) + Math.abs(want[2]) > TAU + 1 ? 1.6 : 1;
      // Rate asked for: flat out, then slowing so that the rotation stops on its target.
      const tn = b.tuning, ax = (i: number, left: number) => clamp(Math.sign(left) * Math.min(Math.abs(left) / T.settle * big, Math.sqrt(2 * 0.6 * tn.airAccel[i] * Math.abs(left)) / tn.airRate[i]), -big, big);
      out.roll = ax(0, want[0] - rot.roll); out.spin = ax(1, want[1] - rot.yaw); out.flip = ax(2, want[2] - rot.pitch);
      // Roll first, then spin (an ARS): the spin waits until the roll is nearly round.
      if (want[0] !== 0 && want[1] !== 0 && Math.abs(want[0] - rot.roll) > opt_ars) out.spin = 0;
      // A rotation that is nearly round is finished by levelling out for the landing, not by chasing the last degrees.
      if (Math.abs(want[0] - rot.roll) < 0.3 || want[0] === 0 && Math.abs(rot.roll) < 0.5) out.roll = 0; if (want[2] === 0 || Math.abs(want[2] - rot.pitch) < 0.3) out.flip = 0;
      if (Math.abs(out.roll) < 0.04) out.roll = 0; if (Math.abs(out.spin) < 0.04 || this.target[1] === 0) out.spin = 0; if (Math.abs(out.flip) < 0.04) out.flip = 0;
      out.lean = 0; out.trim = -0.3; out.paddle = 0; out.kick = 0;
      return out;
    }
    if (this.wasAir) { this.wasAir = false; this.mode = 'line'; this.clock = 0; this.popArmed = false; this.popSent = 0; this.lean = 0; }

    if (this.level === 0) return this.hands(b, it, edge, side, toCurl, out, dt);
    if (r.riding) {
      if (this.mode === 'wait' || this.mode === 'air') { this.mode = 'line'; this.clock = 0; }
      const into = -it.sx * side, roomy = !(r.sectionDistance < 14 * b.scale) && r.curl < 0.05;
      // Weight right forward buries the nose on a steep face: with help on, the rider only leans that way.
      if (it.sy > 0) it = { ...it, sy: it.sy * T.forward };
      // A fresh press of Go on the face: go up and spring off the lip. Full stick into the wave: go up and turn off the top.
      const waiting = this.popArmed || this.sincePop < 0.5, trick = edge[1] && this.can('rollo') || edge[2] && this.can('backflip');
      if (!waiting) this.queue = [0, 0, 0];
      if (this.mode !== 'spin') {
        if ((edge[3] || trick && !waiting) && this.can('air')) { this.popArmed = true; this.armed = 0; }
        if (this.popArmed || waiting) for (let i = 0; i < 3; i++) if (edge[i]) this.queue[i]++;
      }
      // The launch needs speed: if the board is slow (just taken off, or coming out of a stall) the rider first runs down the line for it.
      if (this.popArmed && this.mode !== 'climb' && this.mode !== 'spin') {
        this.armed += dt;
        // Never up into a lip that is already over the rider: hold the line, kick for the open face, and go once out. A press that has waited too long is dropped.
        const shut = r.inBarrel || r.curl > 0.22;
        if (shut) { if (this.armed > 2.5 * k + 0.5) this.popArmed = false; }
        else if (r.alongSpeed * side > T.launchSpeed * k && face > T.launchFace || this.armed > 1.2 * k) { this.mode = 'climb'; this.clock = 0; }
      }
      // (Not where the lip is already throwing overhead: that is going over the falls.)
      const throwing = r.curl > T.throwCurl || r.hollow > 0.3 && r.sectionDistance < T.throwNear * b.scale;
      if (this.mode === 'line' && into > T.hit && !throwing) { this.mode = 'climb'; this.clock = 0; this.popArmed = false; }
      if (this.mode === 'climb' && !this.popArmed && throwing && face < 0.6) { this.mode = 'line'; this.clock = 0; }
      if (this.mode === 'line' && into < -T.hit && this.can('cutback') && (r.sectionDistance > 7 * b.scale && r.curl < 0.05 || r.hollow < 0.3)) { this.mode = 'cut'; this.clock = 0; }
      if (edge[0] && !this.popArmed && !waiting && (this.mode === 'line' || this.mode === 'snap' || this.mode === 'cut') && this.can(toCurl ? 'rspin' : 'spin')) { this.mode = 'spin'; this.clock = 0; this.spinTo = r.turn + (toCurl ? -side : side) * TAU; }
      out.kick = 0; out.paddle = 0;
      // Working the wave: kick and pump down the line and stay with it, unless asked to slow down or turn back.
      const slow = it.stall || this.mode === 'cut';
      out.drive = slow || this.mode === 'climb' && r.sectionDistance > 4 * b.scale ? 0 : 1; out.station = this.mode === 'climb' ? 0 : this.mode === 'snap' ? 2 : slow ? 0.5 : 1; out.climb = this.mode === 'climb' ? 1 : 0; out.ease = this.mode === 'line' && !this.popArmed ? 1 : 0;
      // Holding the stall under the lip: feather it to sit at a steady depth in the tube. Let go to race for the exit.
      if (it.stall && this.mode === 'line' && r.hollow > 0.3 && r.sectionDistance < 1 * b.scale) { const deep = (r.sectionDistance - T.tubeDeep * b.scale) / (3 * b.scale); out.stall = clamp(0.3 + deep, 0, 1); out.drive = clamp(0.35 - 1.2 * deep, 0, 1); out.station = 1; }
      if (this.mode === 'spin') {
        const left = this.spinTo - r.turn;
        if (Math.abs(left) < 0.25 || this.clock > 2.6 * k + 1) { this.mode = 'line'; this.clock = 0; }
        else { out.spin = clamp(left / 0.5, -1, 1); out.lean = 0; out.trim = -0.25; out.stall = 0; return out; }
      }
      if (this.mode === 'climb') {
        const rising = this.faceRate > 0.05;
        if (this.popArmed) {
          const q = this.queue, turns = q[0] + q[1] + 1.6 * q[2]; out.spring = turns > 1.2 ? 4.6 : turns > 0 ? 3.7 : 0;
          if (this.popSent > 0) { out.pop = 1; this.popSent -= dt; if (this.popSent <= 0) { this.popArmed = false; this.mode = 'line'; this.clock = 0; } }
          else if (face >= T.popFace && rising || face >= 0.9 || this.clock > 1.6 * k + 0.4 || face > 0.3 && r.drift < -T.popDrift * k) { out.pop = 1; this.popSent = 0.06; }
        } else if (face + T.topLook * this.faceRate >= T.top && rising || face >= 0.9 || face > 0.5 && this.clock > 0.3 && this.faceRate < 0.12 || this.clock > 2.2 * k + 0.5) { this.mode = 'snap'; this.clock = 0; }
        else if (into < 0.3 && this.clock > 0.25) { this.mode = face > 0.5 && rising ? 'snap' : 'line'; this.clock = 0; }
      }
      if (this.mode === 'cut') {
        // Cutback: full stick away from the wave carves round toward the curl; letting go carves back.
        // With the curl close there is no room for a full one: come round as soon as the board has turned back.
        const psi = Math.atan2(r.alongSpeed * side, b.v[2]) * 180 / Math.PI, room = r.sectionDistance / b.scale;
        if (into > -0.5 && (this.clock < 0.5 || psi < 8) || this.clock > 2.5 * k + 0.5 || room < 14 && psi < 6 || room < 1) { this.mode = 'back'; this.clock = 0; }
        else { out.lean = side * clamp((headingDeg(b) * side - T.cutHd) / 25, -0.4, 1); out.trim = it.sy; return out; }
      }
      if (this.mode === 'back') {
        // ...and round again to the line.
        if (headingDeg(b) * side > T.takeoff || this.clock > 2 * k + 0.5 || into < -T.hit && roomy) { this.mode = 'line'; this.clock = 0; }
        else { out.lean = -side; out.trim = it.sy; return out; }
      }
      if (this.mode === 'snap') {
        // Off the top: lay it over away from the wave until the board is heading back down.
        if (this.clock > 0.15 && headingDeg(b) * side < T.snapHd || this.clock > 2.6 * T.snapTime * k + 0.1) { this.mode = 'line'; this.clock = 0; }
        else { out.lean = side * T.snapLean; out.trim = it.sy; /* and keep it coming round if the lip lets go of the board */ if (r.airborne) out.spin = -side * clamp((headingDeg(b) * side - T.snapHd) / 60, 0, 0.6); return out; }
      }
      // Holding a height on the face with the inside rail: leaning into the wave climbs, easing off drops. The stick shifts the height asked for.
      const climbing = this.mode === 'climb';
      // Under or beside a throwing lip the water runs up the face: stay low and lean hard against it.
      const inside = !climbing && (r.curl > 0.12 || r.sectionDistance < 0);
      let want = climbing ? 1.15 : it.stall ? T.stallFace : clamp(T.face + (into > 0 ? T.faceUp : T.faceDown) * clamp(into / T.hit, -1, 1), 0.05, 0.75);
      if (inside) want = Math.min(want, T.tubeFace);
      if (!climbing) this.lean = clamp(this.lean + T.leanI * (want - face) * dt, -T.leanIMax, T.leanIMax);
      let auto = clamp(T.leanBase + this.lean + T.leanP * (want - face) - (T.leanD * b.v[1] - T.leanU * r.drift) * Math.sqrt(0.45) / k, climbing ? 0.2 : inside ? -1 : -T.leanAway, 1);
      if (climbing) auto = clamp(T.leanBase + T.leanP * (want - face) - T.leanD4 * b.v[1] * Math.sqrt(0.45) / k, 0.2, 1);
      // Going up: no steeper than climbHd, or the board stalls at the top pointing out to sea.
      // (On a fast wave the way up points further round: the board has to run along with the peel and still gain on the crest.)
      const steepest = clamp(Math.atan2(r.alongSpeed * side, b.v[2] - r.drift - 4.5 * k) * 180 / Math.PI + 10, T.climbHd, 115);
      if (climbing && !this.popArmed) auto = Math.min(auto, clamp((steepest - headingDeg(b) * side) / 20, -0.3, 1));
      // A steep face throws the board up by itself: ease off once it is running up it, or a turn off the top becomes a flight over the back.
      if (climbing) { const top = this.popArmed ? 4.2 : 3.1; auto = Math.min(auto, clamp((r.drift + top * k) / (0.8 * k), -0.8, 1)); out.climb *= clamp((r.drift + top * k) / (0.8 * k), 0, 1); }
      out.lean = -side * auto; out.trim = it.sy;
      return out;
    }
    this.mode = 'wait'; this.popArmed = false; this.popSent = 0;
    if (go && !r.diving) {
      // Paddling for a wave: unless the player steers, swing round to the take-off heading (on the spot if it is far off), weight back so the nose stays up.
      if (r.waveId !== null || this.waveNear) {
        out.trim = it.sy < 0 ? it.sy : T.catchTrim; // (Forward is also the paddle key: it must not push the nose under.)
        // Kicking hard as the face stands up: into it early and already angled along it.
        const steep = clamp((1 - b.surfaceNormal[1] - 0.015) / 0.05, 0, 1); if (Math.abs(headingDeg(b) - side * T.takeoff) < 60) { out.station = steep; out.drive = steep; }
        if (it.sx === 0) {
          let e = side * T.takeoff - headingDeg(b); while (e > 180) e -= 360; while (e < -180) e += 360;
          if (Math.abs(e) > T.pivot && b.waterSpeed < 1.6) { out.lean = e > 0 ? -1 : 1; out.paddle = 0; out.kick = 0; out.trim = 0; }
          else out.lean = clamp(-T.steerGain * e, -1, 1);
        }
      }
    }
    return out;
  }

  /** The player's own hands, on the water. Nothing here acts unless a key is held or has just been pressed. */
  private hands(b: Bodyboard, it: Intent, edge: B4, side: 1 | -1, toCurl: boolean, out: BodyboardInput, dt: number): BodyboardInput {
    // Two keys together come in as 0.71 each: steering while leaning forward or back is still full steering.
    const r = b.ride, T = this.tune, k = Math.sqrt(b.scale), full = Math.min(Math.SQRT2, Math.hypot(it.sx, it.sy) / Math.max(1e-6, Math.abs(it.sx), Math.abs(it.sy)));
    it = { ...it, sx: clamp(it.sx * full, -1, 1), sy: clamp(it.sy * full, -1, 1) }; const a = Math.abs(it.sx), fwd = Math.max(0, it.sy);
    // A tap is a small lean and a held key a big one, so that keys can hold a line as well as a stick can.
    const most = a <= 0.02 ? 0 : a * Math.min(1, this.lean * it.sx >= 0 && Math.abs(this.lean) >= T.leanHeld * a - 0.01 ? 1 : T.leanHeld), goal = Math.sign(it.sx) * most, rate = Math.abs(this.lean) >= T.leanHeld * a - 0.01 && this.lean * it.sx > 0 && a > 0.02 ? (1 - T.leanHeld) / T.leanFull : T.leanHeld / T.leanIn * (this.lean * it.sx < 0 || a <= 0.02 ? 1.8 : 1);
    this.lean += clamp(goal - this.lean, -rate * dt, rate * dt); out.lean = this.lean;
    if (r.riding) {
      const work = it.stall ? 0 : Math.max(a, fwd), into = -this.lean * side, hd = headingDeg(b) * side;
      // A tap trims the line a little; a key held for a moment means go up there.
      this.heldInto = a > 0.5 && it.sx * side < 0 ? this.heldInto + dt : 0; const dig = clamp((this.heldInto - T.digAfter) / T.digIn, 0, 1);
      // A held key turns the board as far as a line up the face (or back round to the curl) and keeps it there: it never spins it out to sea.
      // This only ever eases the player's own turn. It does not make one.
      if (into > 0) { const by = T.lineBy + (T.riseBy - T.lineBy) * dig, most = T.lineHd + (T.riseHd - T.lineHd) * dig, max = T.lineBy + (T.riseMax - T.lineBy) * dig; const steepest = clamp(Math.atan2(r.alongSpeed * side, b.v[2] - r.drift - by * k) * 180 / Math.PI, most, 115); out.lean *= clamp((steepest - hd) / 25, 0, 1) * clamp((r.drift + max * k) / (0.8 * k), 0, 1); }
      else if (into < 0) out.lean *= clamp((hd - T.backHd) / 25, 0, 1);
      out.paddle = 0; out.kick = work * 0.5; out.trim = it.sy > 0 ? it.sy * T.forward * 0.5 : it.sy;
      // Speed is made by working the board: leaning forward, or carving. Let go of everything and there is none.
      out.drive = work; out.station = it.stall ? 0.5 : work;
      // Holding toward the wave works the board up the face, until it is climbing as fast as it can and still stay with the wave.
      if (into > 0 && !it.stall) out.climb = T.climbHeld * dig * clamp((r.drift + T.riseMax * k) / (0.8 * k), 0, 1);
      if (it.stall && r.hollow > 0.3 && r.sectionDistance < 1 * b.scale) { const deep = (r.sectionDistance - T.tubeDeep * b.scale) / (3 * b.scale); out.stall = clamp(0.3 + deep, 0, 1); out.drive = clamp(0.35 - 1.2 * deep, 0, 1); out.station = 1; }
      if (this.mode === 'spin') {
        const left = this.spinTo - r.turn;
        if (Math.abs(left) < 0.25 || this.clock > 2.6 * k + 1) { this.mode = 'line'; this.clock = 0; }
        else { out.spin = clamp(left / 0.5, -1, 1); out.lean = 0; out.trim = -0.25; out.stall = 0; return out; }
      } else this.mode = 'line';
      // Go, Roll or Flip springs off the water there and then: how high it goes is where on the wave it was pressed.
      const trick = edge[1] && this.can('rollo') || edge[2] && this.can('backflip');
      if ((edge[3] || trick) && this.can('air') && this.popSent <= 0 && this.sincePop > 0.5) { this.popSent = 0.06; this.queue = [0, +!!edge[1], +!!edge[2]]; }
      else if (this.sincePop < 0.5) for (let i = 0; i < 3; i++) if (edge[i]) this.queue[i]++;
      if (this.popSent > 0) { const q = this.queue, turns = q[0] + q[1] + 1.6 * q[2]; out.spring = turns > 1.2 ? 4.6 : turns > 0 ? 3.7 : 0; out.pop = 1; this.popSent -= dt; }
      else if (edge[0] && this.sincePop > 0.5 && this.can(toCurl ? 'rspin' : 'spin')) { this.mode = 'spin'; this.clock = 0; this.spinTo = r.turn + (toCurl ? -side : side) * TAU; }
      return out;
    }
    this.mode = 'wait'; this.popSent = 0;
    // Paddling into a wave: weight back, and kicking harder as the face stands up. Which way to point is the player's job.
    if (it.go && !r.diving && (r.waveId !== null || this.waveNear)) {
      out.trim = it.sy < 0 ? it.sy : T.catchTrim;
      const steep = clamp((1 - b.surfaceNormal[1] - 0.015) / 0.05, 0, 1); if (Math.abs(headingDeg(b)) < 90) { out.station = steep; out.drive = steep; }
    }
    return out;
  }
}
