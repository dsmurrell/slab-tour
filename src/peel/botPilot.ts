// A scripted bodyboarder for rivals in heats and for calibrating scores. It only presses the player's buttons:
// it returns an Intent, which goes through the same Pilot (level 1) and physics as the player's.
// `skill` 0..1 sets its timing, how often it tries something, what it dares and how well it reads the section.
// Deterministic for a given seed; state is plain data.
import type { Bodyboard } from './bodyboard';
import type { WaveField } from './wave';
import { noIntent, type Intent } from './pilot';
import { MOVES, type MoveId } from '../sim/moves';

export interface BotOptions { /** 0 beginner .. 1 pro. */ skill: number; seed?: number; /** Moves it may try; default grows with skill. */ repertoire?: readonly MoveId[] }
const FACE: readonly MoveId[] = ['cutback', 'snap', 'spin', 'rspin'];
/** Moves a rider of this skill would have. */
export function repertoireFor(skill: number): MoveId[] {
  const r: MoveId[] = ['cutback', 'snap', 'air', 'combo'];
  if (skill >= 0.2) r.push('spin', 'tube');
  if (skill >= 0.45) r.push('rollo', 'rspin', 'invert');
  if (skill >= 0.6) r.push('airfwd', 'airrev');
  if (skill >= 0.8) r.push('ars', 'backflip', 'drollo', 'air720');
  return r;
}
interface State { seed: number; phase: 'wait' | 'line' | 'move' | 'air' | 'tube'; move: MoveId | null; clock: number; next: number; pressed: number; tubed: number; wasRiding: boolean; flew: boolean; goAt: number; lead: number }

export class BotPilot {
  readonly skill: number; readonly repertoire: readonly MoveId[];
  private s: State; private it: Intent = noIntent();
  constructor(o: BotOptions) {
    this.skill = Math.max(0, Math.min(1, o.skill)); this.repertoire = o.repertoire ?? repertoireFor(this.skill);
    this.s = { seed: (o.seed ?? 1) >>> 0, phase: 'wait', move: null, clock: 0, next: 0, pressed: 0, tubed: 0, wasRiding: false, flew: false, goAt: 0, lead: 0 };
    this.s.lead = 5.2 + this.rnd() * 1.2 - (1 - this.skill) * this.rnd() * 1.6;
  }
  snapshot(): unknown { return { ...this.s }; }
  restore(v: unknown): void { this.s = { ...(v as State) }; }
  /** What the bot is doing, for a HUD or a commentator. */
  get doing(): string { return this.s.phase === 'move' || this.s.phase === 'air' ? String(this.s.move) : this.s.phase; }
  private rnd(): number { const s = this.s; s.seed = (s.seed * 1664525 + 1013904223) >>> 0; return s.seed / 4294967296; }
  private pick(sec: number, k: number): MoveId | null {
    // Airs want a steep section close by; face moves want room.
    const sk = this.skill, opts: [MoveId, number][] = [];
    for (const m of this.repertoire) {
      if (m === 'tube' || m === 'combo') continue;
      const face = FACE.includes(m), room = sec / k;
      let w = face ? (room > 6 ? 1 : 0.3) : (room < 9 ? 1.2 : 0.5);
      w *= 0.5 + MOVES[m].base * (0.2 + 0.5 * sk);
      opts.push([m, w]);
    }
    let sum = 0; for (const o of opts) sum += o[1];
    if (!sum) return null;
    let x = this.rnd() * sum; for (const o of opts) { x -= o[1]; if (x <= 0) return o[0]; }
    return opts[opts.length - 1][0];
  }

  /** Call once per physics step, before Pilot.input. */
  intent(b: Bodyboard, field: WaveField, t: number, side: 1 | -1 = 1, dt = 1 / 180): Intent {
    const s = this.s, it = this.it, r = b.ride, sk = this.skill, c = Math.sqrt(field.scale), k = field.scale / 0.45;
    it.sx = 0; it.sy = 0; it.go = false; it.stall = false; it.dive = false; it.spin = false; it.roll = false; it.flip = false;
    if (b.status !== 'active') { it.go = true; s.phase = 'wait'; return it; }
    s.clock += dt;
    if (!r.riding && !r.airborne) {
      if (s.wasRiding) { s.wasRiding = false; s.lead = 5.2 + this.rnd() * 1.2 - (1 - sk) * this.rnd() * 1.6; }
      s.phase = 'wait';
      // Paddle for the next crest when it is `lead` away; the assisted hands pivot to the take-off heading first.
      let soon = Infinity;
      for (const w of field.waves(t)) { const at = field.passage(w, b.p[0], b.p[2]) - t; if (at > -0.5 * c && at < soon) soon = at; }
      it.go = soon < s.lead * c;
      return it;
    }
    if (!s.wasRiding) { s.wasRiding = true; s.phase = 'line'; s.clock = 0; s.next = (1.6 + this.rnd() * 1.2) * c * (1.7 - 0.8 * this.skill); s.tubed = 0; }
    const sec = r.sectionDistance, open = Number.isFinite(sec) ? sec : 99;
    if (s.phase === 'line') {
      // Barrel: when the lip is throwing close ahead, stall and let it come over.
      if (this.repertoire.includes('tube') && s.tubed < 1 && s.clock > 1.2 * c && open < (2.5 + 2 * sk) * k && open > -1 * k && r.curl < 0.5 && this.rnd() < dt * (0.6 + 2.5 * sk)) { s.phase = 'tube'; s.clock = 0; s.pressed = (0.7 + 1.1 * sk * this.rnd() + 0.4 * sk) * c; }
      else if (s.clock > s.next && !r.inFoam && open > 0.5 * k) {
        const m = this.pick(open, k);
        if (m) { s.move = m; s.phase = FACE.includes(m) ? 'move' : 'air'; s.clock = 0; s.flew = false; s.goAt = FACE.includes(m) ? 0 : sk > 0.5 && open > 4 * k ? -1 : 0; s.pressed = (1 - sk) * this.rnd() * 0.25; }
      }
      // A good rider sits a little higher on the face for speed.
      it.sx = -side * 0.15 * sk;
      return it;
    }
    const again = () => { s.phase = 'line'; s.clock = 0; s.move = null; s.next = (3.4 - 2.0 * sk + this.rnd() * 1.5) * c; };
    if (s.phase === 'tube') {
      const deep = -(1.2 + 1.2 * sk) * k;
      it.stall = open > deep && r.barrelTime < s.pressed;
      if (r.inBarrel) s.tubed = Math.max(s.tubed, 0.5);
      if (s.clock > 5 * c || (!it.stall && !r.inBarrel && s.clock > 0.8 * c)) { s.tubed = 1; again(); s.next = (1.2 + this.rnd()) * c; }
      return it;
    }
    if (s.phase === 'move') {
      const u = s.clock;
      if (s.move === 'snap') { it.sx = u < 1.5 * c + 0.3 ? -side : 0; if (u > 1.9 * c + 0.3) again(); }
      else if (s.move === 'cutback') { it.sx = u < 0.9 ? side : u < 1.9 ? -side * 0.7 : 0; if (u > 2.3) again(); }
      else { it.spin = u > 0.05 && u < 0.2; if (s.move === 'rspin') it.sx = u < 0.4 ? side : 0; if (u > 2.6 * c + 0.6) again(); }
      return it;
    }
    // Air moves: a skilled rider waits (stalling) until the pitching section is close, then launches and presses the buttons.
    if (s.goAt < 0) {
      it.stall = open > 5 * k;
      if (open < (2.5 + 2 * (1 - sk)) * k || s.clock > 2.5 * c) { s.goAt = 0; s.clock = 0; }
      return it;
    }
    const u = s.clock - s.pressed, m = s.move;
    it.go = u >= 0 && u < 0.12;
    if (r.airborne) s.flew = true;
    const first = u >= 0.15 && u < 0.23, second = r.airborne && r.airTime > 0.05 && r.airTime < 0.13;
    if (m === 'rollo') it.roll = first;
    else if (m === 'drollo') it.roll = first || second;
    else if (m === 'airfwd') it.spin = first;
    else if (m === 'airrev') { it.spin = first; it.sx = u > 0.1 && u < 0.5 ? side : 0; }
    else if (m === 'air720') it.spin = first || second;
    else if (m === 'ars') { it.roll = u >= 0.12 && u < 0.2; it.spin = u >= 0.24 && u < 0.32; }
    else if (m === 'backflip') it.flip = first;
    else if (m === 'invert') it.stall = r.airborne && r.airTime < 0.3;
    if (s.flew && !r.airborne || u > 3 * c + 0.5) again();
    return it;
  }
}
