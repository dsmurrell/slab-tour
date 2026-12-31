// node tools/playtest.mjs <outdir> [spot] [size] [seconds] [plan]   plays a free surf with the keyboard, as a player would, and saves a labelled screenshot of each moment.
// plan: ride (catch, then hands off), forward (keep W held), air (steer up the face, pop, roll), stall (hold Shift 1 s in), hard (hold S), moves (J, K, L in turn), off (Q after 2 s), foam (ride until the white water takes over, then hold Shift)
import { chromium } from 'playwright';
import { still } from './still.mjs';
const srv = await still(), [out, spot = 'home', size = '1', secs = '60', plan = 'ride'] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal', '--mute-audio'] }), p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); let errs = 0;
p.on('console', m => { if (m.type() === 'error') { errs++; console.log('console:', m.text().slice(0, 300)); } }); p.on('pageerror', e => { errs++; console.log('page:', String(e.stack).slice(0, 400)); });
await p.goto(`${srv.url}/#test`); await p.waitForFunction('window.ready', null, { timeout: 40000 });
await p.evaluate(async ([spot, size]) => { const [{ spotSurf }, { VESTS }] = await Promise.all([import('/src/sim/surfSetup.ts'), import('/src/sim/liveHeat.ts')]); const s = spotSurf(spot, 5, size);
  app.startSurf({ spot: s.spot, field: s.field, side: s.side, sky: s.sky, lineup: s.lineup, riders: [{ id: 'you', name: 'You', vest: VESTS[0], human: true }], me: 'you', format: null, returnMode: 'ski', tag: s.spot.name, seed: 5 }); }, [spot, +size]);
const state = () => p.evaluate(() => { const s = app.surf, me = s.heat.session.surfer('you'), b = me.board, r = b.ride, v = s.view, c = v.cp; return { ph: me.phase, eta: +me.eta.toFixed(1), rt: me.ride ? +(s.heat.session.t - me.ride.start).toFixed(1) : 0, riding: r.riding, barrel: r.inBarrel, foam: r.inFoam, air: r.airborne, st: b.status, kmh: Math.round(Math.hypot(b.v[0], b.v[2]) * 3.6), cam: [c.x - b.p[0], c.y - b.p[1], c.z - b.p[2]].map(x => +x.toFixed(1)), tip: document.querySelector('.sh-tip')?.textContent ?? '', call: document.querySelector('.sh-call')?.textContent ?? '', fps: Math.round(app.fps), under: +(s.heat.session.field.heightAt(b.p[0], b.p[2], s.heat.session.t) - b.p[1]).toFixed(2), probe: +s.heat.session.field.waterProbe([b.p[0], b.p[1] + 0.25, b.p[2]], s.heat.session.t).distance.toFixed(2) }; });
const seen = new Set(), shot = async (name, s) => { if (seen.has(name)) return; seen.add(name); await p.screenshot({ path: `${out}/pt-${spot}-${plan}-${name}.png` }); console.log(name.padEnd(9), JSON.stringify(s)); };
let held = null; const hold = async k => { if (held === k) return; if (held) await p.keyboard.up(held); held = k; if (k) await p.keyboard.down(k); };
let rides = 0, was = false, mv = 0;
for (let i = 0; i < +secs * 5; i++) { const s = await state(), on = s.ph === 'riding';
  if (on && !was) rides++; was = on;
  if (s.ph === 'lineup' && !on) { if (s.eta > 9) await shot('wait-far', s); else if (s.eta > 3.5 && s.eta < 5) await shot('wait-near', s); if (s.eta < 2.6 && s.eta > 0) { await hold('KeyW'); await shot('paddle', s); } else await hold(null); }
  else if (on) { if (s.rt < 0.6 && plan !== 'forward') { if (plan !== 'air') await hold(null); await shot('takeoff', s); } else if (s.rt > 1.4 && s.rt < 2) await shot('ride', s);
    if (s.barrel) await shot('barrel', s); if (s.air) await shot('air', s); if (s.foam) { await shot('foam', s); if (process.env.V) console.log('  foam', s.rt, s.under, s.probe, s.cam.join(',')); }
    if (plan === 'air' && s.rt > 1.5 && s.rt < 9) { const f = await p.evaluate(() => app.surf.heat.session.surfer('you').board.ride.facePosition); if (f > 0.6) { await p.keyboard.press('Space', { delay: 90 }); await p.waitForTimeout(150); await p.keyboard.press('KeyK', { delay: 90 }); await shot('trick', await state()); } else { await p.keyboard.down(process.env.INTO ?? 'KeyD'); await p.waitForTimeout(150); await p.keyboard.up(process.env.INTO ?? 'KeyD'); } }
    if (plan === 'stall' && s.rt > 1) { await hold('ShiftLeft'); if (s.rt > 1.8) await shot('stall', s); }
    if (plan === 'hard' && s.rt > 1) { await hold('KeyS'); if (s.rt > 1.8) await shot('hard', s); }
    if (plan === 'moves' && s.rt > 1.2 && s.rt > 1.2 + mv * 1.6) { const k = ['KeyJ', 'KeyK', 'KeyL'][mv++ % 3]; await p.keyboard.down(k); await p.waitForTimeout(260); await shot('move' + mv, await state()); await p.keyboard.up(k); }
    if (plan === 'off' && s.rt > 2) { await p.keyboard.press('KeyQ'); await p.waitForTimeout(900); await shot('off', await state()); }
    if (plan === 'foam' && s.foam) { await hold('ShiftLeft'); await p.waitForTimeout(1300); await shot('duckout', await state()); }
    if (s.rt > 4 && s.rt < 4.6) await shot('ride4', s); if (s.rt > 8 && s.rt < 8.6) await shot('ride8', s); }
  else { await hold(null); if (s.ph === 'inside') await shot('inside', s); if (s.ph === 'ski') await shot('ski', s); if (s.st !== 'active') await shot('wipe', s); if (rides >= 2 && s.ph === 'lineup') break; }
  if (rides >= 3) break; await p.waitForTimeout(200); }
{ const { execFileSync } = await import('node:child_process'); execFileSync('python3', ['-c', `
from PIL import Image
import sys
n=sys.argv[2:]; W=Image.new('RGB',(1280,360*((len(n)+1)//2)))
for i,x in enumerate(n): W.paste(Image.open(sys.argv[1]+x+'.png').resize((640,360)),((i%2)*640,(i//2)*360))
W.save(sys.argv[1]+'sheet.png')`, `${out}/pt-${spot}-${plan}-`, ...[...seen].filter(n => !(process.argv[7] ?? '').split(',').includes(n)).slice(0, 8)]); }
console.log('errors', errs, 'rides', rides, 'shots', [...seen].join(' ')); await b.close(); await srv.close();
