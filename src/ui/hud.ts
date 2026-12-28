// In-ride display: score, move callouts, speed, the wave strip, hints.
import { h } from './dom';
import type { Ride, Ev } from '../sim/ride';
import { liveScore } from '../sim/ride';
import { MOVES } from '../sim/moves';
import { clamp } from '../sim/math';
import type { Controls } from '../input';

const WHY: Record<string, string> = { foam: 'Caught by the whitewater', lip: 'Hit by the lip', swallowed: 'Swallowed by the barrel', landing: 'Missed the landing', pit: 'Landed in the pit' };
export class Hud {
  readonly el = h('div.hud'); private score = h('b', '0.0'); private list = h('ol.hud-moves'); private call = h('div.hud-call'); private speed = h('i'); private speedN = h('span', '0'); private tag = h('div.hud-tag'); private hint = h('div.hud-hint'); private state = h('div.hud-state');
  private strip = h<'canvas'>('canvas.hud-strip', { width: 560, height: 44 }); private air = h('div.hud-air', h('i')); private box = h('div.hud-box');
  private callT = 0; private hintT = 0; private hintKey = ''; private shown = -1; private seen = new Set<string>(); coach = true; private airBar: HTMLElement;
  constructor(private ctl: Controls) {
    this.airBar = this.air.firstChild as HTMLElement;
    this.el.append(h('div.hud-tl', this.tag, this.box), h('div.hud-tr', h('div.hud-score', h('span', 'Wave'), this.score), this.list), this.call, this.state, this.air, h('div.hud-bl', h('div.hud-speed', this.speed), h('div.hud-speedn', this.speedN, h('small', 'km/h'))), h('div.hud-bc', this.hint, this.strip));
  }
  reset(tag: string, box?: Node | string) { this.tag.textContent = tag; this.box.replaceChildren(); if (box) this.box.append(box); this.list.replaceChildren(); this.call.className = 'hud-call'; this.call.replaceChildren(); this.score.textContent = '0.0'; this.shown = -1; this.hint.textContent = ''; this.hint.classList.remove('on'); this.hintKey = ''; this.state.textContent = ''; this.state.className = 'hud-state'; }
  setBox(n: Node | string) { this.box.replaceChildren(n); }
  say(key: string, text: string, secs = 3.5, once = true) { if (!this.coach && once) return; if (once && this.seen.has(key)) return; if (this.hintKey === key) return; this.seen.add(key); this.hintKey = key; this.hint.textContent = text; this.hint.classList.add('on'); this.hintT = secs; }
  private pop(big: string, small: string, cls: string) { const c = this.call; c.replaceChildren(h('b', big)); if (small) c.append(h('span', small)); c.className = 'hud-call'; void c.offsetWidth; c.className = 'hud-call on ' + cls; this.callT = 1.9; }
  event(e: Ev, r: Ride) {
    if (e.k === 'move') { const big = e.pts > 2.4 ? 'huge' : e.pts > 1.2 ? 'big' : ''; this.pop(e.name, '+' + e.pts.toFixed(1) + (e.note ? ' · ' + e.note : ''), big); this.list.prepend(h('li', h('span', e.name), h('b', e.pts.toFixed(1)))); while (this.list.children.length > 6) this.list.lastChild!.remove(); }
    else if (e.k === 'wipe') this.pop('Wipeout', WHY[e.why] ?? '', 'bad');
    else if (e.k === 'denied') this.say('deny-' + e.id, MOVES[e.id].name + ' is not learned yet. Train it with the coach.', 3, false);
    else if (e.k === 'launch' && e.pop) this.pop('Pop!', '', 'mini');
    else if (e.k === 'end' && e.why === 'faded') this.pop('Wave lost', 'Stay near the curl to keep speed', 'bad');
    else if (e.k === 'tubeOut' && !e.made && e.t > 0.3) { /* wipe callout follows */ }
    void r;
  }
  update(r: Ride, dt: number) {
    const sc = Math.round(liveScore(r) * 10); if (sc !== this.shown) { this.shown = sc; this.score.textContent = (sc / 10).toFixed(1); }
    this.speed.style.transform = `scaleX(${clamp(r.V / 14).toFixed(3)})`; this.speedN.textContent = String(Math.round(r.V * 3.6));
    if (this.callT > 0) { this.callT -= dt; if (this.callT <= 0) this.call.classList.remove('on'); }
    if (this.hintT > 0) { this.hintT -= dt; if (this.hintT <= 0) { this.hint.classList.remove('on'); this.hintKey = ''; } }
    // state line: barrel timer, air time
    let st = '', cls = 'hud-state';
    if (r.inTube) { st = 'Barrel ' + r.tubeT.toFixed(1) + 's'; cls += ' tube on'; } else if (r.mode === 'air') { st = r.cur ? ({ roll: 'Roll', spin: 'Spin', flip: 'Flip' } as any)[r.cur.id] : r.invert > 0.3 ? 'Invert' : ''; cls += ' on'; } else if (r.inFoam && r.mode === 'ride') { st = 'In the foam'; cls += ' warn on'; } else if (r.stalling) { st = 'Stall'; cls += ' on'; }
    if (this.state.textContent !== st) this.state.textContent = st; if (this.state.className !== cls) this.state.className = cls;
    const airOn = r.mode === 'air'; this.air.classList.toggle('on', airOn); if (airOn) { const left = r.airTimeLeft, tot = r.airT + left; this.airBar.style.transform = `scaleX(${clamp(left / Math.max(0.1, tot)).toFixed(3)})`; this.air.classList.toggle('risk', !!r.cur && (1 - r.cur.ang / 6.283) * 0.62 > left); }
    this.drawStrip(r); if (this.coach) this.coaching(r);
  }
  private coaching(r: Ride) {
    const c = this.ctl, s = r.s, touch = c.lastDevice === 'touch' || (c.lastDevice !== 'pad' && matchMedia('(pointer: coarse)').matches), key = (b: 'pop' | 'roll' | 'spin' | 'stall') => touch ? b[0].toUpperCase() + b.slice(1) : c.label(b);
    if (r.t < 0.4) this.say('steer', touch ? 'Drag the left stick to steer across the wave.' : 'Steer with the arrow keys or WASD. Point where you want to go on the wave.', 4.5);
    else if (r.t > 5 && r.mode === 'ride' && s.until > 3.2) this.say('cut', 'The wave is weak out here. Turn back toward the white water to find speed.', 4);
    else if (r.t > 7 && r.airs === 0 && r.mode === 'ride' && s.p > 0.4) this.say('air', 'Drop to the bottom, then steer up and hit the lip to launch. Tap ' + key('pop') + ' as you leave for extra height.', 5);
    else if (r.mode === 'air' && r.airs === 1 && r.st.moves.has('rollo')) this.say('roll', 'In the air: ' + key('roll') + ' rolls, ' + key('spin') + ' spins. Finish before you land.', 4);
    else if (r.t > 12 && r.mode === 'ride' && !r.log.some(m => m.id === 'spin')) this.say('spin', 'Press ' + key('spin') + ' on the face for a spin.', 4);
    else if (s.tube && s.until < 1 && s.until > 0 && r.mode === 'ride') this.say('tube', 'This section is hollow. Hold ' + key('stall') + ' to slow down and let the lip cover you, then race out.', 5);
    else if (r.inFoam && r.mode === 'ride') this.say('foam', 'Steer down and forward to get out of the foam.', 3);
  }
  private drawStrip(r: Ride) {
    const cv = this.strip, g = cv.getContext('2d')!, W = cv.width, H = cv.height, w = r.wave, x0 = r.x - 26, x1 = r.x + 84, X = (x: number) => (x - x0) / (x1 - x0) * W, curl = w.curl(r.t);
    g.clearRect(0, 0, W, H);
    // sections ahead
    for (const s of w.sections) { const a = Math.max(x0, s.x), b = Math.min(x1, s.x + s.len); if (b <= a) continue; g.fillStyle = s.kind === 'bowl' ? '#7fe6c8' : s.kind === 'racy' ? '#ffc93c' : s.kind === 'close' ? '#ff5a3c' : 'rgba(255,255,255,.28)'; g.fillRect(X(a), 26, X(b) - X(a) - 1, 8); }
    if (w.len < x1) { g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(X(w.len), 20, 2, 18); }
    // wedge peaks
    g.fillStyle = '#fff'; for (const p of w.peaks) { const px = p.x0 - p.v * r.t; if (px > x0 && px < x1) { const c = X(px); g.beginPath(); g.moveTo(c - 7, 24); g.lineTo(c, 10); g.lineTo(c + 7, 24); g.fill(); } }
    // white water behind the curl, and the pocket glow just ahead of it
    const cx = clamp(X(curl), 0, W); g.fillStyle = 'rgba(255,255,255,.92)'; g.fillRect(0, 22, cx, 16);
    const gr = g.createLinearGradient(cx, 0, cx + 70, 0); gr.addColorStop(0, 'rgba(127,230,200,.9)'); gr.addColorStop(1, 'rgba(127,230,200,0)'); g.fillStyle = gr; g.fillRect(cx, 22, 70, 16);
    // rider
    const rx = X(r.x); g.fillStyle = '#0c2233'; g.beginPath(); g.arc(rx, 30, 8, 0, 6.3); g.fill(); g.fillStyle = '#ffc93c'; g.beginPath(); g.arc(rx, 30, 5.5, 0, 6.3); g.fill();
  }
}
