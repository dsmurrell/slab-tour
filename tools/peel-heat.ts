// A whole heat, headless, with the game's own rival bots: sh tools/ts.sh tools/peel-heat.ts [spot|L] [quick|club|pro] [riders] [ski|paddle] [skills e.g. .2,.5,.8,.9]
import { WaveField } from '../src/peel/wave';
import { LiveHeat, VESTS } from '../src/sim/liveHeat';
import { FORMATS } from '../src/sim/heatRules';
import { rivalDriver } from '../src/sim/rivalDriver';
import { spotSurf } from '../src/sim/surfSetup';
const a = process.argv, spot = a[2] ?? '0.45', fmt = FORMATS[(a[3] ?? 'quick') as keyof typeof FORMATS], n = +(a[4] ?? 2), mode = (a[5] ?? 'ski') as 'ski' | 'paddle', skills = (a[6] ?? '.2,.45,.7,.9').split(',').map(Number);
const surf = Number.isFinite(+spot) ? null : spotSurf(spot, 7, +(process.env.SIZE ?? 1)), riders = Array.from({ length: n }, (_, i) => ({ id: 'r' + i, name: 'Rider ' + i, vest: VESTS[i], human: false }));
const heat = new LiveHeat({ field: surf ? surf.field : new WaveField({ scale: +spot }), riders, format: fmt, seed: 7, session: surf ? { returnMode: mode, side: surf.side, lineup: surf.lineup } : { returnMode: mode } }), t0 = performance.now();
riders.forEach((r, i) => heat.drive(r.id, rivalDriver(skills[i % skills.length], 7 + i * 31)));
const moves: Record<string, string[]> = {}, wipes: Record<string, number> = {};
let ticks = 0; while (!heat.over && ticks < (fmt.length + 120) * 180) { heat.step(); ticks++; for (const f of heat.drain()) { const t = f.t.toFixed(0).padStart(4);
  if (f.kind === 'horn') console.log(t, 'HORN', f.signal); else if (f.kind === 'move') (moves[f.rider] ??= []).push(f.move + (f.landed ? '' : '!') + ':' + f.points.toFixed(1));
  else if (f.kind === 'wipeout') wipes[f.rider] = (wipes[f.rider] ?? 0) + 1;
  else if (f.kind === 'score') { console.log(t, f.rider, f.void ? `VOID (${f.void})` : f.card.score.toFixed(2), `${f.ride.time.toFixed(1)}s`, f.ride.wiped ? 'WIPED ' + f.ride.why : '', '|', (moves[f.rider] ?? []).join(' '), '|', f.card.lines.map(l => `${l.label} ${l.points.toFixed(2)}`).join(', '), `=> ${f.total.toFixed(2)} #${f.place}`); moves[f.rider] = []; }
  else if (f.kind === 'call') console.log(t, 'INTERFERENCE by', f.call.by, 'on', f.call.on, f.call.priority ? '(priority)' : ''); else if (f.kind === 'miss' && f.lost) console.log(t, f.rider, 'paddled and missed: loses priority'); else if (f.kind === 'over') console.log(t, 'OVER'); } }
console.log(heat.standings().map(s => `${s.place}. ${s.id} skill ${skills[+s.id.slice(1) % skills.length]} ${s.total.toFixed(2)} (${s.best.map(b => b.toFixed(2)).join(' + ')}) waves ${heat.cards.get(s.id)!.length} wipeouts ${wipes[s.id] ?? 0}`).join('\n')); console.log(`${((performance.now() - t0) / ticks * 1000).toFixed(0)} us/tick for ${n} riders`);
