import { MOVES } from '../sim/moves';
// In-water display for the force-based ride: heat clock and flag, who has priority, totals, the set radar, prompts, the judges' card.
import { h, hex } from './dom';
import type { HeatLike, Feed } from '../sim/liveHeat';
import type { Controls } from '../input';
import { clamp } from '../sim/math';

const mmss = (s: number) => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const VOID: Record<string, string> = { early: 'Caught before the start horn', late: 'Caught after the final horn', interference: 'Interference: this wave scores zero', quota: 'Over the wave limit' };
export class SurfHud {
  readonly el = h('div.hud.surf'); coach = true; private heat: HeatLike | null = null; private me = ''; private tag = h('div.hud-tag'); private box = h('div.hud-box');
  private bar = h('div.sh-bar'); private clock = h('b.sh-clock', '0:00'); private flag = h('i.sh-flag'); private chips = h('div.sh-chips'); private need = h('div.sh-need');
  private score = h('b', '0.0'); private scoreBox = h('div.hud-score', h('span', 'Wave'), this.score); private list = h('ol.hud-moves'); private call = h('div.hud-call'); private state = h('div.hud-state'); private tip = h('div.sh-tip'); private radar = h('div.sh-radar', h('em', 'Sets')); private dots: HTMLElement[] = [];
  private speed = h('i'); private speedN = h('span', '0'); private breath = h('div.sh-breath', h('i')); private card = h('div.sh-card'); private callT = 0; private cardT = 0; private tipText = ''; private shown = -1; private chipKey = ''; private note = ''; private noteT = 0;
  constructor(private ctl: Controls) {
    this.bar.append(this.flag, this.clock, this.chips); for (let i = 0; i < 6; i++) { const d = h('i'); this.dots.push(d); this.radar.append(d); }
    this.el.append(h('div.hud-tl', this.tag, this.box), this.bar, this.need, h('div.hud-tr', this.scoreBox, this.list), this.call, this.state, this.card, h('div.hud-bl', h('div.hud-speed', this.speed), h('div.hud-speedn', this.speedN, h('small', 'km/h')), this.breath), h('div.hud-bc', this.tip, this.radar));
  }
  reset(heat: HeatLike, me: string, tag: string, box?: Node | string) { this.heat = heat; this.me = me; this.tag.textContent = tag; this.box.replaceChildren(); if (box) this.box.append(box); this.list.replaceChildren(); this.call.className = 'hud-call'; this.card.className = 'sh-card'; this.chipKey = ''; this.shown = -1; this.note = ''; this.noteT = 0; this.bar.classList.toggle('free', !heat.format); this.need.textContent = ''; this.state.className = 'hud-state'; }
  setBox(n: Node | string) { this.box.replaceChildren(n); }
  /** Big callout in the middle of the screen. */
  pop(big: string, small = '', cls = '') { const c = this.call; c.replaceChildren(h('b', big)); if (small) c.append(h('span', small)); c.className = 'hud-call'; void c.offsetWidth; c.className = 'hud-call on ' + cls; this.callT = 1.9; }
  /** A move the watcher credited during the ride. */
  move(name: string, pts: number, note = '') { this.pop(name, '+' + pts.toFixed(1) + (note ? ' · ' + note : ''), pts > 2.4 ? 'huge' : pts > 1.2 ? 'big' : ''); this.list.prepend(h('li', h('span', name), h('b', pts.toFixed(1)))); while (this.list.children.length > 6) this.list.lastChild!.remove(); }
  /** There is a ride to watch again. */ canReplay = false; private playing = false;
  /** Watching a ride again (its score), or back in the water (null). */
  replay(score: number | null) { this.playing = score !== null; this.el.classList.toggle('replay', this.playing); const t = score === null ? '' : `Replay${score ? ' · ' + score.toFixed(1) : ''} · ${matchMedia('(pointer: coarse)').matches ? 'tap II to go back' : `${this.ctl.label('camera')} changes the camera, Space goes back`}`; this.tipText = t; this.tip.textContent = t; this.tip.classList.toggle('on', !!t); this.tip.classList.remove('hot'); }
  say(text: string, secs = 3) { this.note = text; this.noteT = secs; }
  feed(f: Feed) {
    const H = this.heat; if (!H) return; const mine = 'rider' in f && f.rider === this.me, who = (id: string) => H.rider(id).name;
    if (f.kind === 'horn') { if (f.signal === 'green') this.pop('Go!', 'The heat is on', 'big'); else if (f.signal === 'yellow') this.pop(mmss(H.format!.warning) + ' left', '', 'mini'); else if (f.signal === 'red') this.pop('Heat over', H.session.surfer(this.me).phase === 'riding' ? 'Finish your wave' : '', 'mini'); }
    else if (f.kind === 'score') {
      if (mine) { const c = f.card; this.card.replaceChildren(h('div.sh-big', h('b', f.void ? '0.00' : c.score.toFixed(2)), h('span', f.void ? VOID[f.void] ?? 'No score' : c.band)), h('div.sh-judges', c.judges.map((j, i) => { const s = [...c.judges].sort((a, b) => a - b), cut = !f.void && (c.judges.indexOf(s[0]) === i || c.judges.lastIndexOf(s[4]) === i); return h('i' + (cut ? '.cut' : ''), j.toFixed(1)); })), h('ul', c.lines.filter(l => Math.abs(l.points) > 0.04).slice(0, 5).map(l => h('li', h('span', l.label + (l.note ? ' · ' + l.note : '')), h('b', (l.points > 0 ? '+' : '') + l.points.toFixed(1))))), h('p', H.format ? `Total ${f.total.toFixed(2)} · ${['', '1st', '2nd', '3rd', '4th'][f.place] ?? f.place + 'th'}` : `${f.ride.time.toFixed(1)} s · top ${Math.round(f.ride.topSpeed * 3.6)} km/h`)); this.card.className = 'sh-card on'; this.cardT = 5.5; this.list.replaceChildren(); }
      else this.say(`${who(f.rider)}: ${f.void ? 'no score' : f.card.score.toFixed(2)}`, 3.5);
    }
    else if (f.kind === 'call') { if (f.call.by === this.me) this.pop('Interference', f.call.out ? 'Second call: your heat is over' : f.call.priority ? 'You lose this wave and your second score' : 'This wave scores zero; second score halved', 'bad'); else this.say(`Interference called on ${who(f.call.by)}`, 4); }
    else if (f.kind === 'miss' && mine && f.lost) this.say('You paddled and missed: priority lost', 3.5);
    else if (f.kind === 'wipeout' && mine) this.pop('Wipeout', f.why, 'bad');
    else if (f.kind === 'move' && mine) { if (f.landed) this.move(MOVES[f.move].name, f.points, f.quality > 0.8 ? 'clean' : ''); else this.say(MOVES[f.move].name + ': not landed', 2); }
  }
  private prompt(): string {
    const H = this.heat!, S = H.session, s = S.surfer(this.me), b = s.board, r = b.ride, c = Math.sqrt(S.L), L = (k: 'pop' | 'stall' | 'kickout' | 'up' | 'restart') => this.ctl.label(k), keys = this.ctl.lastDevice === 'keys', touch = this.ctl.lastDevice === 'touch' || (this.ctl.lastDevice !== 'pad' && matchMedia('(pointer: coarse)').matches);
    if (this.noteT > 0) return this.note; if (b.status !== 'active') return touch ? 'Hold Paddle to get back on your board' : `Hold ${L('pop')} to get back on your board`;
    if (s.skiWait > 0) return 'The ski is letting this wave go by';
    if (s.phase === 'ski') return 'Ski back to the take-off'; if (s.phase === 'riding') return H.warned(this.me) ? (touch ? 'Not your wave! Tap Exit to pull off' : `Not your wave! ${L('kickout')} to pull off`) : this.coach && s.ride && S.t - s.ride.start < 3.5 ? (touch ? 'Wrong wave? Tap Exit to pull off' : `Wrong wave? ${L('kickout')} pulls off`) : this.coach && r.inFoam && r.riding ? (touch ? 'In the white water: hold Stall to duck out' : `In the white water: hold ${L('stall')} or pull back to duck out`) : ''; if (H.format && H.clock < 0) return s.phase === 'lineup' ? `Heat starts in ${Math.ceil(-H.clock)}` : `Paddle out: ${Math.ceil(-H.clock)} s to the horn`;
    if (s.phase === 'lineup') { if (s.eta < 5.4 * c && s.eta > 0.3) { if (H.format && s.next && !H.clear(this.me, s.next.id)) return 'Not your wave: the rider with priority is on it'; return touch ? 'Paddle!' : keys ? `Paddle! Hold ${L('up')} or ${L('pop')}` : `Paddle! Hold ${L('pop')}`; } const off = S.spot(s.slot)[0] + S.peakOffset(s.next) - b.p[0], where = Math.abs(off) > 3 ? ` · it peaks ${Math.round(Math.abs(off))} m to your ${off > 0 ? 'right' : 'left'}` : ''; return !this.coach ? '' : s.eta < 14 * c ? `Wave in ${Math.max(1, Math.round(s.eta))} s${where}` : this.canReplay && keys ? `Wait for the set · ${L('restart')} watches your last wave again` : 'Wait for the set'; }
    if (s.bore && s.eta < 2.7 * c && s.eta > 0.25) return r.diveReady >= 1 ? (touch ? 'Duck dive! Hold Stall' : `Duck dive! Hold ${L('stall')}`) : 'Hold on';
    return S.opt.returnMode === 'ski' ? (touch ? 'Tap Exit for the ski' : `${L('kickout')} for the ski, or paddle back out`) : !this.coach ? '' : touch ? 'Paddle back out' : `Paddle back out: hold ${keys ? L('up') + ' or ' : ''}${L('pop')}`;
  }
  update(dt: number) {
    const H = this.heat; if (!H) return; const S = H.session, s = S.surfer(this.me), b = s.board, r = b.ride, t = S.t;
    if (this.callT > 0 && (this.callT -= dt) <= 0) this.call.classList.remove('on'); if (this.cardT > 0 && (this.cardT -= dt) <= 0) this.card.classList.remove('on'); if (this.noteT > 0) this.noteT -= dt; if (s.phase === 'riding' && this.cardT > 0 && this.cardT < 4.5) { this.cardT = 0; this.card.classList.remove('on'); }
    const tip = this.prompt(); if (tip !== this.tipText) { this.tipText = tip; this.tip.textContent = tip; this.tip.classList.toggle('on', !!tip); this.tip.classList.toggle('hot', /^(Paddle!|Duck dive!|Not your wave!)/.test(tip)); }
    const riding = s.phase === 'riding'; this.scoreBox.classList.toggle('on', riding); if (riding) { const sc = Math.round(H.live(this.me) * 10); if (sc !== this.shown) { this.shown = sc; this.score.textContent = (sc / 10).toFixed(1); } }
    const v = Math.hypot(b.v[0], b.v[2]); this.speed.style.transform = `scaleX(${clamp(v / (5 + 14 * S.L)).toFixed(3)})`; this.speedN.textContent = String(Math.round(v * 3.6));
    let st = '', cls = 'hud-state'; if (r.inBarrel) { st = 'Barrel ' + r.barrelTime.toFixed(1) + 's'; cls += ' tube on'; } else if (r.airborne && riding && r.airTime > 0.16) { st = 'Air'; cls += ' on'; } else if (r.diving) { st = 'Under'; cls += ' on'; } else if (riding && r.inFoam) { st = 'In the foam'; cls += ' warn on'; } else if (riding && b.stallAmount > 0.4) { st = 'Stall'; cls += ' on'; }
    if (this.state.textContent !== st) this.state.textContent = st; if (this.state.className !== cls) this.state.className = cls;
    this.breath.classList.toggle('on', !riding && s.phase !== 'ski' && (r.diving || r.diveReady < 1)); (this.breath.firstChild as HTMLElement).style.transform = `scaleX(${clamp(r.diveReady).toFixed(2)})`;
    // set radar: every wave that will reach the rider in the next half minute, nearest on the right
    const span = 36 * Math.sqrt(S.L); let n = 0; if (!riding && s.phase !== 'ski') for (const w of S.field.waves(t)) { const eta = S.field.passage(w, b.p[0], b.p[2]) - t; if (eta < 0 || eta > span || n >= this.dots.length) continue; const d = this.dots[n++]; d.style.display = 'block'; d.style.left = (100 - eta / span * 100).toFixed(1) + '%'; d.style.transform = `translate(-50%,-50%) scale(${(0.6 + 0.5 * w.gain).toFixed(2)})`; }
    for (let i = n; i < this.dots.length; i++) this.dots[i].style.display = 'none'; this.radar.classList.toggle('on', !riding && s.phase !== 'ski');
    if (H.format) {
      const cl = H.clock, sig = H.signal; this.clock.textContent = cl < 0 ? '-' + mmss(-cl) : mmss(H.left); this.flag.className = 'sh-flag ' + sig;
      const rows = H.standings(), key = rows.map(x => x.id + x.total.toFixed(2) + H.rank(x.id) + H.wavesLeft(x.id) + (H.isOut(x.id) ? 'x' : '')).join('|');
      if (key !== this.chipKey) { this.chipKey = key; this.chips.replaceChildren(...rows.map(x => { const rd = H.rider(x.id), rk = H.rank(x.id); return h('div.sh-chip' + (x.id === this.me ? '.me' : '') + (H.isOut(x.id) ? '.out' : ''), h('i', { style: { background: hex(rd.vest) } }, rk === 1 ? 'P' : rk > 1 ? String(rk) : ''), h('span', rd.name), h('b', x.total.toFixed(2)), h('small', String(H.wavesLeft(x.id)))); }));
        const nd = H.needs(this.me), place = rows.find(x => x.id === this.me)!.place; this.need.textContent = rows.every(x => x.total === 0) ? '' : place === 1 ? 'You lead' : nd === null ? 'You need two waves' : `You need ${nd.toFixed(2)}`; }
    }
  }
}
