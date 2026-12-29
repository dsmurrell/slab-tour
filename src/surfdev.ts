// Playable prototype of the force-based ride: ?surf[&scale=0.45][&look=coastal][&q=1][&mode=ski|paddle][&assist=0|1][&hold]
// Stick: arrows or WASD. Space: paddle and kick. Shift: stall. F: duck dive. E: call the ski. C: camera. R: back to the lineup.
// window.SD = { session, view, adv(seconds, intent) } for headless driving. Never part of the shipped game.
import { Engine } from './render/engine';
import { WaveField } from './peel/wave';
import { Session } from './peel/session';
import { noIntent, type Intent } from './peel/pilot';
import { SurfView, type CamMode } from './render/surfView';
import type { LookName, Quality } from './peel/render/water';

export async function surfdev() {
  const Q = new URLSearchParams(location.search), cv = document.querySelector('#gl') as HTMLCanvasElement; cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;display:block'; document.getElementById('ui')?.remove();
  const q = +(Q.get('q') ?? 1) as Quality, eng = new Engine(cv); eng.setQuality(q);
  const field = new WaveField({ scale: +(Q.get('scale') ?? 0.45) }), mode = Q.get('mode') === 'paddle' ? 'paddle' : 'ski';
  const S = new Session(field, ['you'], { returnMode: mode, startOut: mode === 'paddle' }), me = S.surfer('you'); me.pilot.level = Q.get('assist') === '0' ? 0 : 1;
  const view = new SurfView(eng, S, { look: (Q.get('look') ?? 'coastal') as LookName, quality: q });
  const K = new Set<string>(), cams: CamMode[] = ['chase', 'beach', 'high']; addEventListener('keydown', e => { K.add(e.code); if (e.code === 'KeyC') view.mode = cams[(cams.indexOf(view.mode) + 1) % 3]; if (e.code === 'KeyE') S.callSki(me); if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); }); addEventListener('keyup', e => K.delete(e.code)); addEventListener('blur', () => K.clear());
  const h = (...c: string[]) => c.some(k => K.has(k)) ? 1 : 0, it = noIntent();
  const read = () => { it.sx = h('ArrowRight', 'KeyD') - h('ArrowLeft', 'KeyA'); it.sy = h('ArrowUp', 'KeyW') - h('ArrowDown', 'KeyS'); it.go = !!h('Space'); it.stall = !!h('ShiftLeft', 'ShiftRight'); it.dive = !!h('KeyF'); return it; };
  const css = document.createElement('style'); css.textContent = '.sdh{position:fixed;left:12px;top:10px;font:12px ui-monospace,monospace;color:#fff;text-shadow:0 1px 2px #000;pointer-events:none;white-space:pre}.sdp{position:fixed;left:50%;bottom:12%;transform:translateX(-50%);font:700 22px Figtree,system-ui,sans-serif;color:#fff;background:rgba(6,30,44,.72);padding:10px 18px;border-radius:999px;pointer-events:none;white-space:nowrap}.sdp:empty{display:none}'; document.head.append(css);
  const hud = document.createElement('div'); hud.className = 'sdh'; const tip = document.createElement('div'); tip.className = 'sdp'; document.body.append(hud, tip); let simMs = 0, note = '', noteT = 0;
  const prompt = () => {
    const c = Math.sqrt(S.L), b = me.board, r = b.ride;
    if (noteT > 0) return note; if (b.status !== 'active') return 'Hold SPACE to get back on the board';
    if (me.phase === 'ski') return 'Taking the ski back out'; if (me.phase === 'riding') return r.inBarrel ? 'In the barrel! Hold your line' : '';
    if (me.phase === 'lineup') return me.eta < 4.2 * c && me.eta > 0.2 ? 'Paddle! Hold SPACE' : me.eta < 12 * c ? `Wave in ${me.eta.toFixed(0)} s` : 'Wait for the set';
    if (me.bore && me.eta < 2.6 * c && me.eta > 0.2) return r.diveReady >= 1 ? 'Duck dive! Press F' : 'Hold on'; return mode === 'ski' ? 'Press E for the ski, or paddle back out' : 'Paddle back out: hold SPACE';
  };
  const events = () => { for (const e of S.drain()) { if (e.kind === 'end') { const d = e.ride; note = `${d.time.toFixed(1)} s ride · ${d.distance.toFixed(0)} m · top ${(d.topSpeed * 3.6).toFixed(0)} km/h${d.barrel > 0.3 ? ` · barrel ${d.barrel.toFixed(1)} s` : ''}${d.wiped ? ' · wiped out' : ''}`; noteT = 3.5; } else if (e.kind === 'wipeout') view.shake = 0.25; } };
  const draw = (dt: number) => { noteT -= dt; view.render(dt); const b = me.board, r = b.ride; tip.textContent = prompt();
    hud.textContent = `t ${S.t.toFixed(1)}  ${me.phase}  ${b.status}${b.failure ? ' (' + b.failure + ')' : ''}  ${(Math.hypot(...b.v) * 3.6).toFixed(0)} km/h  x ${b.p[0].toFixed(0)} z ${b.p[2].toFixed(0)}\nnext crest ${Number.isFinite(me.eta) ? me.eta.toFixed(1) + ' s' : '-'}${me.bore ? ' (white water)' : ''}  face ${Number.isFinite(r.facePosition) ? r.facePosition.toFixed(2) : '-'}  curl ${Number.isFinite(r.sectionDistance) ? r.sectionDistance.toFixed(0) + ' m' : '-'}  ${r.inBarrel ? 'BARREL ' : ''}${r.airborne ? 'AIR ' : ''}${r.inFoam ? 'foam ' : ''}\nsim ${simMs.toFixed(1)} ms/frame · arrows steer · space paddle · shift stall · F dive · E ski · C camera`; };
  const adv = (secs: number, i: Partial<Intent> = {}) => { const x = { ...noIntent(), ...i }; for (let k = 0; k < Math.round(secs * 180); k++) S.step({ you: x }); events(); draw(1); return { t: +S.t.toFixed(1), phase: me.phase, p: me.board.p.map(v => +v.toFixed(1)), eta: +me.eta.toFixed(1), status: me.board.status, tip: tip.textContent }; };
  addEventListener('resize', () => { eng.resize(); view.resize(); }); addEventListener('keydown', e => { if (e.code === 'KeyR') { (S as any).place(me, 'lineup'); } });
  if (Q.has('hold')) draw(1); else { let last = performance.now(), acc = 0; const loop = (now: number) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; acc += dt; const inp = read(), t0 = performance.now(); let n = 0; while (acc >= 1 / 180 && n++ < 12) { acc -= 1 / 180; S.step({ you: inp }); } if (n >= 12) acc = 0; simMs += (performance.now() - t0 - simMs) * 0.1; events(); draw(dt); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  (window as any).SD = { session: S, view, adv, eng, me }; requestAnimationFrame(() => requestAnimationFrame(() => { (window as any).ready = true; }));
}
