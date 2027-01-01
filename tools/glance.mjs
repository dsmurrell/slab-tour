// node tools/glance.mjs <outdir> <name> [spot:size:secs[:cam[:plan]],...]   photographs fixed moments of a wave (a computer rider at the controls), always the same ones, to compare looks before and after a change.
// `secs` counts from the catch; cam is chase, side or beach; plan is line or tube. Prints the milliseconds the graphics card needs for a frame.
import { chromium } from 'playwright';
import { still } from './still.mjs';
const [out, name, list = 'chopes:1:2.5,chopes:1:5:beach,pipe:2:3,fronton:1.5:3,home:1:3,wedge:1:3,arica:1:3:beach,sintra:1:4'] = process.argv.slice(2), srv = await still();
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal', '--mute-audio'] }), files = [];
const W = +(process.env.W ?? 2); await Promise.all([...Array(W).keys()].map(async w => { const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); p.on('pageerror', e => console.log('page:', String(e.stack).slice(0, 400))); p.on('console', m => { if (m.type() === 'error' || /shader|GLSL/i.test(m.text())) console.log('console:', m.text().slice(0, 900)); });
  await p.goto(`${srv.url}/#test`); await p.waitForFunction('window.ready', null, { timeout: 40000 });
  const items = list.split(','); for (let i = w; i < items.length; i += W) { const [spot, size, secs, cam = 'chase', plan = 'line'] = items[i].split(':');
    const r = await p.evaluate(async ([spot, size, secs, cam, plan, opt]) => { const [{ spotSurf }, { VESTS }] = await Promise.all([import('/src/sim/surfSetup.ts'), import('/src/sim/liveHeat.ts')]), s = spotSurf(spot, 5, size);
      app.startSurf({ spot: s.spot, field: s.field, side: s.side, sky: s.sky, lineup: s.lineup, riders: [{ id: 'you', name: 'You', vest: VESTS[0], human: true }], me: 'you', format: null, returnMode: 'ski', tag: s.spot.name, seed: 5 }); app.paused = true;
      const S = app.surf.heat.session, v = app.surf.view, me = S.surfer('you'), c = Math.sqrt(S.L); me.pilot.level = 1; let up = 0, n = 0; const it = { sx: 0, sy: 0, go: false, stall: false, dive: false };
      while (up < secs && n++ < 180 * 200) { const on = me.phase === 'riding'; if (on) up += 1 / 180; it.go = !on && me.eta < 5 * c; it.stall = on && plan === 'tube' && up > 1; S.step({ you: it }); if (up > secs - 2 && n % 6 === 0) v.render(1 / 30); }
      v.mode = cam; if (opt) v.water.setOptions?.(opt); for (let k = 0; k < 90; k++) v.render(1 / 30);
      document.querySelectorAll('#ui > *').forEach(e => { e.style.visibility = 'hidden'; }); const gl = v.eng.renderer?.getContext?.() ?? document.querySelector('#gl').getContext('webgl2'), px = new Uint8Array(4), t0 = performance.now(); for (let k = 0; k < 20; k++) { v.render(1 / 60); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); } return `${me.phase} ${((performance.now() - t0) / 20).toFixed(1)} ms`; }, [spot, +size, +secs, cam, plan, process.env.OPT ? JSON.parse(process.env.OPT) : null]);
    const f = `${out}/${name}-${i}.png`; await p.waitForTimeout(80); await p.screenshot({ path: f }); files[i] = f; console.log(items[i], r); } }));
await b.close(); await srv.close();
const { execFileSync } = await import('node:child_process'); execFileSync('python3', ['-c', `
from PIL import Image
import sys
n=sys.argv[2:]; W=Image.new('RGB',(1600,450*((len(n)+1)//2)))
for i,x in enumerate(n): W.paste(Image.open(x).convert('RGB').resize((800,450)),((i%2)*800,(i//2)*450))
W.save(sys.argv[1])`, `${out}/${name}.png`, ...files]); console.log(`${out}/${name}.png`);
