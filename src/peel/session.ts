// A surf session on the force-based wave: who is where (paddling out, waiting, riding, washed in), when rides start and end,
// and the two ways back to the lineup: paddle it (duck-diving the white water) or take the ski.
// The wave is a pure function of the shared clock, so a session never moves time: riders only ever move themselves.
import { skiAt, skiRoute, type SkiRoute } from './skiRoute';
import { Bodyboard, createBodyboard, type BodyboardInput } from './bodyboard';
import { ASSIST, Pilot, noIntent, headingDeg, type Intent } from './pilot';
import { qrot } from './vec';
import { TrickWatch, type TrickEvent } from './tricks';
import type { Wave, WaveField } from './wave';

export const HZ = 180, DT = 1 / HZ;
export type Phase = 'out' | 'lineup' | 'riding' | 'inside' | 'ski';
export interface RideSummary { rider: string; wave: number; start: number; time: number; distance: number; topSpeed: number; barrel: number; airs: number; bestAir: number; wiped: boolean; why: string }
export type SessionEvent = { kind: 'catch'; rider: string; wave: number; t: number } | { kind: 'end'; ride: RideSummary; t: number } | { kind: 'wipeout'; rider: string; why: string; t: number } | { kind: 'ski'; rider: string; t: number } | { kind: 'lineup'; rider: string; t: number } | { kind: 'miss'; rider: string; wave: number; t: number } | { kind: 'trick'; rider: string; e: TrickEvent; t: number };
export interface SessionOptions { /** 'paddle': riders make their own way back out. 'ski': a jet ski drops them back at the take-off. */ returnMode: 'paddle' | 'ski'; /** +1 the wave peels toward +x (a left), -1 mirrored. */ side: 1 | -1; /** Take-off spot in wave units (multiplied by the field's scale): x along the break, off = metres outside (negative) the break line. */ lineup: { x: number; off: number; angle: number; /** x, off and angle are already world metres and signed degrees for this spot. */ world?: boolean }; /** Start on the sand side and paddle out, or already waiting. */ startOut: boolean }
export const SESSION_DEFAULTS: SessionOptions = { returnMode: 'ski', side: 1, lineup: { x: 62, off: -42, angle: 12 }, startOut: false };

/** A rider's state as sent between machines: enough to draw them and to apply the rules. */
export interface NetState { tick: number; p: [number, number, number]; q: [number, number, number, number]; v: [number, number, number]; phase: Phase; active: boolean; inBarrel: boolean; airborne: boolean; inFoam: boolean; diving: boolean; kick: number; /** Wave being ridden, or -1. */ wave: number; /** Wave being paddled for, or -1. */ committed: number }
const PHASES: Phase[] = ['out', 'lineup', 'riding', 'inside', 'ski'];
export const phaseIndex = (p: Phase) => PHASES.indexOf(p), phaseAt = (i: number): Phase => PHASES[i] ?? 'inside';
export class Surfer {
  /** Credits the moves of the ride in progress from how the board actually moved. */ readonly watch = new TrickWatch(); /** Moves credited on the current or last ride. */ tricks: TrickEvent[] = [];
  /** Simulated on another machine: this one only shows what it is told. */ remote = false; watchOn = 0; /** Seconds since the rider last touched the stick: the waiting help leaves a rider who is steering alone. */ sinceSteer = 99; /** Seconds off the wave since pulling off. */ bailFree = 0; /** Paddling back to the take-off spot. */ homing = false; private netA: NetState | null = null; private netB: NetState | null = null;
  /** This rider's state for the wire. */
  netState(tick: number): NetState { const b = this.board, r = b.ride; return { tick, p: [b.p[0], b.p[1], b.p[2]], q: [b.q[0], b.q[1], b.q[2], b.q[3]], v: [b.v[0], b.v[1], b.v[2]], phase: this.phase, active: b.status === 'active', inBarrel: r.inBarrel, airborne: r.airborne, inFoam: r.inFoam, diving: r.diving, kick: Math.max(b.kickEffort, b.effort * 0.5), wave: this.ride ? this.ride.wave : -1, committed: this.committed ?? -1 }; }
  /** Take a state from the wire (newest wins; late ones are dropped). */
  netPush(n: NetState) { if (this.netB && n.tick <= this.netB.tick) return; this.netA = this.netB; this.netB = n; }
  /** Show the remote rider where they were `delay` ticks ago, between the two newest states, running on a little if the next one is late. */
  netShow(tick: number, delay = 22) {
    const B = this.netB; if (!B) return; const A = this.netA ?? B, at = tick - delay, b = this.board, span = Math.max(1, B.tick - A.tick), k = Math.max(0, Math.min(1.6, (at - A.tick) / span)), over = Math.max(0, Math.min(54, at - B.tick)) * DT;
    for (let i = 0; i < 3; i++) { b.p[i] = k <= 1 ? A.p[i] + (B.p[i] - A.p[i]) * k : B.p[i] + B.v[i] * over; b.v[i] = B.v[i]; }
    let d = 0; for (let i = 0; i < 4; i++) d += A.q[i] * B.q[i]; const sg = d < 0 ? -1 : 1, kk = Math.min(1, k); let n = 0; for (let i = 0; i < 4; i++) { b.q[i] = A.q[i] * (1 - kk) + B.q[i] * sg * kk; n += b.q[i] * b.q[i]; } n = Math.sqrt(n) || 1; for (let i = 0; i < 4; i++) b.q[i] /= n;
    const r = b.ride; b.status = B.active ? 'active' : 'wipeout'; r.inBarrel = B.inBarrel; r.airborne = B.airborne; r.inFoam = B.inFoam; r.diving = B.diving; r.riding = B.phase === 'riding'; b.kickEffort = B.kick; b.wet = B.airborne ? 0 : 1; r.speed = Math.hypot(B.v[0], B.v[2]);
    if (this.phase !== B.phase) { this.phase = B.phase; this.phaseTime = 0; } this.committed = B.committed < 0 ? null : B.committed;
    if (B.wave < 0) this.ride = null; else if (!this.ride || this.ride.wave !== B.wave) this.ride = { rider: this.id, wave: B.wave, start: tick * DT, time: 0, distance: 0, topSpeed: 0, barrel: 0, airs: 0, bestAir: 0, wiped: false, why: '' };
  }
  readonly board: Bodyboard; /** A player's hands unless a driver takes over (`level` 1). */ readonly pilot = new Pilot(); phase: Phase = 'lineup'; intent: Intent = noIntent(); input: BodyboardInput = { lean: 0, trim: 0, paddle: 0 };
  /** Seconds in the current phase. */ phaseTime = 0; ride: RideSummary | null = null; last: RideSummary | null = null; lost = 0; wasAir = false; x0 = 0; /** Seconds since the rider last paddled. */ sinceGo = 99; /** Seconds left of a kick-out: steering up and over the back of the wave. */ bail = 0;
  /** Committed paddling at a wave that then passed. */ committed: number | null = null; commitTime = 0; skiT = 0; /** The way the ski is taking them, planned when it is called. */ route: SkiRoute | null = null; /** Seconds the ski has been holding off for a wave that is about to go over the rider. 0: not called. */ skiWait = 0;
  /** Seconds until the next crest reaches the rider, and which wave. Infinity when the sea is flat. */ eta = Infinity; next: Wave | null = null; /** The next crest is already white water where the rider is. */ bore = false; /** Seconds a latched duck dive still has to run. */ diveHold = 0; private diveWas = false;
  /** True on the tick the dive control goes down. */ diveEdge(now: boolean) { const e = now && !this.diveWas; this.diveWas = now; return e; } rides: RideSummary[] = [];
  constructor(readonly id: string, readonly slot: number) { this.board = createBodyboard(); }
}

export class Session {
  readonly opt: SessionOptions; readonly surfers: Surfer[] = []; tick = 0; events: SessionEvent[] = [];
  constructor(readonly field: WaveField, ids: string[], opt: Partial<SessionOptions> = {}, startTick = 0) {
    this.opt = { ...SESSION_DEFAULTS, ...opt, lineup: { ...SESSION_DEFAULTS.lineup, ...opt.lineup } }; this.tick = startTick;
    ids.forEach((id, i) => { const s = new Surfer(id, i); this.surfers.push(s); if (this.opt.startOut) this.place(s, 'out'); else this.place(s, 'lineup'); });
  }
  get t() { return this.tick * DT; } get L() { return this.field.config.scale; }
  surfer(id: string) { return this.surfers.find(s => s.id === id)!; }
  /** World z of the line where a typical wave starts to break at x. */
  breakZ(x: number) { return this.field.breakLine(x, 1) + this.field.crest(x); }
  private offs = new Map<number, number>();
  /** How far along the beach (world x, metres) this wave's peak sits from the usual one: where it starts to break first, against the same wave unshifted. */
  peakOffset(w: Wave | null): number { if (!w || !w.shift) return 0; let v = this.offs.get(w.id); if (v !== undefined) return v; const f = this.field, L = this.L, x0 = this.spot(0)[0], first = (wv: Wave) => { let bx = x0, bt = Infinity; for (let x = x0 - 60 * L; x <= x0 + 60 * L; x += 1.5 * L) { const t = f.breakTime(x, wv); if (t < bt) { bt = t; bx = x; } } return bx; };
    v = first(w) - first({ ...w, shift: 0 }); if (this.offs.size > 64) this.offs.clear(); this.offs.set(w.id, v); return v; }
  /** Where rider number `slot` waits: spread along the peak so a heat does not stack up. */
  spot(slot: number): [number, number] { const o = this.opt.lineup, L = this.L, k = o.world ? 1 : L, x = (o.world ? o.x : this.opt.side * o.x * L) + (slot % 2 ? 1 : -1) * Math.ceil(slot / 2) * 4.5 * L; return [x, this.breakZ(x) + o.off * k]; }
  /** Heading to wait on, degrees from shoreward toward +x: already lined up with the open face, so that paddling is all it takes. (The camera watches the sets.) */ get waitAngle() { return this.opt.side * ASSIST.takeoff; }
  /** Where a paddle-out starts: well inside the break, in the white water. */
  shore(slot: number): [number, number] { const [x] = this.spot(slot), L = this.L; return [x - this.opt.side * 18 * L, this.breakZ(x) + 95 * L]; }
  /** In the take-off zone. Entering needs the rider nearly back at the spot; leaving needs them well inside it. */
  inZone(s: Surfer, enter = false) { const [, z] = this.spot(s.slot), L = this.L, p = s.board.p; return p[2] < z + (enter ? 5 : 20) * L && p[2] > z - 70 * L; }
  private place(s: Surfer, phase: Phase) {
    const [x, z] = phase === 'out' ? this.shore(s.slot) : this.spot(s.slot), a = this.waitAngle;
    s.board.reset({ x, worldZ: z, angle: phase === 'out' ? 180 : a, speed: 0 }, this.field, this.tick); this.setPhase(s, phase);
  }
  private setPhase(s: Surfer, p: Phase) { if (s.phase !== p) { s.phase = p; s.phaseTime = 0; if (p === 'lineup') this.events.push({ kind: 'lineup', rider: s.id, t: this.t }); } }
  /** Leave the wave now: turn up the face and out over the back. */
  /** Pull off the wave: drag the legs, sit back and let it go by. Works from the first moment the wave has the rider, and holds until it has let go. */
  kickOut(s: Surfer) { const r = s.board.ride; if (s.phase !== 'riding' && !r.riding && !r.inFoam) return false; s.bail = 6; s.bailFree = 0; s.committed = null; if (s.phase === 'riding') this.endRide(s, false, 'Pulled off'); return true; }
  /** Ask for the ski: allowed whenever the rider is not on a wave. In paddle mode it is refused. */
  /** If there is no way round the water from here this moment, the ski holds off and comes as soon as there is. */
  callSki(s: Surfer) {
    if (this.opt.returnMode !== 'ski' || s.phase === 'riding' || s.phase === 'ski' || s.phase === 'lineup') return false; if (s.skiWait === 0) this.sendSki(s); return true;
  }
  private sendSki(s: Surfer) {
    const [x, z] = this.spot(s.slot);
    s.route = skiRoute(this.field, [s.board.p[0], s.board.p[2]], [x, z], this.opt.side, this.t); if (!s.route.clean && s.skiWait < 12) { s.route = null; s.skiWait = Math.max(s.skiWait, DT); return; }
    s.skiT = 0; s.skiWait = 0; this.setPhase(s, 'ski'); this.events.push({ kind: 'ski', rider: s.id, t: this.t });
  }
  /** Seconds the ski takes for this trip. */
  skiTime(s: Surfer) { return s.route ? (s.route.points.length - 1) * s.route.dt : 0; }
  private lookAhead(s: Surfer) {
    const p = s.board.p, t = this.t; let best = Infinity, w: Wave | null = null;
    for (const wv of this.field.waves(t)) { const at = this.field.passage(wv, p[0], p[2]); if (at > t - 0.2 && at < best) { best = at; w = wv; } }
    if (w) { const d = this.field.details(p[0], t, w); s.bore = d.age > 0 && (d.end ?? 1) > 0.2 && d.amp > 0.08; } else s.bore = false;
    s.eta = best - t; s.next = w; s.pilot.waveNear = s.eta < 6 * Math.sqrt(this.L);
  }
  /** Advance one tick. `intents` gives each surfer's controls; a missing entry means hands off. */
  step(intents?: Map<string, Intent> | Record<string, Intent>) {
    this.tick++; const t = this.t, get = (id: string) => (intents instanceof Map ? intents.get(id) : intents?.[id]);
    for (const s of this.surfers) {
      if (s.remote) { s.phaseTime += DT; s.netShow(this.tick); continue; }
      const b = s.board, it = get(s.id) ?? s.intent; s.intent = it; s.phaseTime += DT; s.sinceGo = it.go ? 0 : s.sinceGo + DT;
      if (s.phase === 'ski') { // towed: the board is carried along the surface, not simulated
        s.skiT += DT;
        if (!s.route || s.skiT >= this.skiTime(s)) { this.place(s, 'lineup'); s.committed = null; s.route = null; } else if (this.tick % 3 === 0) { const a = skiAt(s.route, s.skiT); b.reset({ x: a.x, worldZ: a.z, angle: Math.hypot(a.dx, a.dz) > 0.5 ? Math.atan2(a.dx, a.dz) * 180 / Math.PI : headingDeg(b), speed: 0 }, this.field, this.tick); }
        continue;
      }
      if (s.skiWait > 0) { if (s.phase !== 'inside' && s.phase !== 'out') s.skiWait = 0; else { s.skiWait += DT; if (this.tick % 90 === 0) this.sendSki(s); } }
      if ((this.tick + s.slot * 7) % 30 === 0 || s.eta === Infinity) this.lookAhead(s); else s.eta -= DT;
      s.pilot.input(b, it, this.opt.side, s.input, DT);
      if (s.bail > 0) { s.bail -= DT; if (b.status !== 'active') s.bail = 0; else { const held = b.ride.riding || b.ride.inFoam; s.bailFree = held ? 0 : s.bailFree + DT; if (s.bailFree > 0.7) s.bail = 0; else { s.input.lean = b.ride.riding && !b.ride.inFoam ? -this.opt.side : 0; s.input.stall = 1; s.input.trim = -0.6; s.input.paddle = 0; s.input.kick = 0; s.input.pop = 0; /* in the white water: roll under and let it go over */ if (b.ride.inFoam) s.input.dive = 1; } } }
      if (s.pilot.level > 0 && b.status === 'active' && s.phase !== 'riding') {
        // Computer riders only. Duck dive: one press holds the dive for as long as a bore takes to pass. Paddle-out: with the stick centred the rider heads for the take-off spot.
        const c = Math.sqrt(this.L); if (s.diveEdge(it.dive) && b.ride.diveReady >= 1) s.diveHold = 3.2 * c; if (s.diveHold > 0) { s.diveHold -= DT; s.input.dive = 1; }
        if ((s.phase === 'out' || s.phase === 'inside') && it.go && it.sx === 0 && !b.ride.riding) { const [tx, tz] = this.spot(s.slot); let e = Math.atan2(tx - b.p[0], tz - 6 * this.L - b.p[2]) * 180 / Math.PI - headingDeg(b); while (e > 180) e -= 360; while (e < -180) e += 360; s.input.lean = Math.max(-1, Math.min(1, -0.03 * e)); s.input.trim = 0; }
                s.sinceSteer = it.sx !== 0 || it.sy !== 0 ? 0 : s.sinceSteer + DT;
        if (s.phase === 'lineup' && !it.go && s.sinceSteer > 4 && !b.ride.riding && !s.input.dive) {
          // Waiting with hands off: drift back to the take-off spot between waves, then sit on the take-off heading.
          const [sx0, tz] = this.spot(s.slot), tx = sx0 + this.peakOffset(s.next), dx = tx - b.p[0], dz = tz - b.p[2], far = Math.hypot(dx, dz) / this.L; if (far > 5) s.homing = true; else if (far < 2) s.homing = false;
          const move = s.homing && s.eta > 7 * c; let e = (move ? Math.atan2(dx, dz) * 180 / Math.PI : this.waitAngle) - headingDeg(b); while (e > 180) e -= 360; while (e < -180) e += 360;
          if (move && Math.abs(e) < 50) { s.input.paddle = 1; s.input.kick = 0.6; s.input.lean = Math.max(-1, Math.min(1, -0.03 * e)); s.input.trim = 0; } else if (Math.abs(e) > 12) { s.input.paddle = 0; s.input.kick = 0; s.input.lean = e > 0 ? -1 : 1; s.input.trim = 0; } }
      } else s.diveHold = 0;
      b.step(DT, s.input, this.field, this.tick);
      if (s.phase === 'riding' || s.watchOn > 0) { if (s.phase === 'riding') s.watchOn = 1.2; else s.watchOn -= DT; for (const e of s.watch.step(b, this.t, this.opt.side, DT)) { s.tricks.push(e); this.events.push({ kind: 'trick', rider: s.id, e, t: this.t }); } }
      const r = b.ride, active = b.status === 'active';
      if (s.phase === 'riding') {
        const ride = s.ride!; ride.time = Math.max(ride.time, r.rideTime); ride.distance = Math.abs(b.p[0] - s.x0); ride.topSpeed = Math.max(ride.topSpeed, r.speed); if (r.inBarrel) ride.barrel += DT;
        if (r.airborne && !s.wasAir) ride.airs++; s.wasAir = r.airborne; if (r.airborne) ride.bestAir = Math.max(ride.bestAir, r.airRise);
        s.lost = r.riding || r.airborne ? 0 : s.lost + DT;
        if (!active) this.endRide(s, true, b.failure || 'Wiped out'); else if (s.lost > 1.3) this.endRide(s, false, r.inFoam ? 'Caught by the white water' : 'Off the wave');
      } else {
        if (active && s.bail <= 0 && r.riding && r.rideTime > (s.sinceGo < 3 ? 0.35 : 1.6) && r.waveId !== null && (s.phase === 'lineup' ? true : !r.inFoam && qrot(b.q, [1, 0, 0])[2] > 0.3 && !it.dive)) { // up and riding
          s.ride = { rider: s.id, wave: r.waveId, start: t, time: r.rideTime, distance: 0, topSpeed: r.speed, barrel: 0, airs: 0, bestAir: 0, wiped: false, why: '' }; s.x0 = b.p[0]; s.lost = 0; s.wasAir = false; s.watch.reset(); s.tricks = [];
          s.committed = null; this.setPhase(s, 'riding'); this.events.push({ kind: 'catch', rider: s.id, wave: r.waveId, t });
        } else {
          // a committed paddle: several strokes with the wave close, then the wave leaves without them
          if (s.phase === 'lineup' && it.go && s.next && s.eta < 2.5 * Math.sqrt(this.L)) { s.commitTime += DT; if (s.commitTime > 0.8) s.committed = s.next.id; } else if (!it.go) s.commitTime = 0;
          if (s.committed !== null && s.next && s.next.id !== s.committed) { this.events.push({ kind: 'miss', rider: s.id, wave: s.committed, t }); s.committed = null; s.commitTime = 0; }
          if (!active && s.phase !== 'inside') { this.events.push({ kind: 'wipeout', rider: s.id, why: b.failure, t }); this.setPhase(s, 'inside'); }
          const zone = this.inZone(s, s.phase !== 'lineup');
          if (s.phase === 'lineup' && !zone && b.p[2] > this.spot(s.slot)[1]) this.setPhase(s, 'inside'); else if ((s.phase === 'out' || s.phase === 'inside') && zone && active) this.setPhase(s, 'lineup');
        }
      }
    }
  }
  private endRide(s: Surfer, wiped: boolean, why: string) {
    const ride = s.ride!; ride.wiped = wiped; ride.why = why; s.last = ride; s.rides.push(ride); s.ride = null; this.setPhase(s, 'inside'); this.events.push({ kind: 'end', ride, t: this.t }); if (wiped) this.events.push({ kind: 'wipeout', rider: s.id, why, t: this.t });
  }
  drain() { const e = this.events; this.events = []; return e; }
}
