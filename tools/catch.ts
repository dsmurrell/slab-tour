// How late can the player start to paddle? Waves caught out of 5 from the take-off spot, by seconds before the wave. W=1 holds forward too, as the W key does. Run: sh tools/ts.sh tools/catch.ts [spots] [sizes]
import { Session, DT } from '../src/peel/session';
import { noIntent } from '../src/peel/pilot';
import { SPOT_IDS } from '../src/peel/spots';
import { spotSurf } from '../src/sim/surfSetup';
const a = process.argv.slice(2), spots = a[0] ? a[0].split(',') : [...SPOT_IDS], sizes = (a[1] ?? '1,2').split(',').map(Number);
for (const id of spots) for (const size of sizes) {
  const out: string[] = [];
  for (const lead of [5, 4, 3, 2.5, 2, 1.5, 1]) { let n = 0, kept = 0;
    for (let i = 1; i <= 5; i++) {
      const surf = spotSurf(id, 5 + i, size), c = Math.sqrt(surf.field.scale), S = new Session(surf.field, ['me'], { side: surf.side, lineup: surf.lineup, returnMode: 'ski' }, 0), me = S.surfer('me'), b = me.board, [x, z] = S.spot(0);
      const ws = surf.field.waves(60).sort((p, q) => p.arrival - q.arrival), w = ws.find(w => w.arrival > 40) ?? ws[ws.length - 1], at = surf.field.passage(w as never, x, z);
      S.tick = Math.round((at - lead - 1) / DT); b.reset({ x, worldZ: z, angle: 180, speed: 0 }, surf.field, S.tick); let t0 = -1;
      while (S.t < at + 5 * c && t0 < 0) { S.step({ me: { ...noIntent(), go: S.t > at - lead, sy: process.env.W && S.t > at - lead ? 1 : 0 } }); S.drain(); if (me.phase === 'riding') t0 = S.t; }
      if (t0 > 0) { n++; while (S.t < t0 + 3 && me.phase === 'riding') { S.step({ me: noIntent() }); S.drain(); } if (me.phase === 'riding') kept++; }
    }
    out.push(`${lead}s ${n}/${kept}`.padEnd(10)); }
  console.log(`${id.padEnd(8)}x${size} ${out.join('')}`);
}
