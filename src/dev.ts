// Fixed-frame harness used by tools/shot.mjs. Never part of the shipped game.
import { Engine } from './render/engine';
import { RideView } from './render/view';
import { Wave } from './sim/wave';
import { Ride, DT, baseStats } from './sim/ride';
import { Bot } from './sim/bot';
import { spotById } from './sim/spots';
const Q = new URLSearchParams(location.search);
export async function dev() {
  const cv = document.querySelector('canvas') as HTMLCanvasElement, eng = new Engine(cv); const spot = spotById(Q.get('spot') ?? 'home');
  const wave = new Wave(spot.wave, +(Q.get('seed') ?? 3)), ride = new Ride(wave, baseStats()), bot = new Bot(ride, +(Q.get('skill') ?? 0.8), +(Q.get('seed') ?? 3)), v = new RideView(eng, spot); v.setRide(ride);
  if (Q.has('orbit')) { v.camMode = 'orbit'; v.orbit = +(Q.get('orbit') ?? 0); }
  const log: string[] = [];
  const adv = (s: number, stopOn?: string) => { for (let i = 0; i < s * 60; i++) { let hit = false; for (let k = 0; k < 2; k++) { ride.step(bot.step()); for (const e of ride.events) { v.event(e); if (e.k !== 'lip') log.push(ride.t.toFixed(2) + ' ' + JSON.stringify(e)); if (stopOn && (e.k === stopOn || (stopOn === 'tube' && ride.inTube && ride.tubeT > 0.5) || (stopOn === 'air' && ride.mode === 'air' && ride.airT > 0.35))) hit = true; } ride.events.length = 0; if (stopOn === 'tube' && ride.inTube && ride.tubeT > 0.6) hit = true; if (stopOn === 'air' && ride.mode === 'air' && ride.airT > 0.4) hit = true; } v.update(1 / 60); if (hit) break; } v.render(); return { t: ride.t, mode: ride.mode, x: ride.x, v: ride.v, V: ride.V, tube: ride.inTube, log: log.splice(0) }; };
  (window as any).G = { ride, v, eng, wave, adv, DT }; (window as any).ready = true;
  addEventListener('resize', () => { eng.resize(); v.render(); });
}
