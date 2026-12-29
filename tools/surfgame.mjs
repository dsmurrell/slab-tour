// node tools/surfgame.mjs <outdir> [format quick|club|pro|free] [riders] [seconds] [WxH]   starts the new surf mode inside the real game shell and plays it with a simple script.
import { chromium } from 'playwright';
import { still } from './still.mjs';
const srv = await still();
const [out, fmt = 'quick', riders = '2', secs = '40', size = '1280x720'] = process.argv.slice(2), [W, Hh] = size.split('x').map(Number);
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal', '--mute-audio'] }), p = await (await b.newContext({ viewport: { width: W, height: Hh }, hasTouch: Math.min(W, Hh) < 500, isMobile: Math.min(W, Hh) < 500 })).newPage(); let errs = 0;
p.on('console', m => { if (m.type() === 'error') { errs++; console.log('console:', m.text().slice(0, 300)); } }); p.on('pageerror', e => { errs++; console.log('page:', String(e.stack).slice(0, 400)); });
await p.goto(`${srv.url}/#test`); await p.waitForFunction('window.ready', null, { timeout: 40000 });
await p.evaluate(async ([fmt, n]) => { const [{ WaveField }, { FORMATS }, { VESTS }, { SPOTS }] = await Promise.all([import('/src/peel/wave.ts'), import('/src/sim/heatRules.ts'), import('/src/sim/liveHeat.ts'), import('/src/sim/spots.ts')]);
  const riders = Array.from({ length: n }, (_, i) => ({ id: i ? 'bot' + i : 'you', name: i ? 'Rival ' + i : 'You', vest: VESTS[i], human: !i }));
  app.startSurf({ spot: SPOTS[0], field: new WaveField({ scale: 0.45 }), side: 1, riders, me: 'you', format: fmt === 'free' ? null : FORMATS[fmt], returnMode: 'ski', assist: 1, tag: 'Test heat', seed: 3, onDone: h => { window.doneHeat = h.standings(); }, onQuit: () => { window.quit = true; } }); }, [fmt, +riders]);
const shot = n => p.screenshot({ path: `${out}/${n}.png` }); let k = 0;
for (let t = 0; t < +secs; t += 1) { const st = await p.evaluate(() => { const s = app.surf; if (!s) return null; const me = s.heat.session.surfer('you'); return { phase: me.phase, eta: me.eta, clock: s.heat.clock, tip: document.querySelector('.sh-tip')?.textContent, fps: Math.round(app.fps) }; }); if (!st) { console.log('surf gone:', await p.evaluate(() => JSON.stringify({ screen: app.screenName, hub: app.hubOn, bot: !!app.bot, trace: window.dropTrace }))); break; }
  if (st.phase === 'lineup' && st.eta < 2.2 && st.eta > 0) await p.keyboard.down('Space'); else if (st.phase !== 'lineup') await p.keyboard.up('Space'); if (st.phase === 'inside') await p.keyboard.press('KeyQ');
  if (t % 6 === 0 || process.env.V) console.log(t, JSON.stringify(st)); if (t % 6 === 0) { await shot('g' + k++); } await p.waitForTimeout(1000); }
console.log('errors', errs, 'done', JSON.stringify(await p.evaluate('window.doneHeat ?? null'))); await b.close(); await srv.close();
