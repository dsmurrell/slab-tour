// node tools/surfshot.mjs <outdir> [query] [script]   drives the ?surf prototype headlessly and saves frames.
// script: comma list of steps "seconds[:keys][@name]" where keys are letters g(o) s(tall) d(ive) l(eft) r(ight) u(p) n(down), and @name saves a screenshot after the step. "catch" = wait for a wave and paddle into it.
import { chromium } from 'playwright';
import { still } from './still.mjs';
const srv = await still();
const [out, query = 'scale=0.45', script = 'catch,2@a,3@b,3@c'] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal', '--mute-audio'] }), p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text().slice(0, 300)); }); p.on('pageerror', e => console.log('page:', String(e.stack).slice(0, 400)));
await p.goto(`${srv.url}/?surf&hold&${query}`); await p.waitForFunction('window.ready || window.fail', null, { timeout: 40000 });
const adv = (s, i = {}) => p.evaluate(([s, i]) => SD.adv(s, i), [s, i]);
for (const step of script.split(',')) {
  const [body, name] = step.split('@'); let r;
  if (body === 'catch') { for (let k = 0; k < 400; k++) { r = await adv(0.25, {}); const c = await p.evaluate('Math.sqrt(SD.session.L)'); if (r.phase === 'lineup' && r.eta < 4 * c && r.eta > 0.3) break; } for (let k = 0; k < 60 && r.phase !== 'riding'; k++) r = await adv(0.25, { go: true }); }
  else { const [secs, keys = ''] = body.split(':'); r = await adv(+secs, { go: keys.includes('g'), stall: keys.includes('s'), dive: keys.includes('d'), sx: keys.includes('l') ? -1 : keys.includes('r') ? 1 : 0, sy: keys.includes('u') ? 1 : keys.includes('n') ? -1 : 0 }); }
  console.log(step, JSON.stringify(r)); if (name) await p.screenshot({ path: `${out}/${name}.png` });
}
await b.close(); await srv.close();
