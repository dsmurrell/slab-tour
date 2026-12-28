import { describe, expect, it } from 'vitest';
import { Career, FIELD, HEAT, LESSON, MONEY, POINTS, PREREQ, SAVE_VERSION, TOUR_EVENTS, TRAIN, YOU, type Heat, type HeatResult } from '../src/sim/career';
import { BOARDS, CORE_WATER, FINS, STAT_KEYS, STAT_RANGE, UPGRADES } from '../src/sim/gear';
import { LOCALS, RIVALS, TOUR_RIVALS, rivalHeat, tally } from '../src/sim/rivals';
import { LEARNABLE, MOVES, START_MOVES, type MoveId } from '../src/sim/moves';
import { SPOTS } from '../src/sim/spots';
import { Ride, baseStats, judge, type Card, type Ride as RideT } from '../src/sim/ride';
import { Bot } from '../src/sim/bot';

// Fake cards keep these tests independent of how rides are scored.
const card = (score: number, moves: [MoveId, string?][] = [], why: Card['why'] = 'complete'): Card =>
  ({ score, judges: [score], raw: 1, flow: 1, best: null, lines: [], why, moves: moves.map(([id, note]) => ({ id, name: MOVES[id].name, pts: 1, q: 1, t: 1, note })) });
const hurtRide = (hurt: number) => ({ hurt, airMax: 0 }) as unknown as RideT;

/** Rides every wave it can with the same score. */
function play(c: Career, score: number, ride?: RideT): HeatResult {
  const h = c.startHeat();
  while (h.offer()) { h.take(); h.submit(card(score), ride); }
  return c.finishHeat(h);
}
const qualify = (c: Career) => { const r = play(c, 10); expect(r.qualified).toBe(true); return c; };
const rich = (seed = 5) => { const c = Career.fresh('Test', seed); c.save.cash = 1e6; return c; };

describe('fresh career', () => {
  it('starts with enough for one cheap upgrade, starter gear and the qualifier', () => {
    const c = Career.fresh('Ana', 3);
    expect(c.save.name).toBe('Ana'); expect(c.save.learned).toEqual(START_MOVES);
    expect(c.cash).toBeGreaterThanOrEqual(Math.min(...UPGRADES.map(u => u.prices[0]))); expect(c.cash).toBeLessThan(BOARDS[1].price);
    expect(c.unlockedSpots().map(s => s.id)).toEqual([SPOTS[0].id]);
    const e = c.currentEvent(); expect(e.kind).toBe('qualifier'); expect(e.heat).toHaveLength(4); expect(e.heat.some(r => r.you)).toBe(true);
  });
  it('has valid tables', () => {
    expect(new Set(RIVALS.map(r => r.id)).size).toBe(RIVALS.length); expect(TOUR_RIVALS.length).toBeGreaterThanOrEqual(FIELD - 1); expect(LOCALS.length).toBeGreaterThanOrEqual(3);
    for (const r of RIVALS) { expect(r.rating).toBeGreaterThanOrEqual(0); expect(r.rating).toBeLessThanOrEqual(1); }
    for (const m of LEARNABLE) expect(LESSON[m.tier]).toBeTruthy();
    expect(TRAIN.prices).toHaveLength(TRAIN.max);
    for (const k of ['speed', 'turn', 'pop', 'hold'] as const) { const top = Math.max(...BOARDS.map(b => b[k])); expect(BOARDS.filter(b => b[k] === top).every(b => b.id === 'meridian')).toBe(false); }
  });
  it('is the same for the same seed', () => {
    const run = () => { const c = Career.fresh('A', 9); play(c, 10); return JSON.stringify([play(c, 5).rows, c.toJSON()]); };
    expect(run()).toBe(run());
  });
});

describe('shop', () => {
  it('buys, equips and upgrades boards', () => {
    const c = rich(), s0 = c.stats(SPOTS[0], 'contest');
    expect(c.buyBoard('slate').ok).toBe(true); expect(c.save.board).toBe('slate'); expect(c.buyBoard('slate').ok).toBe(false);
    expect(c.stats(SPOTS[0], 'contest').speed).toBeGreaterThan(s0.speed);
    for (const u of UPGRADES) { for (let i = 0; i < u.prices.length; i++) expect(c.buyUpgrade(u.id).ok).toBe(true); expect(c.buyUpgrade(u.id).ok).toBe(false); }
    expect(c.save.boards.tern?.stringers).toBe(0);
    expect(c.equipBoard('tern').ok).toBe(true); expect(c.equipBoard('magpie').ok).toBe(false);
    for (let i = 1; i < FINS.length; i++) expect(c.buyFins().ok).toBe(true); expect(c.buyFins().ok).toBe(false); expect(c.nextFins()).toBeNull();
  });
  it('trains stats to the cap and stays in range', () => {
    const c = rich(); c.buyBoard('magpie');
    for (const k of STAT_KEYS) { for (let i = 0; i < TRAIN.max; i++) expect(c.trainStat(k).ok).toBe(true); expect(c.trainStat(k).ok).toBe(false); }
    for (const sp of SPOTS) { const st = c.stats(sp, 'contest'); for (const k of STAT_KEYS) { expect(st[k]).toBeLessThanOrEqual(STAT_RANGE[1]); expect(st[k]).toBeGreaterThanOrEqual(STAT_RANGE[0]); } }
  });
  it('makes core and water matter', () => {
    const c = rich(); const warm = SPOTS.find(s => s.water === 'warm')!, cool = SPOTS.find(s => s.water === 'cool')!, cold = SPOTS.find(s => s.water === 'cold')!;
    expect(CORE_WATER.PE.warm).toBeTruthy(); expect(c.stats(warm, 'contest').speed).toBeLessThan(c.stats(cool, 'contest').speed);
    c.buyBoard('kestrel'); expect(c.stats(cold, 'contest').turn).toBeLessThan(c.stats(cool, 'contest').turn);
  });
  it('refuses what you cannot afford and takes no money', () => {
    const c = Career.fresh('Poor', 2); c.save.cash = 0;
    for (const r of [c.buyBoard('meridian'), c.buyUpgrade('slick'), c.buyFins(), c.trainStat('pop'), c.buyLesson('rollo')]) { expect(r.ok).toBe(false); expect(r.why).toBeTruthy(); }
    expect(c.cash).toBe(0);
  });
});

describe('moves', () => {
  it('goes lesson, practice, learned', () => {
    const c = rich(), sp = SPOTS[0];
    expect(c.buyLesson('drollo').ok).toBe(false); expect(c.buyLesson('rollo').ok).toBe(true); expect(c.buyLesson('rollo').ok).toBe(false);
    expect(c.stats(sp, 'training').moves.has('rollo')).toBe(true); expect(c.stats(sp, 'contest').moves.has('rollo')).toBe(false);
    expect(c.buyLesson('drollo').ok).toBe(false); // practising is not enough
    const ses = c.startSession(sp.id); expect(ses.offer()).toBeTruthy(); ses.take();
    expect(ses.submit(card(3, [['rollo', 'sketchy landing'], ['spin']]))).toEqual([]);
    let step; for (let i = 0; i < LESSON[MOVES.rollo.tier].reps; i++) { ses.take(); step = ses.submit(card(3, [['rollo']]))[0]; }
    expect(step).toMatchObject({ id: 'rollo', learned: true });
    expect(c.stats(sp, 'contest').moves.has('rollo')).toBe(true); expect(c.inTraining()).toEqual([]); expect(c.buyLesson('drollo').ok).toBe(true);
  });
  it('counts a named combo for the practised move', () => {
    const c = rich(); c.save.learned.push('rollo'); c.buyLesson('invert'); const cd = card(5, [['combo']]); cd.moves[0].name = 'Invert to Rollo';
    expect(c.practise(cd)[0]).toMatchObject({ id: 'invert', landed: 1 });
  });
  it('contest rides do not count as practice', () => {
    const c = rich(); c.buyLesson('rollo'); const h = c.startHeat(); h.take(); h.submit(card(5, [['rollo'], ['rollo'], ['rollo']])); c.finishHeat(h); expect(c.save.training.rollo).toBe(0);
  });
  it('lets every move be learned in some order', () => {
    const c = rich(); let guard = 0;
    while (c.lessons().some(l => l.state !== 'learned') && guard++ < 20) for (const l of c.lessons()) if (l.state === 'open') { expect(c.buyLesson(l.move.id).ok).toBe(true); while (c.inTraining().length) c.practise(card(5, [[l.move.id]])); }
    expect(c.save.learned).toHaveLength(START_MOVES.length + LEARNABLE.length); expect(Object.keys(PREREQ).length).toBeGreaterThan(0);
  });
});

describe('heat', () => {
  it('offers sets, limits waves and keeps a live table', () => {
    const c = Career.fresh('H', 4), h = c.startHeat(); let sets = 0, last = -1;
    for (let o = h.offer(); o; o = h.offer()) {
      sets++; expect(o.tags.length).toBeGreaterThan(0); expect(o.size).toBeGreaterThan(0); expect(o.quality).toBeGreaterThanOrEqual(1); expect(o.quality).toBeLessThanOrEqual(5);
      expect(o.clock).toBeGreaterThanOrEqual(last); last = o.clock; expect(h.offer()).toEqual(o);
      if (sets === 1) { h.pass(); continue; }
      const w = h.take(); expect(h.offer()).toBeNull(); expect(h.take()).toBe(w); expect(Math.abs(w.wave.spec.H / h.setup.spot.wave.H - 1)).toBeLessThanOrEqual(HEAT.sizeVar + 1e-9); h.submit(card(sets));
    }
    expect(h.done).toBe(true); expect(h.wavesRidden).toBe(HEAT.maxWaves); expect(sets).toBe(HEAT.maxWaves + 1);
    const me = h.standings().find(r => r.you)!; expect(me.total).toBe(9); // best two of 2, 3, 4, 5
    for (let i = 1; i < h.ticker.length; i++) expect(h.ticker[i].t).toBeGreaterThanOrEqual(h.ticker[i - 1].t);
    const rows = h.standings(); for (let i = 1; i < rows.length; i++) expect(rows[i - 1].total).toBeGreaterThanOrEqual(rows[i].total);
  });
  it('ends after the last set when every wave is passed', () => { const h = Career.fresh('P', 4).startHeat(); let n = 0; while (h.offer()) { h.pass(); n++; } expect(n).toBe(HEAT.sets); expect(h.done).toBe(true); });
  it('rival scores ignore what the player does', () => {
    const go = (score: number) => { const h = Career.fresh('R', 8).startHeat(); while (h.offer()) { h.take(); h.submit(card(score)); } return h.standings().filter(r => !r.you).map(r => [r.id, r.total]).sort(); };
    expect(go(1)).toEqual(go(10));
  });
  it('says exactly what score is needed', () => {
    let checked = 0;
    for (let seed = 1; seed < 40; seed++) {
      const mk = () => { const c = qualify(Career.fresh('N', seed)), h = c.startHeat(); h.take(); h.submit(card(5)); h.pass(); h.pass(); return h; };
      const n = mk().needs().win; if (n.state !== 'one') continue;
      // Score it on the same set: with the exact score the player leads at that moment, with 0.01 less they do not.
      const at = (s: number) => { const h = mk(), rows = h.standings().filter(r => !r.you), top = rows[0]; const t = tally([5, s]); return t.total > top.total; };
      expect(at(n.score)).toBe(true); expect(at(Math.round((n.score - 0.01) * 100) / 100)).toBe(false); checked++;
    }
    expect(checked).toBeGreaterThan(3);
  });
  it('better rivals score more', () => {
    const mean = (i: number) => { let t = 0; for (let s = 1; s <= 200; s++) t += tally(rivalHeat(TOUR_RIVALS[i], SPOTS[2], 1, 0, HEAT.seconds, s * 31).map(w => w.score)).total; return t / 200; };
    expect(mean(0)).toBeGreaterThan(mean(TOUR_RIVALS.length - 1) + 1);
  });
  it('runs with a real ride', () => {
    const c = Career.fresh('Real', 6), h: Heat = c.startHeat(), w = h.take(), ride = new Ride(w.wave, c.stats(h.setup.spot, 'contest')), bot = new Bot(ride, 0.7, w.seed);
    while (ride.mode !== 'done' && ride.t < 120) ride.step(bot.step()); const cd = judge(ride, w.seed); h.submit(cd, ride); expect(h.notes[0].score).toBe(cd.score); expect(baseStats().moves.size).toBeGreaterThan(0);
  });
});

describe('contests', () => {
  it('lets you retry the qualifier, and pays for losing', () => {
    const c = Career.fresh('Q', 11), r = play(c, 0.1); expect(r.qualified).toBe(false); expect(r.pay.net).toBeGreaterThan(0); expect(c.currentEvent().kind).toBe('qualifier');
    qualify(c); const e = c.currentEvent(); expect(e.kind).toBe('tour'); expect(e.spot.id).toBe(SPOTS[1].id); expect(c.unlockedSpots()).toHaveLength(2);
  });
  it('runs a whole event to a win', () => {
    const c = qualify(Career.fresh('W', 12)), before = c.cash; const sizes: number[] = []; let r: HeatResult;
    do { sizes.push(c.currentEvent().heat.length); r = play(c, 10); expect(r.advanced).toBe(true); } while (!r.eventOver);
    expect(sizes).toEqual([4, 4, 2, 2]); expect(r.eventPlace).toBe(1); expect(r.points).toBe(POINTS[1]); expect(r.eventWinner).toBe(YOU); expect(c.cash).toBeGreaterThan(before + MONEY.prize[1]);
    const t = c.standings(); expect(t[0].you).toBe(true); expect(t.filter(x => x.points > 0)).toHaveLength(FIELD); expect(t.reduce((a, x) => a + x.points, 0)).toBe(POINTS[1] + POINTS[2] + 2 * (POINTS[3] + POINTS[5] + POINTS[7]) + 4 * (POINTS[9] + POINTS[13]));
    expect(c.currentEvent().spot.id).toBe(SPOTS[2].id); expect(c.save.life.eventsWon).toBe(1);
  });
  it('plays the event out when the player is knocked out', () => {
    const c = qualify(Career.fresh('L', 13)), r = play(c, 0.1); expect(r.eventOver).toBe(true); expect(r.eventPlace).toBe(13); expect(r.eventWinner).not.toBe(YOU); expect(c.standings()[0].points).toBe(POINTS[1]); expect(r.pay.net).toBeGreaterThan(0);
  });
  it('books a heat once, and refuses an old heat', () => {
    const c = Career.fresh('T', 14), h = c.startHeat(); while (h.offer()) h.pass(); const a = c.finishHeat(h), cash = c.cash; expect(c.finishHeat(h)).toBe(a); expect(c.cash).toBe(cash);
    const old = c.startHeat(), h2 = c.startHeat(); c.finishHeat(h2); play(c, 10); expect(() => c.finishHeat(old)).toThrow();
  });
  it('ends a season with a champion and starts a harder one', () => {
    const c = qualify(Career.fresh('S', 15)); c.buyFins(); let r: HeatResult, n = 0;
    do { r = play(c, 10); n++; } while (!r.season && n < 60);
    expect(r.season?.champion).toBe(YOU); expect(r.season?.rank).toBe(1); expect(c.save.life.titles).toBe(1); expect(c.save.log).toHaveLength(TOUR_EVENTS); expect(c.seasonOver).toBe(true); expect(c.unlockedSpots()).toHaveLength(SPOTS.length);
    const cash = c.cash, was = c.rivalRating(TOUR_RIVALS[5]); c.nextSeason(); expect(c.save.season).toBe(2); expect(c.cash).toBe(cash); expect(c.standings().every(x => x.points === 0)).toBe(true); expect(c.rivalRating(TOUR_RIVALS[5])).toBeGreaterThan(was); expect(c.currentEvent().index).toBe(0);
  });
  it('never blocks a rider who always loses and always falls on the reef', () => {
    const c = qualify(Career.fresh('Z', 16)); c.save.cash = 0; let last = 0;
    for (let i = 0; i < TOUR_EVENTS * 3; i++) { const r = play(c, 0.1, hurtRide(1)); expect(r.pay.medical).toBeLessThanOrEqual(MONEY.medicalCap); expect(r.pay.net).toBeGreaterThan(0); expect(c.cash).toBeGreaterThan(last); last = c.cash; }
    expect(c.save.season).toBeGreaterThanOrEqual(3); expect(c.save.history.every(h => h.champion !== YOU)).toBe(true);
  });
  it('keeps cash at zero or more in free surf', () => {
    const c = Career.fresh('F', 17); c.save.cash = 10; const s = c.startSession('pipe'); expect(s.spot.id).toBe(SPOTS[0].id); // Pipeline is still locked
    for (let i = 0; i < 9; i++) { s.take(); s.submit(card(1, [], 'wipeout'), hurtRide(1)); expect(c.cash).toBeGreaterThanOrEqual(0); } expect(c.save.life.wipeouts).toBe(9);
  });
});

describe('saves', () => {
  it('round-trips at every stage of a season', () => {
    let c = Career.fresh('RT', 21); c.save.cash = 5000; c.buyBoard('kestrel'); c.buyLesson('rollo'); c.setLook({ suit: 'reef', paint: 'mono', skin: 3 });
    for (let i = 0; i < 40; i++) {
      c.currentEvent(); const j = JSON.stringify(c.toJSON()), d = Career.fromJSON(JSON.parse(j)); expect(d.toJSON()).toEqual(c.toJSON()); expect(Career.fromJSON(j).toJSON()).toEqual(c.toJSON());
      play(c, i % 5 === 4 ? 1 : 9.9); c = d; play(c, i % 5 === 4 ? 1 : 9.9);
    }
    expect(c.save.season).toBeGreaterThan(1); expect(c.riderLook().suit).toBeTypeOf('number');
  });
  it('falls back to a fresh career on junk', () => {
    for (const j of [null, undefined, 5, '', '{', 'null', [], {}, { v: 99 }, '[1,2]']) { const c = Career.fromJSON(j); expect(c.save.v).toBe(SAVE_VERSION); expect(c.cash).toBe(MONEY.start); expect(play(c, 5).rows).toHaveLength(4); }
  });
  it('repairs bad fields one at a time', () => {
    const base = qualify(Career.fresh('B', 22)); play(base, 10); const good = base.toJSON() as unknown as Record<string, unknown>;
    const bad: unknown[] = [null, -5, 1e99, NaN, 'x', [], {}, [null], { a: 1 }, true, { __proto__: null }];
    for (const k of Object.keys(good)) for (const b of bad) {
      const c = Career.fromJSON({ ...good, [k]: b }); expect(c.cash).toBeGreaterThanOrEqual(0); expect(Number.isFinite(c.cash)).toBe(true); expect(c.stats(SPOTS[0], 'contest').moves.has('cutback')).toBe(true);
      c.shopBoards(); c.lessons(); c.standings(); c.riderLook(); c.unlockedSpots(); expect(play(c, 6).rows.some(r => r.you)).toBe(true);
    }
  });
  it('drops a broken bracket but keeps the rest', () => {
    const c = qualify(Career.fresh('K', 23)); play(c, 10); const j = c.toJSON(); j.event!.rounds[1][0].riders[0] = 'nobody'; const d = Career.fromJSON(j);
    expect(d.save.event).toBeNull(); expect(d.currentEvent().round).toBe(0); expect(d.cash).toBe(c.cash);
  });
});
