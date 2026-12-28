// On-screen stick and buttons for phones and tablets.
import { h } from './dom';
import type { Controls, Action } from '../input';
export class Touch {
  readonly el = h('div.touch'); private knob = h('div.t-knob', h('i')); private id = -1; private ox = 0; private oy = 0;
  constructor(private ctl: Controls, act: (a: Action) => void) {
    const stick = h('div.t-stick', this.knob), t = ctl.touch;
    const btn = (label: string, key: 'spin' | 'roll' | 'flip' | 'pop' | 'stall', cls = '') => { const b = h<'button'>('button' + cls, label); const set = (on: boolean) => (e: Event) => { e.preventDefault(); t[key] = on; b.classList.toggle('on', on); ctl.lastDevice = 'touch'; }; b.addEventListener('pointerdown', set(true)); b.addEventListener('pointerup', set(false)); b.addEventListener('pointercancel', set(false)); b.addEventListener('pointerleave', set(false)); return b; };
    this.el.append(stick, h('div.t-btns', btn('Spin', 'spin'), btn('Roll', 'roll'), btn('Flip', 'flip'), btn('Stall', 'stall'), btn('Pop', 'pop'), h<'button'>('button', { onpointerdown: (e: Event) => { e.preventDefault(); act('kickout'); } }, 'Exit')), h<'button'>('button.t-pause', { onpointerdown: (e: Event) => { e.preventDefault(); act('pause'); } }, 'II'));
    stick.addEventListener('pointerdown', e => { if (this.id >= 0) return; this.id = e.pointerId; stick.setPointerCapture(e.pointerId); this.ox = e.clientX; this.oy = e.clientY; const r = stick.getBoundingClientRect(); this.knob.style.display = 'block'; this.knob.style.left = e.clientX - r.left + 'px'; this.knob.style.top = e.clientY - r.top + 'px'; t.on = true; t.sx = t.sy = 0; ctl.lastDevice = 'touch'; });
    stick.addEventListener('pointermove', e => { if (e.pointerId !== this.id) return; const R = 52; let dx = (e.clientX - this.ox) / R, dy = (e.clientY - this.oy) / R; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; } t.sx = dx; t.sy = -dy; (this.knob.firstChild as HTMLElement).style.transform = `translate(${dx * R}px,${dy * R}px)`; });
    const end = (e: PointerEvent) => { if (e.pointerId !== this.id) return; this.id = -1; t.on = false; t.sx = t.sy = 0; this.knob.style.display = 'none'; (this.knob.firstChild as HTMLElement).style.transform = ''; };
    stick.addEventListener('pointerup', end); stick.addEventListener('pointercancel', end);
  }
  show(on: boolean) { this.el.classList.remove('walk'); this.el.classList.toggle('on', on && matchMedia('(pointer: coarse)').matches); }
  /** Stick only, for walking on the beach. */ walk(on: boolean) { const t = on && matchMedia('(pointer: coarse)').matches; this.el.classList.toggle('on', t); this.el.classList.toggle('walk', t); }
}
