// node tools/hubplay.mjs [outdir] [WxH]   new career, walk the beach with real keys, open places.
import { chromium } from 'playwright';
const out = process.argv[2] || '/private/tmp/claude-501/s/342897122785/scratchpad', [W, H] = (process.argv[3] || '1280x720').split('x').map(Number);
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal', '--mute-audio'] }), ctx = await b.newContext({ viewport: { width: W, height: H } }), p = await ctx.newPage(), bad = [];
p.on('console', m => { if (m.type() === 'error') bad.push(m.text().slice(0, 300)); }); p.on('pageerror', e => bad.push(String(e.stack).slice(0, 500)));
await p.goto('http://127.0.0.1:5211/#test'); await p.waitForFunction('window.ready||window.fail'); await p.waitForTimeout(600);
const scr = () => p.evaluate('app.screenName'), shot = async n => { await p.waitForTimeout(500); await p.screenshot({ path: `${out}/hp-${n}-${W}x${H}.png` }); console.log(n, await scr(), await p.evaluate('app.hub?JSON.stringify({near:app.hub.near,x:+app.hub.pos.x.toFixed(1),z:+app.hub.pos.z.toFixed(1),on:app.hubOn}):""')); };
const click = async t => { await p.locator(`button:text-is("${t}")`).first().click(); await p.waitForTimeout(300); };
await click('New career'); await click('Start career'); await click('Go to the beach'); await shot('1-beach');
await p.keyboard.down('ArrowLeft'); await p.keyboard.down('Shift'); await p.waitForTimeout(1200); await p.keyboard.up('ArrowLeft'); await p.keyboard.up('Shift'); await shot('2-walked');
await p.evaluate('app.hub.standAt("shop")'); await p.waitForTimeout(300); const near = await p.evaluate('app.hub.near'); await shot('2b-shop'); await p.keyboard.press('Enter'); await shot('3-entered'); await p.keyboard.press('Escape'); await shot('4-back');
for (const k of ['coach', 'shaper', 'board', 'van', 'water']) { await p.locator(`[data-k="${k}"]`).first().evaluate(e => e.click()).catch(e => bad.push('click ' + k + ': ' + e.message.slice(0, 80))); await p.waitForTimeout(400); console.log(k, '->', await scr()); if (k === 'coach' || k === 'water') await shot('5-' + k); await p.keyboard.press('Escape'); await p.waitForTimeout(300); if (await scr() !== 'beach') bad.push('not back on beach after ' + k + ': ' + await scr()); }
await p.locator('[data-k="contest"]').first().evaluate(e => e.click()); await shot('6-contest'); await p.keyboard.press('Escape'); await shot('7-back');
console.log('near was', near, bad.length ? bad : 'no errors'); await b.close();
