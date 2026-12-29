// node tools/peelshot.mjs <outdir> [name|query|WxH ...]      PNGs from the ?peeldev harness (PEEL water renderer).
//   query: t=<s>&cam=x,y,z&look=x,y,z&lookname=<preset>&q=<0|1|2>&scale=<L>[&fov=57][&focus=x,y,z][&solids]
//   spots: spot=<id>&view=side|line|aerial|peak[&n=<wave>][&along=<0..1>][&stage=<lip flight 0..>][&seed=1]  (see src/peeldev.ts)
//   node tools/peelshot.mjs --spots <outdir> [id ...]        the three standard views of every (or the named) spot.
//   e.g.  node tools/peelshot.mjs shots/peel "lineup|t=24&cam=22,4.9,12&look=-6,2.2,3" "aerial|t=40&cam=120,90,-60&look=0,0,40|1920x1080"
// node tools/peelshot.mjs --bench [WxH ...]                   frame time, draw calls and triangles per quality level.
// With no jobs: a default set of views.
import { chromium } from 'playwright'; import { mkdirSync } from 'node:fs';
const URL = 'http://127.0.0.1:5211/?peeldev&', args = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal', '--mute-audio'] });
const open = async (name, q, wh = '1280x720') => {
  const [width, height] = wh.split('x').map(Number), p = await b.newPage({ viewport: { width, height } }), seen = new Set();
  p.on('console', m => { const t = m.text().slice(0, 1500); if (['error', 'warning'].includes(m.type()) && !seen.has(t) && seen.size < 8) { seen.add(t); console.log(name, m.type(), t); } });
  p.on('pageerror', e => console.log(name, 'PAGEERR', String(e.stack).slice(0, 800)));
  await p.goto(URL + q); await p.waitForFunction('window.ready||window.fail', null, { timeout: 60000 });
  const f = await p.evaluate('window.fail'); if (f) console.log(name, 'FAIL', f);
  return p;
};
if (args[0] === '--bench') {
  const sizes = args.slice(1).length ? args.slice(1) : ['1280x720', '1920x1080'];
  for (const wh of sizes) for (const q of [2, 1, 0]) {
    const p = await open('bench', `t=33.6&cam=22,4.9,12&look=-6,2.2,3&q=${q}`, wh);
    const r = await p.evaluate('PD.bench(120)');
    console.log(`${wh} q${q}: ${r.ms} ms/frame (cpu ${r.cpuMs}, bake ${r.bakeMs})  ${r.width}x${r.height} msaa ${r.msaa}  ${r.calls} calls  ${(r.triangles / 1e6).toFixed(2)} M tris  ${r.points} points  ${r.waves} waves (${r.nearWaves} near)`);
    await p.close();
  }
} else {
  const spots = args[0] === '--spots'; if (spots) args.shift();
  const ids = ['home', 'sintra', 'itacoa', 'wedge', 'arica', 'fronton', 'chopes', 'pipe'];
  if (spots) { const [d, ...pick] = args; args.length = 0; args.push(d, ...(pick.length ? pick : ids).flatMap(id => [`${id}-side|spot=${id}&view=side`, `${id}-line|spot=${id}&view=line`, `${id}-aerial|spot=${id}&view=aerial&along=.45|1600x900`])); }
  const [dir, ...rest] = args; if (!dir) { console.error('usage: node tools/peelshot.mjs <outdir> [name|query|WxH ...] | --bench [WxH ...]'); process.exit(1); } mkdirSync(dir, { recursive: true });
  const jobs = rest.length ? rest.map(a => a.split('|')) : [
    ['lineup', 't=20&cam=18,1.6,-40&look=18,1.2,0'], ['shoulder', 't=33.6&cam=22,4.9,12&look=-6,2.2,3'], ['aerial', 't=46&cam=150,110,-90&look=0,0,60'],
    ['half', 't=23.7&cam=11,2.5,6&look=-3,1.1,1.5&scale=0.5'], ['third', 't=19.9&cam=7.7,1.7,4.2&look=-2.1,0.8,1&scale=0.35'],
  ];
  for (let i = 0; i < jobs.length; i += 3) await Promise.all(jobs.slice(i, i + 3).map(async ([name, q = '', wh]) => {
    try { const p = await open(name, q, wh); const s = await p.evaluate('PD.water.stats'); await p.screenshot({ path: `${dir}/${name}.png` }); console.log(name, 'ok', `${s.width}x${s.height} ${s.calls} calls ${(s.triangles / 1e6).toFixed(2)}M tris cpu ${s.cpuMs.toFixed(1)}ms`); await p.close(); }
    catch (e) { console.log(name, 'ERR', e.message.slice(0, 400)); }
  }));
}
await b.close();
