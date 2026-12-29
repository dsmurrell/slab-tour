// Watches a bodyboard ride and names what the rider did, from the motion alone: no button is read here.
// Step it once after every board step. Events come out when a move is over and its landing is known.
// Deterministic; all state is plain data (snapshot / restore).
import type { Bodyboard } from './bodyboard';
import type { Pilot } from './pilot';
import { MOVES, type MoveId } from '../sim/moves';
import type { RiderStats } from '../sim/ride';
import { bodyboardConfig, bodyboardRiderConfig, defaultBodyboardTuning } from './bodyboard';
import { ASSIST } from './pilot';
import { qrot } from './vec';

export interface TrickEvent {
  move: MoveId;
  /** Time the move was completed (touchdown for airs), s. */
  t: number;
  /** 0..1: height, completeness of the rotation, how critical the section was, how clean the landing. */
  quality: number;
  /** Still riding shortly afterwards. */
  landed: boolean;
  /** Airs: height gained above the take-off point, m, and seconds in the air. */
  air?: { rise: number; time: number };
  /** Where on the wave it was done: metres along the wave to the edge of the breaking section (> 0 on the open face, < 0 inside it), curl of the rider's column 0..1, and height on the face 0..1. */
  section: { distance: number; curl: number; face: number };
  /** Airs: rotation in the flight, degrees. */
  rotation?: { roll: number; yaw: number; pitch: number };
  /** Combos: the moves linked. Barrels: seconds and depth (m behind the curl line). */
  parts?: MoveId[];
  tube?: { time: number; depth: number };
}
/** What the judges need about the ride as a whole. */
export interface RideFacts {
  /** Seconds riding, metres travelled along the wave. */
  rideTime: number; distance: number;
  maxSpeed: number; meanSpeed: number;
  /** Seconds in the barrel in total, and the deepest point (m behind the curl line). */
  barrelTime: number; barrelDepth: number;
  airs: number; bestRise: number;
  /** Moves credited and landed. */
  landed: number; fallen: number;
  wipeout: { cause: string; t: number } | null;
}
const emptyFacts = (): RideFacts => ({ rideTime: 0, distance: 0, maxSpeed: 0, meanSpeed: 0, barrelTime: 0, barrelDepth: 0, airs: 0, bestRise: 0, landed: 0, fallen: 0, wipeout: null });
interface Pending { e: TrickEvent; due: number; speed: number; airborne: boolean }
interface State {
  facts: RideFacts; speedSum: number;
  // air
  inAir: boolean; t0: number; sec0: number; curl0: number; face0: number; speed0: number; peakRoll: number; lastAir: number;
  // face
  ring: number[]; ringPsi: number[]; ringFace: number[]; tickN: number; quiet: number;
  cut: number; cutT: number; cutMin: number; cutSpeed: number;
  // barrel
  tube: number; tubeDepth: number; tubeGap: number;
  pending: Pending[]; wiped: boolean;
}
const fresh = (): State => ({
  facts: emptyFacts(), speedSum: 0, inAir: false, t0: 0, sec0: NaN, curl0: 0, face0: NaN, speed0: 0, peakRoll: 0, lastAir: -9,
  ring: [], ringPsi: [], ringFace: [], tickN: 0, quiet: 0, cut: 0, cutT: 0, cutMin: 0, cutSpeed: 0, tube: 0, tubeDepth: 0, tubeGap: 0, pending: [], wiped: false,
});
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const DEG = 180 / Math.PI;

export class TrickWatch {
  /** Every event of the ride so far, in order. */
  events: TrickEvent[] = [];
  /** Moves the rider knows; anything else is credited as the plainer move it contains, or not at all. null = all. */
  moves: ReadonlySet<MoveId> | null = null;
  private s: State = fresh();
  get facts(): RideFacts { return this.s.facts; }
  reset(): void { this.s = fresh(); this.events = []; }
  snapshot(): unknown { return JSON.parse(JSON.stringify({ s: this.s, events: this.events }, (_k, v) => typeof v === 'number' && !Number.isFinite(v) ? { $n: String(v) } : v)); }
  restore(snap: unknown): void { const o = JSON.parse(JSON.stringify(snap), (_k, v) => v && typeof v === 'object' && '$n' in v ? Number(v.$n) : v); this.s = o.s; this.events = o.events; }
  private can(m: MoveId): boolean { return !this.moves || this.moves.has(m); }
  private faceNow(s: State): number { return s.ringFace[s.ringFace.length - 1] ?? 0; }

  /** `t` in seconds, `side` +1 when the open face is toward +x. Returns the events that became final in this step. */
  step(b: Bodyboard, t: number, side: 1 | -1 = 1, dt = 1 / 180): TrickEvent[] {
    const s = this.s, r = b.ride, f = s.facts, out: TrickEvent[] = [], k = Math.sqrt(b.scale), active = b.status === 'active';
    const emit = (p: Pending, landed: boolean) => {
      const e = p.e; e.landed = landed;
      const keep = landed ? clamp(r.speed / Math.max(1, p.speed), 0, 1) : 0;
      e.quality = clamp(e.quality * (landed ? 0.75 + 0.25 * keep : 0.3), 0, 1);
      if (landed) f.landed++; else f.fallen++;
      this.events.push(e); out.push(e);
    };
    if (!active && !s.wiped) {
      s.wiped = true; f.wipeout = { cause: b.failure || 'wipeout', t };
      for (const p of s.pending) emit(p, false);
      s.pending = []; s.inAir = false; s.cut = 0; s.tube = 0; s.ring = []; s.ringPsi = []; s.ringFace = [];
    }
    if (active) s.wiped = false;
    // Ride facts.
    if (r.riding) {
      f.rideTime += dt; f.distance += Math.abs(r.alongSpeed) * dt; s.speedSum += r.speed * dt; f.meanSpeed = s.speedSum / f.rideTime; f.maxSpeed = Math.max(f.maxSpeed, r.speed);
      if (r.inBarrel) { f.barrelTime += dt; f.barrelDepth = Math.max(f.barrelDepth, -r.sectionDistance || 0); }
    }
    // Landings and exits are judged a moment later.
    for (let i = s.pending.length - 1; i >= 0; i--) {
      const p = s.pending[i];
      if (t >= p.due) { if (r.airborne && !p.airborne && t < p.due + 0.6) continue; s.pending.splice(i, 1); emit(p, active && r.riding && qrot(b.q, [0, 1, 0])[1] > 0.3); }
    }
    if (!active) return out;
    const section = () => ({ distance: r.sectionDistance, curl: r.curl, face: r.facePosition });
    const crit = (sec: number, curl: number) => Math.max(clamp(1 - Math.abs(sec) / (14 * b.scale), 0, 1), clamp(curl * 1.5, 0, 1));

    // --- air ---
    if (r.airborne && !s.inAir) {
      // A touch shorter than a blink joins two flights into one.
      s.inAir = true; s.t0 = t; s.sec0 = r.sectionDistance; s.curl0 = r.curl; s.face0 = r.facePosition; s.speed0 = r.speed; s.peakRoll = 0;
    }
    if (s.inAir && r.airborne) s.peakRoll = Math.max(s.peakRoll, Math.abs(r.airRotation.roll));
    if (s.inAir && !r.airborne) {
      s.inAir = false; s.lastAir = t;
      const rot = r.airRotation, R = Math.abs(rot.roll) * DEG, Y = Math.abs(rot.yaw) * DEG, P = rot.pitch * DEG, rise = r.airRise, time = r.airTime;
      const parts: MoveId[] = []; let done = 1;
      const full = (a: number, n = 1) => clamp(1 - Math.abs(a - 360 * n) / 90, 0, 1);
      if (R >= 630) { parts.push('drollo'); done = Math.min(done, full(R, 2)); }
      else if (R >= 300 && Y >= 300 && Y < 630) { parts.push('ars'); done = Math.min(done, full(R), full(Y)); }
      else if (R >= 300) { parts.push('rollo'); done = Math.min(done, full(R)); }
      if (Y >= 630) { parts.push('air720'); done = Math.min(done, full(Y, 2)); }
      else if (Y >= 300 && !parts.includes('ars')) { parts.push(rot.yaw * side < 0 ? 'airfwd' : 'airrev'); done = Math.min(done, full(Y)); }
      if (P >= 300) { parts.push('backflip'); done = Math.min(done, full(P)); }
      if (R < 300 && s.peakRoll * DEG >= 80 && s.peakRoll * DEG < 230 && R < 55) parts.push('invert');
      let known = parts.filter(m => this.can(m));
      const real = time >= 0.22 * k + 0.08 && (rise >= 0.4 * b.scale || known.length > 0 || time > 0.6 * k + 0.1) && (b.release < 0.2 || known.length > 0);
      if (real) {
        // A turn off the top that leaves the lip for a moment is still a snap: the board has been swung back down, with no spin made in the air.
        let swung = 0; for (let i = Math.max(0, s.ring.length - Math.round(40 * k) - 10); i < s.ring.length; i++) swung = Math.max(swung, (s.ring[i] - r.turn) * side * DEG);
        if (!known.length && swung >= 48 && Y < 200 && rise < 0.9 * b.scale + 0.1 && this.can('snap')) known = ['snap'];
        if (!known.length && this.can('air')) known = ['air'];
        if (known.length) {
          f.airs++; f.bestRise = Math.max(f.bestRise, rise);
          const move = known.reduce((a, m) => MOVES[m].base > MOVES[a].base ? m : a, known[0]);
          const height = clamp(rise / (1.5 * b.scale), 0, 1), c = crit(s.sec0, s.curl0);
          const base: TrickEvent = { move, t, quality: 0.35 * height + 0.35 * done + 0.3 * c, landed: false, air: { rise, time }, section: { distance: s.sec0, curl: s.curl0, face: s.face0 }, rotation: { roll: rot.roll * DEG, yaw: rot.yaw * DEG, pitch: P } };
          const due = t + 1.0 * k + 0.2;
          s.pending.push({ e: base, due, speed: s.speed0, airborne: false });
          if (known.length > 1 && this.can('combo')) s.pending.push({ e: { ...base, move: 'combo', parts: known, quality: clamp(base.quality * 1.1, 0, 1) }, due, speed: s.speed0, airborne: false });
          s.quiet = t + 1.2; s.cut = 0; s.ring = []; s.ringPsi = []; s.ringFace = [];
        }
      }
    }

    // --- on the face ---
    const onFace = r.riding && !r.airborne && !s.inAir;
    if (!onFace) { if (!r.riding) { s.ring = []; s.ringPsi = []; s.ringFace = []; s.cut = 0; } }
    else if (s.tickN++ % 6 === 0) {
      // Direction of travel from shoreward toward the open face, degrees, and the yaw integral, 30 times a second.
      const psi = Math.atan2(r.alongSpeed * side, b.v[2]) * DEG, n = Math.round(75 * k) + 15;
      s.ring.push(r.turn); s.ringPsi.push(psi); s.ringFace.push(Number.isFinite(r.facePosition) ? r.facePosition : 0);
      if (s.ring.length > n) { s.ring.shift(); s.ringPsi.shift(); s.ringFace.shift(); }
      // Flat spin: most of a full turn about the deck normal inside the window.
      let lo = Infinity, hi = -Infinity, iLo = 0, iHi = 0;
      for (let i = 0; i < s.ring.length; i++) { if (s.ring[i] < lo) { lo = s.ring[i]; iLo = i; } if (s.ring[i] > hi) { hi = s.ring[i]; iHi = i; } }
      if (hi - lo >= 5.6) {
        const dir = (iHi > iLo ? 1 : -1) * side, move: MoveId = dir > 0 ? 'spin' : 'rspin';
        if (this.can(move)) s.pending.push({ e: { move, t, quality: 0.55 + 0.45 * crit(r.sectionDistance, r.curl), landed: false, section: section() }, due: t + 0.45 * k + 0.1, speed: r.speed, airborne: false });
        s.ring = []; s.ringPsi = []; s.ringFace = []; s.quiet = t + 1.8 * k + 0.5; s.cut = 0;
      } else if (t > s.quiet && Math.abs(b.release) < 0.2) {
        // Snap: a sharp turn back down from high on the face.
        const m = Math.min(s.ringPsi.length - 1, Math.round(27 * k) + 6); let was = -999, faceWas = 0, swing = 0;
        for (let i = s.ringPsi.length - 1 - m; i < s.ringPsi.length; i++) { if (s.ringPsi[i] > was) was = s.ringPsi[i]; swing = Math.max(swing, (s.ring[i] - r.turn) * side * DEG); if (s.ringFace[i] > faceWas) faceWas = s.ringFace[i]; }
        // (By the track over the ground, or on a fast wave by how far the board itself has been swung round.)
        if (m > 3 && (was - psi >= 36 || swing >= 48 && was - psi >= 12) && faceWas >= 0.6 && was > 50 && this.faceNow(s) < faceWas - 0.02) {
          if (this.can('snap')) s.pending.push({ e: { move: 'snap', t, quality: clamp(0.3 + 0.3 * Math.max((was - psi - 36) / 40, (swing - 48) / 60) + 0.4 * crit(r.sectionDistance, r.curl), 0, 1), landed: false, section: section() }, due: t + 0.4 * k + 0.1, speed: r.speed, airborne: false });
          s.quiet = t + 1.3 * k + 0.3; s.cut = 0;
        } else {
          // Cutback: carve back toward the curl, then down the line again.
          if (s.cut === 0 && psi > 40) { s.cut = 1; s.cutSpeed = r.speed; }
          else if (s.cut === 1 && psi < 10) { s.cut = 2; s.cutT = t; s.cutMin = psi; }
          else if (s.cut === 2) {
            s.cutMin = Math.min(s.cutMin, psi);
            if (t - s.cutT > 3.2 * k + 0.5) s.cut = 0;
            else if (psi > 38 && t - s.cutT > 0.25) {
              if (this.can('cutback')) s.pending.push({ e: { move: 'cutback', t, quality: clamp(0.45 + 0.3 * (10 - s.cutMin) / 40 + 0.25 * crit(r.sectionDistance, r.curl), 0, 1), landed: false, section: section() }, due: t + 0.35 * k + 0.1, speed: s.cutSpeed, airborne: false });
              s.cut = 1; s.cutSpeed = r.speed; s.quiet = t + 0.6;
            }
          }
        }
      }
    }

    // --- barrel ---
    if (r.inBarrel && r.riding) { s.tube += dt; s.tubeGap = 0; s.tubeDepth = Math.max(s.tubeDepth, Number.isFinite(r.sectionDistance) ? -r.sectionDistance : 0); }
    else if (s.tube > 0) {
      s.tubeGap += dt;
      if (s.tubeGap > 0.4) {
        if (s.tube >= 0.45 * k + 0.1 && this.can('tube')) {
          const q = clamp(0.25 + 0.5 * s.tube / (3 * k) + 0.25 * s.tubeDepth / (8 * b.scale), 0, 1);
          s.pending.push({ e: { move: 'tube', t, quality: q, landed: false, section: section(), tube: { time: s.tube, depth: s.tubeDepth } }, due: t + 0.3 * k, speed: r.speed, airborne: false });
        }
        s.tube = 0; s.tubeDepth = 0; s.tubeGap = 0;
      }
    }
    return out;
  }
}

/**
 * Gear and training: maps the first game's rider stats (multipliers around 1, about 0.85..1.3) onto real parameters,
 * starting from the stock bodyboard each time, so it can be called again when the stats change.
 * speed -> less drag, more kick; turn -> rail, rudder and pivot authority; pop -> lip launch and rotation in the air;
 * hold -> grip on steep faces, barrel stability and how long the rider can be held under; balance -> landing and recovery.
 */
export function applyStats(board: Bodyboard, pilot: Pilot, stats: RiderStats): void {
  const g = (v: number, weight = 1) => 1 + (clamp(v, 0.6, 1.6) - 1) * weight;
  const B = bodyboardConfig(), Rd = bodyboardRiderConfig(), T = defaultBodyboardTuning(), tn = board.tuning as unknown as Record<string, unknown>, def = T as unknown as Record<string, unknown>;
  for (const key in def) { const v = def[key]; tn[key] = Array.isArray(v) ? [...v] : v; }
  const t = board.tuning;
  // speed
  t.kickPower = T.kickPower * g(stats.speed, 1.2); t.kickForce = T.kickForce * g(stats.speed, 0.8);
  // turn
  t.legRudder = T.legRudder * g(stats.turn, 1.2); t.pivotRate = T.pivotRate * g(stats.turn, 0.8); t.spinAccel = T.spinAccel * g(stats.turn);
  // pop
  t.popSpeed = T.popSpeed * g(stats.pop, 1.3); t.popLip = T.popLip * g(stats.pop, 1.3);
  t.airAccel = T.airAccel.map(v => v * g(stats.pop)) as [number, number, number]; t.airRate = T.airRate.map(v => v * g(stats.pop, 0.5)) as [number, number, number];
  // hold
  t.heldUnderTime = T.heldUnderTime * g(stats.hold, 1.5); t.legFinArea = T.legFinArea * g(stats.hold, 0.8); t.outsideRail = T.outsideRail / g(stats.hold);
  // balance
  t.airControl = clamp(T.airControl * g(stats.balance, 1.5), 0, 1); t.rolledTime = T.rolledTime * g(stats.balance, 1.5); t.airAlign = T.airAlign * g(stats.balance);
  board.configure(
    { hullDrag: B.hullDrag / g(stats.speed, 1.2), railArea: B.railArea * g(stats.turn, 0.8) * g(stats.hold, 0.5) },
    { paddlePower: Rd.paddlePower * g(stats.speed), bodyDrag: Rd.bodyDrag / g(stats.speed), recoveryStableTime: Rd.recoveryStableTime / g(stats.balance, 1.5),
      prone: { ...Rd.prone, rollGain: Rd.prone.rollGain * g(stats.turn, 0.8), rollTarget: Rd.prone.rollTarget * g(stats.turn, 0.4), pitchGain: Rd.prone.pitchGain * g(stats.balance, 0.6) } },
  );
  pilot.moves = stats.moves; pilot.tune = { ...ASSIST };
}
