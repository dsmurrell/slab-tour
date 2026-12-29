// node tools/titleshot.mjs <outdir> [seconds]   the title screen and its backdrop over time.
import { chromium } from 'playwright';
import { still } from './still.mjs';
const srv = await still(), [out, secs = '14'] = process.argv.slice(2), b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal', '--mute-audio'] }), p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); let errs = 0;
p.on('console', m => { if (m.type() === 'error') { errs++; console.log('console:', m.text().slice(0, 300)); } }); p.on('pageerror', e => { errs++; console.log('page:', String(e.stack).slice(0, 500)); });
await p.goto(`${srv.url}/#test`); await p.waitForFunction('window.ready', null, { timeout: 40000 }); for (let t = 0; t <= +secs; t += 3.5) { await p.waitForTimeout(3500); await p.screenshot({ path: `${out}/title${Math.round(t)}.png` }); console.log(t, await p.evaluate('Math.round(app.fps)')); }
console.log('errors', errs); await b.close(); await srv.close();
