// Headless lab for the bodyboard model (src/peel/bodyboard.ts).
//   sh tools/ts.sh tools/peel-lab.ts <scenario|all> [L ...] [key=value ...]
// Scenarios: flat sit catch ride turn stall air paddleout cost. Default scales 0.3 0.45 0.6.
// Pilots are simple scripts that read the same things a player sees (where the
// next crest is, the ride diagnostics) and return inputs. They never touch state.
import { Bodyboard, type BodyboardInput, type BodyboardTuning } from '../src/peel/bodyboard';
import { Board } from '../src/peel/board';
import { WaveField, type Wave } from '../src/peel/wave';
import { H } from '../src/peel/config';
import { qrot } from '../src/peel/vec';

const args = process.argv.slice(2);
const scenario = args[0] || 'all';
const scales = args.slice(1).filter(a => !a.includes('=')).map(Number).filter(n => n > 0);
const opts: Record<string, number> = Object.fromEntries(args.filter(a => a.includes('=')).map(a => { const [k, v] = a.split('='); return [k, Number(v)]; }));
const SCALES = scales.length ? scales : [0.3, 0.45, 0.6];
const opt = (k: string, d: number) => (k in opts ? opts[k] : d);
const tuningOverrides: Partial<BodyboardTuning> = {};
for (const k in opts) if (k.startsWith('t.')) (tuningOverrides as Record<string, number>)[k.slice(2)] = opts[k];
const riderOverrides: Record<string, number> = {};
for (const k in opts) if (k.startsWith('r.')) riderOverrides[k.slice(2)] = opts[k];
const boardOverrides: Record<string, number> = {};
for (const k in opts) if (k.startsWith('b.')) boardOverrides[k.slice(2)] = opts[k];
const proneOverrides: Record<string, number> = {};
for (const k in opts) if (k.startsWith('p.')) proneOverrides[k.slice(2)] = opts[k];

const f = (v: number, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : String(v));
const pct = (n: number, d: number) => (d ? Math.round(100 * n / d) + '%' : '-');
const mean = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);

function makeBoard(): Bodyboard {
  const b = new Bodyboard(boardOverrides, riderOverrides, tuningOverrides);
  if (Object.keys(proneOverrides).length) b.configure({}, { prone: { ...b.riderConfig.prone, ...proneOverrides } });
  return b;
}

interface Sim { field: WaveField; board: Bodyboard; tick: number; L: number }
const now = (s: Sim) => s.tick * H;
function step(s: Sim, input: BodyboardInput): void { s.tick++; s.board.step(H, input, s.field, s.tick); }
/** Heading of the nose from shoreward toward +x, degrees. */
const headingDeg = (b: Board) => { const F = qrot(b.q, [1, 0, 0]); return Math.atan2(F[0], F[2]) * 180 / Math.PI; };
/** z of the break line (world) for a gain-1 wave at x. */
const breakZ = (field: WaveField, x: number, gain = 1) => field.breakLine(x, gain) + field.crest(x);
/** Next wave whose crest reference passes (x, z) after t + margin. */
function nextWave(field: WaveField, x: number, z: number, t: number, margin = 0): { w: Wave; at: number } | null {
  let best: { w: Wave; at: number } | null = null;
  for (const w of field.waves(t)) { const at = field.passage(w, x, z); if (at > t + margin && (!best || at < best.at)) best = { w, at }; }
  return best;
}
/** All waves of the first sets, by arrival. */
function waveList(field: WaveField, count: number): Wave[] {
  const seen = new Map<number, Wave>(), cfg = field.config, c = Math.sqrt(cfg.scale);
  for (let t = 0; seen.size < count && t < 4000; t += 5 * c) for (const w of field.waves(t)) if (!seen.has(w.id)) seen.set(w.id, w);
  return [...seen.values()].sort((a, b) => a.arrival - b.arrival).slice(0, count);
}
const NONE: BodyboardInput = { lean: 0, trim: 0, paddle: 0 };

// ---------------------------------------------------------------------------
// flat: equilibrium, paddle / kick speeds, recovery from a capsize
// ---------------------------------------------------------------------------
function flat(L: number): void {
  const field = new WaveField({ scale: L });
  const run = (input: BodyboardInput, seconds: number) => {
    const s: Sim = { field, board: makeBoard(), tick: 0, L };
    s.board.reset({ x: 0, worldZ: -400 * L, angle: 0, speed: 0 }, field, 0);
    for (let i = 0; i < seconds * 180; i++) step(s, input);
    return s;
  };
  const rest = run(NONE, 6).board;
  console.log(`  rest: deck ${f(rest.contactDistance, 3)} m, trim ${f(rest.trim, 3)} rad, wet ${f(rest.wet)}, status ${rest.status}`);
  for (const [name, input] of [['paddle', { ...NONE, paddle: 1 }], ['kick', { ...NONE, kick: 1 }], ['both', { ...NONE, paddle: 1, kick: 1 }]] as [string, BodyboardInput][]) {
    const b = run(input, 12).board;
    console.log(`  ${name}: ${f(b.groundSpeed)} m/s after 12 s, deck ${f(b.contactDistance, 3)}, trim ${f(b.trim, 3)}, status ${b.status}`);
  }
  // Steering while paddling.
  { const s = run({ lean: 1, trim: 0, paddle: 1, kick: 1 }, 6); console.log(`  paddle+kick with full lean 6 s: heading ${f(headingDeg(s.board), 0)} deg`); }
  // Pivot on the spot.
  for (const [name, input] of [['lean only', { lean: 1, trim: 0, paddle: 0 }], ['lean + paddle + kick', { lean: 1, trim: 0, paddle: 1, kick: 1 }]] as [string, BodyboardInput][]) {
    const s = run(NONE, 2), b = s.board, p0 = [...b.p]; let t180 = NaN, turned = 0, last = headingDeg(b);
    for (let i = 0; i < 3 * 180; i++) { step(s, input); let d = headingDeg(b) - last; if (d > 180) d -= 360; if (d < -180) d += 360; turned += d; last = headingDeg(b); if (Number.isNaN(t180) && Math.abs(turned) >= 180) t180 = i / 180; if (i === 179) console.log(`  pivot, ${name}: ${f(Math.abs(turned), 0)} deg in 1 s, moved ${f(Math.hypot(b.p[0] - p0[0], b.p[2] - p0[2]))} m`); }
    console.log(`     180 deg in ${f(t180)} s, status ${b.status}`);
  }
}


// ---------------------------------------------------------------------------
// Pilots
// ---------------------------------------------------------------------------
interface CatchPlan {
  /** x of the take-off spot, in units of L. */
  x: number;
  /** z offset from the break line of this wave at x, m * L (negative = outside). */
  off: number;
  /** Start paddling this many seconds * sqrt(L) before the crest reference passes. */
  lead: number;
  /** Initial heading from shoreward toward +x, degrees. */
  angle: number;
  paddle: number;
  /** Start already riding: placed zc * L shoreward of the crest reference, `before` * sqrt(L) seconds before column x breaks, at `speed` * sqrt(L) through the water. */
  direct?: { zc: number; speed: number; before: number };
}
const PLAN: CatchPlan = { x: opt('x', 62), off: opt('off', -42), lead: opt('lead', 4), angle: opt('angle', 30), paddle: opt('paddle', 1) };
interface PilotState { caught: boolean; tCatch: number; t0: number; crestAt: number; phase: number; mark: number; log: Record<string, number> }
type Pilot = (s: Sim, st: PilotState) => BodyboardInput;

/** Steer to a heading (degrees from shoreward toward +x). +x is the rider's left, so more heading = lean left = negative lean. */
function steer(b: Bodyboard, target: number, gain = opt('steerGain', .02), max = opt('maxLean', 1)): number {
  let e = target - headingDeg(b); while (e > 180) e -= 360; while (e < -180) e += 360;
  return Math.max(-max, Math.min(max, -gain * e));
}
/** Paddle and kick for the wave on the take-off heading, weight back so the nose stays up. */
const catchInput = (b: Bodyboard): BodyboardInput => (PLAN.paddle ? { lean: steer(b, PLAN.angle), trim: opt('catchTrim', -.4), paddle: PLAN.paddle, kick: PLAN.paddle } : NONE);
/** Heading that holds a height on the face: turn up the face when low, down when high. */
function lineInput(b: Bodyboard, faceTarget: number): BodyboardInput {
  const r = b.ride, face = Number.isFinite(r.facePosition) ? r.facePosition : .3;
  const target = opt('rideAngle', 62) + opt('faceGain', 70) * (faceTarget - face);
  return { lean: steer(b, Math.max(opt('minAngle', 25), Math.min(opt('maxAngle', 95), target))), trim: opt('rideTrim', 0), paddle: 0, kick: opt('rideKick', 0) };
}
/** Hold a height on the face with the inside rail: lean into the wave to climb, ease off to drop. The wave is on the rider's left. */
function railInput(b: Bodyboard, faceTarget: number, base = opt('leanBase', .3)): BodyboardInput {
  const r = b.ride, face = Number.isFinite(r.facePosition) ? r.facePosition : .3;
  const into = base + opt('leanP', .7) * (faceTarget - face) - opt('leanD', .4) * b.v[1];
  return { lean: -Math.max(opt('leanMin', -.3), Math.min(1, into)), trim: opt('rideTrim', 0), paddle: 0, kick: opt('rideKick', 0) };
}
/** Trim down the line. */
const linePilot: Pilot = (s, st) => (!st.caught ? catchInput(s.board) : opt('rail', 1) ? railInput(s.board, opt('faceTarget', .3)) : lineInput(s.board, opt('faceTarget', .5)));
/** Does nothing at all. */
const idlePilot: Pilot = () => NONE;

interface Trial {
  caught: boolean; rideTime: number; openTime: number; status: string; failure: string; endReason: string; endSection: number;
  alongSpeed: number; peelSpeed: number; minSection: number; maxSection: number; barrel: number; maxAir: number; airTime: number;
  facePos: number; t: number; log: Record<string, number>;
}
/** One wave: sit at the take-off spot, start the pilot `lead` before the crest, run until the ride ends. */
function trial(L: number, w: Wave, field: WaveField, pilot: Pilot, plan: CatchPlan = PLAN, maxRide = 30, trace = 0): Trial {
  const c = Math.sqrt(L), x = plan.x * L, d = plan.direct;
  let z = breakZ(field, x, w.gain) + plan.off * L, crestAt = field.passage(w, x, z), t0 = crestAt - plan.lead * c - 1;
  if (d) { t0 = field.passage(w, x, breakZ(field, x, w.gain)) - d.before * c; crestAt = t0; }
  const s: Sim = { field, board: makeBoard(), tick: Math.max(0, Math.round(t0 / H)), L };
  if (d) z = field.crest(x) + field.speed() * (now(s) - w.arrival) + d.zc * L;
  const b = s.board; b.reset({ x, worldZ: z, angle: plan.angle, speed: d ? d.speed * c : 0 }, field, s.tick);
  const st: PilotState = { caught: !!d, tCatch: 0, t0: now(s), crestAt, phase: 0, mark: 0, log: {} };
  const out: Trial = { caught: false, rideTime: 0, openTime: 0, endSection: NaN, status: '', failure: '', endReason: 'time', alongSpeed: NaN, peelSpeed: NaN, minSection: Infinity, maxSection: -Infinity, barrel: 0, maxAir: 0, airTime: 0, facePos: NaN, t: 0, log: st.log };
  const along: number[] = [], peel: number[] = [], face: number[] = [];
  let lost = 0;
  for (let i = 0; i < (plan.lead * c + 1 + 5 * c + maxRide) * 180; i++) {
    const t = now(s), input = !d && t < crestAt - plan.lead * c ? NONE : pilot(s, st);
    b.recordForces = !!trace && i % trace === 0;
    step(s, input);
    const r = b.ride;
    if (trace && i % trace === 0) {
      if (opt('forces', 0)) {
        const dir = b.v.map(v => v / (Math.hypot(...b.v) || 1)), F = qrot(b.q, [1, 0, 0]), sum: Record<string, [number, number, number]> = {};
        for (const fr of b.forces) { const e = sum[fr.kind] || (sum[fr.kind] = [0, 0, 0]); e[0] += fr.f[0] * F[0] + fr.f[1] * F[1] + fr.f[2] * F[2]; e[1] += fr.f[1]; e[2] += fr.f[0] * dir[0] + fr.f[1] * dir[1] + fr.f[2] * dir[2]; }
        console.log('     [nose,up,alongV] ' + Object.entries(sum).map(([k, v]) => `${k}:${v.map(n => n.toFixed(0)).join(',')}`).join('  '));
      }
      console.log(`   t=${f(t - crestAt, 2)} x=${f(b.p[0], 1)} zc=${f(b.p[2] - (field.crest(b.p[0]) + field.speed() * (t - w.arrival)), 1)} y=${f(b.p[1], 2)} v=${f(b.v[0], 1)},${f(b.v[1], 1)},${f(b.v[2], 1)} q=${f(b.surfaceQ, 1)} d=${f(b.contactDistance, 2)} wet=${f(b.wet, 2)} trim=${f(b.trim, 2)} roll=${f(b.roll, 2)} hd=${f(headingDeg(b), 0)} ln=${f(input.lean, 1)} L=${f(b.loads.lift / (b.mass * 9.81), 2)} D=${f(b.loads.drag, 0)} face=${f(r.facePosition, 2)} sec=${f(r.sectionDistance, 1)} cu=${f(r.curl, 2)} co=${f(r.collapse, 2)} ${r.riding ? 'RIDE' : ''}${r.inBarrel ? ' BARREL' : ''}${r.inFoam ? ' FOAM' : ''}${r.airborne ? ' AIR' : ''} ${b.status === 'active' ? '' : b.status + ':' + b.failure}`);
    }
    if (d && i === 0) out.caught = true;
    if (r.riding && !st.caught && r.rideTime > opt('catchConfirm', .15)) { st.caught = true; st.tCatch = t; out.caught = true; }
    if (st.caught) {
      if (r.riding) { out.rideTime = r.rideTime; along.push(r.alongSpeed); if (Number.isFinite(r.peelSpeed)) peel.push(r.peelSpeed); if (Number.isFinite(r.facePosition)) face.push(r.facePosition);
        if (Number.isFinite(r.sectionDistance)) { out.minSection = Math.min(out.minSection, r.sectionDistance); out.maxSection = Math.max(out.maxSection, r.sectionDistance); } }
      if (r.riding && !r.inFoam && r.sectionDistance > -1) out.openTime += H;
      if (Number.isFinite(r.sectionDistance)) out.endSection = r.sectionDistance;
      if (r.inBarrel) out.barrel += H;
      if (r.airborne) { out.maxAir = Math.max(out.maxAir, r.airHeight); out.airTime = Math.max(out.airTime, r.airTime); }
      lost = r.riding || (d && t - st.t0 < 1) ? 0 : lost + H;
      if (b.status !== 'active') { out.endReason = 'wipeout'; break; }
      if (lost > 1.5) { out.endReason = r.waveId === null ? 'wave gone' : r.inFoam ? 'in foam' : 'fell off the back'; break; }
      if (out.rideTime > maxRide) break;
    } else if (b.status !== 'active') { out.endReason = 'wipeout'; break; }
    else if (t > crestAt + 5 * c) { out.endReason = 'missed'; break; }
  }
  out.status = b.status; out.failure = b.failure; out.alongSpeed = mean(along); out.peelSpeed = mean(peel); out.facePos = mean(face); out.t = now(s) - st.t0;
  return out;
}

/** (b) + (c): catch with good timing and trim down the open face. Also the no-paddle control. */
function ride(L: number): void {
  const field = new WaveField({ scale: L }), n = opt('n', 20), waves = waveList(field, n + 1).slice(1);
  const rows: Trial[] = [];
  for (let i = 0; i < waves.length; i++) {
    const plan = { ...PLAN, x: PLAN.x + (i % 5 - 2) * opt('xSpread', 2) };
    const r = trial(L, waves[i], field, linePilot, plan, opt('maxRide', 14));
    rows.push(r);
    if (opt('rows', 1)) console.log(`   wave ${i} gain ${f(waves[i].gain)} x/L ${plan.x}: ${r.caught ? 'caught' : 'MISSED'} ride ${f(r.rideTime, 1)}s open ${f(r.openTime, 1)}s vx ${f(r.alongSpeed, 1)} peel ${f(r.peelSpeed, 1)} face ${f(r.facePos)} sec[${f(r.minSection, 0)},${f(r.maxSection, 0)}] barrel ${f(r.barrel, 1)} end: ${r.endReason}${r.failure ? ' (' + r.failure + ')' : ''} sec ${f(r.endSection, 0)}`);
  }
  const caught = rows.filter(r => r.caught), long = caught.filter(r => r.openTime >= 8);
  const ends: Record<string, number> = {};
  for (const r of caught) { const k = r.endReason === 'wipeout' ? 'wipeout: ' + r.failure : r.endReason; ends[k] = (ends[k] || 0) + 1; }
  console.log(`  catch ${caught.length}/${rows.length} (${pct(caught.length, rows.length)})  open face >= 8 s: ${long.length}/${caught.length} (${pct(long.length, caught.length)})  mean open ${f(mean(caught.map(r => r.openTime)), 1)} s, mean ride ${f(mean(caught.map(r => r.rideTime)), 1)} s`);
  console.log(`  mean along-wave speed ${f(mean(caught.map(r => r.alongSpeed)), 1)} m/s vs peel ${f(mean(caught.map(r => r.peelSpeed).filter(v => Math.abs(v) < 50)), 1)} m/s; outran the curl (ended > ${f(12 * L, 0)} m ahead): ${caught.filter(r => r.endReason !== 'time' && r.endSection > 12 * L).length}, caught by the curl: ${caught.filter(r => r.endReason !== 'time' && r.endSection <= 0).length}`);
  console.log('  ends: ' + Object.entries(ends).map(([k, v]) => `${k} x${v}`).join(', '));
}

/** (a) Sit still outside the break line while waves pass. */
function sit(L: number): void {
  const field = new WaveField({ scale: L }), n = opt('n', 21), waves = waveList(field, n + 1).slice(1), c = Math.sqrt(L);
  for (const off of [opt('sitOff', -42), -70]) {
    let wiped = 0, carried = 0, maxDrift = 0, maxHead = 0;
    for (let i = 0; i < waves.length; i++) {
      const x = (PLAN.x + (i % 5 - 2) * 4) * L, z = breakZ(field, x, 1) + off * L, at = field.passage(waves[i], x, z);
      const s: Sim = { field, board: makeBoard(), tick: Math.round((at - 4 * c) / H), L };
      s.board.reset({ x, worldZ: z, angle: 0, speed: 0 }, field, s.tick);
      let bad = false, ride = false;
      for (let k = 0; k < 9 * c * 180; k++) { step(s, NONE); if (s.board.status !== 'active') bad = true; if (s.board.ride.riding) ride = true; maxHead = Math.max(maxHead, s.board.headWet); }
      if (bad) wiped++; if (ride) carried++;
      maxDrift = Math.max(maxDrift, Math.hypot(s.board.p[0] - x, s.board.p[2] - z));
    }
    console.log(`  ${-off} L (${f(-off * L, 0)} m) outside the gain-1 break line: ${waves.length} passes, wiped out ${wiped} (${pct(waves.length - wiped, waves.length)} clean), carried off ${carried}, max drift ${f(maxDrift, 1)} m, max head-under timer ${f(maxHead)} s`);
  }
}

/** Wipeout and recovery: sit in the impact zone, then hold paddle once wiped out. */
function wipe(L: number): void {
  const field = new WaveField({ scale: L }), n = opt('n', 12), waves = waveList(field, n + 1).slice(1), c = Math.sqrt(L);
  for (const off of [2, 12, 40]) {
    const causes: Record<string, number> = {}, recov: number[] = []; let wiped = 0, stuck = 0, rode = 0;
    for (let i = 0; i < waves.length; i++) {
      const x = (PLAN.x + (i % 5 - 2) * 4) * L, z = breakZ(field, x, waves[i].gain) + off * L, at = field.passage(waves[i], x, z);
      const s: Sim = { field, board: makeBoard(), tick: Math.round((at - 3 * c) / H), L }, b = s.board;
      b.reset({ x, worldZ: z, angle: 0, speed: 0 }, field, s.tick);
      let wipeAt = NaN, done = false, foamRide = 0;
      for (let k = 0; k < 16 * c * 180 && !done; k++) {
        const bad = b.status !== 'active';
        step(s, { lean: 0, trim: -.3, paddle: bad ? 1 : 0 });
        if (b.status !== 'active' && Number.isNaN(wipeAt)) { wipeAt = now(s); wiped++; causes[b.failure] = (causes[b.failure] || 0) + 1; }
        if (b.status === 'active' && !Number.isNaN(wipeAt)) { recov.push(now(s) - wipeAt); done = true; }
        if (b.status === 'active' && b.ride.riding && b.ride.inFoam) foamRide += H;
      }
      if (!Number.isNaN(wipeAt) && !done) stuck++;
      if (foamRide > 1) rode++;
    }
    console.log(`  ${off} L inside the break line, idle: wiped out ${wiped}/${waves.length} (${Object.entries(causes).map(([k, v]) => `${k} x${v}`).join(', ') || 'none'}); rode the foam prone > 1 s without wiping out: ${rode}; recovery with paddle held: mean ${f(mean(recov), 1)} s, range ${f(Math.min(...recov), 1)}-${f(Math.max(...recov), 1)} s, not recovered in time ${stuck}`);
  }
}

/** (d) Drop, bottom turn, climb, cutback, recover. Scripted lean; the wave is on the rider's left. */
const turnPilot: Pilot = (s, st) => {
  const b = s.board, r = b.ride, t = now(s), c = Math.sqrt(s.L), log = st.log, hd = headingDeg(b);
  if (!st.caught) return catchInput(b);
  const face = Number.isFinite(r.facePosition) ? r.facePosition : .4;
  // Where the rider will be on the face a moment from now.
  const ahead = face + b.v[1] * opt('look', .8) * c / (6.4 * s.L);
  const next = () => { st.phase++; st.mark = t; };
  if (st.phase === 0) { st.phase = 1; st.mark = t; log.rate = 0; log.lastHd = hd; }
  let d = hd - log.lastHd; while (d > 180) d -= 360; while (d < -180) d += 360;
  log.smooth = (log.smooth || 0) * .9 + (d / H) * .1; log.lastHd = hd;
  if (st.phase >= 2 && st.phase <= 4) log.rate = Math.max(log.rate, Math.abs(log.smooth));
  const dt = t - st.mark;
  switch (st.phase) {
    case 1: if (dt > 2.5 * c) { next(); log.face0 = face; log.hd0 = hd; } return railInput(b, .5);
    case 2: // drop: point down the face
      log.faceLow = Math.min(log.faceLow ?? 1, face); log.hdLow = Math.min(log.hdLow ?? 999, hd);
      if (ahead < opt('dropTo', .35) || dt > 1.4 * c) next();
      return { lean: steer(b, opt('dropHd', 15), .05), trim: 0, paddle: 0 };
    case 3: // bottom turn and climb
      log.faceLow = Math.min(log.faceLow ?? 1, face);
      log.faceHigh = Math.max(log.faceHigh ?? 0, face); log.hdHigh = Math.max(log.hdHigh ?? -999, hd);
      if (ahead > opt('climbTo', .6) || dt > 3 * c) next();
      return { lean: steer(b, opt('climbHd', 70), .05), trim: 0, paddle: 0 };
    case 4: // cutback
      log.faceHigh = Math.max(log.faceHigh ?? 0, face); log.hdCut = Math.min(log.hdCut ?? 999, hd);
      if (hd < 25 || ahead < .45 || dt > 1.4 * c) next();
      return { lean: steer(b, opt('cutHd', 20), .05), trim: 0, paddle: 0 };
    default:
      log.after = dt; log.riding = r.riding && b.status === 'active' ? 1 : 0;
      return railInput(b, .4, opt('airBase', .4));
  }
};
function turn(L: number): void {
  const field = new WaveField({ scale: L }), n = opt('n', 10), waves = waveList(field, n + 1).slice(1), c = Math.sqrt(L);
  const rows: Trial[] = [];
  for (const w of waves) {
    const r = trial(L, w, field, turnPilot, PLAN, 2.5 * c + 5.8 * c + 3 * c);
    rows.push(r);
    if (opt('rows', 0)) console.log('   ', JSON.stringify(r.log), r.endReason, r.failure);
  }
  const done = rows.filter(r => r.log.after !== undefined), ok = done.filter(r => r.log.riding === 1 && r.log.after > 1.5 * c);
  const m = (k: string) => f(mean(done.map(r => r.log[k]).filter(Number.isFinite)));
  console.log(`  sequences completed ${done.length}/${rows.length}, still riding ${f(1.5 * c, 1)} s after the cutback: ${ok.length}/${rows.length}`);
  console.log(`  face position: start ${m('face0')} -> drop to ${m('faceLow')} -> climb to ${m('faceHigh')};  heading (deg from shoreward toward the peel): start ${m('hd0')}, lowest in the drop ${m('hdLow')}, highest in the climb ${m('hdHigh')}, after the cutback ${m('hdCut')}`);
  console.log(`  max heading rate ${f(Math.max(...done.map(r => r.log.rate)), 0)} deg/s (mean of maxima ${m('rate')}); ends: ${rows.map(r => r.endReason === 'wipeout' ? r.failure : r.endReason).join(', ')}`);
}

/** (e) Stall until the curl catches up, sit in the barrel, then release and trim out. */
const stallPilot: Pilot = (s, st) => {
  const b = s.board, r = b.ride, t = now(s), c = Math.sqrt(s.L), log = st.log, k = s.L / .45;
  if (!st.caught) return catchInput(b);
  if (st.phase === 0) { st.phase = 1; st.mark = t; }
  const sec = r.sectionDistance, input = railInput(b, opt('stallFace', .4));
  if (st.phase === 1) { if (t - st.mark > 2 * c) { st.phase = 2; st.mark = t; log.v0 = r.speed; } return input; }
  if (st.phase === 2) { // brake until the curl is at the rider's shoulder
    log.vMin = Math.min(log.vMin ?? 99, r.speed);
    if (sec < opt('stallTo', -1) * k) { st.phase = 3; st.mark = t; log.stallTime = t - st.mark; }
    return { ...input, stall: 1 };
  }
  if (st.phase === 3) { // hold a place in the tube: feather the stall on the distance to the open face
    log.vMin = Math.min(log.vMin ?? 99, r.speed);
    if (r.inBarrel) log.barrel = (log.barrel || 0) + H;
    if ((log.barrel || 0) > opt('tubeTime', .5) * c || t - st.mark > 5 * c) { st.phase = 4; st.mark = t; }
    return { ...input, stall: sec > opt('tubeDepth', -1.8) * k ? .7 : 0, trim: sec < opt('tubeDepth', -1.8) * k ? .5 : 0 };
  }
  if (r.inBarrel) log.barrel = (log.barrel || 0) + H;
  log.out = sec > 0 && r.riding && b.status === 'active' ? (log.out || 0) + H : 0; log.vOut = r.speed;
  if (sec > 0) log.outMax = Math.max(log.outMax || 0, log.out);
  return { ...railInput(b, opt('exitFace', .25)), trim: opt('exitTrim', .3), kick: 1 };
};
function stall(L: number): void {
  const field = new WaveField({ scale: L }), n = opt('n', 10), waves = waveList(field, n + 1).slice(1), c = Math.sqrt(L);
  const rows: Trial[] = [];
  for (const w of waves) {
    const r = trial(L, w, field, stallPilot, PLAN, 2 * c + 12);
    rows.push(r);
    if (opt('rows', 0)) console.log('   ', JSON.stringify(r.log), 'barrel', f(r.barrel), r.endReason, r.failure, 'sec', f(r.endSection, 1));
  }
  const got = rows.filter(r => (r.log.barrel || 0) > .3), out = got.filter(r => (r.log.outMax || 0) > 1);
  console.log(`  slowed from ${f(mean(rows.map(r => r.log.v0)), 1)} to ${f(mean(rows.map(r => r.log.vMin).filter(Number.isFinite)), 1)} m/s; in the barrel > 0.3 s on ${got.length}/${rows.length} waves, mean barrel time ${f(mean(rows.map(r => r.log.barrel || 0)), 2)} s (best ${f(Math.max(...rows.map(r => r.log.barrel || 0)), 2)} s); came out onto the open face ${out.length}/${got.length}`);
  console.log(`  ends: ${rows.map(r => r.endReason === 'wipeout' ? r.failure : r.endReason).join(', ')}`);
}

/** (f) Build speed low on the face, then drive up into the lip near the curl and land. */
const airPilot: Pilot = (s, st) => {
  const b = s.board, r = b.ride, t = now(s), c = Math.sqrt(s.L), log = st.log, k = s.L / .45;
  if (!st.caught) return catchInput(b);
  if (st.phase === 0) { st.phase = 1; st.mark = t; }
  if (st.phase === 1) { // trim low and fast; go when the curl is close enough to be pitching above
    const sec = r.sectionDistance, ready = t - st.mark > opt('airWait', 2) * c && sec < opt('airSec', 1) * k && r.facePosition < .45;
    if (ready) { st.phase = 2; st.mark = t; log.vIn = r.speed; log.secIn = sec; }
    // Let the curl come close: feather the stall on the distance to it.
    return { ...railInput(b, opt('airLow', .3), opt('airBase', .4)), stall: Math.max(0, Math.min(1, (sec - opt('airSec', 1) * k) / (6 * k))) };
  }
  if (st.phase === 2) { // up the face
    if (r.airborne && r.airTime > .08) { st.phase = 3; st.mark = t; }
    else if (t - st.mark > 2 * c) { st.phase = 4; st.mark = t; }
    return { lean: steer(b, opt('airHd', 75), .05, opt('airLean', 1)), trim: opt('airTrim', -.3), paddle: 0 };
  }
  if (st.phase === 3) { // in the air: level out, then meet the water
    log.height = Math.max(log.height || 0, r.airHeight); log.rise = Math.max(log.rise || 0, r.airRise); log.time = Math.max(log.time || 0, r.airTime);
    log.yaw = r.airRotation.yaw; log.roll = r.airRotation.roll; log.pitch = r.airRotation.pitch;
    if (!r.airborne && t - st.mark > .15) { st.phase = 4; st.mark = t; log.landed = 1; }
    return { lean: opt('airCut', .3), trim: -.3, paddle: 0 };
  }
  log.after = t - st.mark; log.ok = b.status === 'active' ? 1 : 0; log.riding = r.riding ? 1 : 0;
  return railInput(b, .4, opt('airBase', .4));
};
function air(L: number): void {
  const field = new WaveField({ scale: L }), n = opt('n', 10), waves = waveList(field, n + 1).slice(1), c = Math.sqrt(L);
  const rows: Trial[] = [];
  for (const w of waves) {
    const r = trial(L, w, field, airPilot, PLAN, 14);
    rows.push(r);
    if (opt('rows', 0)) console.log('   ', JSON.stringify(r.log), r.endReason, r.failure);
  }
  const flew = rows.filter(r => (r.log.time || 0) > .1), landed = flew.filter(r => r.log.landed && r.log.ok === 1 && r.log.after > 1.5 * c), rode = landed.filter(r => r.log.riding === 1);
  console.log(`  left the water ${flew.length}/${rows.length}; clearance mean ${f(mean(flew.map(r => r.log.height)))} m, best ${f(Math.max(0, ...flew.map(r => r.log.height)))} m; rise above take-off mean ${f(mean(flew.map(r => r.log.rise)))} m, best ${f(Math.max(0, ...flew.map(r => r.log.rise)))} m; air time mean ${f(mean(flew.map(r => r.log.time)))} s, best ${f(Math.max(0, ...flew.map(r => r.log.time)))} s`);
  console.log(`  landed without a wipeout (active ${f(1.5 * c, 1)} s later) ${landed.length}/${flew.length}, still riding the wave ${rode.length}/${flew.length}; mean rotation in the air: yaw ${f(mean(flew.map(r => r.log.yaw * 57.3)), 0)} deg, roll ${f(mean(flew.map(r => r.log.roll * 57.3)), 0)} deg, pitch ${f(mean(flew.map(r => r.log.pitch * 57.3)), 0)} deg`);
  console.log(`  ends: ${rows.map(r => r.endReason === 'wipeout' ? r.failure : r.endReason).join(', ')}`);
}

/** (g) Caught inside: paddle from 110 L shoreward of the lineup back out through a set, with and without duck dives. */
function paddleout(L: number): void {
  const field = new WaveField({ scale: L }), c = Math.sqrt(L), all = waveList(field, 13);
  const x = PLAN.x * L, lineup = breakZ(field, x, 1) + PLAN.off * L, start = lineup + opt('inside', 110) * L;
  for (const dive of [false, true]) {
    const times: number[] = [], lost: number[] = [], wipes: number[] = [], recov: number[] = [], dives: number[] = [];
    for (const first of all.filter(w => w.index === 0).slice(1, 1 + opt('n', 3))) {
      // Start as the first wave of a set reaches the break line here.
      const t0 = field.passage(first, x, breakZ(field, x, 1)) + opt('startDelay', 0) * c;
      const s: Sim = { field, board: makeBoard(), tick: Math.round(t0 / H), L }, b = s.board;
      b.reset({ x, worldZ: start, angle: 180, speed: 0 }, field, s.tick);
      let wiped = 0, wipeAt = 0, nd = 0, hold = 0, was = false, done = NaN;
      const bores = new Map<number, { z0: number; zmax: number }>();
      for (let i = 0; i < 150 * 180; i++) {
        const t = now(s);
        // The next crest to reach the rider, and whether it is broken here.
        let soon = Infinity, broken = false;
        for (const w of field.waves(t)) {
          const at = field.passage(w, b.p[0], b.p[2]) - t;
          if (at > -.3 * c && at < soon) { const d = field.details(b.p[0], t, w); soon = at; broken = d.age > 0 && (d.end ?? 1) > .2 && d.amp > .08; }
          const dt = field.passage(w, b.p[0], b.p[2]) - t, d2 = field.details(b.p[0], t, w);
          if (d2.age > 0 && d2.amp > .08 && dt < 1.5 * c && dt > -3 * c) { const e = bores.get(w.id) || { z0: b.p[2], zmax: b.p[2] }; e.zmax = Math.max(e.zmax, b.p[2]); bores.set(w.id, e); }
        }
        if (dive && broken && soon < opt('diveLead', 2.4) * c && hold <= 0 && b.ride.diveReady >= 1 && b.status === 'active') { hold = opt('diveHold', 3.2) * c; nd++; }
        hold -= H;
        let e = 180 - headingDeg(b); while (e > 180) e -= 360; while (e < -180) e += 360;
        const input: BodyboardInput = { lean: Math.max(-1, Math.min(1, -.03 * e)), trim: 0, paddle: 1, kick: 1, dive: hold > 0 ? 1 : 0 };
        step(s, input);
        if (opt('every', 0) && dive === !!opt('showDive', 1) && i % opt('every', 0) === 0) console.log(`   t=${f(t - t0, 1)} z=${f(b.p[2] - lineup, 1)} y=${f(b.p[1])} d=${f(b.contactDistance)} v=${f(b.v[2], 1)},${f(b.v[1], 1)} pitch=${f(Math.asin(qrot(b.q, [1, 0, 0])[1]))} soon=${f(soon, 1)} ${broken ? 'BROKEN' : ''} ${b.diving ? 'DIVE' : ''} co=${f(b.ride.collapse)} q=${f(b.surfaceQ, 1)} head=${f(b.headWet)} ${b.status}`);
        const bad = b.status !== 'active';
        if (bad && !was) { wiped++; wipeAt = t; }
        if (!bad && was) recov.push(t - wipeAt);
        was = bad;
        if (b.p[2] <= lineup) { done = t - t0; break; }
        if (b.status === 'numerical safety') break;
      }
      times.push(done); wipes.push(wiped); dives.push(nd);
      for (const e of bores.values()) lost.push(Math.max(0, e.zmax - e.z0));
    }
    console.log(`  ${dive ? 'with duck dives' : 'no duck dives  '}: time to the lineup ${times.map(t => f(t, 0)).join(', ')} s (${f(start - lineup, 0)} m); bores met ${lost.length}, distance lost per bore mean ${f(mean(lost), 1)} m (max ${f(Math.max(0, ...lost), 1)}); wipeouts ${wipes.join(', ')}; recovery ${f(mean(recov), 1)} s mean; dives ${dives.join(', ')}`);
  }
}

/** Wall-clock cost per step riding a wave, against the stock PEEL board in the same place. */
function cost(L: number): void {
  const field = new WaveField({ scale: L }), w = waveList(field, 3)[1], c = Math.sqrt(L);
  const x = PLAN.x * L, z = breakZ(field, x, w.gain) + PLAN.off * L, t0 = field.passage(w, x, z) - 3 * c;
  const time = (make: () => Board, input: BodyboardInput) => {
    let best = Infinity;
    for (let rep = 0; rep < 3; rep++) {
      const b = make(); let tick = Math.round(t0 / H);
      b.reset({ x, worldZ: z, angle: 30, speed: 0 }, field, tick);
      const n = Math.round(6 * c * 180), a = performance.now();
      for (let i = 0; i < n; i++) { tick++; b.step(H, input, field, tick); }
      best = Math.min(best, (performance.now() - a) / n);
    }
    return best;
  };
  const stock = time(() => new Board(), { lean: 0, trim: 0, paddle: 1 }), bb = time(makeBoard, { lean: 0, trim: 0, paddle: 1, kick: 1 });
  console.log(`  stock board ${f(stock * 1000, 0)} us/step, bodyboard ${f(bb * 1000, 0)} us/step (x${f(bb / stock)})`);
}

function trace(L: number): void {
  const field = new WaveField({ scale: L }), w = waveList(field, 8)[opt('wave', 1)];
  const plan = opt('direct', 0) ? { ...PLAN, direct: { zc: opt('zc', 1.5), speed: opt('speed', 9), before: opt('before', 2.5) }, angle: opt('angle', 70) } : PLAN;
  const r = trial(L, w, field, [linePilot, turnPilot, stallPilot, airPilot][opt('pilot', 0)], plan, opt('maxRide', 12), opt('every', 45));
  console.log('  ', JSON.stringify(r));
}

const SCENARIOS: Record<string, (L: number) => void> = { flat, sit, ride, turn, stall, air, paddleout, wipe, cost, trace };
const names = scenario === 'all' ? Object.keys(SCENARIOS).filter(n => n !== 'trace') : [scenario];
for (const name of names) {
  if (!SCENARIOS[name]) { console.error('unknown scenario ' + name); process.exit(1); }
  for (const L of SCALES) {
    const t0 = Date.now();
    console.log(`\n== ${name}  L=${L}`);
    SCENARIOS[name](L);
    console.log(`  (${f((Date.now() - t0) / 1000, 1)} s)`);
  }
}
export { nextWave, waveList, breakZ, mean, pct, now };
