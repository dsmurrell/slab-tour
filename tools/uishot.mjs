// node tools/uishot.mjs [outdir] [flow]   drives the real interface and saves a screenshot of every screen.
// Flows: all (default), menus, sizes, tour, lose, pad. Exits with 1 on any console error, overflow or stuck screen.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const out = process.argv[2] || '/private/tmp/claude-501/s/342897122785/scratchpad/ui', flow = process.argv[3] ?? 'all'; mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal', '--mute-audio'] }), bad = [];
async function open(W, H, touch = false) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: touch, isMobile: touch }), p = await ctx.newPage(); await p.addInitScript(() => { window.WebSocket = class extends EventTarget { send() {} close() {} }; }); // no hot reload in the middle of a run
  p.on('console', m => { if (m.type() === 'error') bad.push('console: ' + m.text().slice(0, 300)); }); p.on('pageerror', e => bad.push('page: ' + String(e.stack).slice(0, 500)));
  const ready = async () => { await p.waitForFunction('window.ready||window.fail', null, { timeout: 40000 }); await p.waitForTimeout(700); };
  await p.goto('http://127.0.0.1:5211/#test'); await ready();
  const g = { p, ready, tag: `${W}x${H}`,
    scr: () => p.evaluate('app.screenName'),
    /** Waits for one of these screens. */
    at: async (...names) => { try { await p.waitForFunction(n => n.includes(window.app.screenName), names, { timeout: 15000 }); } catch { bad.push(`stuck: wanted ${names}, on "${await g.scr()}"`); throw new Error(bad.at(-1)); } },
    key: async (...ks) => { for (const k of ks) { await p.keyboard.press(k); await p.waitForTimeout(70); } },
    tap: async sel => { const l = p.locator(sel).first(); await l.click({ timeout: 8000 }); await p.waitForTimeout(120); },
    btn: async name => g.tap(`button:text-is("${name}")`),
    focus: () => p.evaluate(`(document.activeElement?.getAttribute('aria-label')??document.activeElement?.textContent??'').slice(0,60)`),
    shot: async (n, wait = 650) => { await p.waitForTimeout(wait); await p.screenshot({ path: `${out}/${n}-${W}x${H}.png` });
      const over = await p.evaluate(`(()=>{const o=[],W=innerWidth,s=app.screen;if(!s)return o;for(const e of s.querySelectorAll('*')){if(e.closest('svg,.tick,.draw,.tabs,.art-swell,.art-wave,.hero'))continue;const r=e.getBoundingClientRect();if(!r.width||!r.height)continue;if(r.right>W+1||r.left<-1)o.push('off side: '+e.className+' '+e.textContent.slice(0,30));if(e.tagName==='BUTTON'&&!e.disabled&&(r.height<43||r.width<43))o.push('small target: '+e.textContent.slice(0,30)+' '+r.width.toFixed(0)+'x'+r.height.toFixed(0));if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflowX!=='visible'&&!e.matches('.nm'))o.push('clipped: '+e.className);}
        const f=document.activeElement;if(app.screenName!=='beach'&&(!f||f===document.body||!s.contains(f)))o.push('nothing focused');return [...new Set(o)].slice(0,6)})()`);
      for (const o of over) bad.push(`${n} ${W}x${H}: ${o}`); },
    /** Ends the current ride: skill 0 kicks out, otherwise a bot finishes it fast. */
    finish: async (skill = 0.85) => { await p.waitForFunction('app.ride&&app.opts&&!app.screen'); await p.evaluate(`(async()=>{if(!${skill}){app.ride.kickOut();return;}const m=await import('/src/sim/bot.ts');app.bot=new m.Bot(app.ride,${skill},(Math.random()*1e6)|0);app.slow=6;})()`); await g.at('card'); await p.evaluate('app.slow=1'); await p.waitForTimeout(500); },
    /** Plays the heat in the lobby to its result. */
    heat: async (skill, name) => { let first = !!name; for (let i = 0; i < 12; i++) { await g.at('lobby'); if (await p.locator('button:text-is("See the result")').count()) { if (name) await g.shot(name + '-over', 3800); await g.btn('See the result'); return; }
      if (first) await g.shot(name + '-lobby', 2500); await g.btn(i % 3 === 2 && first ? 'Let it go' : 'Take it'); if (await p.evaluate('!app.screen')) { if (first) { await p.waitForTimeout(700); await p.screenshot({ path: `${out}/${name}-ride-${W}x${H}.png` }); } await g.finish(skill); if (first) await g.shot(name + '-card', 1500); await p.keyboard.press('Enter'); } first = first && i < 2; } },
    set: js => p.evaluate(`(()=>{const c=app.career,s=c.save;${js};app.saveGame()})()`) };
  return g;
}
async function start(g) { if (await g.p.locator('button:text-is("Continue")').count()) { await g.btn('Continue'); return; } await g.btn('New career'); await g.at('new'); await g.btn('Start career'); await g.at('first'); await g.btn('Go to the beach'); await g.at('beach'); }
const back = async g => { await g.key('Escape'); };
const place = async (g, k) => { await g.at('beach'); await g.p.evaluate(k => app.hub.standAt(k), k); await g.p.waitForTimeout(250); await g.tap(`[data-k="${k}"]`); };

async function menus() {
  const g = await open(1280, 720); await g.shot('01-title'); await g.key('Enter'); await g.at('new'); await g.shot('02-new'); await g.p.fill('input', 'Marisol'); await g.p.keyboard.press('ArrowDown'); await g.tap('[data-k="suit3"]'); await g.tap('[data-k="paint2"]'); await g.shot('02-new-picked'); await g.btn('Start career');
  await g.at('first'); await g.shot('03-first'); await g.key('Enter'); await g.at('session'); await g.shot('04-session'); await g.key('Enter'); await g.p.waitForTimeout(900); await g.key('Escape'); await g.at('pause'); await g.shot('05-pause'); await g.btn('Settings'); await g.at('settings'); await g.shot('06-settings'); await back(g); await g.at('pause'); await g.key('Escape'); await g.p.waitForTimeout(200); if (await g.scr()) bad.push('Escape did not resume');
  await g.finish(); await g.shot('07-card', 1600); await g.key('Escape'); await g.at('beach'); await g.shot('08-beach');
  // keyboard only: walk to the coach, buy the first lesson, practise
  await g.p.evaluate(() => app.hub.standAt('coach')); await g.p.waitForTimeout(250); await g.key('Enter'); await g.at('coach'); await g.shot('09-coach'); console.log('coach focus:', await g.focus()); await g.key('Enter'); await g.shot('10-lesson', 500); console.log('after lesson:', await g.focus()); await g.key('ArrowUp'); console.log('up from there:', await g.focus());
  await g.btn('Practise now'); await g.at('session'); await g.shot('11-drill'); await g.set(`const id=c.inTraining()[0]; window.__c=c.practise.bind(c); c.practise=k=>window.__c({...k,moves:[...k.moves,{id,name:'x',pts:1,q:1,t:0}]})`); await g.btn('Take it'); await g.finish(); await g.shot('12-progress', 1600); await g.btn('Next wave'); await g.at('session'); await g.btn('Take it'); await g.finish(); await g.shot('13-learned', 2600); await g.btn('Leave the water'); await g.at('coach'); await g.shot('14-coach-after'); await g.tap('[data-k="tab-fitness"]'); await g.shot('15-fitness'); await back(g);
  await place(g, 'shop'); await g.shot('16-shop'); await g.set('s.cash=100'); await g.tap('[data-k="b2"]'); await g.shot('17-shop-deny', 300); await g.set('s.cash=5200'); await back(g); await place(g, 'shop'); await g.tap('[data-k="b3"]'); await g.shot('18-shop-buy', 250); await g.shot('18-shop-bought'); await g.tap('[data-k="tab-fins"]'); await g.key('Enter'); await g.tap('[data-k="fin1"]'); await g.shot('19-fins'); await back(g);
  await place(g, 'shaper'); await g.tap('[data-k="ustringers"]'); await g.shot('20-shaper'); await back(g); await place(g, 'water'); await g.shot('21-water'); await back(g); await place(g, 'board'); await g.shot('22-rank'); await g.tap('[data-k="tab-log"]'); await g.shot('23-log'); await g.tap('[data-k="tab-past"]'); await g.shot('23-past'); await g.tap('[data-k="tab-life"]'); await g.shot('24-life'); await back(g);
  await place(g, 'van'); await g.shot('25-van'); await g.tap('[data-k="tab-settings"]'); await g.p.focus('[data-k="v-music"]'); await g.key('ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowRight', 'Enter'); await g.shot('26-van-settings'); await g.tap('[data-k="tab-controls"]'); await g.shot('27-controls'); await g.tap('[data-k="tab-career"]'); await g.shot('28-career'); await g.btn('Delete this career'); await g.at('ask'); await g.shot('29-ask'); await g.key('Escape'); await g.at('van'); await back(g); await g.at('beach');
  await g.p.context().close();
}
async function tour(maxed = true) {
  const g = await open(1280, 720); await start(g);
  // qualifier, retrying until it is won
  for (let t = 0; t < 8; t++) { await place(g, 'contest'); await g.at('event'); if (!t) await g.shot('30-event-qual'); await g.btn('Paddle out'); await g.heat(0.95, t ? '' : '31-qual'); await g.at('heatresult'); const inn = await g.p.evaluate('app.career.save.qualified'); await g.shot(inn ? '32-qualified' : '32-not-qualified', 900); await g.key('Enter'); await g.at('beach'); if (inn) break; }
  await g.shot('33-beach-tour'); console.log('qualified:', await g.p.evaluate('app.career.save.qualified'));
  // reload in the middle of a heat: the scores must come back
  await place(g, 'contest'); await g.shot('34-event-tour'); await g.tap('[data-k="tab-draw"]'); await g.shot('35-draw'); await g.btn('Paddle out'); await g.at('lobby'); await g.p.waitForTimeout(1500); await g.btn('Take it'); await g.finish(0.9); await g.key('Enter'); await g.at('lobby'); await g.btn('Take it'); await g.p.waitForTimeout(600); await g.key('Escape'); await g.at('pause'); await g.shot('36-pause-heat'); await g.btn('Leave the water'); await g.at('lobby'); await g.shot('37-lobby-left', 3600);
  const sum = `[...document.querySelectorAll('.brow')].map(e=>e.textContent).join('|')+document.querySelector('.clock').textContent`, was = await g.p.evaluate(sum); await g.p.reload(); await g.ready(); await g.shot('38-title-save'); await g.btn('Continue'); await place(g, 'contest'); await g.shot('39-event-resume'); await g.btn('Back to your heat'); await g.at('lobby'); await g.p.waitForTimeout(900); const now = await g.p.evaluate(sum); console.log('heat after reload', was === now ? 'matches' : 'DIFFERS\n' + was + '\n' + now); if (was !== now) bad.push('heat differs after reload');
  await g.btn('Heat menu'); await g.at('heatmenu'); await g.shot('40-heatmenu'); await g.key('Escape'); await g.at('lobby');
  // a very strong rider sees every round; a judge that likes them makes sure of it
  const boost = () => g.p.evaluate(`(()=>{const f=app.startRide.bind(app);app.startRide=o=>f({...o,onDone:(c,r)=>{const s=window.__lose?0.4:Math.min(10,9.1+Math.random()*.8);c.score=+s.toFixed(2);c.judges=[s,s,s,s,s].map((v,i)=>Math.min(10,+(v+(i-2)*.1).toFixed(1)));o.onDone(c,r)}})})()`); if (maxed) await boost();
  let ev = 0, shots = new Set(); const once = async (n, w) => { if (shots.has(n)) return; shots.add(n); await g.shot(n, w); };
  await g.heat(0); // finish the resumed heat
  for (let i = 0; i < 60; i++) { await g.at('heatresult', 'eventresult', 'season', 'event', 'beach'); const s = await g.scr();
    if (s === 'heatresult') { await once(await g.p.evaluate('!!document.querySelector(".result.good")') ? '41-through' : '42-knocked-out', 1000); await g.key('Enter'); }
    else if (s === 'eventresult') { await once(await g.p.evaluate('!!document.querySelector(".moment")') ? '43-event-win' : '44-event-lost', 1600); if (++ev === 1) { await g.p.setViewportSize({ width: 390, height: 844 }); await g.shot('43-event-win-tall'); await g.p.setViewportSize({ width: 1280, height: 720 }); } await g.key('Enter'); if (ev === 1) await g.p.evaluate('window.__lose=1'); else await g.p.evaluate('window.__lose=0'); }
    else if (s === 'season') { await g.shot('45-season', 1600); await g.key('Enter'); await g.at('beach'); await g.shot('46-season-beach'); break; }
    else if (s === 'beach') { if (ev === 1) { await place(g, 'board'); await g.shot('47-rank-tour'); await g.tap('[data-k="tab-log"]'); await g.shot('48-log-tour'); await back(g); } await place(g, 'contest'); }
    else { await once('49-event-r2'); if (ev === 0 && !shots.has('draw')) { shots.add('draw'); await g.tap('[data-k="tab-draw"]'); await g.shot('50-draw-r2'); } await g.tap('[data-k="go"]'); await g.heat(0); } }
  console.log('events finished:', ev, await g.p.evaluate('JSON.stringify({season:app.career.save.season,hist:app.career.save.history,life:app.career.save.life,cash:app.career.save.cash})'));
  await g.p.context().close();
}
async function sizes() {
  for (const [W, H, t] of [[844, 390, true], [390, 844, true], [1920, 1080, false]]) {
    const g = await open(W, H, t); await g.shot('60-title'); await g.btn('New career'); await g.shot('61-new'); await g.btn('Start career'); await g.shot('62-first'); await g.btn('Go to the beach'); await g.shot('63-beach'); await g.set(`s.qualified=true;s.reached=3;s.eventIndex=2;s.event=null;s.cash=2000;s.training.rollo=1;s.learned.push('rspin')`); await g.p.reload(); await g.ready(); await g.shot('60-title-save'); await g.btn('Continue');
    for (const k of ['shop', 'shaper', 'coach', 'water', 'board', 'van']) { await place(g, k); await g.shot('64-' + k); if (k === 'shop') { await g.tap('[data-k="tab-fins"]'); await g.shot('64-fins'); } if (k === 'van') { await g.tap('[data-k="tab-settings"]'); await g.shot('64-settings'); await g.tap('[data-k="tab-controls"]'); await g.shot('64-controls'); } if (k === 'water') { await g.tap('.break:not([disabled])'); await g.at('session'); await g.shot('65-session'); await g.btn('Take it'); await g.p.waitForTimeout(700); await g.p.screenshot({ path: `${out}/65-ride-${W}x${H}.png` }); await g.finish(); await g.shot('66-card', 1600); await g.btn('Leave the water'); await g.at('water'); } await back(g); }
    await place(g, 'contest'); await g.shot('67-event'); await g.tap('[data-k="tab-draw"]'); await g.shot('67-draw'); await g.btn('Paddle out'); await g.heat(0.9, '68'); await g.at('heatresult', 'eventresult'); await g.shot('69-result'); await g.key('Enter'); await g.p.waitForTimeout(300); if (await g.scr() === 'eventresult') await g.shot('70-event');
    await g.p.context().close();
  }
}
/** The last event of a season that does not end in a title, then the start of the next season. */
async function lose() {
  const g = await open(1280, 720); await start(g); await g.set(`s.qualified=true;s.reached=7;s.eventIndex=6;s.event=null;s.points={moana:4000,arrieta:3500,you:900};s.board='tern'`); await g.p.reload(); await g.ready(); await g.btn('Continue'); await place(g, 'contest'); await g.tap('[data-k="go"]'); await g.heat(0); await g.at('heatresult'); await g.key('Enter'); await g.at('eventresult'); await g.key('Enter'); await g.at('season'); await g.shot('90-season-lost'); await g.key('Enter'); await place(g, 'contest'); await g.at('event'); await g.shot('91-season-2'); console.log('season now', await g.p.evaluate('app.career.save.season')); await g.key('Escape'); await place(g, 'board'); await g.tap('[data-k="tab-past"]'); await g.shot('92-history'); await g.p.context().close();
}
/** Gamepad only, from the title to a ridden contest wave and back, with the longest allowed name. */
async function pad() {
  const g = await open(1280, 720); await g.p.evaluate(`(()=>{window.PB={};navigator.getGamepads=()=>[{connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},(_,i)=>({pressed:!!window.PB[i],value:window.PB[i]?1:0}))}]})()`);
  const press = async (...bs) => { for (const x of bs) { await g.p.evaluate(`window.PB={${x}:1}`); await g.p.waitForTimeout(130); await g.p.evaluate('window.PB={}'); await g.p.waitForTimeout(90); } }, A = 0, B = 1, UP = 12, DOWN = 13, L = 14, R = 15;
  await press(A); await g.at('new'); await g.p.evaluate(`(()=>{const i=document.querySelector('input');i.value='Wilhelmina Overton';i.dispatchEvent(new Event('input'))})()`); await press(UP, R, A, DOWN); await press(DOWN, DOWN, DOWN, DOWN, DOWN); console.log('pad focus at the bottom of the form:', await g.focus()); await press(A); await g.at('first'); await g.shot('80-pad-first'); await press(L, A); await g.at('beach'); await g.shot('81-pad-beach');
  const stand = async k => { await g.p.evaluate(k => app.hub.standAt(k), k); await g.p.waitForTimeout(250); }; await stand('coach'); await press(A); await g.at('coach'); await press(B); await g.at('beach'); await stand('contest'); await press(A); await g.at('event'); await press(A); await g.at('lobby'); await g.p.waitForTimeout(800); await press(L, A); await g.at('lobby'); await press(A); await g.finish(0.9); await press(A); await g.at('lobby'); await g.shot('82-pad-lobby', 3000); await press(B); await g.at('heatmenu'); await press(B); await g.at('lobby');
  await g.p.context().close();
}
try { if (flow === 'all' || flow === 'pad') await pad(); if (flow === 'all' || flow === 'lose') await lose(); if (flow === 'all' || flow === 'menus') await menus(); if (flow === 'all' || flow === 'sizes') await sizes(); if (flow === 'all' || flow === 'tour') await tour(); } catch (e) { bad.push('FLOW ' + String(e.stack).slice(0, 700)); }
await b.close(); const uniq = [...new Set(bad)]; console.log(uniq.length ? 'PROBLEMS\n' + uniq.join('\n') : 'no problems'); process.exit(uniq.length ? 1 : 0);
