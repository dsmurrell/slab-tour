// Free surf and training: pick a break, choose waves, practise moves.
import { h, money } from './dom';
import type { App } from '../app';
import { MOVES, type MoveId } from '../sim/moves';
import { SPOTS, type Spot } from '../sim/spots';
import { LESSON, type Session, type TrainingStep, type WaveOffer } from '../sim/career';
import { waterNote, boardById } from '../sim/gear';
import type { Card, Ride } from '../sim/ride';
import { btn, chips, clearToast, howTo, KIND, metres, page, pips, plural, scene, type Back, type Kid } from './kit';
import { TINT, waveArt } from './art';
import { waveCard } from './screens';
import { beach } from './beach';

// ---------------------------------------------------------------- shared with the contest
/** The wave in front of the player: how big, how good, what it does. */
export function offerCard(o: WaveOffer, spot: Spot, foot: Kid, note?: string) {
  return h('section.offer', h('div.offer-art', waveArt(o.size, spot.wave.hollow, TINT[spot.look])),
    h('div.offer-in', h('div.offer-top', h('h2', metres(o.size)), h('div.quality', h('b', o.hint), pips(o.quality, 5, 'Wave quality'))), chips(o.tags), note ? h('p.fine', note) : null, h('div.row.offer-go', foot)));
}
/** Moves being practised, with how to do them. */
export function drills(app: App, done: TrainingStep[] = [], how = true) {
  const s = app.career!.save, ids = new Set<MoveId>([...done.map(d => d.id), ...app.career!.inTraining()]); if (!ids.size) return null;
  return h('ul.drills', [...ids].map(id => { const d = done.find(x => x.id === id), need = LESSON[MOVES[id].tier].reps, n = d?.landed ?? s.training[id] ?? 0;
    return h('li' + (d ? '.hit' : ''), h('b', MOVES[id].name), pips(n, need, 'Clean landings'), h('span.num', `${n} of ${need}`), how && !d?.learned ? h('p', howTo(app, MOVES[id].how)) : null); }));
}

// ---------------------------------------------------------------- choosing a break
export function spotPicker(app: App, back: Back) {
  const c = app.career!, open = new Set(c.unlockedSpots().map(s => s.id)), last = c.save.reached;
  page(app, { name: 'water', title: 'Free surf', sub: 'No judges. Take your time and practise.', back, body: () => [drills(app, [], false),
    h('div.breaks', SPOTS.map((s, i) => h<'button'>('button.break', { type: 'button', disabled: !open.has(s.id), autofocus: i === last, onclick: () => openSession(app, s.id, () => spotPicker(app, back)) },
      waveArt(s.wave.H, s.wave.hollow, TINT[s.look]), h('span.break-in', h('b', s.name), h('small', i ? s.place : 'Home break'), h('span', open.has(s.id) ? `${KIND[s.wave.kind]}, ${metres(s.wave.H)}` : 'Reach this tour stop to unlock')))))] });
}

// ---------------------------------------------------------------- the session
export function openSession(app: App, spotId: string, back: Back) { const s = app.career!.startSession(spotId); app.saveGame(); app.music('ride', 0.4); sessionOffer(app, s, back); }
function sessionOffer(app: App, s: Session, back: Back) {
  const c = app.career!, spot = s.spot; clearToast(); scene(app, spot);
  const o = s.offer()!, warn = waterNote(boardById(c.save.board).core, spot.water), n = s.cards.length;
  const go = () => { const w = s.take(), train = c.inTraining();
    app.startRide({ spot, wave: w.wave, seed: w.seed, stats: c.stats(spot, 'training'), look: c.riderLook(), tag: spot.name, box: train.length ? h('div.hudbox', train.slice(0, 2).map(id => h('div', h('b', MOVES[id].name), h('span', `${c.save.training[id] ?? 0} of ${LESSON[MOVES[id].tier].reps}`)))) : undefined, canRestart: false,
      onDone: (card, ride) => rideOver(app, s, card, ride, back), onQuit: back }); };
  app.show('session', h('div.screen.dock', h('div.dock-in', h('header.dockhead', btn('Leave', '.small', back, { 'data-back': 1 }), h('div', h('h3', spot.name), h('p', n ? `${plural(n, 'wave')} ridden, best ${Math.max(...s.cards).toFixed(2)}` : spot.tip))),
    offerCard(o, spot, [btn('Let it go', '.ghost', () => { s.pass(); sessionOffer(app, s, back); }), btn('Take it', '.go', go, { autofocus: true, 'data-sfx': 'start' })], warn || undefined), drills(app))));
}
function rideOver(app: App, s: Session, card: Card, ride: Ride, back: Back) {
  const bill = s.bill, steps = s.submit(card, ride), paid = s.bill - bill, got = steps.filter(x => x.learned); app.saveGame();
  const extra = h('div.stack', got.map(g => h('div.gotmove', h('b', g.name + ' learned'), h('span', 'You can use it in contests now.'))), drills(app, steps.filter(x => !x.learned)), paid > 0 ? h('p.fine', `You hit the reef. Medical bill: ${money(paid)}.`) : null);
  waveCard(app, card, ride, { next: () => sessionOffer(app, s, back), nextLabel: 'Next wave', back, backLabel: 'Leave the water', extra: extra.childNodes.length ? extra : undefined });
  const el = app.screen; if (got.length) setTimeout(() => { if (el?.isConnected) app.sfx('learn'); }, 1700);
}

// ---------------------------------------------------------------- first visit
export function firstSteps(app: App) {
  const c = app.career!, home = () => beach(app); scene(app);
  app.show('first', h('div.screen.scrim', h('div.card.stack.first', h('h2', `Welcome to ${SPOTS[0].name}, ${c.save.name}`), h('p', 'You have a used board, a little cash and three locals to beat.'),
    h('ol.steps', h('li', h('b', 'Practise.'), ' Surf a few waves here. Nobody is scoring.'), h('li', h('b', 'Learn a roll.'), ' The coach teaches El Rollo and Reverse Spin first. Land a new move twice and it is yours.'), h('li', h('b', 'Enter the qualifier.'), ' Your best two waves count. The top two riders join the world tour.')),
    h('div.row.end', btn('Go to the beach', '.ghost', home, { 'data-back': 1 }), btn('Surf a practice wave', '.go', () => openSession(app, SPOTS[0].id, home), { autofocus: true })))));
}
/** Straight to training from the coach: at home for basic moves, at the heaviest open break for the rest. */
export function practiseNow(app: App, tier: number, back: Back) { const open = app.career!.unlockedSpots(); openSession(app, (tier <= 2 ? open[0] : open[open.length - 1]).id, back); }
