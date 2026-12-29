// node tools/peel-board-fixture.mjs [out.json] [--every N]
// Records board trajectories from the public PEEL page (CC0) into
// tests/fixtures/peel-board.json, for tests/peel-board.test.ts. It only loads the
// page and drives window.PEEL (pause, seek, setLaunch, setInput, step, getBoard);
// nothing is sent to the site beyond the page's own requests.
// Sets mode, 1x size, default settings, stock shortboard thruster, shark off,
// rider prone throughout (popUp is never called).
//
// Each scenario: seek(t0) (which also resets the board at the launch placement,
// sets sim.steps = round(t0 * 180) and clears the input), then step one fixed
// step at a time with a scripted input, recording every N steps (default 18).
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const URL = 'https://sadastra.com/peel.html';
const args = process.argv.slice(2);
const everyAt = args.indexOf('--every');
const every = everyAt >= 0 ? Math.max(1, Number(args[everyAt + 1]) | 0) : 18;
if (everyAt >= 0) args.splice(everyAt, 2);
const out = resolve(args[0] ?? resolve(dirname(fileURLToPath(import.meta.url)), '../tests/fixtures/peel-board.json'));

// Input script: segments [fromStep, lean, trim, paddle], each holding until the next.
// recoverDelay (steps): once the rider has been in 'wipeout' for that many steps, hold paddle = 1
// until active again (PEEL's remount is requested by holding paddle).
const LINEUP = { x: 18, z: -26, angle: 8, speed: 0 };
const scenarios = [
  // (a) Idle in the lineup while the first set (crests at about 20, 31 and 42 s) passes. No input at all.
  { name: 'idle', launch: LINEUP, t0: 10, seconds: 36, script: [[0, 0, 0, 0]] },
  // (b) Hold paddle straight toward shore from before the first crest.
  { name: 'paddle', launch: LINEUP, t0: 14, seconds: 26, script: [[0, 0, 0, 1]] },
  // (c) Paddle with lean left, then right, then trim forward and back.
  { name: 'paddle-lean', launch: LINEUP, t0: 12, seconds: 30, script: [[0, -1, 0, 1], [1080, 1, 0, 1], [2160, 0, 0.6, 1], [3240, -0.5, -0.6, 1], [4320, 0.5, 0, 0.5]] },
  // (d) Start inside the break line, idle until the wave wipes the rider out, then hold paddle to remount.
  { name: 'wipeout-recover', launch: { x: 18, z: 12, angle: 8, speed: 0 }, t0: 14, seconds: 24, script: [[0, 0, 0, 0]], recoverDelay: 270 },
  // (e) Angled start with speed on the shoulder; exercises placement with a heading and an initial velocity.
  { name: 'angled', launch: { x: 40, z: -8, angle: 35, speed: 2.5 }, t0: 17, seconds: 20, script: [[0, 0.3, 0.4, 1], [900, -0.8, -0.2, 1], [1800, 0, 0, 0], [2700, 1, 1, 1]] },
];

const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal', '--mute-audio'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('pageerror', e => console.log('PAGEERR', String(e).slice(0, 300)));
await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction('window.PEEL && typeof window.PEEL.step === "function" && window.PEEL_SHARK', null, { timeout: 90000 });

const setup = await page.evaluate(() => {
  const P = window.PEEL, notes = [];
  P.pause(true);
  if (window.PEEL_SHARK.getState().enabled) { window.PEEL_SHARK.setEnabled(false); notes.push('disabled shark'); }
  if (P.getWaveSize().multiplier !== 1) { P.setWaveSize(1); notes.push('reset wave size to 1x'); }
  if (P.getState().conditions.sessionMode !== 'sets') { P.setSessionMode('sets'); notes.push('switched to sets mode'); }
  const schema = P.parameterSchema().filter(p => ['wave', 'equipment', 'live'].includes(p.effect) &&
    !/^(Camera|Sound|Phone|Wildlife)/.test(p.group));
  const defaults = Object.fromEntries(schema.map(p => [p.key, p.default]));
  const cond = P.getState().conditions;
  const off = schema.map(p => p.key).filter(k => cond[k] !== defaults[k]);
  const eq = P.getBoard().equipment;
  const meta = {
    url: location.href, version: P.version, build: P.build, buildId: window.PEEL_BUILD?.id ?? null,
    recorded: new Date().toISOString(), notes, waveSize: P.getWaveSize().multiplier, sessionMode: cond.sessionMode,
    fixedStep: P.getState().fixedStep, shark: window.PEEL_SHARK.getState().enabled, boardType: cond.boardType, finSetup: cond.finSetup,
    equipment: eq, surferMapStart: P.getSurferMapStart(), reefSpline: P.getReefSpline(), breakPlans: P.getBreakPlans(), breakStretch: P.getBreakStretch(),
  };
  if (off.length || meta.waveSize !== 1 || meta.sessionMode !== 'sets' || meta.shark || meta.boardType !== 'shortboard' || meta.finSetup !== 'thruster' ||
      meta.surferMapStart || meta.reefSpline.length || meta.breakPlans.sets.length || meta.breakStretch.sets.scale !== 1 || meta.breakStretch.sets.offset !== 0)
    throw new Error('PEEL is not in the default Sets 1x state: ' + JSON.stringify({ off, meta }));
  const config = Object.fromEntries(schema.map(p => [p.key, cond[p.key]]));
  const waveKeys = schema.filter(p => p.effect === 'wave').map(p => p.key);
  return { meta, config, waveKeys };
});

const FIELDS = ['n', 'px', 'py', 'pz', 'vx', 'vy', 'vz', 'qx', 'qy', 'qz', 'qw', 'wx', 'wy', 'wz', 'status', 'surfaceQ', 'wet', 'roll', 'trim', 'slip',
  'waterSpeed', 'contactDistance', 'hullImmersion', 'lift', 'buoyancy', 'drag', 'fin', 'rail', 'paddle', 'effort', 'cLean', 'cTrim', 'cPaddle',
  'recoveryTime', 'recoveryStable', 'headingTotal', 'contact', 'needsRecovery'];
const STATUS = ['active', 'wipeout', 'recovering', 'numerical safety', 'ready'];

const results = [];
for (const sc of scenarios) {
  const started = Date.now();
  const r = await page.evaluate(({ sc, every, STATUS }) => {
    const P = window.PEEL, H = P.getState().fixedStep;
    P.pause(true);
    if (window.PEEL_SHARK.getState().enabled) throw new Error('shark is on');
    P.setLaunch(sc.launch);                       // restart at t = 0 with this launch
    const tick0 = Math.round(sc.t0 * 180), t0 = tick0 / 180;
    P.seek(t0, true);                             // time = t0, steps = tick0, board reset, input cleared
    const row = n => {
      const b = P.getBoard(), m = P.getManeuver();
      if (b.stand !== 0 || b.mode === 'standing') throw new Error('rider left prone');
      return [n, ...b.position, ...b.velocity, ...b.quaternion, ...b.angularVelocity, STATUS.indexOf(b.status), b.surfaceU * 22, b.wet, b.bank, b.trim, b.sideslip,
        b.waterRelativeSpeed, b.contactDistance, b.hullImmersion, b.loads.lift, b.loads.buoyancy, b.loads.drag, b.loads.fin, b.loads.rail, b.loads.paddle,
        b.effort, b.controls.lean, b.controls.trim, b.controls.paddle, b.recovery.elapsed, b.recovery.stable, b.headingChange, m.waterContact ? 1 : 0, b.recovery.needed ? 1 : 0];
    };
    const time0 = P.getState().time, initial = P.getBoard();
    const records = [row(0)], inputs = [], events = [];
    const steps = Math.round(sc.seconds * 180);
    let seg = 0, status = 'active', wipeSteps = 0, last = null;
    for (let i = 0; i < steps; i++) {
      while (seg + 1 < sc.script.length && sc.script[seg + 1][0] <= i) seg++;
      let [, lean, trim, paddle] = sc.script[seg];
      wipeSteps = status === 'wipeout' ? wipeSteps + 1 : status === 'recovering' ? wipeSteps : 0;
      if (sc.recoverDelay !== undefined && (status === 'recovering' || (status === 'wipeout' && wipeSteps > sc.recoverDelay))) paddle = 1;
      if (!last || last[1] !== lean || last[2] !== trim || last[3] !== paddle) { last = [i, lean, trim, paddle]; inputs.push(last); }
      P.setInput({ lean, trim, paddle });
      const b = P.step(H);
      if (b.status !== status) { status = b.status; events.push([i + 1, status]); }
      if ((i + 1) % every === 0 || i + 1 === steps) records.push(row(i + 1));
    }
    P.setInput(null);
    return { name: sc.name, launch: sc.launch, tick0, time0, timeEnd: P.getState().time, steps, every, inputs, events,
      initial: { position: initial.position, quaternion: initial.quaternion, velocity: initial.velocity, surfaceQ: initial.surfaceU * 22, deckPosition: initial.deckPosition }, records };
  }, { sc, every, STATUS });
  console.log(sc.name, 'steps', r.steps, 'records', r.records.length, 'events', JSON.stringify(r.events), ((Date.now() - started) / 1000).toFixed(1) + ' s');
  results.push(r);
}
await browser.close();

const fixture = { meta: setup.meta, config: setup.config, waveKeys: setup.waveKeys, fields: FIELDS, statusNames: STATUS, scenarios: results };
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(fixture));
console.log('wrote', out, 'bytes', JSON.stringify(fixture).length);
console.log('meta', JSON.stringify(setup.meta));
