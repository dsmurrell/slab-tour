// Menus and overlays. Each function builds a screen and hands it to the app.
// Career places are in beach.ts, contests in contest.ts, free surf in session.ts.
import { h, money } from './dom';
import type { App } from '../app';
import type { Action } from '../input';
import { keyName } from '../input';
import { MOVES } from '../sim/moves';
import { type Card, type Ride } from '../sim/ride';
import { BOARD_PAINTS, HAIRS, SKINS, SUITS, Career, ordinal, type Save } from '../sim/career';
import { boardById } from '../sim/gear';
import { ask, btn, calm, choice, forgetCash, page, scene, slider, swatch, type Back, type Kid } from './kit';
import { riderArt } from './art';
import { beach } from './beach';
import { CUTS, HATS, BUILDS, OUTFITS } from '../render/riderModel';
import { online, joinCodeInAddress } from './online';
import { firstSteps } from './session';
export { beach, openPlace, placeBadges, type PlaceId } from './beach';

const NAME = ['Slab', 'Tour'];

// ---------------------------------------------------------------- focus navigation
const FOCUSABLE = 'button:not([disabled]),input:not([disabled]),[tabindex="0"]';
let wired = false;
/** Menu sounds and the "last used keys" flag, once for all screens. */
function wire(app: App) {
  if (wired) return; wired = true;
  document.addEventListener('click', e => { const b = (e.target as HTMLElement).closest?.('button'); if (!b || !app.screen?.contains(b)) return; const s = b.dataset.sfx; if (s === 'none') return; app.sfx(b.hasAttribute('data-back') ? 'back' : s === 'tab' ? 'tab' : 'select'); }, true);
  document.addEventListener('pointerdown', e => { app.ui.classList.remove('keys'); if (e.pointerType === 'touch') app.ctl.lastDevice = 'touch'; else if (app.ctl.lastDevice === 'touch') app.ctl.lastDevice = 'keys'; }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Tab') app.ui.classList.add('keys'); });
}
const scrollBy = (el: Element | null | undefined, d: number) => { if (!el) return false; const y = el.scrollTop; el.scrollBy({ top: d, behavior: calm() ? 'auto' : 'smooth' }); return d < 0 ? y > 1 : y + el.clientHeight < el.scrollHeight - 1; };
/** Arrow-key and gamepad navigation between focusable controls. */
export function nav(app: App, a: Action) {
  const s = app.screen; if (!s) return; const items = [...s.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(e => e.offsetParent !== null); if (!items.length) return;
  const cur = document.activeElement as HTMLElement, i = items.indexOf(cur);
  if (a === 'confirm') { if (i < 0) items[0].focus(); else if (app.ctl.lastDevice === 'pad') cur.click(); return; } // the browser clicks a focused button for Enter and Space
  if (a === 'back') { (s.querySelector('[data-back]') as HTMLElement | null)?.click(); return; }
  if (a !== 'up' && a !== 'down' && a !== 'left' && a !== 'right') return; app.ui.classList.add('keys');
  const side = a === 'left' || a === 'right', fwd = a === 'right' || a === 'down';
  if (i < 0) { (s.querySelector<HTMLElement>('[autofocus]') ?? items[0]).focus(); return; }
  if (side && cur.dataset.slider) { cur.dispatchEvent(new CustomEvent('step', { detail: fwd ? 0.1 : -0.1 })); return; }
  // Nearest control in that direction. Gaps are measured edge to edge, so wide and narrow controls line up sensibly.
  const r = cur.getBoundingClientRect(); let best: HTMLElement | null = null, bd = 1e9;
  for (const e of items) {
    if (e === cur) continue; const q = e.getBoundingClientRect(), mid = side ? (q.left + q.right - r.left - r.right) / 2 : (q.top + q.bottom - r.top - r.bottom) / 2; if ((fwd ? mid : -mid) < 4) continue;
    const along = Math.max(0, side ? (fwd ? q.left - r.right : r.left - q.right) : fwd ? q.top - r.bottom : r.top - q.bottom), across = side ? Math.max(0, q.top - r.bottom, r.top - q.bottom) : Math.max(0, q.left - r.right, r.left - q.right), off = side ? Math.abs(q.top + q.bottom - r.top - r.bottom) / 2 : Math.abs(q.left + q.right - r.left - r.right) / 2;
    if (side && across > 0) continue; const d = along + across * 3 + off * 0.2 + (side ? q.top : q.left) * 0.02; if (d < bd) { bd = d; best = e; }
  }
  const box = s.querySelector('[data-scroll]'), inside = !!box?.contains(cur), leaving = !!best && !box?.contains(best);
  // Before leaving a scrolled area, or when nothing else is there, scroll it instead.
  if (!side && box && (!best || leaving) && (inside || !best || a === 'up') && scrollBy(box, fwd ? 120 : -120)) return;
  if (best) { best.focus(); app.sfx('move'); }
}

// ---------------------------------------------------------------- title
const riderLine = (s: Save, c: Career) => h('dl.saveline', h('div', h('dt', 'Rider'), h('dd', s.name)), h('div', h('dt', 'Season'), h('dd', String(s.season))), h('div', h('dt', 'Rank'), h('dd', !s.qualified ? 'Not on tour yet' : s.log.length ? ordinal(c.myRank()) : 'No points yet')), h('div', h('dt', 'Cash'), h('dd', money(s.cash))));
export function title(app: App) {
  wire(app); if (!app.career && app.hasSave()) app.loadCareer(); const c = app.career; forgetCash(); scene(app); app.music('menu');
  const fresh = () => newCareer(app), home = () => title(app);
  app.show('title', h('div.screen.title', h('div', h('h1', NAME[0], h('em', NAME[1])), h('p.tagline', 'Bodyboard the heaviest waves on Earth. Train your moves, shape your board, win the world tour.'), c ? riderLine(c.save, c) : null,
    h('div.row', c ? btn('Continue', '.go', () => beach(app), { autofocus: true }) : null,
      btn('New career', c ? '.ghost' : '.go', () => (c ? ask(app, { title: 'Start again?', text: `This replaces ${c.save.name}'s career, with all its money, boards and results. You cannot get it back.`, yes: 'Replace it', danger: true, onYes: fresh, onNo: home }) : fresh()), { autofocus: !c }),
      btn('Surf with friends', '.ghost', () => online(app, home)), btn('Settings', '.ghost', () => settings(app, home)), btn('Controls', '.ghost', () => controls(app, home))))));
  const code = joinCodeInAddress(); if (code && !joinSeen) { joinSeen = true; online(app, home, code); }
}
let joinSeen = false;

// ---------------------------------------------------------------- new career and rider look
type Look = Save['look'];
const previewLook = (l: Look, board = boardById('tern')) => { const p = BOARD_PAINTS.find(x => x.id === l.paint)?.paint ?? board, s = SUITS.find(x => x.id === l.suit) ?? SUITS[0]; return { deck: p.deck, slick: p.slick, rail: p.rail, tail: board.tail, suit: s.suit, suit2: s.suit2, skin: SKINS[l.skin], hair: HAIRS[l.hair], fins: p.rail }; };
const FIRST = ['Maya', 'Leo', 'Isla', 'Tane', 'Rosa', 'Kai', 'Noor', 'Bram', 'Lucia', 'Ash', 'Joss', 'Mina'];
/** Name and colours. Calls `set` on every change. */
export function lookEditor(app: App, name: string, look: Look, set: (name: string, look: Look) => void, enter: () => void): Kid {
  let nm = name, l = { ...look }; const art = h('div.preview'), b = boardById(app.career?.save.board ?? 'tern');
  const inp = h<'input'>('input', { type: 'text', value: nm, maxLength: 18, 'data-k': 'name', 'aria-label': 'Rider name', autocomplete: 'off', spellcheck: false, placeholder: 'Rider name' });
  inp.addEventListener('input', () => { nm = inp.value; set(nm, l); });
  // Typing does not reach the game controls, so the menu keys are handled here.
  inp.addEventListener('keydown', e => { const go: Record<string, () => void> = { Enter: enter, ArrowDown: () => nav(app, 'down'), ArrowUp: () => nav(app, 'up'), Escape: () => nav(app, 'back') }; if (go[e.key]) { e.preventDefault(); go[e.key](); } });
  const draw = () => art.replaceChildren(riderArt(previewLook(l, b))), group = (label: string, items: { colours: number[]; name: string; put: Partial<Look>; on: () => boolean }[], k: string) => {
    const row = h('div.swatches', { role: 'group', 'aria-label': label }), cap = h('span.picked'), sync = () => { [...row.children].forEach((c, i) => c.setAttribute('aria-pressed', String(items[i].on()))); cap.textContent = items.find(i => i.on())?.name ?? ''; };
    items.forEach((it, i) => row.append(swatch(k + i, it.colours, it.name, false, () => { l = { ...l, ...it.put }; sync(); draw(); set(nm, l); }))); sync(); return h('div.lookrow', h('label', label, cap), row);
  };
  draw();
  const shuffle = btn('Suggest a name', '.ghost.small', () => { const pool = FIRST.filter(n => n !== nm); nm = inp.value = pool[Math.floor(Math.random() * pool.length)]; set(nm, l); }, { 'data-k': 'suggest' });
  return h('div.looks', h('div.lookleft', art, h('div.namebox', h('label', 'Name'), h('div.row', inp, shuffle))),
    h('div.stack', group('Wetsuit', SUITS.map(s => ({ colours: [s.suit, s.suit2], name: s.name, put: { suit: s.id }, on: () => l.suit === s.id })), 'suit'),
      group('Board colours', BOARD_PAINTS.map(p => { const c = p.paint ?? b; return { colours: [c.deck, c.slick, c.rail], name: p.name, put: { paint: p.id }, on: () => l.paint === p.id }; }), 'paint'),
      group('Skin', SKINS.map((c, i) => ({ colours: [c], name: `Skin tone ${i + 1}`, put: { skin: i }, on: () => l.skin === i })), 'skin'), group('Hair', HAIRS.map((c, i) => ({ colours: [c], name: ['Black', 'Dark brown', 'Light brown', 'Blond', 'Red'][i], put: { hair: i }, on: () => l.hair === i })), 'hair'),
      h('div.lookrow', h('label', 'Haircut'), choice('cut', '', CUTS.map((n, i) => ({ v: i, name: n })), l.cut, v => { l = { ...l, cut: v }; set(nm, l); })), h('div.lookrow', h('label', 'Hat'), choice('hat', '', HATS.map((n, i) => ({ v: i, name: n })), l.hat, v => { l = { ...l, hat: v }; set(nm, l); })), h('div.lookrow', h('label', 'Build'), choice('build', '', BUILDS.map((n, i) => ({ v: i, name: n })), l.build, v => { l = { ...l, build: v }; set(nm, l); })), h('div.lookrow', h('label', 'Wears'), choice('outfit', '', OUTFITS.map((n, i) => ({ v: i, name: n })), l.outfit, v => { l = { ...l, outfit: v }; set(nm, l); }))));
}
export function newCareer(app: App) {
  let name = FIRST[Math.floor(Math.random() * FIRST.length)], look: Look = { suit: 'night', paint: 'stock', skin: 1, hair: 1, cut: 1 + Math.floor(Math.random() * 6), hat: 0, build: Math.floor(Math.random() * 3), outfit: 2 };
  const start = () => { const c = app.newCareer(name); c.setLook(look); app.saveGame(); forgetCash(); app.sfx('start'); firstSteps(app); };
  page(app, { name: 'new', title: 'Your rider', sub: 'You can change all of this later, in the van.', cash: false, back: () => title(app), body: () => lookEditor(app, name, look, (n, l) => { name = n; look = l; }, start), foot: () => btn('Start career', '.go', start, { autofocus: true, 'data-sfx': 'none' }) });
}

// ---------------------------------------------------------------- wave result
const END: Record<string, string> = { complete: 'Rode it to the end', kickout: 'Kicked out', faded: 'Lost the wave', wipeout: 'Wiped out' };
/** Moves in the order they were first landed, with repeats added together. */
function tidy(c: Card) { const by = new Map<string, { name: string; note: string; pts: number; n: number }>(); for (const m of c.moves) { const x = by.get(m.name); if (x) { x.n++; x.pts += m.pts; } else by.set(m.name, { name: m.name, note: m.note ?? '', pts: m.pts, n: 1 }); } return [...by.values()]; }
export function waveCard(app: App, c: Card, ride: Ride, o: { next: () => void; nextLabel: string; back?: () => void; backLabel?: string; extra?: Node }) {
  const srt = [...c.judges].map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]), drop = new Set([srt[0]?.[1], srt[srt.length - 1]?.[1]]), born = performance.now();
  // A player still tapping Pop as the wave ends should not skip the card.
  const safe = (f: () => void) => () => { if (performance.now() - born > 450) f(); };
  app.show('card', h('div.screen.scrim', h('div.card.wcard',
    h('div.wc-score', h('div.bigscore' + (c.score >= 8 ? '.gold' : ''), h('small', END[c.why] ?? ''), c.score.toFixed(2)),
      h('div.judges', { 'aria-label': 'Judges' }, c.judges.map((j, i) => h('i' + (drop.has(i) ? '.drop' : ''), { style: { animationDelay: i * 0.14 + 's' } }, j.toFixed(1)))), h('p.fine', 'Highest and lowest are dropped.')),
    h('div.wc-side', c.moves.length ? h('ul.mlist', { 'data-scroll': 1 }, tidy(c).map(m => h('li', h('span', m.name + (m.n > 1 ? ` × ${m.n}` : '')), m.note ? h('small', m.note) : null, h('b', '+' + m.pts.toFixed(1))))) : h('p.empty', 'Carve, spin, hit the lip or find a barrel to put points on the board.'),
      c.lines.length ? h('div.notes', c.lines.map(l => h('span', l))) : null),
    o.extra ? h('div.wc-extra', o.extra) : null,
    h('div.row.end.wc-foot', o.back ? btn(o.backLabel ?? 'Back', '.ghost', safe(o.back), { 'data-back': 1 }) : null, btn(o.nextLabel, '.go', safe(o.next), { autofocus: true, ...(o.back ? {} : { 'data-back': 1 }) })))));
  const el = app.screen; setTimeout(() => { if (el?.isConnected) app.sfx(c.score >= 8 ? 'scoreBig' : 'score'); }, calm() ? 0 : 900); void ride;
}

// ---------------------------------------------------------------- controls, settings, pause
export function controlsList(app: App): Kid {
  const k = app.ctl.keys, K = (...b: (keyof typeof k)[]) => b.map(x => h('kbd', [...new Set(k[x].map(keyName))].join(' / '))), row = (what: string, keys: Kid, pad: string, text: string) => h('div.ctl', h('b', what), h('span.kk', keys), h('span.kk', h('kbd.pad', pad)), h('p', text));
  return h('div.ctls', h('div.ctl.head', h('b', 'Action'), h('span', 'Keyboard'), h('span', 'Gamepad'), h('p', 'What it does')),
    row('Steer', [h('kbd', 'W A S D'), h('kbd', 'Arrows')], 'Left stick', 'Every turn is yours: hold toward the wave to climb it, away to drop. Forward leans you into it for speed, and paddles when you are off a wave.'), row('Pop', K('pop'), 'A', 'Spring off the water. Steer up the face first and press near the top to launch off the lip.'), row('Spin', K('spin'), 'X', MOVES.spin.how.replace('Press Spin on the face.', 'Spin on the face, or in the air once you have learned it.')),
    row('Roll', K('roll'), 'B', 'Near the top of the face, launch and roll. In the air, roll. Once you have learned El Rollo.'), row('Flip', K('flip'), 'Y', 'Near the top of the face, launch and backflip. In the air, backflip. Once you have learned it.'), row('Stall', [...K('stall'), h('kbd', 'S'), h('kbd', '↓')], 'Triggers', 'Brake to let the barrel catch you: Shift drags your legs, pulling back also lifts the nose. Hold it in the white water to duck out of a wave. In the air Shift starts an Invert.'),
    row('Kick out', K('kickout'), 'Back', 'End the ride and keep your points.'), row('Camera', K('camera'), 'Right stick', 'Watch from behind the rider or from the side.'), row('Replay', K('restart'), '', 'In a free surf, between waves: watch your last wave again. The pause menu has your best one.'), row('Pause', K('pause'), 'Start', 'Stop the game and open the menu.'), h('p.fine', 'On a touch screen, drag on the left side to steer and use the buttons on the right.'));
}
export function controls(app: App, back: Back) { page(app, { name: 'controls', title: 'Controls', cash: false, back, body: () => controlsList(app) }); }
export function settingsPanel(app: App): Kid {
  const s = app.settings, on = <K extends keyof typeof s>(k: K) => (v: (typeof s)[K]) => { s[k] = v; app.applySettings(); }, yes = [{ v: true, name: 'On' }, { v: false, name: 'Off' }];
  return h('div.fields', slider('v-master', 'Overall volume', s.master, on('master')), slider('v-sfx', 'Sound effects', s.sfx, v => { on('sfx')(v); app.sfx('select'); }), slider('v-music', 'Music', s.music, on('music')),
    choice('quality', 'Graphics', [{ v: 0 as 0 | 1 | 2, name: 'Low' }, { v: 1, name: 'Medium' }, { v: 2, name: 'High' }], s.quality, on('quality')), h('p.fine', 'Choose a lower setting if the game does not run smoothly.'),
    choice('camera', 'Camera', [{ v: 'chase' as 'chase' | 'side', name: 'Behind' }, { v: 'side', name: 'Side' }], s.camera, on('camera')),
    choice('swell', 'Free surf swell', [{ v: 1 as 1 | 1.5 | 2, name: 'Usual' }, { v: 1.5, name: 'Big' }, { v: 2, name: 'Huge' }], s.swell, on('swell')), h('p.fine', 'Big is half as tall again as the usual day at each break; Huge is twice as tall. Contests in the career always run on the usual day.'),
    choice('paddle', 'Getting back out', [{ v: false, name: 'Jet ski' }, { v: true, name: 'Paddle' }], s.paddle, on('paddle')), h('p.fine', 'Paddle: make your own way back through the white water, duck-diving the waves, as in a real contest.'),
    choice('heat', 'Heat length', [{ v: 'quick' as 'quick' | 'club' | 'pro', name: '6 min' }, { v: 'club', name: '10 min' }, { v: 'pro', name: '20 min' }], s.heat, on('heat')),
    choice('marker', 'Take-off marker', yes, s.marker, on('marker')), h('p.fine', 'A ring of light on the water shows where to wait for the next wave. It closes in as the wave comes and turns gold when it is time to paddle.'),
    choice('coach', 'Coaching hints', yes, s.coach, on('coach')), choice('shake', 'Screen shake', yes, s.shake, on('shake')));
}
export function settings(app: App, back: Back) { page(app, { name: 'settings', title: 'Settings', cash: false, back, body: () => settingsPanel(app) }); }
/** Set by the contest while a scoring wave is being ridden, so the pause menu can say what leaving costs. */
export const rideNote = { text: '' };
export function pause(app: App) {
  const here = () => pause(app);
  app.show('pause', h('div.screen.scrim', h('div.card.stack.pause', h('h2', 'Paused'), btn('Resume', '.go', () => app.pause(false), { autofocus: true }),
    app.opts?.canRestart ? btn('New wave', '', () => { app.paused = false; app.show('', null); app.action('restart'); }) : null,
    app.bestFilm ? btn('Watch your best wave', '', () => app.replay(app.bestFilm)) : null,
    btn('Controls', '.ghost', () => controls(app, here)), btn('Settings', '.ghost', () => settings(app, here)), btn('Leave the water', '.ghost', () => app.quitRide()), rideNote.text ? h('p.fine', rideNote.text) : null)));
}
