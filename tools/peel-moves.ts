// Phase-2 lab: the assisted pilot, lip hits, every move, barrels, rider stats, pivot take-off and the bot.
//   sh tools/ts.sh tools/peel-moves.ts <scenario|all> [L ...] [key=value ...]
// <L> is a spot id (home sintra itacoa wedge arica fronton chopes pipe) or a number: the stock wave at that Froude scale.
// Scripts are written for a left (open face toward +x); stick x is mirrored on a right.
// Scenarios: hit moves barrel stats pivot bot trace. Options: n=, t.<tuning>=, a.<assist tuning>=, level=, trace=<every n ticks>.
// Everything is driven through Intent -> Pilot -> Bodyboard, and judged by TrickWatch, as the game does.
import { Bodyboard, type BodyboardTuning } from '../src/peel/bodyboard';
import { WaveField, type Wave } from '../src/peel/wave';
import { Pilot, noIntent, headingDeg, type Intent, type AssistTuning } from '../src/peel/pilot';
import { TrickWatch, applyStats, type TrickEvent, type RideFacts } from '../src/peel/tricks';
import { BotPilot } from '../src/peel/botPilot';
import { MOVES, type MoveId } from '../src/sim/moves';
import { baseStats } from '../src/sim/ride';
import { spotField, spotLineup, PEEL_SPOTS, SPOT_IDS, type SpotId } from '../src/peel/spots';

const H = 1 / 180;
const args = process.argv.slice(2), scenario = args[0] || 'all';
/** Where: spot ids, or numbers for the stock wave at that Froude scale. */
type Where = SpotId | number;
const places = args.slice(1).filter(a => !a.includes('=')).map(a => (SPOT_IDS as readonly string[]).includes(a) ? a as SpotId : Number(a)).filter(a => typeof a === 'string' || a > 0), SCALES: Where[] = places.length ? places : ['home', 'sintra', 'arica', 'chopes', 'pipe'];
const opts: Record<string, number> = Object.fromEntries(args.filter(a => a.includes('=')).map(a => { const [k, v] = a.split('='); return [k, Number(v)]; }));
const opt = (k: string, d: number) => (k in opts ? opts[k] : d);
if (!('near' in opts)) opts.near = 7;
const tuning: Partial<BodyboardTuning> = {}, assist: Partial<AssistTuning> = {};
const boardO: Record<string, number> = {}; for (const k in opts) if (k.startsWith('b.')) boardO[k.slice(2)] = opts[k];
for (const k in opts) { if (k.startsWith('t.')) (tuning as Record<string, number>)[k.slice(2)] = opts[k]; if (k.startsWith('a.')) (assist as Record<string, number>)[k.slice(2)] = opts[k]; }
const f = (v: number, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : String(v));
const mean = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
const pct = (n: number, d: number) => (d ? Math.round(100 * n / d) + '%' : '-');

function waveList(field: WaveField, count: number): Wave[] {
  const seen = new Map<number, Wave>(), c = Math.sqrt(field.scale);
  for (let t = 0; seen.size < count + 1 && t < 6000; t += 5 * c) for (const w of field.waves(t)) if (!seen.has(w.id)) seen.set(w.id, w);
  return [...seen.values()].sort((a, b) => a.arrival - b.arrival).slice(1, count + 1);
}
const fields = new Map<Where, WaveField>();
const fieldOf = (L: Where) => { let fl = fields.get(L); if (!fl) fields.set(L, fl = typeof L === 'number' ? new WaveField({ scale: L }) : spotField(L, opt('seed', 1))); return fl; };

/** What a scripted player does once riding: `tr` seconds since the catch. Presses are made by returning true for a moment. */
type Script = (tr: number, b: Bodyboard, mem: Record<string, number>, pilot: Pilot) => Partial<Intent>;
interface Run { caught: boolean; ride: number; end: string; events: TrickEvent[]; facts: RideFacts; mem: Record<string, number>; board: Bodyboard }
interface Setup { x?: number; off?: number; lead?: number; angle?: number; level?: 0 | 1; maxRide?: number; prepare?: (b: Bodyboard, p: Pilot, w: TrickWatch) => void; bot?: BotPilot; trace?: number }

function run(where: Where, w: Wave, script: Script, set: Setup = {}): Run {
  const field = fieldOf(where), L = field.scale, c = Math.sqrt(L), side = field.peelSign as 1 | -1;
  // Stock wave: the phase-1 take-off spot. Spots: their lineup, moved about inside the take-off zone by the same offsets.
  let x = (set.x ?? 62) * L, z = field.breakZ(x, w) + (set.off ?? -42) * L, angle = set.angle ?? 30;
  if (typeof where !== 'number') {
    const sp = PEEL_SPOTS[where], lu = spotLineup(where, field, w), u = ((set.x ?? 62) - 62) / 8, v = ((set.off ?? -42) + 42) / 10;
    x = Math.max(sp.takeoff.x0, Math.min(sp.takeoff.x1, lu.x + u * 0.25 * (sp.takeoff.x1 - sp.takeoff.x0)));
    z = field.breakZ(x, w) + Math.max(sp.takeoff.z0, Math.min(sp.takeoff.z1, sp.lineup.z + v * 0.25 * (sp.takeoff.z1 - sp.takeoff.z0)));
    angle = set.angle === 180 ? 180 : lu.heading * 180 / Math.PI;
  }
  const crestAt = field.passage(w, x, z), lead = (set.lead ?? 4) * c;
  const b = new Bodyboard(boardO, {}, tuning), pilot = new Pilot(), watch = new TrickWatch(), it = noIntent(), mem: Record<string, number> = {};
  pilot.level = set.level ?? (opt('level', 1) as 0 | 1); set.prepare?.(b, pilot, watch); Object.assign(pilot.tune, assist);
  let tick = Math.max(0, Math.round((crestAt - lead - 1) / H)), got = false, tGot = 0, lost = 0, end = 'time', ride = 0;
  b.reset({ x, worldZ: z, angle, speed: 0 }, field, tick);
  const max = (lead + 1 + 5 * c + (set.maxRide ?? 22)) * 180, every = set.trace ?? opt('trace', 0);
  let last: unknown = null;
  for (let i = 0; i < max; i++) {
    const t = tick * H; pilot.waveNear = true;
    if (set.bot) Object.assign(it, set.bot.intent(b, field, t, side));
    else if (!got) { Object.assign(it, noIntent()); it.go = t > crestAt - lead; }
    else { Object.assign(it, noIntent(), script(t - tGot, b, mem, pilot)); it.sx *= side; }
    tick++; b.step(H, pilot.input(b, it, side), field, tick); watch.step(b, tick * H, side);
    const r = b.ride;
    if (every && i % every === 0 && (got || set.bot)) console.log(`   t=${f(t - tGot)} ${pilot.mode.padEnd(5)} zc=${f(b.p[2] - (field.crest(b.p[0]) + field.speed() * (t - w.arrival)), 1)} d=${f(b.contactDistance, 1)} q=${f(b.surfaceQ, 1)} face=${f(r.facePosition)} sec=${f(r.sectionDistance, 1)} cu=${f(r.curl)} y=${f(b.p[1])} v=${f(b.v[0], 1)},${f(b.v[1], 1)},${f(b.v[2], 1)} hd=${f(headingDeg(b), 0)} psi=${f(Math.atan2(b.v[0] * side, b.v[2]) * 57.3, 0)} roll=${f(b.roll)} wet=${f(b.wet)} ${r.riding ? 'RIDE' : ''}${r.airborne ? ' AIR rise ' + f(r.airRise) + ' rot ' + [r.airRotation.roll, r.airRotation.yaw, r.airRotation.pitch].map(v => f(v * 57.3, 0)).join('/') : ''}${r.inBarrel ? ' BARREL' : ''}${r.inFoam ? ' FOAM' : ''}${r.popping > 0 ? ' POP' : ''} ${b.status === 'active' ? '' : b.failure}`);
    if (!got && r.riding && r.rideTime > 0.15) { got = true; tGot = t; }
    if (b.status !== 'active') { end = 'wipe: ' + (b.failure || b.status); if (!b.failure && opt('why', 0)) console.log('   ', b.status, 't', f(t - tGot), 'v', b.v.map(v => f(v, 1)).join(','), 'omega', b.omega.map(v => f(v, 1)).join(','), 'p', b.p.map(v => f(v, 1)).join(','), pilot.mode, JSON.stringify(r.airRotation), 'last', JSON.stringify(last)); break; }
    last = { v: b.v.map(v => +v.toFixed(1)), w: b.omega.map(v => +v.toFixed(1)), wet: +b.wet.toFixed(2), air: r.airborne, pop: r.popping, rel: +b.release.toFixed(2), in: [it.spin, it.roll, it.flip, it.stall, it.go] };
    if (got) { ride = t - tGot; lost = r.riding ? 0 : lost + H; if (lost > 1.5) { end = r.inFoam ? 'foam' : r.waveId === null ? 'wave gone' : 'off the back'; break; } }
    else if (t > crestAt + 5 * c) { end = 'missed'; break; }
  }
  // Let pending landings resolve.
  for (let i = 0; i < 200; i++) { tick++; b.step(H, pilot.input(b, noIntent(), side), field, tick); watch.step(b, tick * H, side); }
  return { caught: got, ride, end, events: watch.events, facts: watch.facts, mem, board: b };
}
/** A button press lasting `len` seconds starting at `at` (script time). */
const press = (tr: number, at: number, len = 0.12) => tr >= at && tr < at + len;
const ends = (rows: Run[]) => { const e: Record<string, number> = {}; for (const r of rows) e[r.end] = (e[r.end] ?? 0) + 1; return JSON.stringify(e); };

// ---------------------------------------------------------------------------
// Scripts
// ---------------------------------------------------------------------------
/** Launch: on the open shoulder at a fixed time, or timed for the pitching section (stall until the curl is close, then go). */
function launch(timed: boolean, extra: (ta: number, b: Bodyboard) => Partial<Intent> = () => ({})): Script {
  return (tr, b, mem) => {
    const r = b.ride, c = Math.sqrt(b.scale), near = opt('near', 2.5) * b.scale / 0.45;
    if (mem.go === undefined) {
      if (timed ? tr > 1.2 * c && r.sectionDistance < near : tr > opt('when', 2.5) * c) { mem.go = tr; mem.sec = r.sectionDistance; mem.curl = r.curl; }
      else return { stall: timed && r.sectionDistance > near + opt('stallGap', 8) * b.scale / 0.45, sx: -opt('high', 0) };
    }
    if (r.airborne && mem.air === undefined) mem.air = tr;
    if (r.airborne && mem.down === undefined) { mem.rise = Math.max(mem.rise ?? 0, r.airRise); mem.time = r.airTime; }
    if (mem.air !== undefined && mem.down === undefined && !r.airborne && tr - mem.air > 0.1) { mem.down = tr; mem.after = 0; }
    if (mem.down !== undefined && r.riding && b.status === 'active') mem.after += H;
    const ta = tr - mem.go;
    return { go: press(ta, 0), ...extra(ta, b) };
  };
}
/** Button presses as a player makes them: one as the board leaves the lip, another a moment later. */
const first = (b: Bodyboard) => b.ride.airborne && b.ride.airTime < 0.07, second = (b: Bodyboard) => b.ride.airborne && b.ride.airTime > 0.12 && b.ride.airTime < 0.19;
const MOVE_SCRIPTS: Partial<Record<MoveId, { script: Script; how: string; assist: string }>> = {
  cutback: { how: 'stick fully away from the wave, let go', assist: 'carve to a heading, face hold', script: tr => ({ sx: tr > 2.5 && tr < 2.5 + opt('cutA', 1.1) ? 1 : 0 }) },
  snap: { how: 'stick fully into the wave', assist: 'auto turn off the top', script: tr => ({ sx: tr > 2 && tr < 3.4 ? -1 : 0 }) },
  spin: { how: 'Spin on the face', assist: 'spin torque, rails let go, stop after 360', script: tr => ({ spin: press(tr, 2.2) }) },
  rspin: { how: 'stick toward the curl + Spin', assist: 'as spin', script: tr => ({ spin: press(tr, 2.2), sx: tr > 2.1 && tr < 2.5 ? 1 : 0 }) },
  air: { how: 'Go on the face', assist: 'climb, pop, yaw to travel', script: launch(true) },
  rollo: { how: 'Go, then Roll', assist: 'pop + roll torque', script: launch(true, (_ta, b) => ({ roll: first(b) })) },
  invert: { how: 'Go, hold Stall in the air', assist: 'pop + roll torque', script: launch(true, (ta, b) => ({ stall: b.ride.airborne && b.ride.airTime < opt('invHold', 0.3) })) },
  airfwd: { how: 'Go, then Spin', assist: 'pop + yaw torque', script: launch(true, (_ta, b) => ({ spin: first(b) })) },
  airrev: { how: 'Go, stick toward the curl + Spin', assist: 'pop + yaw torque', script: launch(true, (_ta, b) => ({ spin: first(b), sx: b.ride.popping > 0 || b.ride.airborne && b.ride.airTime < 0.3 ? 1 : 0 })) },
  ars: { how: 'Go, Roll then Spin', assist: 'pop + roll and yaw torque', script: launch(true, (_ta, b) => ({ roll: first(b), spin: second(b) })) },
  backflip: { how: 'Go, then Flip', assist: 'pop + pitch torque', script: launch(true, (_ta, b) => ({ flip: first(b) })) },
  drollo: { how: 'Go, Roll twice', assist: 'pop + roll torque', script: launch(true, (_ta, b) => ({ roll: first(b) || second(b) })) },
  air720: { how: 'Go, Spin twice', assist: 'pop + yaw torque', script: launch(true, (_ta, b) => ({ spin: first(b) || second(b) })) },
};
/** Stall when the lip starts to throw ahead, let go once inside. */
const barrelScript: Script = (tr, b, mem) => {
  const r = b.ride, c = Math.sqrt(b.scale), k = b.scale / 0.45;
  if (r.inBarrel) mem.in = (mem.in ?? 0) + H;
  if (mem.in !== undefined && !r.inBarrel && r.riding && r.sectionDistance > 0) mem.out = (mem.out ?? 0) + H;
  const deep = opt('deep', -1.8) * k;
  return { stall: tr > 1.5 * c && r.sectionDistance > deep && (mem.in ?? 0) < opt('tubeTime', 1.4) * c };
};

// ---------------------------------------------------------------------------
// Scenarios
// ---------------------------------------------------------------------------
function hit(L: Where): void {
  const n = opt('n', 12), waves = waveList(fieldOf(L), n);
  for (const timed of [true, false]) {
    const rows = waves.map((w, i) => run(L, w, launch(timed), { x: 58 + (i % 5) * 2 })).filter(r => r.caught);
    const flew = rows.filter(r => r.mem.air !== undefined), airs = rows.flatMap(r => r.events.filter(e => e.air));
    const back = rows.filter(r => r.mem.air !== undefined && r.events.some(e => e.air && e.landed)), on = flew.filter(r => (r.mem.after ?? 0) >= 2 * Math.sqrt(fieldOf(L).scale));
    console.log(`  ${timed ? 'timed for the pitching section' : 'on the open shoulder         '}: launched ${flew.length}/${rows.length}; rise mean ${f(mean(flew.map(r => r.mem.rise)))} m (min ${f(Math.min(...flew.map(r => r.mem.rise)))}, max ${f(Math.max(...flew.map(r => r.mem.rise)))}); air time ${f(mean(flew.map(r => r.mem.time)))} s; section at launch ${f(mean(flew.map(r => r.mem.sec)), 1)} m, curl ${f(mean(flew.map(r => r.mem.curl)))}`);
    console.log(`      landed (watcher) ${back.length}/${flew.length} (${pct(back.length, flew.length)}); rode on >= 2*sqrt(L) s after touchdown ${on.length}/${flew.length} (${pct(on.length, flew.length)}); mean quality ${f(mean(airs.map(e => e.quality)))}; ends ${ends(rows)}`);
  }
}
function moves(L: Where): void {
  const n = opt('n', 12), waves = waveList(fieldOf(L), n);
  for (const id of Object.keys(MOVE_SCRIPTS) as MoveId[]) {
    if (opts.only !== undefined && Object.keys(MOVE_SCRIPTS).indexOf(id) !== opts.only) continue;
    const m = MOVE_SCRIPTS[id]!, rows = waves.map((w, i) => run(L, w, m.script, { x: 58 + (i % 5) * 2, maxRide: 9 })).filter(r => r.caught);
    const done = rows.map(r => r.events.find(e => e.move === id)), ok = done.filter(e => e && e.landed) as TrickEvent[], credited = done.filter(Boolean) as TrickEvent[];
    const seen: Record<string, number> = {}; for (const r of rows) for (const e of r.events) seen[e.move + (e.landed ? '' : '!')] = (seen[e.move + (e.landed ? '' : '!')] ?? 0) + 1;
    console.log(`  ${MOVES[id].name.padEnd(13)} ${m.how.padEnd(38)} done ${credited.length}/${rows.length}, landed ${ok.length}/${rows.length} (${pct(ok.length, rows.length)}), quality ${f(mean(ok.map(e => e.quality)))}${ok[0]?.air ? `, rise ${f(mean(ok.map(e => e.air!.rise)))} m` : ''}   seen ${JSON.stringify(seen)}`);
  }
}
function barrel(L: Where): void {
  const n = opt('n', 12), waves = waveList(fieldOf(L), n), c = Math.sqrt(fieldOf(L).scale);
  const rows = waves.map((w, i) => run(L, w, barrelScript, { x: 58 + (i % 5) * 2, maxRide: 14 })).filter(r => r.caught);
  const got = rows.filter(r => (r.mem.in ?? 0) >= 1), out = rows.filter(r => (r.mem.in ?? 0) >= 0.5 * c && (r.mem.out ?? 0) > 0.8 * c);
  const tubes = rows.flatMap(r => r.events.filter(e => e.move === 'tube'));
  console.log(`  stall when the lip throws: barrel >= 1 s on ${got.length}/${rows.length} (${pct(got.length, rows.length)}), mean ${f(mean(rows.map(r => r.mem.in ?? 0)))} s; came out onto the open face ${out.length}/${rows.length} (${pct(out.length, rows.length)}); tube events ${tubes.length}, landed ${tubes.filter(e => e.landed).length}, quality ${f(mean(tubes.map(e => e.quality)))}; ends ${ends(rows)}`);
}
function stats(L: Where): void {
  const only = process.argv.find(a => a.startsWith('stat='))?.slice(5);
  const n = opt('n', 12), waves = waveList(fieldOf(L), n);
  for (const v of [0.85, 1, 1.3]) {
    const prep = (b: Bodyboard, p: Pilot) => applyStats(b, p, { ...baseStats(), ...(only ? { [only]: v } : { speed: v, turn: v, pop: v, hold: v, balance: v }) });
    const line = waves.map((w, i) => run(L, w, () => ({}), { x: 58 + (i % 5) * 2, prepare: prep })).filter(r => r.caught);
    const airs = waves.map((w, i) => run(L, w, launch(true), { x: 58 + (i % 5) * 2, prepare: prep })).filter(r => r.caught && r.mem.air !== undefined);
    const landed = airs.filter(r => r.events.some(e => e.air && e.landed));
    const rollo = waves.map((w, i) => run(L, w, MOVE_SCRIPTS.rollo!.script, { x: 58 + (i % 5) * 2, prepare: prep })).filter(r => r.caught);
    console.log(`  stats ${f(v)}: ride speed ${f(mean(line.map(r => r.facts.meanSpeed)))} m/s (max ${f(mean(line.map(r => r.facts.maxSpeed)))}), ride ${f(mean(line.map(r => r.ride)), 1)} s; air rise ${f(mean(airs.map(r => r.mem.rise)))} m, landed ${landed.length}/${airs.length} (${pct(landed.length, airs.length)}); rollo landed ${rollo.filter(r => r.events.some(e => e.move === 'rollo' && e.landed)).length}/${rollo.length}`);
  }
}
/** From facing out to sea: how late can Go be pressed and the wave still be caught? */
function pivot(L: Where): void {
  const n = opt('n', 12), waves = waveList(fieldOf(L), n), c = Math.sqrt(fieldOf(L).scale);
  for (const lead of [2.5, 3.5, 4.5, 5.5, 6.5, 8]) {
    const rows = waves.map((w, i) => run(L, w, () => ({}), { x: 50 + (i % 5) * 6, off: -50 + (i % 3) * 10, lead, angle: 180, maxRide: 3 }));
    console.log(`  Go held from ${f(lead, 1)} * sqrt(L) = ${f(lead * c, 1)} s before the crest, facing seaward: caught ${rows.filter(r => r.caught).length}/${rows.length}  ${ends(rows)}`);
  }
}
function bot(L: Where): void {
  const n = opt('n', 12), waves = waveList(fieldOf(L), n);
  for (const skill of [0.3, 0.6, 0.9]) {
    const rows = waves.map((w, i) => { const bp = new BotPilot({ skill, seed: 77 + i * 13 }); return run(L, w, () => ({}), { x: 52 + (i % 5) * 4, off: -42 + (i % 3) * 6, angle: 180, lead: 7, bot: bp, maxRide: 30 }); });
    const got = rows.filter(r => r.caught), ev = got.flatMap(r => r.events), landed = ev.filter(e => e.landed), names: Record<string, number> = {};
    for (const e of landed) names[e.move] = (names[e.move] ?? 0) + 1;
    console.log(`  bot skill ${f(skill, 1)}: caught ${got.length}/${rows.length}; ride ${f(mean(got.map(r => r.ride)), 1)} s; moves landed per wave ${f(landed.length / Math.max(1, got.length))} (tried ${f(ev.length / Math.max(1, got.length))}), mean quality ${f(mean(landed.map(e => e.quality)))}; wipeouts ${pct(got.filter(r => r.end.startsWith('wipe')).length, got.length)}; barrel ${f(mean(got.map(r => r.facts.barrelTime)))} s; ${JSON.stringify(names)}  ends ${ends(rows)}`);
  }
}
/** Sloppy players: random take-off spot, moment and heading, then a style of stick work. */
const STYLES: Record<string, Script> = {
  hands_off: () => ({}), hold_in: () => ({ sx: -0.6 }),
  weave: tr => ({ sx: Math.sin(tr * 1.6) > 0 ? -1 : 0.7 }),
  wild: tr => ({ sx: Math.sin(tr * 3.1) > 0 ? -1 : 1, sy: Math.sin(tr * 2.3) > 0 ? 1 : -1 }),
};
function human(L: Where): void {
  const n = opt('n', 16), waves = waveList(fieldOf(L), 8), c = Math.sqrt(fieldOf(L).scale);
  let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, R = (a: number, b: number) => a + (b - a) * rnd();
  for (const name in STYLES) {
    if (opts.style !== undefined && Object.keys(STYLES).indexOf(name) !== opts.style) continue;
    const rows: Run[] = [];
    for (let i = 0; i < n; i++) rows.push(run(L, waves[i % waves.length], STYLES[name], { x: R(50, 74), off: R(-55, -29), lead: R(3, 6), angle: typeof L === 'number' ? R(-5, 45) : undefined, maxRide: 25 }));
    const got = rows.filter(r => r.caught), long = got.filter(r => r.ride >= Math.min(8, opt('long', 8)) || r.end === 'time' || r.end === 'wave gone' && r.ride > 5), wipes = got.filter(r => r.end.startsWith('wipe'));
    console.log(`  ${name.padEnd(10)} caught ${got.length}/${n}; mean ride ${f(mean(got.map(r => r.ride)), 1)} s; rides >= 8 s (or to the end of the wave) ${long.length}/${got.length} (${pct(long.length, got.length)}); wipeouts ${wipes.length}; barrel ${f(mean(got.map(r => r.facts.barrelTime)), 1)} s; speed ${f(mean(got.map(r => r.facts.meanSpeed)), 1)} m/s = ${f(mean(got.map(r => r.facts.meanSpeed)) / fieldOf(L).speed())} C; ${ends(rows)}`);
  }
}
function trace(L: Where): void {
  const w = waveList(fieldOf(L), 8)[opt('wave', 1)], ids = Object.keys(MOVE_SCRIPTS) as MoveId[], which = opt('move', -1);
  const script = which === -2 ? barrelScript : which === -3 ? launch(false) : which <= -10 ? Object.values(STYLES)[-10 - which] : which >= 0 ? MOVE_SCRIPTS[ids[which]]!.script : launch(true);
  const r = opts.bot !== undefined ? run(L, w, () => ({}), { angle: 180, lead: 7, bot: new BotPilot({ skill: opts.bot, seed: 77 }), maxRide: 30, trace: opt('every', 18) }) : run(L, w, script, { trace: opt('every', 18), maxRide: opt('maxRide', 8) });
  console.log(JSON.stringify({ end: r.end, ride: r.ride, mem: r.mem, facts: r.facts }));
  for (const e of r.events) console.log('  ', JSON.stringify(e));
}

const SCENARIOS: Record<string, (L: Where) => void> = { hit, moves, barrel, stats, pivot, bot, human, trace };
for (const name of scenario === 'all' ? ['human', 'hit', 'moves', 'barrel', 'stats', 'pivot', 'bot'] : [scenario]) {
  if (!SCENARIOS[name]) { console.error('unknown scenario ' + name); process.exit(1); }
  for (const L of SCALES) { const t0 = Date.now(); console.log(`== ${name}  L=${L}`); SCENARIOS[name](L); console.log(`  (${((Date.now() - t0) / 1000).toFixed(1)} s)`); }
}
