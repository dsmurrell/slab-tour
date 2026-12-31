// Every break at every swell size, played through the real session as a person would: paddle a beat after the prompt shows, then try one thing.
//   sh tools/ts.sh tools/matrix.ts [spots,comma|all] [sizes,comma] [plans,comma|all] [n] [trace]
// Prints one line per break, size and plan: waves caught, mean ride, how many did the move and landed it, barrel time, and how rides ended.
import { Session, DT } from '../src/peel/session';
import { noIntent, type Intent } from '../src/peel/pilot';
import { SPOT_IDS } from '../src/peel/spots';
import { spotSurf } from '../src/sim/surfSetup';
import { applyStats } from '../src/peel/tricks';
import { baseStats } from '../src/sim/ride';
import type { Bodyboard } from '../src/peel/bodyboard';
const a = process.argv.slice(2), spots = !a[0] || a[0] === 'all' ? [...SPOT_IDS] : a[0].split(','), sizes = (a[1] ?? '1,1.5,2').split(',').map(Number), N = +(a[3] ?? 10), trace = +(a[4] ?? 0);
/** Seconds of riding watched: a move is over well before a whole ride is. */ const CAP = (plan: string) => +(process.env.CAP ?? (plan === 'cruise' || plan === 'weave' || plan === 'person' || plan.startsWith('hold') || plan === 'high' || plan === 'low' || plan === 'tube' ? 14 : 7.5));
type Mem = Record<string, number>;
/** What the player does once up: `t` seconds riding, sx > 0 = toward the open face's far side is mirrored for rights. */
type Plan = (t: number, b: Bodyboard, m: Mem) => Partial<Intent>;
const tap = (t: number, at: number, len = 0.14) => t >= at && t < at + len;
// Nothing rides for the player: steer up the face by hand from 1.5 s, press at the top, then press in the air roughly 0.1 s after leaving the lip.
const launch = (press: Partial<Intent> = { go: true }, air: (ta: number) => Partial<Intent> = () => ({})): Plan => (t, b, m) => {
  const r = b.ride; if (t > 1.5 && m.go === undefined && r.facePosition > 0.62) m.go = t; if (r.airborne && r.airTime > 0.05 && m.air === undefined && m.go !== undefined) m.air = t;
  return { sy: 1, sx: t > 1.5 && m.go === undefined ? -1 : 0, ...(m.go !== undefined && tap(t, m.go) ? press : {}), ...(m.air !== undefined ? air(t - m.air) : {}) };
};
const PLANS: Record<string, { move?: string; f: Plan }> = {
  // Forward held, whole keys tapped to keep a height on the face; looks four times a second and acts on what it saw last time.
  person: { f: (t, b, m) => { const f = b.ride.facePosition; if (t >= (m.n ?? 0)) { m.n = t + 0.24; m.k = m.q ?? 0; const d = f - (m.f ?? f); m.f = f; const e = +(process.env.WANT ?? 0.4) - f - d * +(process.env.KD ?? 3); m.q = e > 0.1 ? -1 : e < -0.1 ? 1 : 0; } return { sx: m.k, sy: 1 }; } },
  // A person steering by eye: whole keys only, looks every 0.2 s, aims for a height on the face.
  cruise: { f: () => ({}) },
  weave: { f: t => ({ sx: Math.sin(t * 1.6) > 0 ? -1 : 0.7 }) },
  holdup: { f: () => ({ sy: 1 }) }, holdback: { f: () => ({ sy: -1 }) }, high: { f: () => ({ sx: -1, sy: 1 }) }, low: { f: () => ({ sx: 1, sy: 1 }) },
  tube: { move: 'tube', f: (t, b, m) => { const r = b.ride; const st = t > 1 && (m.in ?? 0) < 2; if (r.inBarrel) m.in = (m.in ?? 0) + DT; return { sy: st ? 0 : 1, stall: st }; } },
  cutback: { move: 'cutback', f: t => ({ sy: 1, sx: t > 2 && t < 3.1 ? 1 : t > 3.1 && t < 3.9 ? -1 : 0 }) },
  snap: { move: 'snap', f: (t, b, m) => { if (t > 1.5 && b.ride.facePosition > 0.6) m.off ??= t; return { sy: 1, sx: t < 1.5 ? 0 : m.off === undefined ? -1 : t < m.off + 0.8 ? 1 : 0 }; } },
  spin: { move: 'spin', f: t => ({ sy: 1, spin: tap(t, 2) }) },
  rspin: { move: 'rspin', f: t => ({ sy: 1, spin: tap(t, 2.1), sx: t > 2 && t < 2.4 ? 1 : 0 }) },
  air: { move: 'air', f: launch() },
  rollo: { move: 'rollo', f: launch({ roll: true }) },
  invert: { move: 'invert', f: launch({ go: true }, u => ({ stall: u < 0.35 })) },
  airfwd: { move: 'airfwd', f: launch({ go: true }, u => ({ spin: tap(u, 0.03) })) },
  airrev: { move: 'airrev', f: launch({ go: true }, u => ({ spin: tap(u, 0.05), sx: u < 0.3 ? 1 : 0 })) },
  ars: { move: 'ars', f: launch({ roll: true }, u => ({ spin: tap(u, 0.03) })) },
  backflip: { move: 'backflip', f: launch({ flip: true }) },
  drollo: { move: 'drollo', f: launch({ roll: true }, u => ({ roll: tap(u, 0.05) })) },
  air720: { move: 'air720', f: launch({ go: true }, u => ({ spin: tap(u, 0.03, 0.1) || tap(u, 0.2, 0.1) })) },
};
const plans = !a[2] || a[2] === 'all' ? Object.keys(PLANS) : a[2].split(',');
/** The moment each wave was caught, so that every plan starts from the same take-off without paddling for it again. */
const takeoffs = new Map<string, { tick: number; b: any; p: any; w: any; ride: any; f: any }>();
for (const id of spots) for (const size of sizes) for (const pn of plans) {
  const surf = spotSurf(id, 5, size); surf.lineup.x += surf.side * +(process.env.LX ?? 0) * surf.field.scale; surf.lineup.off += +(process.env.LZ ?? 0) * surf.field.scale; const plan = PLANS[pn], c = Math.sqrt(surf.field.scale); let seed = 99; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const waves: { id: number; arrival: number }[] = [], ids = new Set<number>(); for (let t = 0; waves.length < N + 1 && t < 4000; t += 3) for (const w of surf.field.waves(t)) if (!ids.has(w.id)) { ids.add(w.id); waves.push(w); } waves.sort((p, q) => p.arrival - q.arrival);
  let caught = 0, ride = 0, done = 0, landed = 0, barrel = 0, inb = 0, rise = 0, risen = 0, qual = 0; const ends: Record<string, number> = {}, seen: Record<string, number> = {}, face: number[] = [];
  for (let i = 1; i <= N; i++) {
    const w = waves[i] ?? waves[waves.length - 1], probe = new Session(surf.field, ['x'], { side: surf.side, lineup: surf.lineup }, 0), p = probe.surfer('x').board.p, at = surf.field.passage(w as never, p[0], p[2]);
    const S = new Session(surf.field, ['me'], { side: surf.side, lineup: surf.lineup, returnMode: 'ski' }, Math.max(0, Math.round((at - 5.4 * c - 1.5) / DT))), me = S.surfer('me'), b = me.board, m: Mem = {}; applyStats(b, me.pilot, baseStats()); me.pilot.moves = null; me.watch.moves = null; Object.assign(me.pilot.tune, JSON.parse(process.env.TUNE ?? '{}'));
    const key = `${id}:${size}:${i}`, kept = takeoffs.get(key); if (kept) { S.tick = kept.tick; b.restore(kept.b); me.pilot.restore(kept.p); me.watch.restore(kept.w); Object.assign(me, structuredClone(kept.f)); me.phase = 'riding'; me.ride = { ...kept.ride }; }
    // The player has taken the hint and moved to where this wave peaks (STAY=1: only every other time).
    if (!kept && (i % 2 || !process.env.STAY)) { const [sx, sz] = S.spot(0), off = S.peakOffset(w as never); if (off) b.reset({ x: sx + off, worldZ: sz, angle: S.waitAngle, speed: 0 }, surf.field, S.tick); }
    const react = 0.25 + rnd() * 1.1; let up = -1, t0 = -1, over = false, end = 'missed'; const start = kept ? S.t - 5.4 * c : S.t; const ev: { move: string; landed: boolean; air?: { rise: number }; quality: number }[] = [];
    while (!over && S.t - start < 5.4 * c + 12 && (t0 < 0 || S.t - t0 < CAP(pn))) {
      let it: Intent = noIntent(); const paddle = me.phase === 'lineup' && me.eta < 5.4 * c && me.eta > 0.3 || me.phase === 'lineup' && up > 0; if (paddle && up < 0) up = S.t;
      if (me.phase === 'riding') { if (t0 < 0) { t0 = S.t; if (!kept) takeoffs.set(key, { tick: S.tick, b: b.snapshot(), p: me.pilot.snapshot(), w: me.watch.snapshot(), ride: { ...me.ride }, f: { phaseTime: me.phaseTime, x0: me.x0, sinceGo: me.sinceGo, eta: me.eta, watchOn: me.watchOn } }); } it = { ...it, ...plan.f(S.t - t0, b, m) }; { const d = Math.hypot(it.sx, it.sy); if (d > 1) { it.sx /= d; it.sy /= d; } } it.sx *= surf.side; if (Number.isFinite(b.ride.facePosition)) face.push(b.ride.facePosition); } else if (up > 0 && S.t - up > react) it.go = true;
      S.step({ me: it });
      if (trace && S.tick % trace === 0 && (t0 >= 0 || trace < 0)) { const r = b.ride; console.log(`t=${(S.t - t0).toFixed(2)} ${me.phase} ${me.pilot.mode} face ${r.facePosition.toFixed(2)} sec ${r.sectionDistance.toFixed(1)} curl ${r.curl.toFixed(2)} col ${r.collapse.toFixed(2)} v ${b.v.map(v => v.toFixed(1)).join(',')} y ${b.p[1].toFixed(2)} drift ${r.drift.toFixed(1)} lean ${b.controls.lean.toFixed(2)}${r.airborne ? ' AIR ' + r.airRise.toFixed(2) + ' ' + [r.airRotation.roll, r.airRotation.yaw, r.airRotation.pitch].map(v => (v * 57.3).toFixed(0)).join('/') : ''}${r.inBarrel ? ' BARREL' : ''}${r.inFoam ? ' FOAM' : ''}${r.popping > 0 ? ' POP' : ''}`); }
      for (const e of S.drain()) { if (e.kind === 'trick') ev.push(e.e); if (e.kind === 'end') { caught++; ride += e.ride.time; barrel += e.ride.barrel; if (e.ride.barrel > 0.5) inb++; end = e.ride.why || 'end'; over = true; } else if (e.kind === 'wipeout' && t0 < 0) { end = 'wiped early: ' + e.why; over = true; } else if (e.kind === 'miss' && t0 < 0) { over = true; } }
      if (end === 'missed' && trace === 1) console.log('MISS', i, 'peak off', S.peakOffset(w as never).toFixed(1), 'x', (b.p[0]).toFixed(1), 'up', up.toFixed(1)); if (over) for (let k = 0; k < 200; k++) { S.step({ me: noIntent() }); for (const e of S.drain()) if (e.kind === 'trick') ev.push(e.e); }
    }
    if (!over && t0 >= 0) { caught++; ride += S.t - t0; barrel += me.ride?.barrel ?? 0; if ((me.ride?.barrel ?? 0) > 0.5) inb++; end = 'still riding'; } ends[end] = (ends[end] ?? 0) + 1;
    for (const e of ev) seen[e.move + (e.landed ? '' : '!')] = (seen[e.move + (e.landed ? '' : '!')] ?? 0) + 1;
    const hit = ev.filter(e => e.move === plan.move); if (hit.length) done++; if (hit.some(e => e.landed)) { landed++; qual += hit.find(e => e.landed)!.quality; } const ar = ev.filter(e => e.air); if (ar.length) { rise += Math.max(...ar.map(e => e.air!.rise)); risen++; }
  }
  console.log(`${id.padEnd(8)} x${size} ${pn.padEnd(8)} caught ${String(caught).padStart(2)}/${N} ride ${(ride / Math.max(1, caught)).toFixed(1).padStart(4)}s ${plan.move ? `did ${String(done).padStart(2)} landed ${String(landed).padStart(2)} q ${(qual / Math.max(1, landed)).toFixed(2)} ` : ''}${risen ? `rise ${(rise / risen).toFixed(2)} ` : ''}barrel ${inb}/${caught} ${(barrel / Math.max(1, caught)).toFixed(1)}s face ${(face.reduce((x, y) => x + y, 0) / Math.max(1, face.length)).toFixed(2)} ${JSON.stringify(ends)} ${JSON.stringify(seen)}`);
}
