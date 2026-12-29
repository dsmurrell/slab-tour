// Heats with friends: make or join a room, wait in the lobby, surf, see the result, go again.
import { h, hex } from './dom';
import type { App } from '../app';
import { HostRoom, GuestRoom, cleanName, troubleText, MAX_SEATS, type Room, type HeatCard, type RoomOpts, type FormatId, type Swell } from '../net/surfRoom';
import { newCode, cleanCode } from '../net/link';
import { FORMATS } from '../sim/heatRules';
import { SPOTS } from '../sim/spots';
import { VESTS, VEST_NAMES, type RunHeat } from '../sim/liveHeat';
import { spotSurf } from '../sim/surfSetup';
import { DEFAULT_LOOK, type RiderLook } from '../render/riderModel';
import { ask, btn, choice, metres, KIND, page, scene, toast, type Back } from './kit';
import { rideNote } from './screens';

const KN = 'slabtour-online-name';
const myName = (app: App) => { try { return cleanName(localStorage.getItem(KN) ?? app.career?.save.name ?? ''); } catch { return cleanName(app.career?.save.name ?? ''); } };
const myLook = (app: App): RiderLook => app.career?.riderLook() ?? DEFAULT_LOOK;
const FMT: Record<FormatId, string> = { quick: '6 minutes', club: '10 minutes', pro: '20 minutes, full rules' };
/** A room code in the address (#join=abcd2345) from a shared link. */
export const joinCodeInAddress = () => cleanCode(location.hash);
const linkFor = (code: string) => `${location.origin}${location.pathname}${location.search}#join=${code}`;

/** The way in: host a heat or join one. `code` pre-fills the join box. */
export function online(app: App, back: Back, code = '') {
  scene(app); let busy = false; const name = h<'input'>('input', { type: 'text', maxlength: 14, value: myName(app), 'aria-label': 'Your name', autocomplete: 'off' }), box = h<'input'>('input', { type: 'text', maxlength: 60, value: code, placeholder: 'Room code or link', 'aria-label': 'Room code or link', autocomplete: 'off', spellcheck: false }), note = h('p.fine', { role: 'status' });
  const keep = () => { const n = cleanName(name.value); try { localStorage.setItem(KN, n); } catch { /* fine */ } return n; };
  const go = async (make: (hooks: ReturnType<typeof hooksFor>['hooks']) => Promise<Room>) => { if (busy) return; busy = true; note.textContent = 'Connecting…'; const x = hooksFor(app, back); try { x.room = await make(x.hooks); app.sfx('select'); lobby(app, x.room, back); } catch (e) { busy = false; note.textContent = troubleText(String(e)); app.sfx('deny'); } };
  const host = () => go(hooks => HostRoom.open(newCode(), keep(), myLook(app), hooks, { spot: SPOTS[0].id, format: 'quick', ret: app.settings.paddle ? 'paddle' : 'ski', size: app.settings.swell }));
  const join = () => { const c = cleanCode(box.value); if (!c) { note.textContent = 'That is not a room code. It is eight letters and numbers.'; app.sfx('deny'); return; } void go(hooks => GuestRoom.join(c, keep(), myLook(app), hooks)); };
  box.addEventListener('keydown', e => { if (e.key === 'Enter') join(); });
  page(app, { name: 'online', title: 'Surf with friends', sub: 'Two to four riders in one line-up, with priority, a heat clock and the judges.', back, cash: false, body: () => h('div.online', h('div.field', h('label', 'Your name'), name),
    h('div.online-two', h('section.offer', h('h3', 'Host a heat'), h('p', 'You get a room code to share. Your browser runs the heat, so keep this tab open.'), h('div.row.offer-go', btn('Create a room', '.go', host, { autofocus: !code }))),
      h('section.offer', h('h3', 'Join a heat'), h('p', 'Paste the code or the link your friend sent you.'), box, h('div.row.offer-go', btn('Join', '.go', join, { autofocus: !!code })))), note, h('p.fine', 'Players connect directly to each other. Nothing is stored on a server.')) });
}
function hooksFor(app: App, back: Back) {
  const x = { room: null as Room | null, hooks: {
    change: () => { if (x.room && (app.screenName === 'room' || app.screenName === 'roomresult')) (x.room.state.phase === 'results' && !app.surf ? results : lobby)(app, x.room, back); },
    start: (card: HeatCard, me: string, make: () => RunHeat) => { if (x.room) startHeat(app, x.room, card, me, make, back); },
    closed: (why: string) => { const r = x.room; x.room = null; if (!r) return; if (app.surf) app.quitRide(); online(app, back); toast(app, why, 'bad'); },
  } }; return x;
}

function lobby(app: App, room: Room, back: Back) {
  if (room.state.phase === 'results') return results(app, room, back); const st = room.state, me = st.seats.find(s => s.id === room.me), sp = SPOTS.find(s => s.id === st.opts.spot) ?? SPOTS[0], link = linkFor(room.code); scene(app, sp); app.music('heat', 0.3);
  const leave = () => ask(app, { title: room.hosting ? 'Close the room?' : 'Leave the room?', text: room.hosting ? 'Everyone in it is sent back to the menu.' : 'You can join again with the same code.', yes: room.hosting ? 'Close it' : 'Leave', danger: true, onNo: () => lobby(app, room, back), onYes: () => { room.leave(); online(app, back); } });
  const copy = async () => { try { await navigator.clipboard.writeText(link); toast(app, 'Link copied. Send it to your friends.'); } catch { toast(app, 'Could not copy. Share the code instead.', 'bad'); } };
  const seats = h('ul.riders.seats', Array.from({ length: MAX_SEATS }, (_, i) => { const s = st.seats[i]; return s ? h('li' + (s.id === room.me ? '.you' : ''), h('span.vest', { style: { color: hex(VESTS[i]) }, role: 'img', 'aria-label': VEST_NAMES[i] + ' vest' }), h('div', h('b', s.name), h('p', s.host ? 'Host' : s.ready ? 'Ready' : 'Not ready yet'))) : h('li.tbd', h('span.vest', { style: { color: '#8aa' } }), h('div', h('b', 'Open'), h('p', 'Waiting for a rider'))); }));
  const set = (o: Partial<RoomOpts>) => room.setOpts(o), opts = room.hosting
    ? h('div.fields', choice('spot', 'Break', SPOTS.map(s => ({ v: s.id, name: s.name })), st.opts.spot, v => set({ spot: v })), choice<FormatId>('fmt', 'Heat', (['quick', 'club', 'pro'] as FormatId[]).map(f => ({ v: f, name: FMT[f].split(',')[0] })), st.opts.format, v => set({ format: v })), choice<'ski' | 'paddle'>('ret', 'Getting back out', [{ v: 'ski', name: 'Jet ski' }, { v: 'paddle', name: 'Paddle' }], st.opts.ret, v => set({ ret: v })), choice<Swell>('size', 'Swell', [{ v: 1, name: 'Usual' }, { v: 1.5, name: 'Big' }, { v: 2, name: 'Huge' }], st.opts.size, v => set({ size: v })))
    : h('dl.facts', h('div', h('dt', 'Break'), h('dd', sp.name)), h('div', h('dt', 'Heat'), h('dd', FMT[st.opts.format])), h('div', h('dt', 'Getting back out'), h('dd', st.opts.ret === 'ski' ? 'Jet ski' : 'Paddle')), h('div', h('dt', 'Swell'), h('dd', st.opts.size === 2 ? 'Huge' : st.opts.size === 1.5 ? 'Big' : 'Usual')));
  const waiting = st.seats.filter(s => !s.ready).length, start = () => { const why = room.start(); if (why) { toast(app, why, 'bad'); app.sfx('deny'); } };
  page(app, { name: 'room', title: `Room ${room.code.slice(0, 4)} ${room.code.slice(4)}`, sub: `${sp.name}: ${KIND[sp.wave.kind].toLowerCase()}, ${metres(sp.wave.H)}. Best two waves count.`, back: leave, backLabel: room.hosting ? 'Close' : 'Leave', cash: false,
    body: () => h('div.online', h('div.online-two', h('section.offer', h('h3', 'Riders'), seats, room.hosting ? h('div.row', btn('Copy the invite link', '.small', copy, { 'data-k': 'copy' }), h('code.code', room.code)) : null), h('section.offer', h('h3', 'This heat'), opts)), st.phase === 'heat' ? h('p.fine', 'A heat is running.') : null),
    foot: () => room.hosting ? [h('p.fine.grow', st.seats.length < 2 ? 'You can start alone to try the break, or wait for friends.' : waiting ? `Waiting for ${waiting} rider${waiting === 1 ? '' : 's'} to be ready.` : 'Everyone is ready.'), btn('Start the heat', '.go', start, { 'data-k': 'go', disabled: waiting > 0, autofocus: true })]
      : [h('p.fine.grow', me?.ready ? 'Waiting for the host to start.' : 'Tell the host you are ready.'), btn(me?.ready ? 'Not ready' : 'Ready', me?.ready ? '.ghost' : '.go', () => room.ready(!me?.ready), { 'data-k': 'go', autofocus: true })] });
}

function startHeat(app: App, room: Room, card: HeatCard, me: string, make: () => RunHeat, back: Back) {
  const surf = spotSurf(card.opts.spot, card.seed, card.opts.size), looks: Record<string, RiderLook> = {}; for (const r of card.riders) looks[r.id] = r.look; rideNote.text = 'Leaving the water takes you out of this heat.'; app.music('heat', 0.6);
  const done = (heat: RunHeat) => { rideNote.text = ''; if (heat.broken) return; room.finish(heat); if (room.state.phase === 'results') results(app, room, back); else { app.show('roomresult', h('div.screen.scrim', h('div.card.stack', h('h2', 'Heat over'), h('p', 'Waiting for the scores…')))); } };
  app.startSurf({ spot: surf.spot, field: surf.field, side: surf.side, sky: surf.sky, lineup: surf.lineup, riders: card.riders, me, format: FORMATS[card.opts.format], returnMode: card.opts.ret, assist: app.settings.assist ? 1 : 0, looks, tag: `${surf.spot.name} · heat ${card.n}`, seed: card.seed, online: true, make, onDone: done,
    onQuit: () => { rideNote.text = ''; room.leave(); online(app, back); } });
}

function results(app: App, room: Room, back: Back) {
  const rows = room.state.last ?? [], win = rows[0], mine = rows.find(r => r.id === room.me), f = (v?: number) => (v ? v.toFixed(2) : '–'); if (app.surf) app.demo(SPOTS.find(s => s.id === room.state.opts.spot)); app.sfx(mine?.place === 1 ? 'win' : 'lose'); app.music('heat', 0.2);
  app.show('roomresult', h('div.screen.dock.result' + (mine?.place === 1 ? '.good' : ''), h('div.shout', h('h1', mine?.place === 1 ? 'You won the heat' : win ? `${win.name} wins` : 'Heat over'), h('p', mine ? `You finished ${['', '1st', '2nd', '3rd', '4th'][mine.place]} with ${mine.total.toFixed(2)}.` : '')),
    h('div.result-grid', h('section.scores', h('ol.board', rows.map(r => h('li.brow' + (r.id === room.me ? '.you' : '') + (r.place === 1 ? '.in' : ''), h('b.pl', String(r.place)), h('span.vest', { style: { color: hex(r.vest) } }), h('span.nm', r.name, h('small', `${r.waves.length} wave${r.waves.length === 1 ? '' : 's'}`)), h('span.wv', f(r.best[0])), h('span.wv', f(r.best[1])), h('b.tot', r.total.toFixed(2)))))),
      h('section.offer.paybox', h('h3', 'Go again?'), h('p', room.hosting ? 'Back in the lobby you can change the break or the heat length.' : 'The host takes everyone back to the lobby.'), h('div.row.offer-go', room.hosting ? btn('Back to the lobby', '.go', () => { room.toLobby(); lobby(app, room, back); }, { autofocus: true }) : btn('Leave', '.ghost', () => { room.leave(); online(app, back); }, { autofocus: true }))))));
}
