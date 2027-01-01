// Keyboard, gamepad and touch, folded into one ride Input plus a few one-shot actions.
import type { Input } from './sim/ride';
export type Action = 'pause' | 'kickout' | 'restart' | 'confirm' | 'back' | 'up' | 'down' | 'left' | 'right' | 'use' | 'camera';
type Bind = 'up' | 'down' | 'left' | 'right' | 'spin' | 'roll' | 'flip' | 'pop' | 'stall' | 'kickout' | 'pause' | 'restart' | 'use' | 'camera';
export const DEFAULT_KEYS: Record<Bind, string[]> = {
  up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'],
  spin: ['KeyJ', 'KeyZ'], roll: ['KeyK', 'KeyX'], flip: ['KeyL', 'KeyC'], pop: ['Space'], stall: ['ShiftLeft', 'ShiftRight'],
  kickout: ['KeyQ', 'Backspace'], pause: ['Escape', 'KeyP'], restart: ['KeyR'], use: ['KeyE'], camera: ['KeyV'],
};
export const keyName = (c: string) => c.replace(/^Key/, '').replace(/^Arrow/, '').replace('ShiftLeft', 'Shift').replace('ShiftRight', 'Shift').replace('Escape', 'Esc').replace('Backspace', 'Bksp');
export class Controls {
  keys: Record<Bind, string[]> = structuredClone(DEFAULT_KEYS);
  private down = new Set<string>(); private pad: Record<string, boolean> = {}; private padAxes = [0, 0]; private padPrev: Record<string, boolean> = {};
  /** Touch state, written by the touch layer. */ touch = { sx: 0, sy: 0, spin: false, roll: false, flip: false, pop: false, stall: false, on: false };
  onAction: (a: Action) => void = () => {}; lastDevice: 'keys' | 'pad' | 'touch' = 'keys'; enabled = true;
  constructor() {
    addEventListener('keydown', e => {
      if (e.repeat) { if (this.isBound(e.code)) e.preventDefault(); return; } if (e.metaKey || e.ctrlKey || e.altKey) return; const tg = e.target as HTMLElement; if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA')) return;
      this.down.add(e.code); this.lastDevice = 'keys'; const onBtn = document.activeElement?.tagName === 'BUTTON' && (e.code === 'Enter' || e.code === 'Space'); const enter = e.code === 'Enter' || e.code === 'Space'; if ((this.isBound(e.code) || enter) && !onBtn) e.preventDefault(); // or the press would also click whatever a new screen focuses
      const k = this.keys; if (k.pause.includes(e.code)) this.onAction('pause'); if (k.kickout.includes(e.code)) this.onAction('kickout'); if (k.restart.includes(e.code)) this.onAction('restart');
      if (e.code === 'Enter' || e.code === 'Space') this.onAction('confirm'); if (e.code === 'Escape' || e.code === 'Backspace') this.onAction('back'); if (k.use.includes(e.code)) this.onAction('use'); if (k.camera.includes(e.code)) this.onAction('camera');
      if (k.up.includes(e.code)) this.onAction('up'); if (k.down.includes(e.code)) this.onAction('down'); if (k.left.includes(e.code)) this.onAction('left'); if (k.right.includes(e.code)) this.onAction('right');
    });
    addEventListener('keyup', e => this.down.delete(e.code)); addEventListener('blur', () => this.down.clear());
  }
  private isBound(code: string) { for (const k in this.keys) if (this.keys[k as Bind].includes(code)) return true; return false; }
  private held(b: Bind) { for (const c of this.keys[b]) if (this.down.has(c)) return true; return false; }
  /** Poll the gamepad; fires menu actions on fresh presses. */
  poll() {
    const gp = (navigator.getGamepads?.() ?? []).find(g => g && g.connected && g.mapping === 'standard') ?? null; const p: Record<string, boolean> = {};
    if (gp) { const B = (i: number) => !!gp.buttons[i]?.pressed || (gp.buttons[i]?.value ?? 0) > 0.4; const ax = gp.axes[0] ?? 0, ay = gp.axes[1] ?? 0, dz = 0.22; let sx = Math.abs(ax) > dz ? ax : 0, sy = Math.abs(ay) > dz ? -ay : 0; if (B(14)) sx = -1; if (B(15)) sx = 1; if (B(12)) sy = 1; if (B(13)) sy = -1; this.padAxes = [sx, sy];
      p.pop = B(0); p.roll = B(1); p.spin = B(2); p.flip = B(3); p.stall = B(6) || B(7) || B(4) || B(5); p.pause = B(9); p.kickout = B(8); p.camera = B(11); p.up = sy > 0.6; p.down = sy < -0.6; p.left = sx < -0.6; p.right = sx > 0.6;
      if (Object.values(p).some(Boolean)) this.lastDevice = 'pad';
      const fire = (k: string, a: Action) => { if (p[k] && !this.padPrev[k]) this.onAction(a); }; fire('pause', 'pause'); fire('kickout', 'kickout'); fire('camera', 'camera'); fire('pop', 'confirm'); fire('pop', 'use'); fire('roll', 'back'); fire('up', 'up'); fire('down', 'down'); fire('left', 'left'); fire('right', 'right'); fire('flip', 'restart');
    } else this.padAxes = [0, 0];
    this.pad = p; this.padPrev = p;
  }
  /** Jog button on the beach. */ running() { return this.held('stall') || !!this.pad.stall; }
  /** Stick as the player sees it on screen (x right, y up). */
  stick(): [number, number] {
    let sx = (this.held('right') ? 1 : 0) - (this.held('left') ? 1 : 0), sy = (this.held('up') ? 1 : 0) - (this.held('down') ? 1 : 0);
    if (!sx && !sy) { sx = this.padAxes[0]; sy = this.padAxes[1]; } if (!sx && !sy && this.touch.on) { sx = this.touch.sx; sy = this.touch.sy; }
    const m = Math.hypot(sx, sy); if (m > 1) { sx /= m; sy /= m; } return [sx, sy];
  }
  /** Fill a ride input. dir mirrors left/right for waves that peel the other way. */
  /** Ignore trick buttons until every one is released: the press that closed a menu must not reach the ride. */ hush() { this.quiet = true; }
  private quiet = false;
  read(out: Input, dir: number) {
    if (!this.enabled) { out.sx = out.sy = 0; out.spin = out.roll = out.flip = out.pop = out.stall = false; return out; }
    const [sx, sy] = this.stick(), t = this.touch, p = this.pad; out.sx = sx * dir; out.sy = sy;
    out.spin = this.held('spin') || !!p.spin || t.spin; out.roll = this.held('roll') || !!p.roll || t.roll; out.flip = this.held('flip') || !!p.flip || t.flip; out.pop = this.held('pop') || !!p.pop || t.pop; out.stall = this.held('stall') || !!p.stall || t.stall;
    if (this.quiet) { if (out.spin || out.roll || out.flip || out.pop) out.spin = out.roll = out.flip = out.pop = false; else this.quiet = false; }
    return out;
  }
  label(b: Bind) { return this.lastDevice === 'pad' ? ({ spin: 'X', roll: 'B', flip: 'Y', pop: 'A', stall: 'RT', kickout: 'Back', pause: 'Start' } as Record<string, string>)[b] ?? b : keyName(this.keys[b][0]); }
}
