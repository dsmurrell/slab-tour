// node tools/hubshot.mjs <outdir> [name|query|WxH|js ...]   PNGs of the beach hub. With no jobs: every spot, plus portrait.
import { chromium } from 'playwright'; import { mkdirSync } from 'node:fs';
const [dir, ...args] = process.argv.slice(2); if (!dir) { console.error('usage: node tools/hubshot.mjs <outdir> [name|query|WxH|js ...]'); process.exit(1); } mkdirSync(dir, { recursive: true });
const spots = ['home', 'sintra', 'itacoa', 'wedge', 'arica', 'fronton', 'chopes', 'pipe'];
const jobs = args.length ? args.map(a => { const s = a.split('|'); return [...s.slice(0, 3), s.slice(3).join('|')]; }) : [...spots.map(s => [s, `spot=${s}&t=3`]), ...['shop', 'shaper', 'coach', 'contest', 'water', 'van', 'board'].map(p => ['at-' + p, `at=${p}&t=2`]), ...['home', 'chopes', 'wedge'].map(s => [s + '-tall', `spot=${s}&t=3`, '390x844'])];
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal'] });
const run = async ([name, q = '', wh = '1280x720', js = '']) => {
  const [width, height] = (wh || '1280x720').split('x').map(Number), p = await b.newPage({ viewport: { width, height } }), seen = new Set();
  p.on('console', m => { const t = m.text().slice(0, 900); if (['error', 'warning'].includes(m.type()) && !seen.has(t) && seen.size < 6) { seen.add(t); console.log(name, m.type(), t); } }); p.on('pageerror', e => console.log(name, 'PAGEERR', String(e.stack).slice(0, 600)));
  try { await p.goto('http://127.0.0.1:5211/?hubdev&' + q); await p.waitForFunction('window.ready||window.fail', null, { timeout: 45000 }); const f = await p.evaluate('window.fail'); if (f) console.log(name, 'FAIL', f); if (js) console.log(name, JSON.stringify(await p.evaluate(js))); await p.evaluate('H.hub.render()'); await p.screenshot({ path: `${dir}/${name}.png` }); console.log(name, 'ok'); } catch (e) { console.log(name, 'ERR', e.message.slice(0, 400)); } await p.close(); };
for (let i = 0; i < jobs.length; i += 4) await Promise.all(jobs.slice(i, i + 4).map(run)); // a few at a time: each page owns a GPU context
await b.close();
