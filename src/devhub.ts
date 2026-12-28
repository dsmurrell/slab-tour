// Fixed-frame harness for the beach hub, used by tools/hubshot.mjs. Never part of the shipped game.
// ?hubdev&spot=home&at=shop&t=2[&badges=contest,coach][&live]   live: walk about with the arrow keys, shift to jog
import { Engine } from './render/engine';
import { HubView, type PlaceId } from './render/hub';
import { DEFAULT_LOOK } from './render/riderModel';
import { spotById } from './sim/spots';
export async function devhub() {
  const Q = new URLSearchParams(location.search), eng = new Engine(document.querySelector('#gl') as HTMLCanvasElement), hub = new HubView(eng, spotById(Q.get('spot') ?? 'home'), DEFAULT_LOOK), log: string[] = []; let steps = 0;
  hub.onNear = p => log.push(hub.time.toFixed(2) + ' ' + (p?.id ?? '-')); hub.onStep = () => { steps++; };
  if (Q.get('at')) hub.standAt(Q.get('at') as PlaceId); if (Q.get('badges')) hub.setBadges(Q.get('badges')!.split(',') as PlaceId[]);
  const st: [number, number] = [0, 0], adv = (s: number, x = 0, y = 0, run = false) => { st[0] = x; st[1] = y; for (let i = 0; i < Math.round(s * 60); i++) hub.update(1 / 60, st, run); hub.render(); return { x: +hub.pos.x.toFixed(2), z: +hub.pos.z.toFixed(2), v: +hub.speed.toFixed(2), near: hub.near, steps, log: log.splice(0) }; };
  await document.fonts?.ready; await eng.r.compileAsync(hub.scene, hub.cam); adv(+(Q.get('t') ?? 1));
  addEventListener('resize', () => { eng.resize(); hub.update(0, [0, 0]); hub.render(); });
  if (Q.has('live')) { const K = new Set<string>(); addEventListener('keydown', e => K.add(e.key)); addEventListener('keyup', e => K.delete(e.key)); let last = performance.now(); const f = (n: number) => { st[0] = +K.has('ArrowRight') - +K.has('ArrowLeft'); st[1] = +K.has('ArrowUp') - +K.has('ArrowDown'); hub.update((n - last) / 1000, st, K.has('Shift')); last = n; hub.render(); requestAnimationFrame(f); }; requestAnimationFrame(f); }
  (window as any).H = { hub, eng, adv }; (window as any).ready = true;
}
