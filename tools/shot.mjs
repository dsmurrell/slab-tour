// node tools/shot.mjs "out.png|query|secs|WxH|stopOn" ...   render frames headlessly from the ?hold harness
import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal'] });
const jobs = process.argv.slice(2).map(s => s.split('|'));
await Promise.all(jobs.map(async ([out, q = '', secs = '4', wh = '1280x720', stop = '']) => { const [width, height] = wh.split('x').map(Number); const p = await b.newPage({ viewport: { width, height } }); const seen = new Set();
  p.on('console', m => { const t = m.text().slice(0, 600); if (['error', 'warning'].includes(m.type()) && !seen.has(t) && seen.size < 6) { seen.add(t); console.log(out, m.type(), t); } }); p.on('pageerror', e => console.log(out, 'PAGEERR', String(e.stack).slice(0, 600)));
  await p.goto('http://127.0.0.1:5211/?hold&' + q); try { await p.waitForFunction('window.ready||window.fail', null, { timeout: 30000 }); const f = await p.evaluate('window.fail'); if (f) console.log(out, 'FAIL', f); else { const r = await p.evaluate(`(()=>{const r=G.adv(${secs}${stop ? `,'${stop}'` : ''});return r.t.toFixed(2)+' '+r.mode+' x'+r.x.toFixed(1)+' v'+r.v.toFixed(2)+' V'+r.V.toFixed(1)+(r.tube?' TUBE':'')})()`); await p.waitForTimeout(250); await p.evaluate('G.v.render()'); await p.screenshot({ path: out }); console.log(out, r); } } catch (e) { console.log(out, 'ERR', e.message.slice(0, 300)); } await p.close(); }));
await b.close();
