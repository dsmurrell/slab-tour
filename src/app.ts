// The game shell: owns the renderer, the frame loop, the current ride and the screens.
import { Engine } from './render/engine';
import { RideView } from './render/view';
import { DEFAULT_LOOK, lookFor, type RiderLook } from './render/riderModel';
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
import { SurfHud } from './ui/surfHud';
import { SurfView } from './render/surfView';
import { LiveHeat, type HeatRider, type RunHeat, type Feed } from './sim/liveHeat';
import type { HeatFormat } from './sim/heatRules';
import type { WaveField } from './peel/wave';
import type { LookName } from './peel/render/water';
import { noIntent, type Intent } from './peel/pilot';
import { spotSurf } from './sim/surfSetup';
import { applyStats } from './peel/tricks';
import { basicDriver } from './sim/rivalDriver';
import { MOVES } from './sim/moves';
import { Playback, Recorder, type Film } from './render/replay';
import { DT as SURF_DT } from './peel/session';

/** A session on the force-based wave: a free surf (format null) or a heat. */
export interface SurfOpts { spot: Spot; field: WaveField; side: 1 | -1; riders: HeatRider[]; me: string; format: HeatFormat | null; returnMode: 'ski' | 'paddle'; /** The player's gear, training and learned moves. */ stats?: RiderStats; looks?: Record<string, RiderLook>; sky?: LookName; tag: string; box?: Node | string; seed: number; lineup?: { x: number; off: number; angle: number; world?: boolean }; /** Plug in bots and the trick watcher. */ setup?: (heat: LiveHeat) => void; /** Build the heat some other way: a guest's copy of a host's heat, or a host's heat with its network side attached. */ make?: () => RunHeat; /** Other people are in this heat: it cannot be paused, and it keeps time while the tab is hidden. */ online?: boolean; /** Everything the heat reports, as it happens. */ onFeed?: (f: Feed, heat: RunHeat) => void; onDone: (heat: RunHeat) => void; onQuit?: (heat: RunHeat) => void }
/** The scene behind the menus: a rider surfing the break on their own. */
interface Attract { key: string; heat: LiveHeat; view: SurfView }
interface Surf { /** Seconds Stall has been held in the white water. */ foamStall?: number; film: Recorder; /** A ride being watched again; the water waits. */ play?: Playback; /** A trick key was down last frame. */ keyWas?: boolean; o: SurfOpts; heat: RunHeat; view: SurfView; intent: Intent; doneT: number; wasRiding: boolean }

export interface RideOpts { spot: Spot; wave: Wave; stats: RiderStats; look?: RiderLook; tag: string; box?: Node | string; canRestart?: boolean; seed?: number; onDone: (card: Card, ride: Ride) => void; onQuit?: () => void; }
export class App {
  readonly eng: Engine; readonly ctl = new Controls(); readonly hud: Hud; readonly surfHud: SurfHud; surf: Surf | null = null; private attract: Attract | null = null; get attractKey() { return this.attract?.key ?? ''; } readonly ui = document.getElementById('ui')!; readonly touch: Touch;
  view: RideView | null = null; ride: Ride | null = null; opts: RideOpts | null = null; bot: Bot | null = null; paused = false; screen: HTMLElement | null = null; screenName = '';
  /** The player's career, or null before one is started or loaded. */ career: Career | null = null; settings: Settings = loadSettings(); audio: GameAudio | null = new GameAudio();
  private inp: Input = noInput(); private acc = 0; private last = 0; private ended = false; private demoWait = 0; private demoSeed = 1; private viewKey = ''; private demoLook?: RiderLook; private pausedAt = -1; hub: HubView | null = null; hubOn = false; private hubKey = ''; /** Set by the beach screen. */ hubAct: ((a: Action) => void) | null = null; onHubFrame: (() => void) | null = null; time = 0; fps = 60; slow = 1;
  constructor() {
    this.eng = new Engine(document.getElementById('gl') as HTMLCanvasElement); this.hud = new Hud(this.ctl); this.surfHud = new SurfHud(this.ctl); this.touch = new Touch(this.ctl, a => this.action(a)); this.ui.append(this.hud.el, this.surfHud.el, this.touch.el);
    this.ctl.onAction = a => this.action(a);
    const unlock = () => this.audio?.unlock(); addEventListener('pointerdown', unlock, { capture: true }); addEventListener('keydown', unlock, { capture: true });
    addEventListener('resize', () => { this.eng.resize(); this.surf?.view.resize(); this.attract?.view.resize(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { if ((this.ride && this.opts && !this.ended) || (this.surf && !this.screen && !this.surf.o.online)) this.pause(true); if (this.surf?.o.online) this.last = performance.now(); this.audio?.suspend(); } else this.audio?.resume(); });
  }
  // ----- career and settings -----
  hasSave() { return loadSave() !== null; }
  loadCareer() { const j = loadSave(); this.career = j ? Career.fromJSON(j) : null; return this.career; }
  newCareer(name: string) { this.career = Career.fresh(name, Date.now()); this.saveGame(); return this.career; }
  saveGame() { if (this.career) writeSave(this.career.toJSON()); }
  deleteCareer() { clearSave(); this.career = null; }
  applySettings() { const s = this.settings; saveSettings(s); this.eng.setQuality(s.quality); this.hud.coach = s.coach; this.surfHud.coach = s.coach; for (const v of [this.surf?.view, this.attract?.view]) if (v) { if (v === this.surf?.view && !this.surf.play) v.mode = s.camera; if (v === this.surf?.view) this.surf.view.marker.on = s.marker; v.setQuality(s.quality as 0 | 1 | 2); v.resize(); } if (this.view) this.view.shakeOn = s.shake; this.audio?.setVolume('master', s.master); this.audio?.setVolume('sfx', s.sfx); this.audio?.setVolume('music', s.music); }
  /** Interface sound. Safe before audio exists. */
  sfx(name: Parameters<GameAudio['ui']>[0]) { this.audio?.ui(name); }
  music(track: Parameters<GameAudio['music']>[0], intensity?: number) { this.audio?.music(track, intensity); }
  async boot() { this.applySettings(); this.audio?.music('menu'); this.demo(); S.title(this); this.last = performance.now(); requestAnimationFrame(t => this.frame(t)); }
  // ----- screens -----
  show(name: string, el: HTMLElement | null) { if (name !== 'beach') this.touch.el.classList.contains('walk') && this.touch.walk(false); this.screen?.remove(); this.screen = el; this.screenName = name; if (el) { this.ui.append(el); (el.querySelector('[autofocus]') as HTMLElement | null)?.focus(); } }
  action(a: Action) {
    if (this.surf && !this.screen) { const s = this.surf, me = s.heat.session.surfer(s.o.me); if (a === 'camera') { if (s.play) s.view.mode = s.view.mode === 'side' ? 'chase' : 'side'; else { this.settings.camera = this.settings.camera === 'side' ? 'chase' : 'side'; this.applySettings(); this.surfHud.say(this.settings.camera === 'side' ? 'Camera: from the side' : 'Camera: behind the rider', 1.6); } s.view.cut(); return; } if (s.play) { if (a === 'pause' || a === 'back' || a === 'confirm' || a === 'kickout' || a === 'restart') this.stopReplay(); return; } if (a === 'restart' && this.ctl.lastDevice === 'keys' && me.phase !== 'riding') { this.replay(s.film.last); return; } if (a === 'pause') this.pause(true); else if (a === 'kickout' && (me.phase === 'riding' || me.board.ride.riding || me.bail > 0 || (me.board.ride.inFoam && s.o.returnMode === 'paddle'))) { const foam = me.board.ride.inFoam; if (s.heat.session.kickOut(me)) this.surfHud.say(foam ? 'Ducked under the white water' : 'Pulled off', 1.8); } else if ((a === 'kickout' || a === 'use') && me.phase !== 'riding') { if (s.heat.session.callSki(me)) this.sfx('select'); } return; }
    if (this.ride && this.opts && !this.ended && !this.screen) { if (a === 'pause') { if (this.ride.mode !== 'done') this.pause(true); } else if (a === 'kickout') this.ride.kickOut(); else if (a === 'restart' && this.opts.canRestart) this.startRide({ ...this.opts, wave: new Wave(this.opts.wave.spec, (this.opts.seed = (this.opts.seed ?? 1) + 1)) }); return; }
    if (this.screenName === 'pause' && (a === 'pause' || a === 'back')) { if (this.pausedAt !== this.time) this.pause(false); return; } // Escape sends both actions in one press
    if (this.screenName === 'beach') { this.hubAct?.(a); return; }
    S.nav(this, a);
  }
  pause(on: boolean) { if (!(this.ride && this.opts) && !this.surf) return; this.paused = on && !this.surf?.o.online; this.audio?.pause(on); if (on) { this.pausedAt = this.time; S.pause(this); } else { this.ctl.hush(); this.show('', null); } }
  // ----- rides -----
  private setView(spot: Spot, look?: RiderLook) { const key = spot.id + JSON.stringify(look ?? 0); if (this.view && this.viewKey === key) return this.view; this.view?.dispose(); this.viewKey = key; this.view = new RideView(this.eng, spot, look); this.view.shakeOn = this.settings.shake; return this.view; }
  /** The walk-around beach at `spot`. Stays behind the place screens until a ride or demo starts. */
  enterHub(spot: Spot, look: RiderLook) {
    if (!this.hub || this.hubKey !== spot.id) { this.hub?.dispose(); this.hub = new HubView(this.eng, spot, look); this.hubKey = spot.id; this.hub.onStep = () => this.sfx('step'); } else this.hub.setLook(look);
    if (!this.hubOn) { this.audio?.rideStop(); this.audio?.pause(false); this.audio?.ambience('beach'); }
    this.dropSurf(); this.dropAttract(); this.hubOn = true; this.opts = null; this.paused = false; this.hud.el.classList.remove('on'); return this.hub;
  }
  private ticker: Worker | null = null;
  /** While other people are in the water with you the heat keeps time even when this tab is hidden. */
  private awake(on: boolean) { if (on && !this.ticker) { this.ticker = new Worker(new URL('./net/ticker.ts', import.meta.url), { type: 'module' }); this.ticker.onmessage = () => { if (document.hidden && this.surf?.o.online) { const now = performance.now(), dt = Math.min(0.25, (now - this.last) / 1000); this.last = now; this.surfSim(dt, 60); } }; } else if (!on && this.ticker) { this.ticker.terminate(); this.ticker = null; } }
  private dropSurf() { const s = this.surf; if (!s) return; this.surf = null; this.awake(false); s.view.dispose(); this.surfHud.el.classList.remove('on'); this.touch.show(false); this.audio?.rideStop(); }
  /** Paddle out at a spot on the force-based wave. */
  startSurf(o: SurfOpts) {
    this.dropSurf(); this.dropAttract(); this.hubOn = false; this.opts = null; this.ride = null; this.bot = null; this.ended = false; this.paused = false; this.acc = 0; this.ctl.hush(); this.show('', null); this.hud.el.classList.remove('on');
    let heat: RunHeat; if (o.make) heat = o.make(); else { const h = new LiveHeat({ field: o.field, riders: o.riders, format: o.format, seed: o.seed, session: { returnMode: o.returnMode, side: o.side, ...(o.lineup ? { lineup: o.lineup } : {}) } }); o.setup?.(h); heat = h; } { const me = heat.session.surfer(o.me); if (o.stats) { applyStats(me.board, me.pilot, o.stats); me.watch.moves = o.stats.moves; } } this.awake(!!o.online);
    const looks: Record<string, RiderLook> = {}; for (const r of o.riders) looks[r.id] = { ...(o.looks?.[r.id] ?? lookFor(r.name + r.id)), ...(o.format ? { suit2: r.vest } : {}) };
    const view = new SurfView(this.eng, heat.session, { look: o.sky, quality: this.settings.quality as 0 | 1 | 2, riders: looks }); view.focusId = o.me; view.mode = this.settings.camera; view.marker.on = this.settings.marker;
    this.surf = { o, heat, view, intent: noIntent(), doneT: 0, wasRiding: false, film: new Recorder() }; this.surfHud.reset(heat, o.me, o.tag, o.box); this.surfHud.el.classList.add('on'); this.touch.show(true);
    const sp = o.spot.wave; this.audio?.pause(false); this.audio?.ambience('none'); this.audio?.rideStart({ H: sp.H, power: sp.power, hollow: sp.hollow, dir: o.spot.dir });
  }
  /** Advance the heat by `dt` wall seconds (or to the host's tick), and pass on what happened. */
  private surfSim(dt: number, cap = 14) {
    const s = this.surf!, H = s.heat, S = H.session, me = S.surfer(s.o.me), b = me.board, raw = this.ctl.read(this.inp, 1), it = s.intent, riding = me.phase === 'riding';
    it.sx = raw.sx; it.sy = raw.sy; it.go = raw.pop;
    // The stall pull-out: holding Stall in the white water sinks the board and lets the wave go over, as riders really do.
    // Pulling back is the hard stall: weight back, nose up, legs dragging.
    const pull = raw.sy < -0.5 && (riding || b.ride.riding), stalling = raw.stall || pull;
    s.foamStall = stalling && b.ride.inFoam && b.ride.riding && b.status === 'active' && me.bail <= 0 ? (s.foamStall ?? 0) + dt : 0; if (s.foamStall > 0.8) { s.foamStall = 0; if (S.kickOut(me)) this.surfHud.say('Ducked under the white water', 1.8); }
    // Off a wave the forward key paddles. On a wave it is weight forward, for speed: held through the take-off it goes from one to the other.
    if (raw.sy > 0.5 && !(riding || b.ride.riding || b.ride.airborne)) { it.go = true; it.sy = 0; } it.stall = riding && stalling; it.dive = !riding && raw.stall; const x = it as Intent & { spin?: boolean; roll?: boolean; flip?: boolean }; x.spin = raw.spin; x.roll = raw.roll; x.flip = raw.flip;
    { // A trick key for a move this rider has not learned does nothing: say so.
      const M = me.pilot.moves, no = !M || !riding ? null : raw.roll && !s.keyWas && !M.has('rollo') ? 'rollo' : raw.flip && !s.keyWas && !M.has('backflip') ? 'backflip' : raw.spin && !s.keyWas && b.ride.airborne && !M.has('airfwd') ? 'airfwd' : null; if (no) this.surfHud.say(`You have not learned ${MOVES[no].name} yet. Practise it in a free surf, or take the lesson.`, 3); s.keyWas = raw.roll || raw.flip || raw.spin; }
    const mine = { [s.o.me]: it }, target = H.pace?.(performance.now()); let n = 0;
    if (target === undefined) { this.acc += dt * this.slow; while (this.acc >= SURF_DT && n++ < cap) { this.acc -= SURF_DT; H.step(mine); } if (n >= cap) this.acc = 0; }
    else if (target !== null) { if (target - S.tick > 180 || target < S.tick - 180) S.tick = target - 1; while (S.tick < target && n++ < cap) H.step(mine); }
    for (const f of H.drain()) { this.surfHud.feed(f); s.o.onFeed?.(f, H); if (f.kind === 'score' && f.rider === s.o.me) s.film.scored(f.card.score); const own = 'rider' in f && f.rider === s.o.me; if (f.kind === 'wipeout' && own) { if (this.settings.shake) s.view.shake = 0.3; this.audio?.event({ k: 'wipe', why: 'foam' }); } else if (f.kind === 'horn') this.sfx('horn'); else if (f.kind === 'score' && own) this.sfx(f.card.score >= 5.5 ? 'scoreBig' : 'score'); else if (f.kind === 'catch' && own) this.audio?.event({ k: 'drop' }); }
    const r = b.ride, v = Math.hypot(b.v[0], b.v[2]); if (r.inBarrel !== s.wasRiding) { s.wasRiding = r.inBarrel; this.audio?.event(r.inBarrel ? { k: 'tubeIn' } : { k: 'tubeOut', t: r.barrelTime, made: b.status === 'active' }); }
    this.audio?.rideUpdate({ mode: b.status !== 'active' ? 'wipe' : r.airborne && riding ? 'air' : 'ride', V: v, p: Number.isFinite(r.facePosition) ? r.facePosition : 0.2, b: 0, inTube: r.inBarrel, inFoam: r.inFoam, stalling: b.stallAmount > 0.4, lean: b.controls.lean, airH: r.airborne ? r.airHeight : 0, H: s.o.spot.wave.H, curlDist: Number.isFinite(r.sectionDistance) ? r.sectionDistance : 30 }, dt);
    if ((H.over || H.broken) && !this.ended) { s.doneT += dt; if (s.doneT > 2.2 || H.broken) { this.ended = true; this.paused = false; if (this.screenName === 'pause') this.show('', null); this.surfHud.el.classList.remove('on'); this.touch.show(false); this.audio?.rideStop(); this.audio?.ambience('beach'); s.o.onDone(H); } }
  }
  /** Watch a ride again, from the side. Only in a free surf, where nobody is waiting. */
  replay(f: Film | null) { const s = this.surf; if (!s || !f || s.o.format || s.o.online) return; this.paused = false; this.show('', null); this.ctl.hush(); s.play = new Playback(f); s.view.mode = 'side'; s.view.cut(); this.audio?.rideStop(); this.surfHud.replay(f.score); }
  private stopReplay() { const s = this.surf; if (!s?.play) return; s.play = undefined; s.view.mode = this.settings.camera; s.view.cut(); this.surfHud.replay(null); this.ctl.hush(); this.acc = 0; const sp = s.o.spot.wave; this.audio?.rideStart({ H: sp.H, power: sp.power, hollow: sp.hollow, dir: s.o.spot.dir }); }
  /** The best wave of this free surf, if there is one to watch. */ get bestFilm() { const s = this.surf; return s && !s.o.format && !s.o.online ? s.film.best : null; }
  private surfFrame(dt: number) { const s = this.surf!; if (s.play) { if (!this.paused) s.play.show(s.heat.session, s.heat.session.surfer(s.o.me), dt, () => s.view.render(dt)); if (s.play.done) this.stopReplay(); return; } this.touch.surf(s.heat.session.surfer(s.o.me).phase === 'riding', s.o.returnMode === 'ski'); if (!this.paused) { this.surfSim(dt); if (this.surf === s) { if (!s.o.format && !s.o.online) { s.film.step(s.heat.session, s.heat.session.surfer(s.o.me), dt); this.surfHud.canReplay = !!s.film.last; } this.surfHud.update(dt); } } if (this.surf === s) s.view.render(this.paused ? 0 : dt * this.slow); }
  startRide(o: RideOpts) {
    this.dropSurf(); this.hubOn = false; this.opts = o; this.bot = null; this.ended = false; this.paused = false; this.acc = 0; this.ctl.hush(); this.show('', null);
    const v = this.setView(o.spot, o.look); const sp = o.wave.spec; this.audio?.pause(false); this.audio?.ambience('none'); this.audio?.rideStart({ H: sp.H, power: sp.power, hollow: sp.hollow, dir: o.spot.dir }); this.ride = new Ride(o.wave, o.stats); v.setRide(this.ride); this.hud.reset(o.tag, o.box); this.hud.el.classList.add('on'); this.touch.show(true);
  }
  /** Background ride with a bot at the wheel, shown behind menus. */
  private dropAttract() { this.attract?.view.dispose(); this.attract = null; }
  demo(spot: Spot = SPOTS[0], look?: RiderLook) {
    this.dropSurf(); this.hubOn = false; this.audio?.rideStop(); this.audio?.pause(false); this.audio?.ambience('beach'); this.opts = null; this.ride = null; this.bot = null; this.ended = false; this.paused = false; this.hud.el.classList.remove('on'); this.touch.show(false);
    const key = spot.id + JSON.stringify(look ?? 0); if (this.attract?.key === key) return; this.dropAttract(); this.acc = 0;
    const seed = this.demoSeed++, surf = spotSurf(spot.id, seed), f = surf.field, c = Math.sqrt(f.config.scale), x = surf.lineup.x, z = f.crest(x) + f.breakLine(x, 1) + surf.lineup.off; let first = Infinity; for (const w of f.waves(0)) first = Math.min(first, f.passage(w, x, z));
    const heat = new LiveHeat({ field: f, riders: [{ id: 'demo', name: '', vest: 0, human: false }], format: null, seed, session: { returnMode: 'ski', side: surf.side, lineup: surf.lineup }, startTick: Number.isFinite(first) ? Math.max(0, Math.round((first - 5 * c) * 180)) : 0 }); heat.drive('demo', basicDriver(1, seed));
    const view = new SurfView(this.eng, heat.session, { look: surf.sky, quality: this.settings.quality as 0 | 1 | 2, riders: { demo: look ?? lookFor('demo' + seed) } }); view.mode = 'beach'; this.attract = { key, heat, view };
  }
  quitRide() { if (this.surf) { const s = this.surf; this.paused = false; this.show('', null); this.demo(s.o.spot, s.o.looks?.[s.o.me]); if (s.o.onQuit) s.o.onQuit(s.heat); else S.title(this); return; }
    const o = this.opts, q = o?.onQuit; this.paused = false; this.show('', null); this.demo(o?.spot, o?.look); if (q) q(); else S.title(this); }
  private frame(now: number) {
    requestAnimationFrame(t => this.frame(t)); const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now; this.time += dt; this.fps += (1 / Math.max(dt, 0.001) - this.fps) * 0.05; this.ctl.poll();
    if (this.hubOn && this.hub) { const walk = this.screenName === 'beach'; this.hub.update(dt, walk ? this.ctl.stick() : [0, 0], walk && this.ctl.running()); if (walk) this.onHubFrame?.(); this.hub.render(); return; }
    if (this.surf) { this.surfFrame(dt); return; }
    if (this.attract) { const a = this.attract; this.acc += dt; let n = 0; while (this.acc >= SURF_DT && n++ < 14) { this.acc -= SURF_DT; a.heat.step(); } if (n >= 14) this.acc = 0; a.heat.drain(); a.view.render(dt); return; }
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
