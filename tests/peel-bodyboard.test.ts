// Fast regression tests for the bodyboard built on the PEEL port (src/peel/bodyboard.ts).
// They pin behaviour measured with tools/peel-lab.ts; the lab is where the numbers come from.
import { describe, it, expect } from 'vitest';
import { Bodyboard, type BodyboardInput } from '../src/peel/bodyboard';
import { WaveField, type Wave } from '../src/peel/wave';
import { H } from '../src/peel/config';
import { qrot } from '../src/peel/vec';
import { Session } from '../src/peel/session';
import { Pilot, noIntent } from '../src/peel/pilot';
import { TrickWatch, applyStats, type TrickEvent } from '../src/peel/tricks';
import { BotPilot } from '../src/peel/botPilot';
import { baseStats } from '../src/sim/ride';

const L = 0.45, C = Math.sqrt(L);
const field = new WaveField({ scale: L });
const NONE: BodyboardInput = { lean: 0, trim: 0, paddle: 0 };
/** Heading of the nose from shoreward toward +x, degrees. */
const heading = (b: Bodyboard) => { const F = qrot(b.q, [1, 0, 0]); return Math.atan2(F[0], F[2]) * 180 / Math.PI; };
const finite = (b: Bodyboard) => [...b.p, ...b.v, ...b.q].every(Number.isFinite);
const breakZ = (x: number, gain = 1) => field.breakLine(x, gain) + field.crest(x);
const turnTo = (b: Bodyboard, target: number, gain = .02) => {
  let e = target - heading(b); while (e > 180) e -= 360; while (e < -180) e += 360;
  return Math.max(-1, Math.min(1, -gain * e));
};
/** The second wave to arrive (the first may already be past the lineup at t = 0). */
function aWave(): Wave {
  const seen = new Map<number, Wave>();
  for (let t = 0; t < 200 && seen.size < 3; t += 3) for (const w of field.waves(t)) seen.set(w.id, w);
  return [...seen.values()].sort((a, b) => a.arrival - b.arrival)[1];
}

/** Flat water: far outside the break, where the swell is negligible. */
function flat(input: BodyboardInput, seconds: number): Bodyboard {
  const calm = field, b = new Bodyboard();
  b.reset({ x: 0, worldZ: -400 * L, angle: 0, speed: 0 }, calm, 0);
  for (let i = 1; i <= seconds * 180; i++) b.step(H, input, calm, i);
  return b;
}

/** Wait in the lineup 42 L outside the break line, then paddle (or not) for the wave. */
function takeOff(paddle: boolean): { caught: boolean; board: Bodyboard; tick: number } {
  const w = aWave(), x = 62 * L, z = breakZ(x, w.gain) - 42 * L, crestAt = field.passage(w, x, z);
  const b = new Bodyboard(); let tick = Math.round((crestAt - 4 * C - 1) / H), caught = false;
  b.reset({ x, worldZ: z, angle: 30, speed: 0 }, field, tick);
  for (let i = 0; i < (9 * C + 1) * 180 && !caught; i++) {
    const go = paddle && tick * H > crestAt - 4 * C;
    b.step(H, go ? { lean: turnTo(b, 30), trim: -.4, paddle: 1, kick: 1 } : NONE, field, ++tick);
    caught = b.ride.riding && b.ride.rideTime > .15;
  }
  return { caught, board: b, tick };
}

describe('bodyboard on flat water', () => {
  it('floats, paddles at about 1 m/s and kicks faster, with no NaN', () => {
    const rest = flat(NONE, 4), paddle = flat({ lean: 0, trim: 0, paddle: 1 }, 10), both = flat({ lean: 0, trim: 0, paddle: 1, kick: 1 }, 10);
    for (const b of [rest, paddle, both]) { expect(finite(b)).toBe(true); expect(b.status).toBe('active'); }
    expect(Math.hypot(rest.v[0], rest.v[2])).toBeLessThan(.1);
    expect(paddle.v[2]).toBeGreaterThan(.8); expect(paddle.v[2]).toBeLessThan(1.5);
    expect(both.v[2]).toBeGreaterThan(paddle.v[2] + .6); expect(both.v[2]).toBeLessThan(3);
  });

  it('lean turns the board toward the lowered rail', () => {
    // Short, so the slow-speed pivot has not carried the heading past half a turn.
    const right = flat({ lean: 1, trim: 0, paddle: 1, kick: 1 }, 0.8), left = flat({ lean: -1, trim: 0, paddle: 1, kick: 1 }, 0.8);
    // +x is the rider's left when facing shore: right rail down turns toward -x.
    expect(heading(right)).toBeLessThan(-25); expect(heading(left)).toBeGreaterThan(25);
    expect(right.status).toBe('active'); expect(left.status).toBe('active');
  });

  it('stall slows the board', () => {
    const free = flat({ lean: 0, trim: 0, paddle: 1, kick: 1 }, 8), held = flat({ lean: 0, trim: 0, paddle: 1, kick: 1, stall: 1 }, 8);
    expect(held.v[2]).toBeLessThan(free.v[2] * .85);
  });
});

describe('bodyboard catching a wave', () => {
  it('catches with paddling and kicking, and is left behind without', () => {
    const paddled = takeOff(true), idle = takeOff(false);
    expect(paddled.caught).toBe(true); expect(idle.caught).toBe(false);
    expect(finite(paddled.board) && finite(idle.board)).toBe(true);
    expect(idle.board.status).toBe('active');
  });

  it('rides the open face after the catch, and lean changes the heading on the wave', () => {
    const run = (lean: number) => {
      const { board: b, tick: t0, caught } = takeOff(true); let tick = t0;
      expect(caught).toBe(true);
      for (let i = 0; i < 1.2 * 180; i++) b.step(H, { lean, trim: 0, paddle: 0 }, field, ++tick);
      return b;
    };
    const into = run(-.6), away = run(.3);
    expect(finite(into) && finite(away)).toBe(true);
    expect(into.ride.riding).toBe(true);
    expect(into.ride.speed).toBeGreaterThan(.7 * field.speed());
    expect(Number.isFinite(into.ride.facePosition)).toBe(true);
    expect(Number.isFinite(into.ride.sectionDistance)).toBe(true);
    expect(heading(into) - heading(away)).toBeGreaterThan(10);
  });

  it('snapshot and restore reproduce the ride exactly', () => {
    const { board: a, tick: t0 } = takeOff(true), snap = a.snapshot(), b = new Bodyboard();
    b.reset({ x: 0, worldZ: 0, angle: 0, speed: 0 }, field, t0); b.restore(snap);
    const input: BodyboardInput = { lean: -.4, trim: .1, paddle: 0, kick: 1, stall: .3 };
    for (let i = 1; i <= 120; i++) { a.step(H, input, field, t0 + i); b.step(H, input, field, t0 + i); }
    expect(b.p).toEqual(a.p); expect(b.q).toEqual(a.q); expect(b.ride).toEqual(a.ride);
  });
});

describe('duck dive', () => {
  /** Paddle seaward into one broken wave; returns how far it carries the rider back toward shore. */
  function meetBore(dive: boolean): { lost: number; board: Bodyboard; dove: boolean } {
    const w = aWave(), x = 62 * L, z = breakZ(x, w.gain) + 45 * L, at = field.passage(w, x, z);
    const b = new Bodyboard(); let tick = Math.round((at - 5 * C) / H), zMin = Infinity, lost = 0, hold = 0, dove = false;
    b.reset({ x, worldZ: z, angle: 180, speed: 0 }, field, tick);
    for (let i = 0; i < 10 * C * 180; i++) {
      const t = tick * H, soon = field.passage(w, b.p[0], b.p[2]) - t;
      if (dive && !dove && soon < 2.4 * C && b.ride.diveReady >= 1) { hold = 3.2 * C; dove = true; }
      hold -= H;
      b.step(H, { lean: turnTo(b, 180, .03), trim: 0, paddle: 1, kick: 1, dive: hold > 0 ? 1 : 0 }, field, ++tick);
      zMin = Math.min(zMin, b.p[2]); lost = Math.max(lost, b.p[2] - zMin);
    }
    return { lost, board: b, dove };
  }

  it('cuts the distance lost to a bore by well over 60%', () => {
    const over = meetBore(false), under = meetBore(true);
    expect(under.dove).toBe(true);
    expect(finite(over.board) && finite(under.board)).toBe(true);
    expect(over.lost).toBeGreaterThan(2);
    expect(under.lost).toBeLessThan(.4 * over.lost);
    expect(under.board.status).toBe('active');
  });

  it('has a cooldown and cannot be held for ever', () => {
    const calm = field, b = new Bodyboard();
    b.reset({ x: 0, worldZ: -400 * L, angle: 0, speed: 0 }, calm, 0);
    let tick = 0, longest = 0, run = 0;
    for (let i = 0; i < 6 * 180; i++) { b.step(H, { lean: 0, trim: 0, paddle: 1, dive: 1 }, calm, ++tick); run = b.ride.diving ? run + H : 0; longest = Math.max(longest, run); }
    expect(longest).toBeGreaterThan(1); expect(longest).toBeLessThanOrEqual(b.tuning.diveMaxTime + .05);
    for (let i = 0; i < 20 && b.ride.diving; i++) b.step(H, NONE, calm, ++tick);
    for (let i = 0; i < 4; i++) b.step(H, NONE, calm, ++tick);
    expect(b.ride.diving).toBe(false); expect(b.ride.diveReady).toBeLessThan(1);
    expect(finite(b)).toBe(true);
  });
});

describe('assisted moves', () => {
  /** Catch the wave with the level-1 pilot, run down the line, then press Go once for a launch. */
  function launch(opts: { level?: 0 | 1; moves?: string[]; splitAt?: number } = {}): { events: TrickEvent[]; board: Bodyboard; rise: number } {
    const w = aWave(), x = 62 * L, z = breakZ(x, w.gain) - 42 * L, crestAt = field.passage(w, x, z);
    let b = new Bodyboard(), pilot = new Pilot(), watch = new TrickWatch();
    if (opts.moves) applyStats(b, pilot, baseStats(opts.moves as never));
    pilot.level = opts.level ?? 1;
    let tick = Math.round((crestAt - 5 * C) / H), rode = 0, rise = 0, pressAt = -1; const events: TrickEvent[] = [], out = { lean: 0, trim: 0, paddle: 0 };
    b.reset({ x, worldZ: z, angle: 20, speed: 0 }, field, tick);
    for (let i = 0; i < 16 * 180; i++) {
      if (i === opts.splitAt) {   // carry on in fresh objects from a snapshot
        const b2 = new Bodyboard(), p2 = new Pilot(), w2 = new TrickWatch();
        if (opts.moves) applyStats(b2, p2, baseStats(opts.moves as never));
        p2.level = pilot.level; b2.restore(JSON.parse(JSON.stringify(b.snapshot()))); p2.restore(JSON.parse(JSON.stringify(pilot.snapshot()))); w2.restore(JSON.parse(JSON.stringify(watch.snapshot())));
        b = b2; pilot = p2; watch = w2;
      }
      if (b.ride.riding) rode += H;
      const it = noIntent(); pilot.waveNear = true;
      // Go is held to catch the wave, let go, and pressed again once the board is running fast down the line.
      if (pressAt < 0 && rode > 2 && b.ride.alongSpeed > 7) pressAt = rode;
      it.go = rode < 1 || (pressAt >= 0 && rode < pressAt + .3);
      pilot.input(b, it, 1, out, H); b.step(H, out, field, ++tick);
      events.push(...watch.step(b, tick * H, 1, H)); rise = Math.max(rise, b.ride.airRise);
    }
    return { events, board: b, rise };
  }

  it('a Go press on the face launches an air the watcher sees and the rider lands', () => {
    const a = launch(), air = a.events.find(e => e.move === 'air');
    expect(finite(a.board)).toBe(true);
    expect(a.rise).toBeGreaterThan(.3);
    expect(air).toBeDefined(); expect(air!.landed).toBe(true); expect(air!.air!.rise).toBeGreaterThan(.3);
  });

  it('is deterministic and resumes from snapshots', () => {
    const a = launch(), b = launch({ splitAt: 900 });
    expect(JSON.stringify(b.events)).toBe(JSON.stringify(a.events));
    expect(b.board.p).toEqual(a.board.p);
  });

  it('a move the rider has not learned is neither started nor credited', () => {
    const a = launch({ moves: ['cutback', 'snap', 'tube'] });
    expect(a.events.some(e => e.move === 'air')).toBe(false);
    expect(a.rise).toBeLessThan(.3);
  });

  it('pivots on the spot when slow, with little forward creep', () => {
    const b = flat({ lean: 1, trim: 0, paddle: 0 }, 1);
    expect(Math.abs(heading(b))).toBeGreaterThan(70); expect(Math.hypot(b.p[0], b.p[2] + 400 * L)).toBeLessThan(.6);
  });

  it('gear and training change real parameters, and reset cleanly', () => {
    const b = new Bodyboard(), p = new Pilot(), base = b.tuning.popSpeed;
    applyStats(b, p, { ...baseStats(), pop: 1.3 }); expect(b.tuning.popSpeed).toBeGreaterThan(base * 1.2);
    applyStats(b, p, baseStats()); expect(b.tuning.popSpeed).toBeCloseTo(base, 9);
  });

  it('the bot only presses buttons and gets a ride', () => {
    const w = aWave(), x = 62 * L, z = breakZ(x, w.gain) - 42 * L, crestAt = field.passage(w, x, z);
    const b = new Bodyboard(), pilot = new Pilot(), bot = new BotPilot({ skill: .6, seed: 5 }), out = { lean: 0, trim: 0, paddle: 0 };
    let tick = Math.round((crestAt - 7 * C) / H), rode = 0;
    pilot.level = 1; b.reset({ x, worldZ: z, angle: 180, speed: 0 }, field, tick);
    for (let i = 0; i < 14 * 180; i++) { pilot.waveNear = true; pilot.input(b, bot.intent(b, field, tick * H, 1, H), 1, out, H); b.step(H, out, field, ++tick); if (b.ride.riding) rode += H; }
    expect(finite(b)).toBe(true); expect(rode).toBeGreaterThan(3);
  });
});

describe("the player's own hands", () => {
  /** Paddle into the wave holding forward, then ride with `it`. */
  const rideWith = (it: Partial<ReturnType<typeof noIntent>>, secs: number) => {
    const w = aWave(), side = 1 as const, S = new Session(field, ['me'], { side }, 0), me = S.surfer('me'), at = field.passage(w, me.board.p[0], me.board.p[2]);
    S.tick = Math.round((at - 4.5 * C) / H); let rode = 0; const inputs: BodyboardInput[] = [];
    for (let i = 0; i < 14 * 180 && rode < secs; i++) { const on = me.phase === 'riding'; if (on) rode += H; S.step({ me: { ...noIntent(), ...(on ? it : { go: true }) } }); if (on && rode > .5) inputs.push({ ...me.input }); if (rode > 0 && me.phase !== 'riding') break; }
    return { rode, inputs, me };
  };

  it('is what a rider has unless a driver takes over', () => { expect(new Pilot().level).toBe(0); });

  it('hands off on a wave: no lean, no push, no kick', () => {
    const { rode, inputs } = rideWith({}, 3); expect(rode).toBeGreaterThan(.6); expect(inputs.length).toBeGreaterThan(10);
    for (const i of inputs) for (const k of ['lean', 'paddle', 'kick', 'drive', 'station', 'climb', 'ease', 'pop', 'spin', 'roll', 'flip', 'stall', 'dive'] as const) expect(Math.abs(i[k] ?? 0)).toBe(0);
  });

  it('hands off in the line-up: the rider neither turns nor swims', () => {
    const S = new Session(field, ['me'], { side: 1 }, 0), me = S.surfer('me');
    for (let i = 0; i < 25 * 180; i++) { S.step({}); if (me.phase !== 'lineup' || me.board.ride.waveId !== null) continue; expect(Math.abs(me.input.lean)).toBe(0); expect(me.input.paddle).toBe(0); expect(me.input.kick).toBe(0); }
  });

  it('holding forward from the take-off rides the wave', () => { expect(rideWith({ sy: 1 }, 5).rode).toBeGreaterThan(4.9); });

  it('a held key eases off before the board points out to sea', () => {
    const { me } = rideWith({ sx: -1, sy: 1 }, 2.5); expect(Math.abs(heading(me.board))).toBeLessThan(125);
  });
});

describe('getting back up to the lip', () => {
  it('forward and toward the wave held together, as a keyboard sends them, reach the top from the bottom, and Roll there is an El Rollo', () => {
    const w = aWave(), S = new Session(field, ['me'], { side: 1 }, 0), me = S.surfer('me'), b = me.board, at = field.passage(w, b.p[0], b.p[2]), d = Math.SQRT1_2;
    S.tick = Math.round((at - 4.5 * C) / H); let up = 0, top = 0; const moves: string[] = [];
    for (let i = 0; i < 16 * 180 && up < 9; i++) { const on = me.phase === 'riding', it = noIntent(); if (on) up += H; if (!on && !up) it.go = true; else if (up < 2) it.sy = 1; else if (!top) { it.sx = -d; it.sy = d; if (b.ride.facePosition > .7) top = up; } else if (up - top < .12) it.roll = true; S.step({ me: it }); for (const e of S.drain()) if (e.kind === 'trick') moves.push(e.e.move); if (up && !on) break; }
    expect(top).toBeGreaterThan(0); expect(top - 2).toBeLessThan(3); expect(moves).toContain('rollo');
  });
});

describe('which way a roll goes', () => {
  // In the air, a quarter of the way round, the deck faces the beach (+z) whichever way the wave breaks and whichever way the board points along it.
  for (const side of [1, -1] as const) for (const back of [false, true]) it(`over toward the beach: wave ${side > 0 ? 'left' : 'right'}, board ${back ? 'back at the curl' : 'down the line'}`, () => {
    const b = new Bodyboard(), pilot = new Pilot(), w = aWave(), t = Math.round((field.passage(w, 40, 0) + 20 * C) / H);
    b.reset({ x: 40, worldZ: 0, angle: side * (back ? -80 : 80), speed: 0 }, field, t); b.p[1] += 6; b.v = [0, 3, 0];
    let deck: number | null = null; for (let i = 0; i < 200 && deck === null; i++) { const it = noIntent(); it.roll = i > 40 && i < 60; b.step(H, pilot.input(b, it, side), field, t + i); if (b.ride.airborne && Math.abs(b.ride.airRotation.roll) > 1.5) deck = qrot(b.q, [0, 1, 0])[2]; }
    expect(deck).not.toBeNull(); expect(deck!).toBeGreaterThan(0.5);
  });
});
