import { LEARNABLE } from '../src/sim/moves';
// Plays whole careers with the bot, to tune prices and rival scores.
//   sh tools/ts.sh tools/season.ts [skill=0.6] [careers=10] [seasons=3] [policy=spend|none|max] [verbose]
//   sh tools/ts.sh tools/season.ts par [rides=200] [skill=0.8]   prints a RIVAL_CAL.par table for the current scoring
import { Wave } from '../src/sim/wave';
import { Ride, baseStats, judge, type RiderStats } from '../src/sim/ride';
import { Bot } from '../src/sim/bot';
import { SPOTS } from '../src/sim/spots';
import { START_MOVES, type MoveId } from '../src/sim/moves';
import { BOARDS, FINS, STAT_KEYS, UPGRADES, noUpgrades } from '../src/sim/gear';
import { RIVAL_CAL, TOUR_RIVALS, rivalHeat, tally } from '../src/sim/rivals';
import { Career, HEAT, ROUND_NAMES, TOUR_EVENTS, TRAIN } from '../src/sim/career';

const args = process.argv.slice(2);
const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const sd = (a: number[]) => { const m = avg(a); return Math.sqrt(avg(a.map(x => (x - m) ** 2))); };
const f = (x: number, n = 2) => x.toFixed(n);
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0) + '%';

function surf(wave: Wave, seed: number, st: RiderStats, skill: number) {
  const ride = new Ride(wave, st), bot = new Bot(ride, skill, seed);
  let air = 0;
  while (ride.mode !== 'done' && ride.t < 120) { ride.step(bot.step()); air = Math.max(air, ride.airMax); ride.events.length = 0; }
  return { ride: Object.assign(ride, { bestAir: air }), card: judge(ride, seed) };
}
/** Moves the current Bot actually tries. Lessons for the others would never finish. */
const BOT_MOVES: MoveId[] = LEARNABLE.map(m => m.id);

function printPar(n: number, skill: number) {
  const means: number[] = [];
  for (const sp of SPOTS) {
    const all: number[] = [], start: number[] = [];
    for (let i = 1; i <= n; i++) {
      all.push(surf(new Wave(sp.wave, i), i, baseStats(), skill).card.score);
      start.push(surf(new Wave(sp.wave, i), i, baseStats(START_MOVES), skill).card.score);
    }
    means.push(avg(all));
    console.log(sp.id.padEnd(8), `all moves ${f(avg(all))} sd ${f(sd(all))}   start moves ${f(avg(start))} sd ${f(sd(start))}`);
  }
  // Pulled halfway to the average, so a spot the bot happens to surf badly does not become a free win.
  console.log(`par: { ${SPOTS.map((sp, i) => `${sp.id}: ${f((means[i] + avg(means)) / 2, 1)}`).join(', ')} }`);
  console.log('\nRival heat totals (home, fronton, pipe), season 1, round 1');
  for (const r of TOUR_RIVALS.filter((_, i) => i % 4 === 0)) {
    const cells = [0, 5, 7].map(k => { const t: number[] = []; for (let i = 1; i < 300; i++) t.push(tally(rivalHeat(r, SPOTS[k], 1, 0, HEAT.seconds, i * 977).map(w => w.score)).total); return f(avg(t)); });
    console.log(r.name.padEnd(16), f(r.rating), ...cells);
  }
}

/** Practise each move in training for a few waves at the best spots open; give up on a move for now if it will not land. */
const NEEDS: Partial<Record<MoveId, MoveId[]>> = { ars: ['rollo'], drollo: ['rollo'], air720: ['airfwd'], airrev: ['airfwd'] };
function practise(c: Career, skill: number) {
  for (const t of [...c.inTraining()]) {
    const spots = c.unlockedSpots(), only = new Set<MoveId>([...START_MOVES, t, ...(NEEDS[t] ?? [])]);
    for (let k = 0; k < 2 && c.inTraining().includes(t); k++) {
      const spot = spots[Math.max(0, spots.length - 1 - k)], ses = c.startSession(spot.id);
      for (let i = 0; i < 6 && c.inTraining().includes(t); i++) { const w = ses.take(), r = surf(w.wave, w.seed, { ...c.stats(spot, 'training'), moves: only }, skill); ses.submit(r.card, r.ride); }
    }
  }
}
/** Lessons first, then the cheapest useful thing. */
function shop(c: Career, skill: number) {
  for (let guard = 0; guard < 40; guard++) {
    const lesson = c.lessons().find(l => l.state === 'open' && BOT_MOVES.includes(l.move.id));
    if (lesson && c.buyLesson(lesson.move.id).ok) { practise(c, skill); continue; }
    const own = c.shopBoards().find(b => b.equipped)!, opts: { p: number; go: () => { ok: boolean } }[] = [];
    for (const k of STAT_KEYS) { const p = c.trainPrice(k); if (p !== null) opts.push({ p, go: () => c.trainStat(k) }); }
    for (const u of own.upgrades) if (u.price !== null) opts.push({ p: u.price * 1.5, go: () => c.buyUpgrade(u.def.id) });
    const nf = c.nextFins(); if (nf) opts.push({ p: nf.price, go: () => c.buyFins() });
    const nb = BOARDS.find(b => b.price > own.def.price); if (nb) opts.push({ p: nb.price * 0.6, go: () => c.buyBoard(nb.id) });
    opts.sort((a, b) => a.p - b.p);
    if (!opts.length || !opts[0].go().ok) break;
  }
}
function maxOut(c: Career) {
  const s = c.save;
  for (const b of BOARDS) { const u = noUpgrades(); for (const d of UPGRADES) u[d.id] = d.prices.length; s.boards[b.id] = u; }
  s.board = 'meridian'; s.fins = FINS.length - 1; for (const k of STAT_KEYS) s.train[k] = TRAIN.max; s.learned = [...baseStats().moves];
}

function careersRun(skill: number, careers: number, seasons: number, policy: string, verbose: boolean) {
  const table = Array.from({ length: seasons }, () => ({
    ends: [] as { won: number; rank: number; cash: number; earned: number; moves: number; board: string; level: number }[],
    waves: [] as number[], places: Array.from({ length: TOUR_EVENTS }, () => [] as number[]),
    rounds: ROUND_NAMES.map(() => ({ n: 0, through: 0, first: 0, total: [] as number[] })),
  }));
  let tries = 0, poorest = Infinity, stuck = 0;
  for (let k = 1; k <= careers; k++) {
    const c = Career.fresh('Bot ' + k, k * 7717);
    if (policy === 'max') maxOut(c);
    let won = 0, n = 0;
    while (c.save.history.length < seasons && n++ < 4000) {
      if (policy === 'spend') { practise(c, skill); shop(c, skill); }
      poorest = Math.min(poorest, c.cash);
      const h = c.startHeat(), T = table[c.save.season - 1], spot = h.setup.spot, st = c.stats(spot, 'contest'), tour = c.save.qualified;
      for (let o = h.offer(); o; o = h.offer()) {
        if (o.quality < 3 && o.sets - o.set >= h.wavesLeft) { h.pass(); continue; }
        const w = h.take(), r = surf(w.wave, w.seed, st, skill); h.submit(r.card, r.ride); if (tour) T.waves.push(r.card.score);
      }
      const r = c.finishHeat(h);
      if (c.cash < 0) throw new Error('cash below zero');
      if (!tour) { tries++; continue; }
      const H = T.rounds[r.round]; H.n++; if (r.advanced) H.through++; if (r.place === 1) H.first++; H.total.push(r.rows.find(x => x.you)!.total);
      if (verbose) console.log(`  ${k} ${spot.id} ${r.roundName}: ${r.rows.map(x => x.short + ' ' + f(x.total)).join(', ')} | $${c.cash}`);
      if (r.eventOver) { T.places[c.save.eventIndex - 1].push(r.eventPlace); if (r.eventPlace === 1) won++; }
      if (r.season) { const s = c.save; T.ends.push({ won, rank: r.season.rank, cash: s.cash, earned: s.life.earned, moves: s.learned.length - START_MOVES.length, board: s.board, level: STAT_KEYS.reduce((a, q) => a + s.train[q], 0) }); won = 0; }
    }
    if (c.save.history.length < seasons) stuck++;
  }
  console.log(`skill ${skill}, ${careers} careers, policy ${policy}. Qualifier tries per career ${f(tries / careers, 1)}, lowest cash seen $${poorest}, unfinished careers ${stuck}`);
  table.forEach((T, i) => {
    const p = T.ends; if (!p.length) return;
    const boards: Record<string, number> = {}; for (const x of p) boards[x.board] = (boards[x.board] ?? 0) + 1;
    console.log(`\nSeason ${i + 1}: events won ${f(avg(p.map(x => x.won)))}, final rank ${f(avg(p.map(x => x.rank)), 1)} (best ${Math.min(...p.map(x => x.rank))}), titles ${p.filter(x => x.rank === 1).length}/${p.length}`);
    console.log(`  earned so far $${f(avg(p.map(x => x.earned)), 0)}, cash $${f(avg(p.map(x => x.cash)), 0)}, moves learned ${f(avg(p.map(x => x.moves)), 1)}, training levels ${f(avg(p.map(x => x.level)), 0)}/25, boards ${JSON.stringify(boards)}`);
    console.log(`  wave score avg ${f(avg(T.waves))} sd ${f(sd(T.waves))}; average place ${T.places.map((a, e) => SPOTS[e + 1].id + ' ' + f(avg(a), 1)).join(', ')}`);
    console.log('  ' + T.rounds.map((h, r) => `${ROUND_NAMES[r]}: ${h.n} heats, through ${pct(h.through, h.n)}, won ${pct(h.first, h.n)}, total ${f(avg(h.total), 1)}`).join(' | '));
  });
  console.log(`\nRIVAL_CAL lo ${RIVAL_CAL.lo} hi ${RIVAL_CAL.hi} sd ${RIVAL_CAL.sdLo}-${RIVAL_CAL.sdHi}`);
}

if (args[0] === 'par') printPar(+(args[1] ?? 200), +(args[2] ?? 0.8));
else careersRun(+(args[0] ?? 0.6), +(args[1] ?? 10), +(args[2] ?? 3), args[3] ?? 'spend', args[4] !== undefined);
