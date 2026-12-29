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
import { freeSurf } from './liveSurf';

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
  const HARD = ['Gentle', 'Gentle', 'Punchy', 'Punchy', 'Heavy', 'Heavy', 'Experts only', 'Experts only'];
  page(app, { name: 'water', title: 'Free surf', sub: 'No judges. Every break is open to try. Waves count toward lessons and records only at breaks your tour has reached.', back, body: () => [drills(app, [], false),
    h('div.breaks', SPOTS.map((s, i) => h<'button'>('button.break' + (open.has(s.id) ? '' : '.ahead'), { type: 'button', autofocus: i === last, onclick: () => openSession(app, s.id, () => spotPicker(app, back)) },
      waveArt(s.wave.H, s.wave.hollow, TINT[s.look]), h('span.break-in', h('b', s.name), h('small', i ? s.place : 'Home break'), h('span', `${KIND[s.wave.kind]}, ${metres(s.wave.H)} · ${HARD[i] ?? 'Heavy'}`), open.has(s.id) ? null : h('em', 'Not on your tour yet: just for fun')))))] });
}

// ---------------------------------------------------------------- the session
export function openSession(app: App, spotId: string, back: Back) { clearToast(); freeSurf(app, spotId, back); }

// ---------------------------------------------------------------- first visit
export function firstSteps(app: App) {
  const c = app.career!, home = () => beach(app); scene(app);
  app.show('first', h('div.screen.scrim', h('div.card.stack.first', h('h2', `Welcome to ${SPOTS[0].name}, ${c.save.name}`), h('p', 'You have a used board, a little cash and three locals to beat.'),
    h('ol.steps', h('li', h('b', 'Practise.'), ' Surf a few waves here. Nobody is scoring.'), h('li', h('b', 'Learn a roll.'), ' The coach teaches El Rollo and Reverse Spin first. Land a new move twice and it is yours.'), h('li', h('b', 'Enter the qualifier.'), ' Your best two waves count. The top two riders join the world tour.')),
    h('div.row.end', btn('Go to the beach', '.ghost', home, { 'data-back': 1 }), btn('Surf a practice wave', '.go', () => openSession(app, SPOTS[0].id, home), { autofocus: true })))));
}
/** Straight to training from the coach: at home for basic moves, at the heaviest open break for the rest. */
export function practiseNow(app: App, tier: number, back: Back) { const open = app.career!.unlockedSpots(); openSession(app, (tier <= 2 ? open[0] : open[open.length - 1]).id, back); }
