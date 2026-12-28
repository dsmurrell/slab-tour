// A simple rider used for tests, balance runs, the title-screen demo and rival rides.
import { Ride, noInput, type Input } from './ride';
import { Wave } from './wave';
import { Rng } from './math';
import type { MoveId } from './moves';

type Press = 'roll' | 'spin' | 'rspin' | 'flip' | 'invert';
/** What the bot may try in the air: the move it would be scored as, the air time it needs, the button presses. */
const AIRS: { id: MoveId; t: number; seq: Press[]; worth: number }[] = [
  { id: 'drollo', t: 1.36, seq: ['roll', 'roll'], worth: 3.5 }, { id: 'air720', t: 1.3, seq: ['spin', 'spin'], worth: 3.6 }, { id: 'ars', t: 1.32, seq: ['roll', 'spin'], worth: 3 },
  { id: 'backflip', t: 1.02, seq: ['flip'], worth: 3.3 }, { id: 'airrev', t: 0.68, seq: ['rspin'], worth: 2.3 }, { id: 'airfwd', t: 0.68, seq: ['spin'], worth: 1.9 }, { id: 'rollo', t: 0.72, seq: ['roll'], worth: 1.6 }, { id: 'invert', t: 0.62, seq: ['invert'], worth: 1.5 },
];
export class Bot {
  private plan: 'trim' | 'cut' | 'climb' | 'tube' | 'drop' = 'drop'; private r: Rng; private next = 1.2; private gap = 0; private seq: Press[] = []; private inAir = false; private holdInv = 0; private tubeOut = false;
  readonly inp: Input = noInput();
  constructor(readonly ride: Ride, readonly skill = 0.7, seed = 1) { this.r = new Rng(seed); }
  step() {
    const R = this.ride, s = R.s, i = this.inp, sk = this.skill; i.spin = i.roll = i.flip = i.pop = false; i.stall = false; i.sx = 1; i.sy = 0;
    if (R.mode === 'air') {
      if (!this.inAir) { this.inAir = true; this.seq = []; this.holdInv = 0; const tl = R.airTimeLeft, done = new Set(R.log.map(m => m.id));
        // the best move that fits the air time, preferring ones not yet shown to the judges; weaker bots attempt less and misjudge more
        const margin = 0.12 - 0.1 * sk + (this.r.next() - 0.5) * 0.3 * (1 - sk), ok = AIRS.filter(a => R.st.moves.has(a.id) && a.t + margin < tl); ok.sort((a, b) => b.worth * (done.has(b.id) ? 0.4 : 1) - a.worth * (done.has(a.id) ? 0.4 : 1));
        if (ok.length && this.r.next() < 0.35 + 0.65 * sk) this.seq = [...ok[Math.min(ok.length - 1, this.r.next() < sk ? 0 : 1)].seq]; }
      if (this.holdInv > 0) { this.holdInv -= 1 / 120; i.stall = true; }
      else if (this.seq.length && !R.cur && !R.queued && this.gap <= 0) { const a = this.seq.shift()!; if (a === 'roll') i.roll = true; else if (a === 'spin') i.spin = true; else if (a === 'rspin') { i.spin = true; i.sx = -1; } else if (a === 'flip') i.flip = true; else this.holdInv = 0.36; this.gap = 4; }
      this.gap--; return i;
    }
    this.inAir = false; if (R.mode !== 'ride') return i;
    const u = s.until, t = R.t;
    if (this.plan === 'drop') { i.sx = 0.7; i.sy = -0.7; if (R.v < 0.35 || t > 1.2) this.plan = 'trim'; return i; }
    if (R.inFoam) { i.sx = 1; i.sy = R.v > 0.3 ? -0.8 : 0; this.plan = 'trim'; return i; }
    // barrels: stall until covered to a depth that suits the skill, hold a line under the roof, then run
    if (R.inTube || (s.tube && u < 0.45 && this.plan !== 'climb' && this.plan !== 'cut')) {
      if (this.plan !== 'tube') { this.plan = 'tube'; this.tubeOut = false; }
      const deep = 0.42 + 0.3 * sk; if (s.b > deep || R.tubeT > 0.5 + 2.2 * sk) this.tubeOut = true;
      i.stall = !this.tubeOut && R.V > s.peel * 0.72; const tgt = Math.min(0.46, Wave.roof(s) - 0.17);
      i.sy = Math.max(-1, Math.min(1, (tgt - R.v) * 6 - Math.sin(R.th) * 0.9)); i.sx = 1; if (s.b <= 0 && u > 0.6) this.plan = 'trim'; return i;
    }
    if (this.plan === 'tube') { this.plan = 'trim'; this.next = t + 0.4; }
    if (this.plan === 'cut') { i.sx = -1; i.sy = R.v > 0.6 ? -0.4 : 0.25; if (u < 1.3 + (1 - sk)) { this.plan = 'trim'; this.next = t + 0.6; } return i; }
    if (this.plan === 'climb') { i.sx = 0.42; i.sy = 1; if (R.v > 0.93) i.pop = this.r.next() < sk; if (R.V < 4.5 || u < 0.15 || t > this.next + 2.2) { this.plan = 'trim'; this.next = t + 0.5; } return i; }
    // trim: hold a line, then choose something
    i.sx = 1; i.sy = Math.max(-1, Math.min(1, (0.55 - R.v) * 3 - Math.sin(R.th) * 0.8));
    if (t > this.next) {
      if (u > 2.6 + (1 - sk) * 1.5) this.plan = 'cut';
      else if (u < 2.2 && u > 0.5 && R.V > 7.5 && this.r.next() < 0.3 + sk * 0.5) { this.plan = 'climb'; this.next = t; }
      else if (this.r.next() < 0.2 * sk && !R.spinning && u > 0.8) { i.spin = true; if (R.st.moves.has('rspin') && this.r.next() < 0.5) i.sx = -1; this.next = t + 1.2; }
      else this.next = t + 0.3 + (1 - sk) * 0.5;
    }
    return i;
  }
}
