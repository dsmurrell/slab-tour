// Headless check of the session layer: sh tools/ts.sh tools/peel-session.ts [L] [seconds] [paddle|ski]
import { WaveField } from '../src/peel/wave';
import { Session } from '../src/peel/session';
import { noIntent } from '../src/peel/pilot';
import { spotSurf } from '../src/sim/surfSetup';
const L = +(process.argv[2] ?? 0.45), secs = +(process.argv[3] ?? 240), mode = (process.argv[4] ?? 'ski') as 'paddle' | 'ski';
const sid = process.argv[5], ss = sid ? spotSurf(sid, 1) : null, field = ss ? ss.field : new WaveField({ scale: L }), S = new Session(field, ['you'], { returnMode: mode, startOut: mode === 'paddle', ...(ss ? { side: ss.side, lineup: ss.lineup } : {}) }), me = S.surfer('you'), it = noIntent(), c = Math.sqrt(field.config.scale); let lastPhase = '', t0 = performance.now(), diveAt = 0;
for (let i = 0; i < secs * 180; i++) {
  const b = me.board, r = b.ride; it.go = false; it.dive = false; it.sx = 0; it.sy = 0;
  if (me.phase === 'lineup') it.go = me.eta < 4 * c && me.eta > -1;              // paddle for every wave
  else if (me.phase === 'out' || me.phase === 'inside') { if (mode === 'ski') { if (me.phaseTime > 2) S.callSki(me); } else { it.go = true; // paddle straight back out, duck under what comes
      if (me.bore && me.eta < 2.4 * c && me.eta > 0) it.dive = true; } }
  S.step({ you: it });
  if (me.phase !== lastPhase) { console.log(`${S.t.toFixed(1).padStart(6)}  ${lastPhase || '-'} -> ${me.phase}  z ${b.p[2].toFixed(0)} x ${b.p[0].toFixed(0)} status ${b.status}`); lastPhase = me.phase; }
  for (const e of S.drain()) if (e.kind === 'end') console.log(`        ride: ${e.ride.time.toFixed(1)} s, ${e.ride.distance.toFixed(0)} m, top ${e.ride.topSpeed.toFixed(1)} m/s, barrel ${e.ride.barrel.toFixed(1)} s, airs ${e.ride.airs}, ${e.ride.wiped ? 'WIPED: ' : ''}${e.ride.why}`); else if (e.kind === 'miss' || e.kind === 'wipeout') console.log(`        ${e.kind} ${(e as any).why ?? ''}`);
}
void diveAt; console.log(`${me.rides.length} rides in ${secs} s; ${((performance.now() - t0) / (secs * 180) * 1000).toFixed(0)} us/tick`);
