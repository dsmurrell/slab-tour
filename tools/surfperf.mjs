// node tools/surfperf.mjs [riders] [seconds]   where the frame time goes in the surf mode: simulation steps against drawing.
import { chromium } from 'playwright';
import { still } from './still.mjs';
const srv = await still(), [riders = '4', secs = '14'] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal', '--mute-audio'] }), p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
p.on('pageerror', e => console.log('page:', String(e.stack).slice(0, 400)));
await p.goto(`${srv.url}/#test${process.argv[4] ?? ''}`); await p.waitForFunction('window.ready', null, { timeout: 40000 });
await p.evaluate(async n => { const [{ WaveField }, { FORMATS }, { VESTS }, { SPOTS }] = await Promise.all([import('/src/peel/wave.ts'), import('/src/sim/heatRules.ts'), import('/src/sim/liveHeat.ts'), import('/src/sim/spots.ts')]);
  const riders = Array.from({ length: n }, (_, i) => ({ id: i ? 'bot' + i : 'you', name: i ? 'Rival ' + i : 'You', vest: VESTS[i], human: !i }));
  app.startSurf({ spot: SPOTS[0], field: new WaveField({ scale: 0.45 }), side: 1, riders, me: 'you', format: FORMATS.quick, returnMode: 'ski', assist: 1, tag: 'Perf', seed: 3 });
  if (location.hash.includes('shore')) Object.defineProperty(app.surf.heat.session, 'waitAngle', { get: () => 12 });
  const s = app.surf, P = window.perf = { step: 0, steps: 0, render: 0, frames: 0, t0: performance.now() }, st = s.heat.step.bind(s.heat), rn = s.view.render.bind(s.view);
  s.heat.step = m => { const t = performance.now(); st(m); P.step += performance.now() - t; P.steps++; }; s.view.render = d => { const t = performance.now(); rn(d); P.render += performance.now() - t; P.frames++; }; }, +riders);
for (let t = 0; t < +secs; t += 2) { await p.waitForTimeout(2000); console.log(await p.evaluate(() => { const P = window.perf, T = (performance.now() - P.t0) / 1000, r = `${T.toFixed(0)}s: ${(P.frames / T).toFixed(0)} frames/s, ${(P.steps / T).toFixed(0)} steps/s, step ${(P.step / Math.max(1, P.steps)).toFixed(2)} ms, draw call ${(P.render / Math.max(1, P.frames)).toFixed(1)} ms, clock ${app.surf.heat.clock.toFixed(1)}`; P.step = P.steps = P.render = P.frames = 0; P.t0 = performance.now(); return r; })); }
await b.close(); await srv.close();
