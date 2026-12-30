// How far a passed wave drags the rider: metres carried shoreward from the moment the crest has gone by. Run: sh tools/ts.sh tools/drag.ts [spots] [sizes]
import { Session, DT } from '../src/peel/session';
import { noIntent, type Intent } from '../src/peel/pilot';
import { SPOT_IDS } from '../src/peel/spots';
import { spotSurf } from '../src/sim/surfSetup';
const a = process.argv.slice(2), spots = a[0] ? a[0].split(',') : [...SPOT_IDS], sizes = (a[1] ?? '1,2').split(',').map(Number);
for (const id of spots) for (const size of sizes) {
  const out: string[] = [];
  for (const [name, off, f] of [
    ['idle', 5, () => ({})], ['paddling', 5, () => ({ go: true })], ['late', 3, (e: number) => ({ go: e < 0.3 })], ['up', 5, (e: number) => ({ go: e < 2, sy: e < 2 ? 1 : 0 })], ['pulloff', 0, null],
  ] as [string, number, ((eta: number) => Partial<Intent>) | null][]) {
    let far = 0, vmax = 0, rode = 0, secs = 0, n = 0;
    for (let i = 1; i <= 4; i++) {
      const surf = spotSurf(id, 5 + i, size), L = surf.field.scale, c = Math.sqrt(L), S = new Session(surf.field, ['me'], { side: surf.side, lineup: surf.lineup, returnMode: 'paddle' }, 0), me = S.surfer('me'), b = me.board;
      const [x, z] = S.spot(0), w = surf.field.waves(60).sort((p, q) => p.arrival - q.arrival).find((w, i, l) => w.arrival > 40 || i === l.length - 1)!, at = surf.field.passage(w as never, x, z - off * L);
      S.tick = Math.round((at - 4 * c - 1) / DT); b.reset({ x, worldZ: z - off * L, angle: 0, speed: 0 }, surf.field, S.tick);
      let z0 = NaN, t0 = 0, top = 0, back = false, m = 0;
      while (S.t < at + (f ? 7 : 12) * c) {
        const lag = S.t - surf.field.passage(w as never, b.p[0], b.p[2]);
        let it: Intent = noIntent();
        if (f) it = { ...it, ...f(-lag) }; else if (me.phase === 'lineup' && lag < 0 && lag > -2.6 * c) it.go = true; else if (me.phase === 'riding' && S.t - me.ride!.start > 1.5) (it as any).kickout = true, (S as any).kickout?.('me');
        if (!f && me.phase === 'riding' && S.t - me.ride!.start > 1.5) { it.sx = -surf.side; it.sy = -1; }
        S.step({ me: it }); S.drain();
        if (me.phase === 'riding') { rode += f ? 1 : 0; if (f) break; }
        if (!back && lag > 0 && b.surfaceNormal[2] < -0.05) { back = true; z0 = b.p[2]; t0 = S.t; } if (back) { if (lag > 0) secs += DT; m = Math.max(m, b.p[2] - z0); top = Math.max(top, b.v[2]); }
      }
      if (back) { far += m; vmax = Math.max(vmax, top); n++; }
    }
    out.push(`${name} ${(far / Math.max(1, n)).toFixed(1)}m ${vmax.toFixed(1)}m/s${rode ? ' caught' + rode : ''}`.padEnd(27));
  }
  console.log(`${id.padEnd(8)}x${size} ${out.join('')}`);
}
