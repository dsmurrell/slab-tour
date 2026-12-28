// Contests: the event page, the heat between waves, and the results.
import { h, money } from './dom';
import type { App } from '../app';
import { HEAT, ROUND_NAMES, YOU, ordinal, riderInfo, type Career, type EventView, type Heat, type HeatResult, type HeatRow, type HeatSlot, type StandingRow } from '../sim/career';
import { byTally, tally } from '../sim/rivals';
import { boardById, waterNote } from '../sim/gear';
import type { Card, Ride } from '../sim/ride';
import { ask, btn, calm, cashChip, KIND, landCode, landName, metres, mmss, page, pips, plural, scene, toast, tween, WATER, type Back } from './kit';
import { riderArt, swellArt, TINT, waveArt } from './art';
import { controls, rideNote, settings, waveCard } from './screens';
import { offerCard } from './session';

/** Contest vests: each rider in a heat wears one colour. */
const VEST = ['#ff5a3c', '#ffffff', '#ffc93c', '#2f7fd8'], VEST_NAME = ['Red', 'White', 'Yellow', 'Blue'];
const vest = (ids: string[], id: string) => { const i = Math.max(0, ids.indexOf(id)) % 4; return h('span.vest', { style: { color: VEST[i] }, role: 'img', 'aria-label': VEST_NAME[i] + ' vest' }); };
const meter = (label: string, v: number) => { const n = Math.max(1, Math.round(v * 5)); return h('div', h('dt', label), h('dd', pips(n, 5, label))); };

// ---------------------------------------------------------------- event page
function roundStrip(v: EventView) { return v.kind === 'qualifier' ? null : h('ol.rounds', { 'aria-label': 'Rounds' }, ROUND_NAMES.map((n, i) => h('li' + (i < v.round ? '.past' : i === v.round ? '.now' : ''), { 'aria-current': i === v.round ? 'step' : null }, n))); }
function draw(c: Career, v: EventView) {
  const slot = (s: HeatSlot | null, n: number, out: number) => h('ul.slot', Array.from({ length: n }, (_, i) => { const id = s?.riders[i]; return h('li' + (id ? '' : '.tbd') + (id === YOU ? '.you' : '') + (s?.totals && i >= out ? '.out' : ''), h('span', id ? (id === YOU ? c.save.name : riderInfo(id, '').short) : 'To be decided'), s?.totals ? h('b', s.totals[i].toFixed(2)) : null); }));
  return h('div.draw', [[4, 4, 2], [2, 4, 2], [2, 2, 1], [1, 2, 1]].map(([heats, size, adv], r) => h('div.draw-col', h('h3', ROUND_NAMES[r]), Array.from({ length: heats }, (_, i) => slot(v.rounds[r]?.[i] ?? null, size, adv)))));
}
export function eventScreen(app: App, back: Back) {
  const c = app.career!, v = c.currentEvent(), sp = v.spot, ids = v.heat.map(r => r.id), rec = loadRec(c), going = !!rec?.acts.length; app.saveGame(); scene(app, sp); app.music('heat', 0.3);
  const heat = () => [h('div.event', h('div.event-spot', waveArt(sp.wave.H, sp.wave.hollow, TINT[sp.look]), h('div.event-words', h('p', sp.blurb), h('p.tip', sp.tip)),
      h('dl.facts', h('div', h('dt', 'Usual size'), h('dd', metres(sp.wave.H))), h('div', h('dt', 'Wave'), h('dd', KIND[sp.wave.kind])), h('div', h('dt', 'Water'), h('dd', WATER[sp.water])), meter('Hollow', sp.wave.hollow), meter('Power', sp.wave.power)),
      ...[waterNote(boardById(c.save.board).core, sp.water)].filter(Boolean).map(t => h('p.warn', `Your board, ${boardById(c.save.board).name}: ${t}`))),
    h('div.event-heat', roundStrip(v), h('h3', v.heat.length > 2 ? 'Your heat' : 'Head to head'), h('ul.riders', v.heat.map(r => h('li' + (r.you ? '.you' : ''), vest(ids, r.id), h('div', h('b', r.name), r.country ? h('small', landName(r.country)) : null, h('p', r.you ? 'You' : r.style))))),
      h('p.stake', v.advance === 1 ? (v.round === 3 ? 'The winner takes the event.' : 'The winner goes through.') : `The top ${v.advance} of ${v.heat.length} ${v.kind === 'qualifier' ? 'join the world tour' : 'go through'}.`, ' ', `First place pays ${money(v.firstPrize)}${v.points ? ` and ${v.points.toLocaleString('en-US')} points` : ''}.`)))];
  page(app, { name: 'event', title: sp.name, sub: `${v.title}, ${v.kind === 'qualifier' ? 'entry is free' : v.roundName.toLowerCase()}`, back, tabs: v.kind === 'tour' ? [{ id: 'heat', name: 'Your heat' }, { id: 'draw', name: 'Full draw' }] : undefined, body: t => (t === 'draw' ? draw(c, v) : heat()),
    foot: () => [h('p.fine.grow', `Best two waves count. You can ride up to ${HEAT.maxWaves} of the ${HEAT.sets} sets.`), btn(going ? 'Back to your heat' : 'Paddle out', '.go', () => enterHeat(app, back), { autofocus: true, 'data-k': 'go', 'data-sfx': 'none' })] });
}

// ---------------------------------------------------------------- keeping a half-finished heat
// A heat is fixed by its seed, so replaying the player's choices in order rebuilds it exactly after a reload.
interface Act { c?: Card; air?: number; hurt?: number }
interface Rec { seed: number; key: string; acts: Act[] }
const KH = 'slabtour-heat-v1';
interface Run { heat: Heat; rec: Rec; /** Scores already shown. */ seen: number; back: Back }
function loadRec(c: Career): Rec | null { try { const r = JSON.parse(localStorage.getItem(KH) ?? 'null') as Rec | null; return r && r.seed === c.save.seed && r.key === c.startHeat().key && Array.isArray(r.acts) ? r : null; } catch { return null; } }
const saveRec = (r: Rec) => { try { localStorage.setItem(KH, JSON.stringify(r)); } catch { /* the heat still runs */ } };
const clearRec = () => { try { localStorage.removeItem(KH); } catch { /* ignore */ } };
function enterHeat(app: App, back: Back) {
  const c = app.career!; let heat = c.startHeat(), rec = loadRec(c); const fresh = !rec?.acts.length;
  try { for (const a of rec?.acts ?? []) { if (heat.done) break; if (a.c) { heat.take(); heat.submit(a.c, { bestAir: a.air, hurt: a.hurt } as unknown as Ride); } else heat.pass(); } } catch { heat = c.startHeat(); rec = null; }
  rec ??= { seed: c.save.seed, key: heat.key, acts: [] }; saveRec(rec); if (fresh) app.sfx('horn');
  lobby(app, { heat, rec, seen: fresh ? 0 : heat.ticker.length, back });
}

// ---------------------------------------------------------------- the heat, between waves
/** The table as it stood after the first `n` scores. */
function rowsAt(heat: Heat, n: number): HeatRow[] {
  const by = new Map(heat.setup.riders.map(id => [id, [] as number[]])); for (const t of heat.ticker.slice(0, n)) by.get(t.id)?.push(t.score);
  return heat.setup.riders.map(id => ({ id, ...riderInfo(id, heat.setup.playerName), you: id === YOU, ...tally(by.get(id)!) })).sort(byTally).map((r, i) => ({ ...r, place: i + 1, through: i < heat.setup.advance }));
}
const line = (adv: number, last: boolean) => (last ? 'Wins the event' : adv === 1 ? 'Winner goes through' : `Top ${adv} go through`);
class Board {
  readonly el = h('ol.board'); private rows = new Map<string, { el: HTMLElement; place: HTMLElement; a: HTMLElement; b: HTMLElement; total: HTMLElement; sum: number }>(); private cut: HTMLElement;
  constructor(private heat: Heat, n: number) {
    this.cut = h('li.cut', line(heat.setup.advance, heat.setup.round === 3));
    for (const r of rowsAt(heat, n)) { const x = { el: h('li.brow' + (r.you ? '.you' : '')), place: h('b.pl'), a: h('span.wv'), b: h('span.wv'), total: h('b.tot'), sum: r.total }; x.el.append(x.place, vest(heat.setup.riders, r.id), h('span.nm', r.name, r.country ? h('small', { title: landName(r.country) }, landCode(r.country)) : h('small', 'You')), x.a, x.b, x.total); x.total.textContent = r.total.toFixed(2); this.rows.set(r.id, x); }
    this.set(n);
  }
  set(n: number, hot?: string) {
    const rows = rowsAt(this.heat, n), top = new Map([...this.rows].map(([id, x]) => [id, x.el.offsetTop]));
    this.el.replaceChildren(...rows.flatMap((r, i) => [...(i === this.heat.setup.advance ? [this.cut] : []), this.rows.get(r.id)!.el]));
    for (const r of rows) {
      const x = this.rows.get(r.id)!, f = (v: number) => (v ? v.toFixed(2) : '–'); x.place.textContent = String(r.place); x.a.textContent = f(r.best[0]); x.b.textContent = f(r.best[1]); x.el.classList.toggle('in', r.through); x.el.classList.remove('hot');
      if (x.sum !== r.total) { tween(x.total, x.sum, r.total, v => v.toFixed(2), 380); x.sum = r.total; } if (r.id === hot) { void x.el.offsetWidth; x.el.classList.add('hot'); }
      const d = (top.get(r.id) ?? 0) - x.el.offsetTop; if (hot && d && !calm()) x.el.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1)' });
    }
  }
}
function lobby(app: App, run: Run) {
  const { heat, back } = run, c = app.career!, sp = heat.setup.spot, all = heat.ticker.length, from = run.seen; rideNote.text = ''; scene(app, sp); app.music('heat', heat.done ? 0.3 : 0.6);
  const board = new Board(heat, from), clock = h('b.clock', mmss(HEAT.seconds - (from ? heat.ticker[from - 1].t : 0))), need = h('div.need', { 'aria-live': 'polite' }), tick = h('ol.tick'), right = h('div.lobby-side');
  const post = (n: number) => { const t = heat.ticker[n - 1]; if (!t) return; tick.prepend(h('li' + (t.you ? '.you' : ''), h('time', mmss(HEAT.seconds - t.t)), vest(heat.setup.riders, t.id), h('span', t.you ? c.save.name : t.short), h('b', t.score.toFixed(2)))); while (tick.children.length > 14) tick.lastChild!.remove(); };
  for (let i = Math.max(1, from - 13); i <= from; i++) post(i);
  const finish = () => { run.seen = all; board.set(all); tween(clock, HEAT.seconds - (heat.ticker[all - 1]?.t ?? 0), heat.secondsLeft, mmss, 500); const n = heat.needs(), me = heat.standings().find(r => r.you)!, final = heat.setup.round === 3;
    need.className = 'need ' + (heat.done ? (me.through ? 'in' : 'out') : n.advance.state); need.replaceChildren(...(heat.done ? [h('b', me.through ? (final ? 'You won the final' : 'You go through') : 'You are out'), h('span', `${ordinal(me.place)} with ${me.total.toFixed(2)}`)] : [h('b', n.advance.text), n.win.text !== n.advance.text && n.win.state !== 'holding' ? h('span', n.win.text) : null].filter(Boolean) as Node[]));
    if (heat.done) app.sfx('horn'); };
  const o = heat.offer();
  if (o) {
    const setsLeft = o.sets - o.set, tip = o.last ? 'Last set of the heat. Let it go and the heat ends.' : `${plural(setsLeft, 'more set')} after this one.`;
    right.append(offerCard(o, sp, [btn('Let it go', '.ghost', () => { heat.pass(); run.rec.acts.push({}); saveRec(run.rec); run.seen = all; lobby(app, run); }), btn('Take it', '.go', () => ride(app, run), { autofocus: true, 'data-sfx': 'start' })], tip), h('div.left', h('span', `${plural(heat.wavesLeft, 'wave')} left`), pips(heat.wavesLeft, HEAT.maxWaves, 'Waves left')));
  } else right.append(h('section.offer.over', h('h2', 'Heat over'), h('p', heat.wavesRidden >= HEAT.maxWaves ? 'You have used all your waves. The others have finished theirs.' : 'The horn has gone. No more scores can come in.'), h('div.row.offer-go', btn('See the result', '.go', () => heatResult(app, run), { autofocus: true, 'data-back': 1 }))));
  const el = h('div.screen.dock.lobby', h('header.lobbyhead', heat.done ? null : btn('Heat menu', '.small', () => heatMenu(app, run), { 'data-back': 1 }), h('div.grow', h('h3', sp.name), h('p', `${heat.setup.title.split(', ').pop()}${o ? `, set ${o.set} of ${o.sets}` : ''}`)), h('div.clockbox', h('small', 'Time left'), clock)),
    h('div.lobby-grid', h('section.scores', need, board.el, tick), right));
  app.show('lobby', el);
  // Scores that came in while the player was riding or waiting, one at a time.
  const gap = Math.min(560, Math.max(170, 3400 / Math.max(1, all - from))); let n = from;
  const step = () => { if (!el.isConnected) return; if (n >= all) { finish(); return; } n++; run.seen = n; const t = heat.ticker[n - 1]; board.set(n, t.id); post(n); clock.textContent = mmss(HEAT.seconds - t.t); app.sfx(t.score >= 8 ? 'scoreBig' : 'score'); setTimeout(step, gap); };
  if (from < all && !calm()) { need.className = 'need wait'; need.append(h('b', 'Scores coming in')); setTimeout(step, 420); } else finish();
}
function heatMenu(app: App, run: Run) {
  const here = () => heatMenu(app, run), resume = () => lobby(app, run);
  app.show('heatmenu', h('div.screen.scrim', h('div.card.stack.pause', h('h2', 'Heat menu'), btn('Back to the heat', '.go', resume, { autofocus: true, 'data-back': 1 }), btn('Controls', '.ghost', () => controls(app, here)), btn('Settings', '.ghost', () => settings(app, here)),
    btn('Leave and come back later', '.ghost', () => { app.saveGame(); run.back(); }), btn('End my heat now', '.ghost', () => ask(app, { title: 'End your heat?', text: 'Scores you already have still count. The other riders finish their waves.', yes: 'End my heat', danger: true, onNo: here, onYes: () => { while (!run.heat.done) { run.heat.pass(); run.rec.acts.push({}); } saveRec(run.rec); lobby(app, run); } })))));
}
const ZERO: Card = { score: 0, judges: [0, 0, 0, 0, 0], raw: 0, flow: 0, moves: [], why: 'kickout', best: null, lines: [] };
function ride(app: App, run: Run) {
  const { heat } = run, c = app.career!, sp = heat.setup.spot, me = heat.standings().find(r => r.you)!, n = heat.needs(), nth = heat.wavesRidden + 1, w = heat.take(); run.seen = heat.ticker.length;
  const book = (card: Card, r?: Ride) => { const x = r as (Ride & { bestAir?: number }) | undefined; heat.submit(card, r); run.rec.acts.pop(); run.rec.acts.push({ c: card, air: x ? x.bestAir ?? x.airMax : 0, hurt: x?.hurt ?? 0 }); saveRec(run.rec); rideNote.text = ''; };
  run.rec.acts.push({ c: ZERO, air: 0, hurt: 0 }); saveRec(run.rec); // a reload mid-wave counts as leaving it
  rideNote.text = 'Leaving now scores this wave 0.00.';
  app.startRide({ spot: sp, wave: w.wave, seed: w.seed, stats: c.stats(sp, 'contest'), look: c.riderLook(), tag: `${heat.setup.title.split(', ').pop()}, wave ${nth} of ${HEAT.maxWaves}`, canRestart: false,
    box: h('div.hudbox', h('div', h('b', ordinal(me.place)), h('span', `of ${heat.setup.riders.length}, total ${me.total.toFixed(2)}`)), h('div', h('span', n.advance.text)), n.advance.state === 'holding' && n.win.state !== 'holding' ? h('div', h('span', n.win.text)) : null),
    onDone: (card, r) => { book(card, r); const now = tally(heat.ticker.filter(t => t.you).map(t => t.score)), counts = now.total > me.total;
      waveCard(app, card, r, { next: () => lobby(app, run), nextLabel: heat.done ? 'See the scores' : 'Back to the line-up', extra: h('div.counts' + (counts ? '.yes' : ''), h('span', counts ? 'In your best two' : 'Not in your best two'), h('b', now.total.toFixed(2)), h('small', 'heat total')) }); },
    onQuit: () => { book(ZERO); toast(app, 'You left the wave. It scores 0.00.', 'bad'); lobby(app, run); } });
}

// ---------------------------------------------------------------- results
function payTable(p: HeatResult['pay']) { const row = (n: string, v: number) => (v ? h('div', h('dt', n), h('dd', v < 0 ? '−' + money(-v) : money(v))) : null); return h('dl.pay', row('Appearance fee', p.appearance), row('Prize money', p.prize), row('Sponsors', p.sponsor), row('Season bonus', p.season), row('Medical bill', -p.medical), h('div.net', h('dt', 'Added to your cash'), h('dd', p.net < 0 ? '−' + money(-p.net) : money(p.net)))); }
function heatResult(app: App, run: Run) {
  const c = app.career!, chip = cashChip(app), before = c.save.log.length ? c.myRank() : 0, board = new Board(run.heat, run.heat.ticker.length), res = c.finishHeat(run.heat); clearRec(); app.saveGame();
  const tourIn = res.kind === 'qualifier' && res.advanced, won = res.eventOver && res.eventPlace === 1 && res.kind === 'tour';
  if (won) { eventResult(app, run, res, before); return; } app.sfx(res.advanced ? 'win' : 'lose'); app.music('heat', 0.2);
  const next = () => (!res.eventOver ? eventScreen(app, run.back) : res.kind === 'tour' ? eventResult(app, run, res, before) : run.back());
  const say = tourIn ? 'You are on the world tour' : res.advanced ? `Into the ${ROUND_NAMES[res.round + 1].toLowerCase()}` : res.round === 3 ? 'Runner-up' : res.kind === 'qualifier' ? 'Not this time' : 'Knocked out';
  const notes = res.lines.filter(l => !/^(Medical|You are on|Through to|You finished)/.test(l) && !(res.eventOver && res.kind === 'tour'));
  app.show('heatresult', h('div.screen.dock.result' + (res.advanced ? '.good' : ''), h('div.shout', h('h1', say), h('p', `${ordinal(res.place)} in ${res.kind === 'tour' && res.round === 0 ? '' : 'the '}${res.roundName.toLowerCase()} at ${res.spot.name}.`, notes.length ? ' ' + notes.join(' ') : '')),
    h('div.result-grid', h('section.scores', board.el), h('section.offer.paybox', h('div.row', h('h3.grow', 'Money'), chip.el), payTable(res.pay), h('div.row.offer-go', btn(!res.eventOver ? 'Next round' : res.kind === 'tour' ? 'Event result' : 'Back to the beach', '.go', next, { autofocus: true, 'data-back': 1 }))))));
  setTimeout(chip.draw, 500);
}
export function standingRows(rows: StandingRow[], two = false) { return h('ol.table' + (two ? '.two' : ''), rows.map(r => h('li' + (r.you ? '.you' : ''), h('b', String(r.rank)), h('span', r.name, r.country ? h('small', { title: landName(r.country) }, landCode(r.country)) : null), h('b.num', r.points.toLocaleString('en-US'))))); }
function eventResult(app: App, run: Run, res: HeatResult, before: number) {
  const c = app.career!, won = res.eventPlace === 1, table = res.season?.table ?? c.standings(), i = table.findIndex(r => r.you), rank = table[i].rank, chip = cashChip(app), near = table.slice(Math.max(0, Math.min(i - 2, table.length - 5))).slice(0, 5); app.sfx(won ? 'win' : 'move'); app.music(won ? 'menu' : 'beach');
  const next = () => (res.season ? seasonResult(app, run, res) : run.back()), move = before && before !== rank ? `, ${before > rank ? 'up' : 'down'} from ${ordinal(before)}` : '';
  const facts = h('dl.facts', h('div', h('dt', 'Finished'), h('dd', ordinal(res.eventPlace))), h('div', h('dt', 'Points'), h('dd', res.points.toLocaleString('en-US'))), h('div', h('dt', 'World rank'), h('dd', ordinal(rank) + move)));
  const nextStop = res.lines.find(l => l.startsWith('Next stop')) ?? '';
  app.show('eventresult', h('div.screen.dock.result' + (won ? '.moment' : ''), won ? swellArt() : null, h('div.shout', h('h1', won ? 'Event winner' : `${ordinal(res.eventPlace)} place`), h('p', won ? `${c.save.name} wins at ${res.spot.name}.` : `${riderInfo(res.eventWinner ?? '', c.save.name).name} won at ${res.spot.name}.`, nextStop ? ' ' + nextStop : '')), won ? h('div.hero', riderArt(c.riderLook())) : null,
    h('div.result-grid', h('section.offer', facts, h('h3', 'World rankings'), standingRows(near)), h('section.offer.paybox', h('div.row', h('h3.grow', 'Money'), chip.el), payTable(res.pay), h('div.row.offer-go', btn(res.season ? 'Season result' : 'Back to the beach', '.go', next, { autofocus: true, 'data-back': 1 }))))));
  setTimeout(chip.draw, 500);
}
function seasonResult(app: App, run: Run, res: HeatResult) {
  const c = app.career!, s = res.season!, champ = s.rank === 1, last = c.save.history[c.save.history.length - 1]; app.sfx(champ ? 'win' : 'lose'); app.music('menu');
  app.show('season', h('div.screen.dock.result' + (champ ? '.moment.world' : ''), champ ? swellArt() : null, h('div.shout', h('h1', champ ? 'World champion' : `Season ${last?.season ?? c.save.season} is over`), h('p', champ ? `${c.save.name} wins the world title with ${(last?.points ?? 0).toLocaleString('en-US')} points.` : `You finished ${ordinal(s.rank)}. ${riderInfo(s.champion, c.save.name).name} is the world champion.`)), champ ? h('div.hero', riderArt(c.riderLook())) : null,
    h('div.result-grid', h('section.offer', h('h3', 'Final standings'), h('div.scrollbox', { 'data-scroll': 1 }, standingRows(s.table.slice(0, Math.max(16, s.rank))))), h('section.offer', h('h3', 'What comes next'), h('p', `Season ${(last?.season ?? c.save.season) + 1} starts at the first stop again, with points back to zero. The other riders come back stronger.`), h('p', 'You keep your cash, boards, moves and fitness.'),
      res.pay.season ? h('p', `Season bonus: ${money(res.pay.season)}.`) : null, h('div.row.offer-go', btn('Back to the beach', '.go', run.back, { autofocus: true, 'data-back': 1 }))))));
}
