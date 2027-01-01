// Watch a ride again. The wave is a pure function of the clock, so a replay is only what the rider did, sampled as it was drawn:
// put the clock and the board back to each moment and draw it, then put everything back as it was.
import type { Session, Surfer, Phase } from '../peel/session';

interface Shot { tick: number; phase: Phase; p: number[]; q: number[]; v: number[]; wet: number; kick: number; effort: number; stall: number; lean: number; ride: Surfer['board']['ride']; status: Surfer['board']['status'] }
export interface Film { wave: number; time: number; score: number; shots: Shot[] }
/** Seconds of film kept after the ride ends, for the landing or the wipeout. */ const TAIL = 1.2;

export class Recorder {
  private now: Film | null = null; private tail = 0; last: Film | null = null; best: Film | null = null;
  /** Call once per drawn frame, after the simulation. */
  step(S: Session, s: Surfer, dt: number) {
    if (s.ride) { if (!this.now || this.now.wave !== s.ride.wave) this.now = { wave: s.ride.wave, time: 0, score: 0, shots: [] }; this.now.time = s.ride.time; this.tail = TAIL; } else if (this.now && (this.tail -= dt) <= 0 || this.now && s.phase === 'ski') { this.finish(); return; }
    const f = this.now; if (!f || f.shots.length > 60 * 90 || f.shots.at(-1)?.tick === S.tick) return; const b = s.board;
    f.shots.push({ tick: S.tick, phase: s.ride ? 'riding' : s.phase, p: [...b.p], q: [...b.q], v: [...b.v], wet: b.wet, kick: b.kickEffort, effort: b.effort, stall: b.stallAmount, lean: b.controls.lean, ride: { ...b.ride }, status: b.status });
  }
  /** The judges' score for the wave just ridden. */
  scored(score: number) { const f = this.now ?? this.last; if (!f) return; f.score = score; if (f === this.last && (!this.best || score > this.best.score)) this.best = f; }
  private finish() { const f = this.now!; this.now = null; if (f.shots.length < 60 && f.time < 1.5) return; this.last = f; if (!this.best || f.score > this.best.score) this.best = f; }
}

export class Playback {
  private at: number; private i = 0; done = false;
  constructor(readonly film: Film) { this.at = film.shots[0].tick; }
  /** Move on by `dt` seconds and call `draw` with the session standing at that moment. The session is left exactly as it was found. */
  show(S: Session, s: Surfer, dt: number, draw: () => void) {
    const F = this.film.shots; this.at += dt * 180; while (this.i < F.length - 2 && F[this.i + 1].tick <= this.at) this.i++; if (this.at >= F[F.length - 1].tick) { this.done = true; this.at = F[F.length - 1].tick; }
    const a = F[this.i], z = F[this.i + 1] ?? a, k = Math.max(0, Math.min(1, (this.at - a.tick) / Math.max(1, z.tick - a.tick))), b = s.board, near = k < 0.5 ? a : z, mix = (u: number, v: number) => u + (v - u) * k;
    const kept = { tick: S.tick, phase: s.phase, p: b.p, q: b.q, v: b.v, wet: b.wet, kick: b.kickEffort, effort: b.effort, stall: b.stallAmount, lean: b.controls.lean, ride: b.ride, status: b.status };
    let dot = 0; for (let i = 0; i < 4; i++) dot += a.q[i] * z.q[i]; const sg = dot < 0 ? -1 : 1, q = a.q.map((u, i) => mix(u, z.q[i] * sg)), n = Math.hypot(...q) || 1;
    S.tick = this.at; s.phase = near.phase; b.p = a.p.map((u, i) => mix(u, z.p[i])) as typeof b.p; b.q = q.map(u => u / n) as typeof b.q; b.v = a.v.map((u, i) => mix(u, z.v[i])) as typeof b.v; b.wet = near.wet; b.kickEffort = near.kick; b.effort = near.effort; b.stallAmount = near.stall; b.controls.lean = mix(a.lean, z.lean); b.ride = near.ride; b.status = near.status;
    try { draw(); } finally { S.tick = kept.tick; s.phase = kept.phase; b.p = kept.p; b.q = kept.q; b.v = kept.v; b.wet = kept.wet; b.kickEffort = kept.kick; b.effort = kept.effort; b.stallAmount = kept.stall; b.controls.lean = kept.lean; b.ride = kept.ride; b.status = kept.status; }
  }
}
