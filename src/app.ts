// The game shell: owns the renderer, the frame loop, the current ride and the screens.
import { Engine } from './render/engine';
import { RideView } from './render/view';
import type { RiderLook } from './render/riderModel';
import { Controls, type Action } from './input';
import { Hud } from './ui/hud';
import { h } from './ui/dom';
import { Touch } from './ui/touch';
import { Wave } from './sim/wave';
import { Ride, DT, judge, noInput, baseStats, type RiderStats, type Card, type Input } from './sim/ride';
import { Bot } from './sim/bot';
import { SPOTS, type Spot } from './sim/spots';
import * as S from './ui/screens';
import { Career } from './sim/career';
import { loadSettings, saveSettings, loadSave, writeSave, clearSave, type Settings } from './settings';
import { GameAudio } from './audio/audio';
import { HubView } from './render/hub';
import type { Ev } from './sim/ride';

export interface RideOpts { spot: Spot; wave: Wave; stats: RiderStats; look?: RiderLook; tag: string; box?: Node | string; canRestart?: boolean; seed?: number; onDone: (card: Card, ride: Ride) => void; onQuit?: () => void; }
export class App {
  readonly eng: Engine; readonly ctl = new Controls(); readonly hud: Hud; readonly ui = document.getElementById('ui')!; readonly touch: Touch;
  view: RideView | null = null; ride: Ride | null = null; opts: RideOpts | null = null; bot: Bot | null = null; paused = false; screen: HTMLElement | null = null; screenName = '';
  /** The player's career, or null before one is started or loaded. */ career: Career | null = null; settings: Settings = loadSettings(); audio: GameAudio | null = new GameAudio();
  private inp: Input = noInput(); private acc = 0; private last = 0; private ended = false; private demoWait = 0; private demoSeed = 1; private viewKey = ''; private demoLook?: RiderLook; private pausedAt = -1; hub: HubView | null = null; hubOn = false; private hubKey = ''; /** Set by the beach screen. */ hubAct: ((a: Action) => void) | null = null; onHubFrame: (() => void) | null = null; time = 0; fps = 60; slow = 1;
  constructor() {
    this.eng = new Engine(document.getElementById('gl') as HTMLCanvasElement); this.hud = new Hud(this.ctl); this.touch = new Touch(this.ctl, a => this.action(a)); this.ui.append(this.hud.el, this.touch.el);
    this.ctl.onAction = a => this.action(a);
    const unlock = () => this.audio?.unlock(); addEventListener('pointerdown', unlock, { capture: true }); addEventListener('keydown', unlock, { capture: true });
    addEventListener('resize', () => this.eng.resize()); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (this.ride && this.opts && !this.ended) this.pause(true); this.audio?.suspend(); } else this.audio?.resume(); });
  }
  // ----- career and settings -----
  hasSave() { return loadSave() !== null; }
  loadCareer() { const j = loadSave(); this.career = j ? Career.fromJSON(j) : null; return this.career; }
  newCareer(name: string) { this.career = Career.fresh(name, Date.now()); this.saveGame(); return this.career; }
  saveGame() { if (this.career) writeSave(this.career.toJSON()); }
  deleteCareer() { clearSave(); this.career = null; }
  applySettings() { const s = this.settings; saveSettings(s); this.eng.setQuality(s.quality); this.hud.coach = s.coach; if (this.view) this.view.shakeOn = s.shake; this.audio?.setVolume('master', s.master); this.audio?.setVolume('sfx', s.sfx); this.audio?.setVolume('music', s.music); }
  /** Interface sound. Safe before audio exists. */
  sfx(name: Parameters<GameAudio['ui']>[0]) { this.audio?.ui(name); }
  music(track: Parameters<GameAudio['music']>[0], intensity?: number) { this.audio?.music(track, intensity); }
  async boot() { this.applySettings(); this.audio?.music('menu'); this.demo(); S.title(this); this.last = performance.now(); requestAnimationFrame(t => this.frame(t)); }
  // ----- screens -----
  show(name: string, el: HTMLElement | null) { if (name !== 'beach') this.touch.el.classList.contains('walk') && this.touch.walk(false); this.screen?.remove(); this.screen = el; this.screenName = name; if (el) { this.ui.append(el); (el.querySelector('[autofocus]') as HTMLElement | null)?.focus(); } }
  action(a: Action) {
    if (this.ride && this.opts && !this.ended && !this.screen) { if (a === 'pause') { if (this.ride.mode !== 'done') this.pause(true); } else if (a === 'kickout') this.ride.kickOut(); else if (a === 'restart' && this.opts.canRestart) this.startRide({ ...this.opts, wave: new Wave(this.opts.wave.spec, (this.opts.seed = (this.opts.seed ?? 1) + 1)) }); return; }
    if (this.screenName === 'pause' && (a === 'pause' || a === 'back')) { if (this.pausedAt !== this.time) this.pause(false); return; } // Escape sends both actions in one press
    if (this.screenName === 'beach') { this.hubAct?.(a); return; }
    S.nav(this, a);
  }
  pause(on: boolean) { if (!this.ride || !this.opts) return; this.paused = on; this.audio?.pause(on); if (on) { this.pausedAt = this.time; S.pause(this); } else { this.ctl.hush(); this.show('', null); } }
  // ----- rides -----
  private setView(spot: Spot, look?: RiderLook) { const key = spot.id + JSON.stringify(look ?? 0); if (this.view && this.viewKey === key) return this.view; this.view?.dispose(); this.viewKey = key; this.view = new RideView(this.eng, spot, look); this.view.shakeOn = this.settings.shake; return this.view; }
  /** The walk-around beach at `spot`. Stays behind the place screens until a ride or demo starts. */
  enterHub(spot: Spot, look: RiderLook) {
    if (!this.hub || this.hubKey !== spot.id) { this.hub?.dispose(); this.hub = new HubView(this.eng, spot, look); this.hubKey = spot.id; this.hub.onStep = () => this.sfx('step'); } else this.hub.setLook(look);
    if (!this.hubOn) { this.audio?.rideStop(); this.audio?.pause(false); this.audio?.ambience('beach'); }
    this.hubOn = true; this.opts = null; this.paused = false; this.hud.el.classList.remove('on'); return this.hub;
  }
  startRide(o: RideOpts) {
    this.hubOn = false; this.opts = o; this.bot = null; this.ended = false; this.paused = false; this.acc = 0; this.ctl.hush(); this.show('', null);
    const v = this.setView(o.spot, o.look); const sp = o.wave.spec; this.audio?.pause(false); this.audio?.ambience('none'); this.audio?.rideStart({ H: sp.H, power: sp.power, hollow: sp.hollow, dir: o.spot.dir }); this.ride = new Ride(o.wave, o.stats); v.setRide(this.ride); this.hud.reset(o.tag, o.box); this.hud.el.classList.add('on'); this.touch.show(true);
  }
  /** Background ride with a bot at the wheel, shown behind menus. */
  demo(spot: Spot = SPOTS[0], look?: RiderLook) { this.hubOn = false; this.audio?.rideStop(); this.audio?.pause(false); this.audio?.ambience('beach'); this.demoLook = look; this.opts = null; this.ended = false; this.paused = false; this.hud.el.classList.remove('on'); this.touch.show(false); const v = this.setView(spot, look), wave = new Wave(spot.wave, this.demoSeed++); this.ride = new Ride(wave, baseStats()); this.bot = new Bot(this.ride, 0.85, this.demoSeed); v.setRide(this.ride); this.demoWait = 0; }
  quitRide() { const o = this.opts, q = o?.onQuit; this.paused = false; this.show('', null); this.demo(o?.spot, o?.look); if (q) q(); else S.title(this); }
  private frame(now: number) {
    requestAnimationFrame(t => this.frame(t)); const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now; this.time += dt; this.fps += (1 / Math.max(dt, 0.001) - this.fps) * 0.05; this.ctl.poll();
    if (this.hubOn && this.hub) { const walk = this.screenName === 'beach'; this.hub.update(dt, walk ? this.ctl.stick() : [0, 0], walk && this.ctl.running()); if (walk) this.onHubFrame?.(); this.hub.render(); return; }
    const r = this.ride, v = this.view; if (!r || !v) return;
    if (!this.paused) {
      this.acc += dt * this.slow; let n = 0;
      while (this.acc >= DT && n++ < 12) { this.acc -= DT; const inp = this.bot ? this.bot.step() : this.ctl.read(this.inp, v.dir); r.step(inp); if (r.events.length) { for (const e of r.events) { v.event(e); if (this.opts) { this.hud.event(e, r); this.audio?.event(e); } } r.events.length = 0; } }
      if (n >= 12) this.acc = 0;
      v.update(dt * this.slow); if (this.opts) { this.hud.update(r, dt); if (!this.ended) this.audio?.rideUpdate({ mode: r.mode, V: r.V, p: r.s.p, b: r.s.b, inTube: r.inTube, inFoam: r.inFoam, stalling: r.stalling, lean: r.lean, airH: r.airH, H: r.s.H, curlDist: r.x - r.wave.curl(r.t) }, dt); }
      if (r.mode === 'done') {
        if (this.opts) { if (!this.ended && r.doneT > (r.endWhy === 'wipeout' ? 0.5 : 1.1)) { this.ended = true; this.audio?.rideStop(); this.audio?.ambience('beach'); this.hud.el.classList.remove('on'); this.touch.show(false); this.opts.onDone(judge(r, (this.opts.seed ?? 1) * 31 + r.log.length), r); } }
        else { this.demoWait += dt; if (this.demoWait > 1.6) this.demo(this.view!.spot, this.demoLook); }
      }
    }
    v.render();
  }
}
export { h };
