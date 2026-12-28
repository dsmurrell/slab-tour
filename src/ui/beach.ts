// The beach: home screen of a career, and the places on it.
import { h, money } from './dom';
import type { App } from '../app';
import { SPOTS } from '../sim/spots';
import { ROUND_NAMES, TOUR_EVENTS, TRAIN, ordinal, riderInfo, type Career, type LessonRow, type ShopBoard } from '../sim/career';
import { FINS, STAT_KEYS, UPGRADES, boardById, gearStats, waterNote, type Core, type StatBlock, type StatKey } from '../sim/gear';
import { ask, btn, cashChip, clearToast, howTo, page, pips, plural, settle, toast, type Back, type Kid } from './kit';
import { boardArt, finArt, icon, TINT, waveArt } from './art';
import { controlsList, lookEditor, settingsPanel, title } from './screens';
import { practiseNow, spotPicker } from './session';
import { eventScreen, standingRows } from './contest';

/** 'board' is the rankings board, not a bodyboard. */
export type PlaceId = 'shop' | 'shaper' | 'coach' | 'contest' | 'water' | 'van' | 'board';
let lastPlace: PlaceId = 'contest', lastCareer: Career | null = null;
/** Opens a place. `back` runs when the player leaves it. */
export function openPlace(app: App, id: PlaceId, back: () => void) {
  if (!app.career) { title(app); return; }
  lastPlace = id; ({ shop, shaper, coach, contest: eventScreen, water: spotPicker, van, board: rankings })[id](app, back);
}
const canUpgrade = (c: Career) => c.shopBoards().find(b => b.equipped)!.upgrades.some(u => u.price !== null && u.price <= c.cash);
const newGear = (c: Career) => { const f = c.nextFins(); return c.shopBoards().some(b => !b.owned && b.affordable) || (!!f && f.price <= c.cash); };
/** Places with something to do right now. */
export function placeBadges(app: App): PlaceId[] {
  const c = app.career; if (!c) return []; const out: PlaceId[] = ['contest'], L = c.lessons();
  if (L.some(l => l.state === 'training' || (l.state === 'open' && l.affordable))) out.push('coach'); if (newGear(c)) out.push('shop'); if (canUpgrade(c)) out.push('shaper'); return out;
}
const rankText = (c: Career) => (!c.save.qualified ? 'Not on tour yet' : !c.save.log.length ? 'No points yet' : `${ordinal(c.myRank())} in the world`);

// ---------------------------------------------------------------- the menu
export function beach(app: App) {
  const c = app.career; if (!c) { title(app); return; } if (c !== lastCareer) { lastCareer = c; lastPlace = 'contest'; } const s = c.save, back = () => beach(app), badge = new Set(placeBadges(app)); clearToast(); app.music('beach');
  const over = c.seasonOver, ev = over ? null : c.currentEvent(), sp = ev?.spot ?? SPOTS[1], L = c.lessons(), drill = L.filter(l => l.state === 'training'), open = L.filter(l => l.state === 'open'), next = c.nextFins(), b = boardById(s.board);
  const lvl = s.boards[s.board]!, done = UPGRADES.reduce((a, u) => a + lvl[u.id], 0), all = UPGRADES.reduce((a, u) => a + u.prices.length, 0), chip = cashChip(app);
  const fresh = !app.hub || app.hub.spot.id !== sp.id, hub = app.enterHub(sp, c.riderLook()); hub.setBadges([...badge]); if (fresh) hub.standAt(lastPlace === 'water' || lastPlace === 'van' ? 'contest' : lastPlace);
  const text: Record<PlaceId, [string, string]> = {
    contest: [ev ? ev.title : `Season ${s.season + 1}`, ev ? (ev.kind === 'qualifier' ? `Top ${ev.advance} of ${ev.heat.length} join the world tour` : `${ev.roundName} at ${sp.name}`) : 'A new season is ready to start'],
    water: ['Paddle out', drill.length ? `Practising ${drill[0].move.name}, ${drill[0].landed} of ${drill[0].reps}` : `Free surf. ${plural(c.unlockedSpots().length, 'break')} open`],
    coach: ['Coach', drill.length ? `${plural(drill.length, 'move')} in training` : open.length ? (open.some(l => l.affordable) ? `${plural(open.filter(l => l.affordable).length, 'lesson')} you can afford` : `Next lesson ${money(Math.min(...open.map(l => l.price)))}`) : 'All moves learned'],
    shop: ['Surf shop', newGear(c) ? 'New gear within your budget' : next || c.shopBoards().some(x => !x.owned) ? 'Boards and fins' : 'You own everything here'],
    shaper: ['Shaper', done === all ? `Your ${b.name} is finished` : `Your ${b.name}: ${done} of ${all} upgrades`],
    board: ['Rankings', s.history.length ? `${plural(s.life.titles, 'world title')}` : s.log.length ? `${plural(s.log.length, 'event')} done this season` : 'World tour table and your records'],
    van: ['Your van', 'Rider look and settings'] };
  const go = (id: PlaceId) => { app.hubAct = null; app.onHubFrame = null; openPlace(app, id, back); };
  const tags = hub.places.map(p => ({ id: p.id, el: h<'button'>('button.hubtag', { type: 'button', 'data-k': p.id, onclick: () => go(p.id) }, h('b', text[p.id][0], badge.has(p.id) ? h('i.dot', { role: 'img', 'aria-label': 'Something new' }) : null), h('span', text[p.id][1])) }));
  const hint = h('div.hub-hint', { role: 'status' }), touchy = () => app.ctl.lastDevice === 'touch' || matchMedia('(pointer: coarse)').matches; let shown = '';
  const el = h('div.screen.hub', h('header.status', h('b.who', s.name), h('span', `Season ${s.season}`), h('span', rankText(c)), h('span.hide-s', `Riding the ${b.name}`), chip.el), tags.map(t => t.el), hint);
  const t0 = app.time;
  app.hubAct = a => {
    if (app.time === t0) return; // the press that brought us here
    if (a === 'back') { go('van'); return; } if (a !== 'confirm' && a !== 'use') return;
    if (a === 'confirm' && app.ctl.lastDevice !== 'pad' && el.contains(document.activeElement)) return; // the browser clicks the focused sign
    if (hub.near) { app.sfx('select'); go(hub.near); }
  };
  app.onHubFrame = () => {
    const top = (el.firstElementChild as HTMLElement).getBoundingClientRect().bottom + 12;
    for (const t of tags) { const q = hub.screenPos(t.id), near = hub.near === t.id; t.el.style.display = q ? '' : 'none'; if (q) { const hw = t.el.offsetWidth / 2 + 8, x = Math.min(innerWidth - hw, Math.max(hw, q.x)), y = Math.max(top + t.el.offsetHeight, q.y); t.el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-100%)`; } t.el.classList.toggle('near', near); }
    const n = hub.near, key = app.ctl.lastDevice === 'pad' ? 'A' : 'Enter', msg = n ? (touchy() ? `Tap the sign to go in` : `${key}: ${text[n][0]}`) : touchy() ? 'Drag to walk, or tap a sign' : app.ctl.lastDevice === 'pad' ? 'Walk up to a place. Hold a trigger to jog.' : 'Walk with WASD or the arrow keys. Hold Shift to jog.';
    if (msg !== shown) { shown = msg; hint.textContent = msg; hint.classList.toggle('go', !!n); }
  };
  app.show('beach', el); app.touch.walk(true); app.onHubFrame();
}

// ---------------------------------------------------------------- stat bars
const STAT_NAME: Record<StatKey, string> = { speed: 'Speed', turn: 'Turn', pop: 'Pop', hold: 'Hold', balance: 'Balance' };
const SHOWN: StatKey[] = ['speed', 'turn', 'pop', 'hold'], span = (v: number) => Math.min(100, Math.max(4, (v - 0.86) / (1.24 - 0.86) * 100));
/** Bars for `a`. With `ref`, the difference is drawn and written next to each bar. */
function statBars(a: StatBlock, ref?: StatBlock) {
  return h('dl.stats', SHOWN.map(k => { const d = ref ? Math.round((a[k] - ref[k]) * 100) : 0, lo = ref ? Math.min(a[k], ref[k]) : a[k], hi = ref ? Math.max(a[k], ref[k]) : a[k];
    return h('div', h('dt', STAT_NAME[k]), h('dd', h('span.bar', h('i', { style: { width: span(lo) + '%' } }), d ? h('i.' + (d > 0 ? 'plus' : 'minus'), { style: { left: span(lo) + '%', width: span(hi) - span(lo) + '%' } }) : null), ref ? h('b' + (d > 0 ? '.plus' : d < 0 ? '.minus' : ''), d ? (d > 0 ? '+' : '−') + Math.abs(d) : '=') : h('b'))); }));
}
const CORE: Record<Core, string> = { PE: 'PE, soft', PP: 'PP, stiff', NRG: 'NRG, for any water' }, TAIL = { crescent: 'Crescent, more grip', bat: 'Bat, looser' };

// ---------------------------------------------------------------- surf shop
function shop(app: App, back: Back) {
  const c = app.career!;
  page(app, { name: 'shop', title: 'Surf shop', sub: 'Compared with the board you ride now.', back, tabs: [{ id: 'boards', name: 'Boards' }, { id: 'fins', name: 'Fins' }], body: (tab, p) => {
    if (tab === 'fins') { const now = c.save.fins; return h('div.fins', FINS.map((f, i) => { const own = i <= now, nx = i === now + 1, d = (v: number, was: number) => Math.round((v - was) * 1000) / 10;
      return h('article.item' + (i === now ? '.on' : own ? '.past' : ''), finArt(i, ['#8b9db0', '#2f8fa3', '#ff5a3c'][i]), h('h3', f.name), h('p', f.blurb), h('p.fine', i > now ? `Speed +${d(f.speed, FINS[now].speed)}, turn +${d(f.turn, FINS[now].turn)} over your fins now.` : i === now ? 'You are wearing these.' : 'You have moved on from these.'),
        h('div.buyrow', h('b.price', i <= now ? 'Yours' : money(f.price)), i > now ? btn('Buy', nx && f.price <= c.cash ? '.go' : '.ghost', () => (nx ? settle(app, c.buyFins(), `${f.name} are yours`, p) : (app.sfx('deny'), toast(app, `Buy ${FINS[now + 1].name} first.`, 'bad'))), { 'data-k': 'fin' + i, 'data-sfx': 'none', autofocus: nx, 'aria-label': `Buy ${f.name}` }) : h('span.tag', i === now ? 'In use' : 'Spare'))); })); }
    const spot = c.seasonOver ? SPOTS[1] : c.currentEvent().spot, up = c.save.boards[c.save.board]!, mine = gearStats(c.save.board, up, c.save.fins);
    const card = (b: ShopBoard, i: number) => { const d = b.def, own = c.save.boards[d.id], note = waterNote(d.core, spot.water), st = gearStats(d.id, own ?? { stringers: 0, slick: 0, channels: 0, contours: 0 }, c.save.fins);
      return h('article.item.board-item' + (b.equipped ? '.on' : ''), h('div.board-top', boardArt(d), h('div', h('h3', d.name), h('p', d.blurb))), h('dl.specs', h('div', h('dt', 'Core'), h('dd', CORE[d.core])), h('div', h('dt', 'Tail'), h('dd', TAIL[d.tail]))), statBars(st, b.equipped ? undefined : mine), note ? h('p.warn', `${spot.name} is next. ${note}`) : null,
        h('div.buyrow', h('b.price' + (!b.owned && !b.affordable ? '.short' : ''), b.owned ? 'Yours' : money(d.price)), b.equipped ? h('span.tag', 'Riding this') : b.owned ? btn('Ride this board', '', () => settle(app, c.equipBoard(d.id), `You are riding the ${d.name}`, p, 'select'), { 'data-k': 'b' + i, 'data-sfx': 'none', 'aria-label': `Ride the ${d.name}` }) : btn('Buy', b.affordable ? '.go' : '.ghost', () => settle(app, c.buyBoard(d.id), `The ${d.name} is yours. You are riding it now.`, p), { 'data-k': 'b' + i, 'data-sfx': 'none', 'aria-label': `Buy the ${d.name}` }))); };
    return [h('div.boards', c.shopBoards().map(card)), h('p.fine', 'Upgrades from the shaper stay with the board they were made for.')];
  } });
}

// ---------------------------------------------------------------- shaper
const EFFECT: Record<string, string> = { speed: 'speed', turn: 'turn', pop: 'pop', hold: 'hold', balance: 'balance' };
function shaper(app: App, back: Back) {
  const c = app.career!;
  page(app, { name: 'shaper', title: 'Shaper', sub: 'Work on the board you ride now.', back, body: (_t, p) => { const b = c.shopBoards().find(x => x.equipped)!;
    let first = true; return h('div.bench', h('div.bench-board', boardArt(b.def), h('h3', b.def.name), statBars(gearStats(b.def.id, c.save.boards[b.def.id]!, c.save.fins))),
      h('div.jobs', b.upgrades.map(u => { const can = u.price !== null && u.price <= c.cash, f = can && first; if (f) first = false; return h('article.item.job' + (u.price === null ? '.past' : ''), h('div.grow', h('h3', u.def.name, pips(u.level, u.max, 'Level')), h('p', u.def.blurb), h('p.fine', u.price === null ? 'Finished.' : 'Next level: ' + Object.entries(u.def.per).map(([k, v]) => `${EFFECT[k]} +${Math.round(v * 1000) / 10}`).join(', ') + '.')),
        u.price === null ? h('span.tag', 'Done') : btn(money(u.price), can ? '.go' : '.ghost', () => settle(app, c.buyUpgrade(u.def.id), `${u.def.name} done`, p), { 'data-k': 'u' + u.def.id, 'data-sfx': 'none', autofocus: f, 'aria-label': `${u.def.name}, ${money(u.price)}` })); }))); } });
}

// ---------------------------------------------------------------- coach
function coach(app: App, back: Back) {
  const c = app.career!, again = () => coach(app, back);
  page(app, { name: 'coach', title: 'Coach', back, sub: 'Take a lesson, then land the move in free surf.', tabs: [{ id: 'moves', name: 'Moves' }, { id: 'fitness', name: 'Fitness' }], body: (tab, p) => {
    if (tab === 'fitness') return h('div.jobs', STAT_KEYS.map(k => { const lv = c.save.train[k], price = c.trainPrice(k); return h('article.item.job' + (price === null ? '.past' : ''), h('div.grow', h('h3', TRAIN.names[k], pips(lv, TRAIN.max, 'Level')), h('p', TRAIN.blurbs[k]), h('p.fine', `Each level: ${EFFECT[k]} +${TRAIN.step * 100}`)), price === null ? h('span.tag', 'Done') : btn(money(price), price <= c.cash ? '.go' : '.ghost', () => settle(app, c.trainStat(k), `${TRAIN.names[k]} is now level ${lv + 1}`, p), { 'data-k': 't' + k, 'data-sfx': 'none', 'aria-label': `Train ${TRAIN.names[k]}, ${money(price)}` })); }));
    const L = [...c.lessons()].sort((a, b) => a.move.tier - b.move.tier), focus = L.find(l => l.state === 'training') ?? L.find(l => l.state === 'open' && l.affordable);
    const row = (l: LessonRow) => { const m = l.move, right: Kid = l.state === 'learned' ? h('span.tag.ok', 'Learned') : l.state === 'locked' ? h('span.tag', 'Locked')
        : l.state === 'training' ? btn('Practise now', '.go', () => practiseNow(app, m.tier, again), { 'data-k': m.id, autofocus: l === focus, 'aria-label': `Practise ${m.name} now` })
        : btn(`Lesson ${money(l.price)}`, l.affordable ? '.go' : '.ghost', () => settle(app, c.buyLesson(m.id), `Lesson done. Land ${m.name} cleanly ${plural(l.reps, 'time')} in free surf.`, p), { 'data-k': m.id, 'data-sfx': 'none', autofocus: l === focus, 'aria-label': `${m.name} lesson, ${money(l.price)}` });
      return h('article.item.job.' + l.state, h('div.grow', h('h3', m.name, l.state === 'training' ? [pips(l.landed, l.reps, 'Clean landings'), h('span.num', `${l.landed} of ${l.reps}`)] : null), h('p', l.state === 'locked' ? l.why! : howTo(app, m.how)), h('p.fine', `Worth about ${m.base.toFixed(1)} points before style`)), right); };
    return h('div.jobs', L.map(row));
  } });
}

// ---------------------------------------------------------------- rankings
function rankings(app: App, back: Back) {
  const c = app.career!, s = c.save, name = (id: string) => riderInfo(id, s.name).name;
  page(app, { name: 'rankings', title: 'Rankings', sub: `Season ${s.season}. ${c.seasonOver ? 'All events are done' : `${s.log.length} of ${TOUR_EVENTS} events done`}.`, cash: false, back, tabs: [{ id: 'tour', name: 'World tour' }, { id: 'log', name: 'This season' }, { id: 'past', name: 'Past seasons' }, { id: 'life', name: 'Your records' }], body: tab => {
    if (tab === 'tour') { const t = c.standings(), me = t.find(r => r.you), top = t.slice(0, 16); return [!s.qualified ? h('p.empty', 'You join this table when you get through the home qualifier.') : null, standingRows(top, true), me && me.rank > 16 ? standingRows([me]) : null]; }
    if (tab === 'log') return h('ol.evlog', SPOTS.slice(1).map((sp, i) => { const e = s.log.find(x => x.index === i), now = s.qualified && !e && i === s.eventIndex; return h('li' + (now ? '.now' : e ? '' : '.later'), h('span.swell', { style: { background: TINT[sp.look] } }), h('div.grow', h('b', sp.name), h('small', sp.place)), e ? [h('span', e.winner === 'you' ? 'You won' : `${name(e.winner)} won`), h('b.num', ordinal(e.place)), h('span.num', `${e.points.toLocaleString('en-US')} points`)] : h('span', now ? (s.event && s.event.round > 0 ? ROUND_NAMES[s.event.round] : 'Up next') : 'To come')); }));
    if (tab === 'past') return s.history.length ? h('ol.table.past', [...s.history].reverse().map(x => h('li' + (x.rank === 1 ? '.you' : ''), h('b', String(x.season)), h('span', x.rank === 1 ? 'You won the world title' : `${name(x.champion)} won the world title`, h('small', `You finished ${ordinal(x.rank)}`)), h('b.num', x.points.toLocaleString('en-US'))))) : h('p.empty', 'No finished seasons yet. A season is seven events.');
    const L = s.life, r = (n: string, v: string) => h('div', h('dt', n), h('dd', v)); return h('dl.records', r('Best wave', L.bestWave.toFixed(2)), r('Best heat total', L.bestHeat.toFixed(2)), r('Biggest air', metres2(L.biggestAir)), r('Barrels made', String(L.barrels)), r('Waves ridden', String(L.waves)), r('Wipeouts', String(L.wipeouts)), r('Heats won', `${L.heatsWon} of ${L.heats}`), r('Events won', `${L.eventsWon} of ${L.events}`), r('World titles', String(L.titles)), r('Money earned', money(L.earned)));
  } });
}
const metres2 = (m: number) => `${m.toFixed(1)} m (${(m * 3.281).toFixed(1)} ft)`;

// ---------------------------------------------------------------- van
function van(app: App, back: Back) {
  const c = app.career!, s = c.save, here = () => van(app, back);
  page(app, { name: 'van', title: 'Van', cash: false, back, tabs: [{ id: 'rider', name: 'Rider' }, { id: 'settings', name: 'Settings' }, { id: 'controls', name: 'Controls' }, { id: 'career', name: 'Career' }], body: tab =>
    tab === 'rider' ? lookEditor(app, s.name, s.look, (n, l) => { c.setName(n); c.setLook(l); app.saveGame(); }, () => {}) : tab === 'settings' ? settingsPanel(app) : tab === 'controls' ? controlsList(app)
    : h('div.stack.careerbox', h('p', 'Your career saves by itself after every wave, purchase and heat.'), h('div.row', btn('Back to title', '', () => { app.saveGame(); title(app); }, { 'data-k': 'totitle' }), btn('Delete this career', '.ghost', () => ask(app, { title: `Delete ${s.name}'s career?`, text: 'All money, boards, moves and results are removed. You cannot get them back.', yes: 'Delete it', danger: true, onNo: here, onYes: () => { app.deleteCareer(); title(app); } }), { 'data-k': 'delete' }))) });
}
