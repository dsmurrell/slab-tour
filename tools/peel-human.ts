// How does the new ride treat a sloppy human? sh tools/ts.sh tools/peel-human.ts [L] [n] [level]
// A "player" holds Go from a random moment before the crest, from a random spot and heading, then does what `style` says.
import { Bodyboard } from '../src/peel/bodyboard';
import { WaveField, type Wave } from '../src/peel/wave';
import { Pilot, noIntent } from '../src/peel/pilot';
const L = +(process.argv[2] ?? 0.45), N = +(process.argv[3] ?? 24), level = +(process.argv[4] ?? 1) as 0 | 1, H = 1 / 180, c = Math.sqrt(L);
let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, R = (a: number, b: number) => a + (b - a) * rnd();
const field = new WaveField({ scale: L }); const waves: Wave[] = []; { const seen = new Set<number>(); for (let t = 0; waves.length < 12 && t < 4000; t += 5 * c) for (const w of field.waves(t)) if (!seen.has(w.id)) { seen.add(w.id); waves.push(w); } }
const only = process.argv[5];
const styles: Record<string, (t: number, b: Bodyboard) => [number, number]> = { hands_off: () => [0, 0], hold_in: () => [-0.6, 0], weave: t => [Math.sin(t * 1.6) > 0 ? -1 : 0.7, 0], wild: t => [Math.sin(t * 3.1) > 0 ? -1 : 1, Math.sin(t * 2.3) > 0 ? 1 : -1] };
for (const name in styles) { if (only && name !== only) continue;
  let faceSum = 0, caught = 0, wipeBefore = 0, rideSum = 0, long = 0, barrel = 0; const ends: Record<string, number> = {};
  for (let i = 0; i < N; i++) {
    const w = waves[i % waves.length], x = R(35, 85) * L, off = R(-55, -22) * L, lead = R(2, 6) * c, angle = R(-5, 45), z = field.breakLine(x, w.gain) + field.crest(x) + off, crestAt = field.passage(w, x, z);
    let tick = Math.max(0, Math.round((crestAt - lead - 1) / H)); const b = new Bodyboard(), pilot = new Pilot(); pilot.level = level; b.reset({ x, worldZ: z, angle, speed: 0 }, field, tick);
    const it = noIntent(); let got = false, ride = 0, lost = 0, end = 'time', bt = 0, fs = 0, fn = 0;
    for (let k = 0; k < (lead + 1 + 5 * c + 25) * 180; k++) { const t = tick * H; it.go = t > crestAt - lead && !got; pilot.waveNear = true; if (got) { const [sx, sy] = styles[name](t, b); it.sx = sx; it.sy = sy; }
      tick++; b.step(H, pilot.input(b, it, 1), field, tick); const r = b.ride; if (r.riding && r.rideTime > 0.15) got = true; if (r.inBarrel) bt += H; if (got && r.riding && Number.isFinite(r.facePosition)) { fs += r.facePosition; fn++; }
      if (b.status !== 'active') { end = 'wipe: ' + b.failure; break; } if (got) { ride = Math.max(ride, r.rideTime); lost = r.riding ? 0 : lost + H; if (lost > 1.5) { end = r.inFoam ? 'foam' : r.waveId === null ? 'wave gone' : 'off the back'; break; } } else if (t > crestAt + 5 * c) { end = 'missed'; break; } }
    faceSum += fs / Math.max(1, fn); if (got) { caught++; rideSum += ride; if (ride >= 8) long++; barrel += bt; } else if (end.startsWith('wipe')) wipeBefore++; ends[end] = (ends[end] ?? 0) + 1;
  }
  console.log(`L ${L} level ${level} ${name.padEnd(10)} caught ${caught}/${N}  wiped before catch ${wipeBefore}  mean ride ${(rideSum / Math.max(1, caught)).toFixed(1)} s  rides>=8s ${long}  face ${(faceSum / N).toFixed(2)}  barrel ${(barrel / Math.max(1, caught)).toFixed(1)} s  ${JSON.stringify(ends)}`);
}
