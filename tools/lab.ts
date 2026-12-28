// Bot rides for tuning. sh tools/ts.sh tools/lab.ts <spot|all> [rides] [skill] [verbose]
import { Wave } from '../src/sim/wave';
import { Ride, judge, baseStats } from '../src/sim/ride';
import { Bot } from '../src/sim/bot';
import { SPOTS, spotById } from '../src/sim/spots';
const [, , which = 'all', nS = '40', skS = '0.7', verbose] = process.argv; const n = +nS, sk = +skS;
for (const sp of which === 'all' ? SPOTS : [spotById(which)]) {
  let sum = 0, best = 0, ends: Record<string, number> = {}, mv: Record<string, number> = {}, T = 0, D = 0, airs = 0; const scores: number[] = [];
  for (let seed = 1; seed <= n; seed++) {
    const wave = new Wave(sp.wave, seed), ride = new Ride(wave, baseStats()), bot = new Bot(ride, sk, seed);
    let k = 0; while (ride.mode !== 'done' && ride.t < 120) { ride.step(bot.step()); if (verbose && k++ % 30 === 0) console.log(ride.t.toFixed(2), ride.mode.padEnd(4), 'x', ride.x.toFixed(1), 'v', ride.v.toFixed(2), 'V', ride.V.toFixed(1), 'th', ride.th.toFixed(2), 'until', ride.s.until.toFixed(2), 'p', ride.s.p.toFixed(2), 'b', ride.s.b.toFixed(2), ride.inTube ? 'TUBE' : '', ride.inFoam ? 'FOAM' : '', 'H', ride.s.H.toFixed(1)); if (verbose) for (const e of ride.events) if (e.k !== 'lip') console.log('   ', JSON.stringify(e)); ride.events.length = 0; }
    const c = judge(ride, seed); sum += c.score; best = Math.max(best, c.score); scores.push(c.score); const why = ride.endWhy === 'wipeout' ? 'wipe:' + ride.wipeWhy : ride.endWhy!; ends[why] = (ends[why] ?? 0) + 1; for (const m of ride.log) mv[m.name] = (mv[m.name] ?? 0) + 1; T += ride.t; D += ride.dist; airs += ride.airs;
  }
  scores.sort((a, b) => a - b);
  console.log(sp.id.padEnd(8), 'avg', (sum / n).toFixed(2), 'med', scores[n >> 1].toFixed(2), 'p90', scores[Math.floor(n * 0.9)].toFixed(2), 'best', best.toFixed(2), '| t', (T / n).toFixed(1), 'dist', (D / n).toFixed(0), 'airs', (airs / n).toFixed(1), '|', JSON.stringify(ends), JSON.stringify(mv));
}
