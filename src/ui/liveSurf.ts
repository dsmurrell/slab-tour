import { SPOTS } from '../sim/spots';
// The career's time in the water on the force-based wave: free surfs and contest heats, live in one line-up.
import { h } from './dom';
import type { App } from '../app';
import { YOU, LESSON, riderInfo, type Heat, type RideNote } from '../sim/career';
import { MOVES, type MoveId } from '../sim/moves';
import { rivalById } from '../sim/rivals';
import { FORMATS } from '../sim/heatRules';
import { VESTS, type Feed, type RunHeat, type HeatRider } from '../sim/liveHeat';
import { spotSurf } from '../sim/surfSetup';
import { rivalDriver } from '../sim/rivalDriver';
import { rideNote } from './screens';
import { toast, type Back } from './kit';

const noteOf = (f: Extract<Feed, { kind: 'score' }>, reef: number): RideNote => ({ score: f.card.score, barrels: f.facts.barrel > 0.35 && f.facts.exit ? 1 : 0, air: f.ride.bestAir, hurt: f.ride.wiped ? Math.min(1, reef * 0.5) : 0, wiped: f.ride.wiped });
const landed = (f: Extract<Feed, { kind: 'score' }>) => f.facts.moves.filter(m => m.landed).map(m => ({ id: m.id, clean: m.quality >= 0.35 }));
function drillBox(app: App) { const c = app.career!, train = c.inTraining(); return train.length ? h('div.hudbox', train.slice(0, 3).map(id => h('div', h('b', MOVES[id].name), h('span', `${c.save.training[id] ?? 0} of ${LESSON[MOVES[id].tier].reps}`)))) : h('div.hudbox', h('div', h('span', 'Free surf: every wave is judged for fun'))); }

/** Paddle out at a break with nobody judging. Leave from the pause menu. */
export function freeSurf(app: App, spotId: string, back: Back) {
  const c = app.career!, spot = SPOTS.find(s => s.id === spotId) ?? c.unlockedSpots()[0], onTour = c.unlockedSpots().some(s => s.id === spot.id), set = app.settings, surf = spotSurf(spot.id, c.save.sessions++ + 1, set.swell); let n = 0, best = 0; app.saveGame(); app.music('ride', 0.4); rideNote.text = '';
  app.startSurf({ spot, field: surf.field, side: surf.side, sky: surf.sky, lineup: surf.lineup, riders: [{ id: YOU, name: c.save.name, vest: VESTS[0], human: true }], me: YOU, format: null, returnMode: set.paddle ? 'paddle' : 'ski', /* every move works in a free surf; contests take only what has been learned */ stats: { ...c.stats(spot, 'training'), moves: new Set(Object.keys(MOVES) as MoveId[]) }, looks: { [YOU]: c.riderLook() }, tag: onTour ? spot.name : spot.name + ' · just for fun', box: (onTour ? drillBox(app) : null) ?? undefined, seed: c.save.seed ^ c.save.sessions,
    onFeed: f => { if (f.kind !== 'score' || f.rider !== YOU) return; n++; best = Math.max(best, f.card.score); if (!onTour) return; const steps = c.liveRide(noteOf(f, spot.wave.reef), landed(f)); app.saveGame(); app.surfHud.setBox(drillBox(app)); for (const s of steps) if (s.learned) { app.sfx('learn'); app.surfHud.pop(s.name + ' learned', 'You can use it in contests now', 'big'); } },
    onDone: () => back(), onQuit: () => { if (n) toast(app, `${n} wave${n === 1 ? '' : 's'} ridden, best ${best.toFixed(2)}.`); back(); } });
}

/** Surf the career heat `heat` live against its other riders. `done` gets the heat once it is booked. */
export function liveContest(app: App, heat: Heat, done: () => void) {
  const c = app.career!, sp = heat.setup.spot, surf = spotSurf(sp.id, heat.setup.seed), set = app.settings, fmt = FORMATS[set.heat], notes: RideNote[] = [], waves: { t: number; id: string; score: number }[] = [];
  const riders: HeatRider[] = heat.setup.riders.map((id, i) => ({ id, name: id === YOU ? c.save.name : riderInfo(id, c.save.name).short, vest: VESTS[i % 4], human: id === YOU }));
  const book = (live: RunHeat) => {
    // The career keeps a rider's best two; a penalty is carried by booking the penalised second score.
    for (const r of live.standings()) { const sheet = live.sheet(r.id).map(w => w.score).sort((a, b) => b - a), sum = (sheet[0] ?? 0) + (sheet[1] ?? 0); if (r.total < sum - 0.005) { for (let i = waves.length - 1; i >= 0; i--) if (waves[i].id === r.id) waves.splice(i, 1); waves.push({ t: fmt.length, id: r.id, score: sheet[0] ?? 0 }, { t: fmt.length, id: r.id, score: Math.max(0, r.total - (sheet[0] ?? 0)) }); } }
    const k = 1200 / fmt.length; heat.live(waves.map(w => ({ ...w, t: Math.min(1200, Math.max(0, w.t * k)) })), notes); rideNote.text = ''; done();
  };
  rideNote.text = 'Leaving the water ends your heat with the scores you have.'; app.music('heat', 0.6);
  app.startSurf({ spot: sp, field: surf.field, side: surf.side, sky: surf.sky, lineup: surf.lineup, riders, me: YOU, format: fmt, returnMode: set.paddle ? 'paddle' : 'ski', stats: c.stats(sp, 'contest'), looks: { [YOU]: c.riderLook() }, tag: `${sp.name} · ${heat.setup.title.split(', ').pop()}`, seed: heat.setup.seed,
    setup: live => { for (const r of riders) if (!r.human) { const rv = rivalById(r.id); live.drive(r.id, rivalDriver(rv ? c.rivalRating(rv) : 0.5, heat.setup.seed ^ Math.imul(riders.indexOf(r) + 1, 7919))); } },
    onFeed: f => { if (f.kind !== 'score') return; waves.push({ t: f.t, id: f.rider, score: f.card.score }); if (f.rider === YOU) notes.push(noteOf(f, sp.wave.reef)); },
    onDone: book, onQuit: book });
}
