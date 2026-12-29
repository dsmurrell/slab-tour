// node tools/peel-fixture.mjs [out.json]
// Records reference values from the public PEEL page (CC0) into tests/fixtures/peel-wave.json,
// for tests/peel-wave.test.ts. It only loads the page and reads window.PEEL; nothing is
// sent to the site beyond the page's own requests. Sets mode, 1x size, default settings.
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const URL = 'https://sadastra.com/peel.html';
const out = resolve(process.argv[2] ?? resolve(dirname(fileURLToPath(import.meta.url)), '../tests/fixtures/peel-wave.json'));

const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal', '--mute-audio'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('pageerror', e => console.log('PAGEERR', String(e).slice(0, 300)));
await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction('window.PEEL && typeof window.PEEL.sampleSurface === "function"', null, { timeout: 90000 });

const fixture = await page.evaluate(() => {
  const P = window.PEEL;
  const notes = [];
  // --- make sure: Sets mode, 1x, default wave settings, no authored reef/contour, no map start.
  P.pause(true);
  if (P.getWaveSize().multiplier !== 1) { P.setWaveSize(1); notes.push('reset wave size to 1x'); }
  if (P.getState().conditions.sessionMode !== 'sets') { P.setSessionMode('sets'); notes.push('switched to sets mode'); }
  const schema = P.parameterSchema();
  const waveKeys = schema.filter(p => p.effect === 'wave').map(p => p.key);
  const defaults = Object.fromEntries(schema.filter(p => p.effect === 'wave').map(p => [p.key, p.default]));
  const off = waveKeys.filter(k => P.getState().conditions[k] !== defaults[k]);
  if (off.length) { P.setConditions(Object.fromEntries(off.map(k => [k, defaults[k]]))); notes.push('reset to default: ' + off.join(',')); }
  const conditions = P.getState().conditions;
  const meta = {
    url: location.href, version: P.version, build: P.build, buildId: window.PEEL_BUILD?.id ?? null,
    recorded: new Date().toISOString(), userAgent: 'chrome (playwright channel)', notes,
    waveSize: P.getWaveSize().multiplier, sessionMode: conditions.sessionMode, fixedStep: P.getState().fixedStep,
    surferMapStart: P.getSurferMapStart(), reefSpline: P.getReefSpline(), breakPlans: P.getBreakPlans(), breakStretch: P.getBreakStretch(),
    compatibility: (() => { try { return P.getStandardCompatibility(); } catch (e) { return String(e); } })(),
  };
  const config = Object.fromEntries(waveKeys.map(k => [k, conditions[k]]));
  const stillOff = waveKeys.filter(k => config[k] !== defaults[k]);
  if (stillOff.length || meta.waveSize !== 1 || meta.sessionMode !== 'sets' || meta.reefSpline.length || meta.breakPlans.sets.length ||
      meta.breakStretch.sets.scale !== 1 || meta.breakStretch.sets.offset !== 0)
    throw new Error('PEEL is not in the default Sets 1x state: ' + JSON.stringify({ stillOff, meta }));

  // --- set schedule: eventList(t) through getWaves.
  const waveTimes = [0, 5, 10, 21.9, 22, 25, 33, 40, 44, 50, 60, 66, 70, 86.5, 90, 100, 130, 152, 400, 1000, 3000];
  const waves = waveTimes.map(t => ({ t, list: P.getWaves(t) }));

  // --- reef and native break contour.
  const xs = [-240, -180, -120, -60, -20, 0, 20, 60, 120, 180, 240];
  const reefXs = []; for (let x = -250; x <= 250; x += 12.5) reefXs.push(x);
  const reef = reefXs.map(x => { const r = P.sampleReef(x, 0); return [x, r.incoming, r.response, P.sampleBreakContour(x, 'sets')]; });

  // --- surface grid on the focus wave (sampleSurface always uses the wave whose age is nearest 1.6 s).
  // Wave ids 0,1,2 arrive at 22, 33, 44 s. Column age = wave age - breakLine(x)/speed, which spans
  // about -19 s (x=240) to +19 s (x=-240), so these times cover swell, shoaling, pitching, bore and faded columns.
  const times = [8, 16, 21, 22.6, 23.2, 24.5, 28.5, 31, 33.4, 34.1, 36, 39.5, 42, 44.5, 45.3, 47, 52, 58, 66];
  const qs = [0, 0.5, 1, 2, 3, 4, 5, 5.5, 6, 7, 8, 9, 10, 11, 12, 12.5, 13, 14, 15, 16, 17, 18, 19, 20, 21, 21.5, 22];
  const surface = [];
  for (const t of times) for (const x of xs) {
    const rows = qs.map(q => { const s = P.sampleSurface(x, q / 22, t); return [...s.position, ...s.normal, ...s.fluidVelocity, ...s.geometricVelocity]; });
    surface.push({ t, x, rows });
  }
  const focus = times.map(t => { const ws = P.getWaves(t); let best = null, score = 1e9; for (const w of ws) { const s = Math.abs(t - w.arrival - 1.6); if (s < score) { best = w; score = s; } } return [t, best ? best.id : null]; });

  // --- full fluid records (speed, jet weight, outflow, upface, along) on a subset.
  const fluid = [];
  for (const t of [23.2, 34.1, 36, 45.3, 47]) for (const x of [-120, -20, 0, 20, 60]) for (const q of [3, 5.5, 7, 9, 11, 12.5, 13, 15, 17, 19]) {
    const f = P.sampleFluid(x, q / 22, t);
    fluid.push({ t, x, q, velocity: f.velocity, geometricVelocity: f.geometricVelocity, upface: f.upface, along: f.along, speed: f.speed, jetWeight: f.jetWeight, outflow: f.outflow });
  }

  // --- profiles of explicitly chosen waves (any id, not only the focus wave), with setDetails and lipContact.
  const profiles = [];
  for (const [t, id] of [[23.2, 0], [34.1, 0], [34.1, 1], [36, 1], [36, 0], [45.3, 2], [45.3, 1], [47, 2], [52, 2], [58, 1], [66, 2], [16, 0], [16, 1], [100, 16], [152, 34]])
    for (const x of [-180, -60, 0, 20, 120, 240]) {
      const r = P.inspectProfile(x, t, id);
      profiles.push({ t, id, x, wave: r.wave, state: r.state, contact: r.contact, step: 5, points: r.points.filter((_, i) => i % 5 === 0) });
    }

  // --- closest-point queries (closestSurface = global search + 5 Newton steps, then fluid).
  const closest = [];
  const push = (p, t, uGuess) => { const r = P.closestSurface(p, uGuess, t); closest.push({ p, t, uGuess, position: r.position, normal: r.normal, fluidVelocity: r.fluidVelocity, distance: r.distance, wave: r.wave }); };
  for (const t of [23.2, 34.1, 36, 45.3, 47, 58]) for (const x of [-120, -20, 0.37, 20, 60]) for (const q of [4, 6.5, 8, 10, 12.5, 15, 18]) {
    const s = P.sampleSurface(x, q / 22, t);
    for (const off of [-0.4, 0.25, 1.1]) push([s.position[0] + s.normal[0] * off, s.position[1] + s.normal[1] * off, s.position[2] + s.normal[2] * off], t, 0.27);
  }
  for (const p of [[0, 1, 0], [10, -3, 5], [3.3, 2.2, 8], [-40, 0.5, -30], [100, 4, 20], [249.995, 1, 0], [0, 0.4, 300], [0, -0.2, -300], [-200, 2, -100], [50, 6, 12]])
    for (const t of [23.2, 36, 47]) push(p, t, 0.6);

  // --- lip contact for explicit wave ids.
  const lip = [];
  for (const [t, id] of [[23.2, 0], [34.1, 1], [36, 1], [45.3, 2], [47, 2]]) for (const x of [-60, -20, 0, 20, 60]) lip.push({ t, id, x, ...P.lipContact(x, t, id) });

  return { meta, config, waves, reef, qs, focus, surface, fluid, profiles, closest, lip };
});

await browser.close();
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(fixture));
console.log('wrote', out, 'bytes', JSON.stringify(fixture).length);
console.log('meta', JSON.stringify({ ...fixture.meta, compatibility: undefined }));
console.log('surface cells', fixture.surface.length, 'fluid', fixture.fluid.length, 'profiles', fixture.profiles.length, 'closest', fixture.closest.length, 'lip', fixture.lip.length);
