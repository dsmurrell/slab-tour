// node tools/bigshot.mjs <outdir> [spot] [size] [seconds]   a rival bot surfing a break at a given swell size, camera on the bot; screenshots while it rides.
import { chromium } from 'playwright';
import { still } from './still.mjs';
const srv = await still(), [out, spot = 'pipe', size = '2', secs = '70'] = process.argv.slice(2), b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal', '--mute-audio'] }), p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); let errs = 0;
p.on('pageerror', e => { errs++; console.log('page:', String(e.stack).slice(0, 400)); });
await p.goto(`${srv.url}/#test`); await p.waitForFunction('window.ready', null, { timeout: 40000 });
await p.evaluate(async ([spot, size]) => { const [{ spotSurf }, { VESTS }, { rivalDriver }] = await Promise.all([import('/src/sim/surfSetup.ts'), import('/src/sim/liveHeat.ts'), import('/src/sim/rivalDriver.ts')]); const s = spotSurf(spot, 7, size);
  app.startSurf({ spot: s.spot, field: s.field, side: s.side, sky: s.sky, lineup: s.lineup, riders: [{ id: 'you', name: 'You', vest: VESTS[0], human: true }, { id: 'bot', name: 'Bot', vest: VESTS[1], human: false }], me: 'you', format: null, returnMode: 'ski', assist: 1, tag: 'Big day', seed: 7, setup: h => h.drive('bot', rivalDriver(0.7, 11)) }); app.surf.view.focusId = 'bot'; }, [spot, +size]);
let n = 0; for (let t = 0; t < +secs * 2.5 && n < 12; t++) { await p.waitForTimeout(400); const s = await p.evaluate(() => { const b = app.surf.heat.session.surfer('bot'), f = app.surf.heat.session.field, w = b.ride ? f.waves(app.surf.heat.session.t).find(x => x.id === b.ride.wave) : null; return { phase: b.phase, barrel: b.board.ride.inBarrel, rt: b.ride ? +(app.surf.heat.session.t - b.ride.start).toFixed(1) : 0, y: +b.board.p[1].toFixed(1), crest: +f.heightAt(b.board.p[0], f.crest(b.board.p[0]) + (w ? 0 : 0), app.surf.heat.session.t).toFixed(1), fps: Math.round(app.fps) }; });
  if (s.phase === 'riding') { await p.screenshot({ path: `${out}/big-${spot}-${n++}.png` }); console.log(n - 1, JSON.stringify(s)); } }
console.log('errors', errs, 'shots', n); await b.close(); await srv.close();
