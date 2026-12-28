// Shared parts for the career screens: the page frame, tabs, sliders, money, toasts and wording helpers.
import { h, hex, money } from './dom';
import type { App } from '../app';
import { keyName } from '../input';
import { SPOTS, type Spot } from '../sim/spots';
import type { Buy } from '../sim/career';

export type Kid = Node | string | number | null | undefined | false | Kid[];
export type Back = () => void;
export const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export const cap1 = (s: string) => s[0].toUpperCase() + s.slice(1);
export const plural = (n: number, one: string, many = one + 's') => `${n} ${n === 1 ? one : many}`;
export const metres = (m: number) => `${m.toFixed(1)}\u00a0m (${Math.round(m * 3.281)}\u00a0ft)`;
export const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const KIND: Record<string, string> = { beach: 'Beach break', wedge: 'Wedge', shore: 'Shorebreak', reef: 'Reef break', slab: 'Slab', point: 'Point break' };
export const WATER: Record<Spot['water'], string> = { cold: 'Cold', cool: 'Cool', warm: 'Warm' };
const LAND: Record<string, [string, string]> = { US: ['USA', 'United States'], ES: ['ESP', 'Spain'], PF: ['TAH', 'Tahiti'], BR: ['BRA', 'Brazil'], ZA: ['RSA', 'South Africa'], AU: ['AUS', 'Australia'], CL: ['CHI', 'Chile'], PT: ['POR', 'Portugal'], RE: ['REU', 'Réunion'], JP: ['JPN', 'Japan'], IE: ['IRL', 'Ireland'], NZ: ['NZL', 'New Zealand'], FR: ['FRA', 'France'], PE: ['PER', 'Peru'], GB: ['GBR', 'Great Britain'], IT: ['ITA', 'Italy'] };
export const landCode = (c: string) => LAND[c]?.[0] ?? '';
export const landName = (c: string) => LAND[c]?.[1] ?? '';

// ----- controls
export const btn = (label: Kid, cls: string, onclick: () => void, attrs: Record<string, any> = {}) => h<'button'>('button.btn' + cls, { type: 'button', onclick, ...attrs }, label);
export const pips = (n: number, max: number, label = '') => h('span.pips', { role: 'img', 'aria-label': `${label ? label + ': ' : ''}${n} of ${max}` }, Array.from({ length: max }, (_, i) => h('i' + (i < n ? '.on' : ''))));
export const chips = (list: string[]) => h('div.chips', list.map(t => h('span', cap1(t))));
/** On a touch device the on-screen buttons are named after the moves, so there is no key to show. */
export function buttonName(app: App, b: 'spin' | 'roll' | 'flip' | 'pop' | 'stall') { return app.ctl.lastDevice === 'touch' || (app.ctl.lastDevice !== 'pad' && matchMedia('(pointer: coarse)').matches) ? null : app.ctl.lastDevice === 'pad' ? app.ctl.label(b) : keyName(app.ctl.keys[b][0]); }
/** Instructions with the current device's button after each button word: "Press Roll [K] in the air." */
export function howTo(app: App, text: string): Kid[] {
  return text.split(/\b(Spins?|Rolls?|Flips?|Stall)\b/).map((p, i) => { if (i % 2 === 0) return p; const k = buttonName(app, p.toLowerCase().replace(/s$/, '') as 'spin'); return k ? [p + ' ', h('kbd', k)] : h('b', p); });
}
/** A 0..1 slider for mouse, touch, arrow keys and gamepad (see nav in screens.ts). */
export function slider(key: string, label: string, value: number, set: (v: number) => void) {
  let v = value; const fill = h('i'), num = h('b'), el = h('div.slider', { role: 'slider', tabindex: 0, 'data-k': key, 'data-slider': 1, 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('span', fill));
  const draw = () => { fill.style.width = v * 100 + '%'; num.textContent = String(Math.round(v * 100)); el.setAttribute('aria-valuenow', num.textContent); }, put = (x: number) => { const n = Math.round(Math.min(1, Math.max(0, x)) * 20) / 20; if (n === v) return; v = n; draw(); set(v); };
  el.addEventListener('step', e => put(v + (e as CustomEvent<number>).detail));
  const at = (e: PointerEvent) => { const r = el.getBoundingClientRect(); put((e.clientX - r.left) / r.width); };
  el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); at(e); }); el.addEventListener('pointermove', e => { if (el.hasPointerCapture(e.pointerId)) at(e); });
  draw(); return h('div.field', h('label', label), el, num);
}
export function choice<T>(key: string, label: string, items: { v: T; name: string }[], cur: T, set: (v: T) => void) {
  const row = h('div.seg', { role: 'group', 'aria-label': label }); items.forEach((it, i) => row.append(h<'button'>('button', { type: 'button', 'data-k': key + i, 'aria-pressed': String(it.v === cur), onclick: () => { [...row.children].forEach((c, j) => c.setAttribute('aria-pressed', String(i === j))); set(it.v); } }, it.name)));
  return h('div.field', h('label', label), row);
}

// ----- money
let shownCash: number | null = null;
export function tween(el: HTMLElement, from: number, to: number, fmt: (n: number) => string, ms = 700) {
  if (from === to || calm()) { el.textContent = fmt(to); return; } const t0 = performance.now(), run = ++tweenId; el.dataset.tw = String(run); el.textContent = fmt(from);
  const f = (now: number) => { if (el.dataset.tw !== String(run)) return; const k = Math.min(1, Math.max(0, (now - t0) / ms)), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(from + (to - from) * e); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
}
let tweenId = 0;
/** The player's cash. Counts up or down from whatever was last on screen. */
export function cashChip(app: App) {
  const b = h('b'), el = h('span.cash', { 'aria-label': 'Cash' }, b), draw = () => { const c = app.career?.cash ?? 0, was = shownCash ?? c; shownCash = c; el.classList.remove('down', 'up'); if (was !== c) { void el.offsetWidth; el.classList.add(c < was ? 'down' : 'up'); } tween(b, was, c, money); };
  draw(); return { el, draw };
}
export const forgetCash = () => { shownCash = null; };
let toastEl: HTMLElement | null = null, toastT = 0;
export function toast(app: App, text: string, kind: 'good' | 'bad' = 'good') { toastEl?.remove(); clearTimeout(toastT); toastEl = h('div.toast.' + kind, { role: 'status' }, text); app.ui.append(toastEl); toastT = window.setTimeout(() => toastEl?.remove(), 2800); }
export const clearToast = () => toastEl?.remove();
/** Outcome of a purchase: sound, message, save, redraw. */
export function settle(app: App, r: Buy, done: string, p: Page, good: 'buy' | 'learn' | 'select' = 'buy') { if (r.ok) { app.sfx(good); app.saveGame(); toast(app, done); p.refresh(); } else { app.sfx('deny'); toast(app, r.why ?? 'You cannot do that yet.', 'bad'); } }

// ----- the page frame used by every place
export interface Page { el: HTMLElement; refresh(): void }
export interface PageOpts { name: string; title: string; sub?: string; back: Back; backLabel?: string; cash?: boolean; tabs?: { id: string; name: string; badge?: boolean }[]; tab?: string; body: (tab: string, p: Page) => Kid; foot?: (tab: string) => Kid }
export function page(app: App, o: PageOpts): Page {
  clearToast();  let tab = o.tab ?? o.tabs?.[0].id ?? ''; const chip = o.cash === false || !app.career ? null : cashChip(app), body = h('div.sheet-body', { 'data-scroll': 1 }), foot = h('footer.sheet-foot'), bar = h('div.tabs', { role: 'tablist' });
  const back = btn(o.backLabel ?? 'Back', '.ghost.small', o.back, { 'data-back': 1, 'data-k': 'back' });
  const el = h('div.screen.scrim', h('section.sheet' + (o.tabs ? '.tabbed' : ''), h('header.sheet-head', back, h('div.grow', h('h2', o.title), o.sub ? h('p', o.sub) : null), chip?.el), o.tabs ? bar : null, body, foot));
  const fill = () => {
    body.replaceChildren(h('div.sheet-in', o.body(tab, p))); const f = o.foot?.(tab); foot.replaceChildren(); if (f) foot.append(...(Array.isArray(f) ? f : [f]).filter(Boolean) as Node[]);
    if (o.tabs) bar.replaceChildren(...o.tabs.map(t => h<'button'>('button', { type: 'button', role: 'tab', 'data-k': 'tab-' + t.id, 'data-sfx': 'tab', 'aria-selected': String(t.id === tab), onclick: () => { if (tab === t.id) return; tab = t.id; body.scrollTop = 0; p.refresh(); body.scrollTop = 0; } }, t.name)));
  };
  const p: Page = { el, refresh() { const k = (document.activeElement as HTMLElement | null)?.dataset?.k, y = body.scrollTop; fill(); chip?.draw(); body.scrollTop = y; const at = k && el.querySelector<HTMLElement>(`[data-k="${k}"]`); (at || back).focus({ preventScroll: true }); } };
  fill(); if (!el.querySelector('[autofocus]')) back.setAttribute('autofocus', ''); app.show(o.name, el); return p;
}
/** A yes/no question on its own screen. Escape means no. */
export function ask(app: App, o: { title: string; text: string; yes: string; no?: string; danger?: boolean; onYes: () => void; onNo: () => void }) {
  app.show('ask', h('div.screen.scrim', h('div.card.stack.askbox', { role: 'alertdialog', 'aria-label': o.title }, h('h2', o.title), h('p', o.text), h('div.row.end', btn(o.no ?? 'Cancel', '.ghost', o.onNo, { 'data-back': 1, autofocus: true }), btn(o.yes, o.danger ? '.danger' : '.go', o.onYes)))));
}

// ----- the scene behind the menus
let sceneKey = '';
/** Shows a bot riding `spot` behind the current screen, in the player's colours. Does nothing if that is already running. */
export function scene(app: App, spot: Spot = SPOTS[0]) { const look = app.career?.riderLook(), key = spot.id + JSON.stringify(look ?? 0); if (!app.hubOn && !app.opts && app.bot && app.view?.spot.id === spot.id && key === sceneKey) return; sceneKey = key; app.demo(spot, look); }
export const swatch = (key: string, colours: number[], name: string, on: boolean, pick: () => void) => h<'button'>('button.swatch', { type: 'button', 'data-k': key, 'aria-pressed': String(on), 'aria-label': name, title: name, onclick: pick }, colours.map(c => h('i', { style: { background: hex(c) } })));
