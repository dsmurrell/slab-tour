// What happens to players who barely steer? sh tools/ts.sh tools/noob.ts
import { Wave } from '../src/sim/wave';
import { Ride, judge, baseStats, noInput } from '../src/sim/ride';
import { SPOTS } from '../src/sim/spots';
import { START_MOVES } from '../src/sim/moves';
const pol: Record<string, (r: Ride, t: number) => [number, number, boolean?]> = {
  nothing: () => [0, 0], right: () => [1, 0], weave: (r, t) => [1, Math.sin(t * 2.2) > 0 ? 1 : -1], updown: (r) => [0.6, r.v < 0.25 ? 1 : r.v > 0.8 ? -1 : Math.sin(r.th) >= 0 ? 1 : -1],
  mash: (r, t) => [1, Math.sin(t * 2.2) > 0 ? 1 : -1, true],
};
for (const sp of SPOTS.slice(0, 5)) for (const name in pol) {
  let sum = 0, T = 0; const ends: Record<string, number> = {}, mv: Record<string, number> = {};
  for (let seed = 1; seed <= 20; seed++) { const ride = new Ride(new Wave(sp.wave, seed), baseStats(START_MOVES)), inp = noInput(); while (ride.mode !== 'done' && ride.t < 120) { const [sx, sy, m] = pol[name](ride, ride.t); inp.sx = sx; inp.sy = sy; if (m) { const k = Math.floor(ride.t * 6); inp.spin = k % 5 === 0; inp.pop = k % 2 === 0; } ride.step(inp); ride.events.length = 0; }
    const c = judge(ride, seed); sum += c.score; T += ride.t; const why = ride.endWhy === 'wipeout' ? 'wipe:' + ride.wipeWhy : ride.endWhy!; ends[why] = (ends[why] ?? 0) + 1; for (const m of ride.log) mv[m.name] = (mv[m.name] ?? 0) + 1; }
  console.log(sp.id.padEnd(8), name.padEnd(8), 'avg', (sum / 20).toFixed(2), 't', (T / 20).toFixed(1), JSON.stringify(ends), JSON.stringify(mv));
}
