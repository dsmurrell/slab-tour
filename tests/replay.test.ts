import { describe, expect, it } from 'vitest';
import { Playback, Recorder } from '../src/render/replay';

/** Only what the recorder and the playback touch. */
function stage() {
  const board: any = { p: [0, 0, 0], q: [0, 0, 0, 1], v: [0, 0, 0], wet: 1, kickEffort: 0, effort: 0, stallAmount: 0, controls: { lean: 0 }, ride: { facePosition: 0 }, status: 'active' };
  const s: any = { phase: 'lineup', ride: null, board }, S: any = { tick: 0 };
  return { S, s, board };
}
function rideOne(r: Recorder, st: ReturnType<typeof stage>, wave: number, secs: number, score: number) {
  const { S, s, board } = st; s.phase = 'riding'; s.ride = { wave, time: 0 };
  for (let i = 0; i < secs * 60; i++) { S.tick += 3; s.ride.time += 1 / 60; board.p = [S.tick / 180, 1, 0]; r.step(S, s, 1 / 60); }
  s.ride = null; s.phase = 'inside'; r.scored(score); for (let i = 0; i < 90; i++) { S.tick += 3; r.step(S, s, 1 / 60); }
}

describe('watching a ride again', () => {
  it('keeps the last ride and the best one', () => {
    const r = new Recorder(), st = stage(); rideOne(r, st, 1, 3, 6); rideOne(r, st, 2, 3, 2);
    expect(r.last!.wave).toBe(2); expect(r.best!.wave).toBe(1); expect(r.best!.score).toBe(6);
  });
  it('draws the rider where they were, then leaves the water exactly as it found it', () => {
    const r = new Recorder(), st = stage(); rideOne(r, st, 1, 3, 5); const { S, s, board } = st;
    board.p = [99, 9, 9]; const kept = { tick: S.tick, p: board.p, q: board.q, ride: board.ride, phase: s.phase }, play = new Playback(r.last!); let frames = 0, last = -1;
    while (!play.done && frames < 1000) play.show(S, s, 1 / 60, () => { frames++; if (s.phase === 'riding') expect(board.p[0]).toBeCloseTo(S.tick / 180, 5); expect(S.tick).toBeGreaterThan(last); last = S.tick; });
    expect(play.done).toBe(true); expect(frames).toBeGreaterThan(170);
    expect({ tick: S.tick, p: board.p, q: board.q, ride: board.ride, phase: s.phase }).toEqual(kept); expect(board.p).toBe(kept.p);
  });
  it('puts everything back even when drawing fails', () => {
    const r = new Recorder(), st = stage(); rideOne(r, st, 1, 3, 5); const t = st.S.tick;
    expect(() => new Playback(r.last!).show(st.S, st.s, 1 / 60, () => { throw new Error('x'); })).toThrow(); expect(st.S.tick).toBe(t); expect(st.s.phase).toBe('inside');
  });
});
