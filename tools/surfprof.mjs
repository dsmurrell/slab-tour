// node tools/surfprof.mjs [title|heat]   CPU profile of the page for 5 s: the functions with the most self time.
import { chromium } from 'playwright';
import { still } from './still.mjs';
const srv = await still(), what = process.argv[2] ?? 'title';
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal', '--mute-audio'] }), p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
await p.goto(`${srv.url}/#test`); await p.waitForFunction('window.ready', null, { timeout: 40000 }); await p.waitForTimeout(4000);
const c = await p.context().newCDPSession(p); await c.send('Profiler.enable'); await c.send('Profiler.start'); await p.waitForTimeout(5000); const { profile } = await c.send('Profiler.stop');
const nodes = new Map(profile.nodes.map(n => [n.id, n])), self = new Map(); let tot = 0; for (const id of profile.samples) { const f = nodes.get(id).callFrame, k = `${f.functionName || '(anon)'} ${f.url.split('/').pop().split('?')[0]}:${f.lineNumber + 1}`; self.set(k, (self.get(k) ?? 0) + 1); tot++; }
for (const [k, n] of [...self].sort((a, b) => b[1] - a[1]).slice(0, 16)) console.log((100 * n / tot).toFixed(1).padStart(5) + '%', k);
console.log('fps', await p.evaluate('Math.round(app.fps)')); await b.close(); await srv.close();
