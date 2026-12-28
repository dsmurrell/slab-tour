// The set pieces you walk up to. Each is built around its own origin with its front facing local +Z.
import * as THREE from 'three';
import { Kit, boardShells, rng, type V3 } from './kit';
import { Signs, SIGN } from './signs';
import { ground, SHORE, type Blot, type Pal } from './shore';
import { TAU } from '../../sim/math';

export interface Box { x: number; z: number; hw: number; hd: number; c: number; s: number; }
export interface Site { x: number; z: number; ry: number; /** where you stand */ sx: number; sz: number; /** label height */ top: number; lx: number; lz: number; }
const site = (x: number, z: number, ry: number, dist: number, top: number, side = 0): Site => ({ x, z, ry, sx: x + Math.sin(ry) * dist + Math.cos(ry) * side, sz: z + Math.cos(ry) * dist - Math.sin(ry) * side, top, lx: x, lz: z });
export const SITES = {
  shop: site(-8.8, -2.4, 0.2, 3.5, 4.5), shaper: site(15.6, 2.6, -0.32, 3.6, 4.1), coach: site(-1.4, -7.8, 0.05, 3.3, 5.0), contest: site(10.4, -5.0, -0.12, 2.6, 4.9),
  water: { x: 3.7, z: SHORE + 0.9, ry: 0, sx: 2.4, sz: SHORE + 0.9, top: 3.9, lx: 3.7, lz: SHORE + 0.9 } as Site, van: site(-15.4, 4.2, 0.3, 2.7, 3.3), board: site(4.3, -1.3, 0, 1.75, 2.9) };
const RED = 0xe2452f, CREAM = 0xfff0d2, TEAL = 0x17a09a, NAVY = 0x1c3560, WOOD = 0xa9794c, DARKWOOD = 0x6f4a2e, PALE = 0xd9b98a, WHITE = 0xf6f3ea, YELLOW = 0xffc533, STEEL = 0x9aa5ad;
const DECKS = [0xffd23f, 0x2fb7d8, 0xff6a4d, 0x7ac74f, 0xf59ac0, 0xf4f1e6, 0x8a6fd1, 0xff9d2e];

const _q = new THREE.Quaternion(), UPRIGHT = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)));
export function buildPlaces(k: Kit, signs: Signs, pal: Pal, boxes: Box[], blots: Blot[], path: number[]) {
  const block = (s: Site, lx: number, lz: number, hw: number, hd: number, shade = 1.5) => { const c = Math.cos(s.ry), n = Math.sin(s.ry), x = s.x + lx * c + lz * n, z = s.z - lx * n + lz * c; boxes.push({ x, z, hw, hd, c, s: n }); const step = Math.max(0.7, Math.min(hw, hd)); for (let u = -hw + step / 2; u <= hw - step / 2 + 0.01; u += step) blots.push({ x: x + u * c, z: z - u * n, r: step + shade, k: 0.24 }); };
  const at = (s: Site) => k.push(s.x, ground(s.x, s.z, pal.rise), s.z, s.ry);
  /** A bodyboard as a prop: rails, deck, slick. */
  const board = (x: number, y: number, z: number, r: V3, i: number, s = 1) => { const b = boardShells(i % 3 === 0 ? 'bat' : 'crescent', 1.06, 3), m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r, 'YXZ')), new THREE.Vector3(s, s, s)), d = DECKS[i % DECKS.length]; k.add(b.rail, DECKS[(i * 3 + 2) % DECKS.length], m); k.add(b.deck, d, m); k.add(b.slick, i % 2 ? 0x1d2430 : 0xf4f1e6, m); };
  /** Upright board leaning back, deck to local +Z. */
  const stand = (x: number, y: number, z: number, lean: number, yaw: number, i: number, s = 1, roll = 0) => { _q.setFromEuler(new THREE.Euler(-lean, yaw, roll, 'YXZ')).multiply(UPRIGHT); const e = new THREE.Euler().setFromQuaternion(_q, 'YXZ'); board(x, y, z, [e.x, e.y, e.z], i, s); };
  const planks = (w: number, h: number, x: number, y: number, z: number, ry: number, c: number, n: number, vert = false, t = 0.07) => { for (let i = 0; i < n; i++) { const u = (i + 0.5) / n - 0.5; if (vert) k.box(w / n - 0.015, h, t, x + Math.cos(ry) * u * w, y, z - Math.sin(ry) * u * w, c, [0, ry, 0], 0.16); else k.box(w, h / n - 0.012, t, x, y + u * h, z, c, [0, ry, 0], 0.14); } };
  const feather = (x: number, z: number, h: number, c: number, c2: number, w = 0.62) => { // a sail-shaped event flag
    k.rod([x, -0.2, z], [x, h, z], 0.03, 0x3a4048); const n = 9; for (let i = 0; i < n; i++) { const y0 = 0.8 + (h - 0.8) * (i / n), y1 = 0.8 + (h - 0.8) * ((i + 1) / n), f = (y: number) => w * Math.min(1, Math.sqrt(Math.max(0, (h - y) / (h * 0.3)))) * (0.86 + 0.14 * Math.sin(y)), a = f(y0), b = f(y1); k.tris([x, y0, z, x + a, y0, z, x + b, y1, z, x, y0, z, x + b, y1, z, x, y1, z], i > 5 || i < 1 ? c2 : c, X => [0, X - x], 0.03); } };
  const bunting = (a: V3, b: V3, n: number) => { const P = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * 0.45, a[2] + (b[2] - a[2]) * t]; const cs = [RED, YELLOW, TEAL, WHITE]; for (let i = 0; i < n; i++) { const p = P(i / n), q = P((i + 1) / n); k.rod(p, q, 0.012, 0xf2eee0, 3); const u = P((i + 0.2) / n), v = P((i + 0.8) / n), m = P((i + 0.5) / n); k.tris([...u, m[0], m[1] - 0.34, m[2], ...v], cs[i % 4], (_x, y) => [0, Math.max(0, m[1] - y) * 1.6]); } };

  // --- surf shop: turquoise weatherboard, coral striped awning, boards out front
  { const s = SITES.shop; at(s); const W = 5.6, D = 3.2, hz = D / 2;
    k.box(W + 0.7, 0.34, D + 1.5, 0, -0.02, 0.45, PALE); for (let i = 0; i < 11; i++) k.box((W + 0.7) / 11 - 0.03, 0.05, 1.5, -(W + 0.7) / 2 + (i + 0.5) * (W + 0.7) / 11, 0.17, hz + 0.45, WOOD, undefined, 0.2);
    k.box(W - 0.1, 2.6, 0.1, 0, 1.45, -hz + 0.1, 0xffe2a6); for (const sd of [-1, 1]) planks(D, 2.7, sd * (W / 2), 1.5, 0, Math.PI / 2, 0x2bb3ad, 9);
    planks(1.05, 2.7, -W / 2 + 0.52, 1.5, hz, 0, 0x2bb3ad, 9); planks(1.5, 2.7, W / 2 - 0.75, 1.5, hz, 0, 0x2bb3ad, 9); planks(W - 2.55, 0.8, -0.22, 0.55, hz, 0, 0x2bb3ad, 3); planks(W, 0.45, 0, 2.65, hz, 0, 0x2bb3ad, 2);
    k.box(W - 2.4, 0.09, 0.62, -0.22, 0.98, hz + 0.2, CREAM); k.box(0.9, 2.05, 0.09, W / 2 - 0.78, 1.2, hz + 0.05, RED); k.box(0.62, 0.7, 0.1, W / 2 - 0.78, 1.65, hz + 0.07, 0xbfe6ea); k.ball(0.05, W / 2 - 1.12, 1.15, hz + 0.13, YELLOW);
    // lit stock on the back wall, seen over the counter
    k.box(W - 0.6, 0.05, 0.4, 0, 1.25, -hz + 0.35, WOOD); for (let i = 0; i < 5; i++) stand(-1.75 + i * 0.68, 1.82, -hz + 0.36, 0.1, 0, i + 1, 0.95);
    // roof: low gable, plus the big sign standing on it
    k.prism([[-hz - 0.55, 0], [0, 0.95], [hz + 0.55, 0], [hz + 0.55, 0.12], [0, 1.09], [-hz - 0.55, 0.12]], W + 0.7, 0, 2.8, 0, 0xf2e2bd, [0, -Math.PI / 2, 0]); for (const sd of [-1, 1]) k.prism([[-hz, 0], [0, 0.86], [hz, 0]], 0.08, sd * W / 2, 2.82, 0, 0x2bb3ad, [0, Math.PI / 2, 0]);
    k.box(4.3, 0.86, 0.1, 0, 3.7, hz + 0.25, DARKWOOD); signs.quad(k.world(0, 3.7, hz + 0.31), 4.15, 0.77, SIGN.shop); for (const sd of [-1.7, 1.7]) k.rod([sd, 2.9, hz - 0.1], [sd, 3.8, hz + 0.2], 0.045, DARKWOOD);
    const aw = 3.6, ns = 9; for (let i = 0; i < ns; i++) { const x0 = -0.22 - aw / 2 + i * aw / ns, x1 = x0 + aw / ns, c = i % 2 ? WHITE : RED; k.tris([x0, 2.62, hz + 0.06, x0, 2.12, hz + 1.25, x1, 2.12, hz + 1.25, x0, 2.62, hz + 0.06, x1, 2.12, hz + 1.25, x1, 2.62, hz + 0.06], c, undefined, 0.02); k.tris([x0, 2.12, hz + 1.25, (x0 + x1) / 2, 1.86, hz + 1.27, x1, 2.12, hz + 1.25], c, (_x, y) => [0, (2.12 - y) * 1.2], 0.02); }
    signs.quad(k.world(-0.22, 0.62, hz + 0.05), 1.9, 0.35, SIGN.cold);
    // rack of boards beside the counter
    k.rod([W / 2 + 0.55, 0.35, hz + 1.35], [W / 2 + 2.6, 0.35, hz + 0.75], 0.04, DARKWOOD); k.rod([W / 2 + 0.55, 0.95, hz + 1.1], [W / 2 + 2.6, 0.95, hz + 0.5], 0.04, DARKWOOD); for (const u of [0, 1]) { const x = W / 2 + 0.55 + u * 2.05, z = hz + 1.25 - u * 0.6; k.rod([x, -0.2, z + 0.2], [x, 1.05, z - 0.18], 0.045, DARKWOOD); k.rod([x, -0.2, z - 0.55], [x, 1.05, z - 0.18], 0.045, DARKWOOD); }
    for (let i = 0; i < 4; i++) stand(W / 2 + 0.72 + i * 0.57, 0.74, hz + 1.2 - i * 0.167, 0.34, 0.285, i * 2 + (i > 1 ? 1 : 0));
    // two long surfboards leaned on the wall, and a wax crate
    for (const [i, x] of [[0, -W / 2 - 0.42], [1, -W / 2 - 0.98]] as const) k.add(new THREE.SphereGeometry(1, 10, 8), i ? YELLOW : 0xf7f3e8, new THREE.Matrix4().compose(new THREE.Vector3(x, 1.12, hz - 0.1 - i * 0.12), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.2, 0.15, 0.06 - i * 0.12)), new THREE.Vector3(0.27, 1.25, 0.045)));
    k.box(0.62, 0.42, 0.45, -W / 2 + 0.4, 0.4, hz + 0.9, WOOD, [0, 0.2, 0]); k.box(0.5, 0.06, 0.34, -W / 2 + 0.4, 0.62, hz + 0.9, 0xf59ac0, [0, 0.2, 0]);
    k.pop(); block(s, 0, -0.35, W / 2 + 0.4, hz + 0.5); block(s, W / 2 + 1.6, 1.9, 1.1, 0.45, 0.6); }

  // --- shaper's shed: open front, tin roof, a blank on the trestles
  { const s = SITES.shaper; at(s); const W = 5, D = 3.2, hz = D / 2, BARN = 0x9c3b2c;
    k.box(W + 0.2, 0.3, D + 0.3, 0, -0.06, 0, 0xb9b3a6); planks(W, 2.5, 0, 1.32, -hz, 0, 0xeee6d4, 12, true); for (const sd of [-1, 1]) planks(D, 2.5, sd * W / 2, 1.32, 0, Math.PI / 2, BARN, 8, true);
    for (const x of [-W / 2, W / 2]) k.box(0.18, 2.75, 0.18, x, 1.3, hz, DARKWOOD); k.box(W + 0.3, 0.2, 0.16, 0, 2.62, hz, DARKWOOD);
    // corrugated skillion roof, high at the front
    for (let i = 0; i < 17; i++) k.box((W + 0.8) / 17, 0.05 + (i % 2) * 0.05, D + 1.3, -(W + 0.8) / 2 + (i + 0.5) * (W + 0.8) / 17, 2.78, 0.15, i % 2 ? 0x8fa3ad : 0x7a8f9b, [-0.11, 0, 0], 0.05);
    k.box(2.7, 0.76, 0.09, -0.7, 3.32, hz + 0.72, 0x20262e, [0, 0, 0.025]); signs.quad(k.world(-0.7, 3.32, hz + 0.775, [0, 0, 0.025]), 2.55, 0.67, SIGN.shaper); for (const x of [-1.7, 0.3]) k.rod([x, 2.75, hz + 0.4], [x, 3.5, hz + 0.66], 0.035, DARKWOOD);
    // trestles and a white blank, half marked up, with foam dust under it
    for (const x of [-0.75, 0.55]) { for (const q of [-1, 1]) k.rod([x + q * 0.18, -0.1, hz + 0.05 + q * 0.32], [x, 1.0, hz + 0.05], 0.035, WOOD); k.box(0.12, 0.09, 0.8, x, 1.0, hz + 0.05, WOOD); }
    { const b = boardShells('crescent', 1.3, 4), m = new THREE.Matrix4().compose(new THREE.Vector3(-0.1, 1.11, hz + 0.05), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.22, 0, 0)), new THREE.Vector3(1.55, 1.8, 1.55)); k.add(b.rail, 0xfdfcf6, m); k.add(b.deck, 0xffffff, m); b.slick.dispose(); k.box(1.7, 0.012, 0.025, -0.1, 1.215, hz + 0.06, 0x2a7fb8, [0.22, 0, 0]); }
    k.cyl(0.95, 1.15, 0.05, -0.1, 0.1, hz + 0.05, 0xfbfaf4, undefined, 12);
    // templates, tools and foam sheets inside
    for (let i = 0; i < 4; i++) stand(-1.85 + i * 0.68, 1.6, -hz + 0.14, 0, 0, [5, 7, 1, 3][i], 0.88 + i * 0.04); for (let i = 0; i < 6; i++) k.box(1.0, 0.09, 0.62, 1.7, 0.14 + i * 0.1, -hz + 0.6, [0xf59ac0, 0x2fb7d8, 0xf4f1e6, 0x7ac74f, 0xffd23f, 0xff6a4d][i], [0, i * 0.04, 0]);
    k.cyl(0.2, 0.3, 0.16, -0.1, 2.35, 0.4, YELLOW, undefined, 10); k.rod([-0.1, 2.4, 0.4], [-0.1, 2.7, 0.4], 0.012, 0x222222);
    // offcut bin and a stack of cut boards outside
    k.cyl(0.32, 0.28, 0.75, W / 2 + 0.6, 0.35, hz - 0.2, 0x3f6fb5, undefined, 10); for (let i = 0; i < 4; i++) k.box(0.1, 0.6 + i * 0.09, 0.07, W / 2 + 0.5 + i * 0.07, 0.75, hz - 0.25 + (i % 2) * 0.12, 0xfbfaf4, [0.12 * (i - 1), 0, 0.16 * (i - 1.5)]);
    k.pop(); block(s, 0, -0.15, W / 2 + 0.25, hz + 0.45); block(s, W / 2 + 0.6, hz - 0.2, 0.3, 0.3, 0.4); }

  // --- coach: lifeguard-style tower in yellow and white
  { const s = SITES.coach; at(s); const P = 1.75; for (const x of [-1, 1]) for (const z of [-1, 1]) k.rod([x * 1.3, -0.4, z * 1.15], [x * 0.95, P, z * 0.9], 0.075, WHITE, 6); for (const z of [-1, 1]) k.rod([-1.22, 0.2, z * 1.1], [1.0, P - 0.1, z * 0.92], 0.04, WHITE); for (const x of [-1, 1]) k.rod([x * 1.22, 0.2, -1.1], [x * 1.0, P - 0.1, 0.92], 0.04, WHITE);
    k.box(2.9, 0.12, 2.7, 0, P, 0.1, PALE); for (const x of [-1.38, 1.38]) { k.rod([x, P + 0.75, -1.1], [x, P + 0.75, 1.4], 0.03, WHITE); for (const z of [-0.4, 0.5, 1.4]) k.rod([x, P, z], [x, P + 0.75, z], 0.03, WHITE); } for (const sd of [-1, 1]) { k.rod([sd * 1.38, P + 0.75, 1.4], [sd * 0.5, P + 0.75, 1.4], 0.03, WHITE); k.rod([sd * 0.5, P, 1.4], [sd * 0.5, P + 0.75, 1.4], 0.03, WHITE); }
    planks(2.1, 1.55, 0, P + 0.85, -1.0, 0, YELLOW, 5); for (const sd of [-1, 1]) planks(1.5, 1.55, sd * 1.05, P + 0.85, -0.25, Math.PI / 2, YELLOW, 5); planks(0.5, 1.55, -0.8, P + 0.85, 0.5, 0, YELLOW, 5); planks(0.5, 1.55, 0.8, P + 0.85, 0.5, 0, YELLOW, 5); k.box(1.3, 0.35, 0.08, 0, P + 1.45, 0.5, YELLOW); k.box(1.1, 0.5, 0.05, 0, P + 0.33, 0.46, 0xe8a91e);
    k.box(1.9, 1.4, 0.05, 0, P + 0.85, -0.9, 0x3b4654); k.prism([[-1.45, 0], [0, 0.6], [1.45, 0], [1.45, 0.1], [0, 0.72], [-1.45, 0.1]], 2.4, 0, P + 1.62, -0.2, RED);
    k.box(1.6, 0.68, 0.07, 0, P + 1.98, 1.08, WHITE); signs.quad(k.world(0, P + 1.98, 1.125), 1.5, 0.62, SIGN.coach);
    for (const sd of [-1, 1]) k.rod([sd * 0.36, -0.2, 2.3], [sd * 0.36, P + 0.1, 1.42], 0.045, WHITE); for (let i = 0; i < 6; i++) k.box(0.72, 0.06, 0.16, 0, 0.12 + i * 0.29, 2.15 - i * 0.133, WOOD);
    // rescue ring, rescue board, and the whiteboard the lesson is drawn on
    k.add(new THREE.TorusGeometry(0.27, 0.075, 6, 14), RED, new THREE.Matrix4().makeTranslation(-1.42, P + 0.42, 0.95).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2))); k.add(new THREE.SphereGeometry(1, 10, 8), RED, new THREE.Matrix4().compose(new THREE.Vector3(-1.55, 1.2, 0.9), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.1, 0, -0.22)), new THREE.Vector3(0.3, 1.4, 0.06)));
    k.box(1.1, 1.35, 0.05, 1.95, 1.0, 1.75, 0x5c6870, [-0.12, -0.25, 0]); signs.quad(k.world(1.95 - 0.01, 1.0, 1.75, [-0.12, -0.25, 0]).multiply(new THREE.Matrix4().makeTranslation(0, 0, 0.032)), 0.98, 1.24, SIGN.lesson); for (const u of [-0.45, 0.45]) k.rod([1.95 + u, -0.2, 1.85 + u * 0.25], [1.95 + u, 1.5, 1.68 + u * 0.25], 0.03, DARKWOOD); k.rod([1.95, -0.2, 1.0], [1.95, 1.4, 1.66], 0.03, DARKWOOD);
    k.rod([1.0, P + 1.7, -1.0], [1.0, P + 3.1, -1.0], 0.025, WHITE); k.tris([1.0, P + 3.05, -1, 1.0, P + 2.55, -1, 1.95, P + 2.8, -1], RED, x => [0, x - 1]);
    k.pop(); block(s, 0, 0.3, 1.45, 1.45); block(s, 0, 2, 0.45, 0.35, 0.3); block(s, 1.95, 1.7, 0.6, 0.3, 0.4); }

  // --- contest: judges' scaffold, inflatable arch, flags and bunting
  { const s = SITES.contest; at(s); // arch
    const R = 2.05, seg = 12; for (let i = 0; i < seg; i++) { const a0 = Math.PI * i / seg, a1 = Math.PI * (i + 1) / seg, q = (a: number): V3 => [Math.cos(a) * R, 1.45 + Math.sin(a) * 1.75, 0]; k.rod(q(a0), q(a1), 0.31, (i >> 1) % 2 ? WHITE : RED, 10); k.ball(0.31, ...q(a1), (i >> 1) % 2 ? WHITE : RED); } for (const x of [-R, R]) { k.cyl(0.31, 0.38, 1.7, x, 0.62, 0, NAVY, undefined, 10); k.cyl(0.5, 0.55, 0.16, x, -0.02, 0, 0x2a2f38, undefined, 10); }
    k.box(3.7, 0.56, 0.12, 0, 2.62, 0.3, NAVY); signs.quad(k.world(0, 2.62, 0.37), 3.62, 0.46, SIGN.tour); k.box(1.24, 0.42, 0.08, 0, 2.12, 0.3, RED); signs.quad(k.world(0, 2.12, 0.345), 1.2, 0.37, SIGN.start);
    // tower: pipes, two decks, blue tarp
    const X = 4.5, Z = -0.6, w = 1.35, d = 1.05, h1 = 1.9, h2 = 3.9; for (const x of [-w, w]) for (const z of [-d, d]) { k.rod([X + x, -0.3, Z + z], [X + x, h2, Z + z], 0.05, STEEL); k.cyl(0.14, 0.14, 0.06, X + x, 0.05, Z + z, 0x555c63); }
    for (const y of [0.5, h1, h1 + 0.85, h2]) { for (const z of [-d, d]) k.rod([X - w, y, Z + z], [X + w, y, Z + z], 0.035, STEEL); for (const x of [-w, w]) k.rod([X + x, y, Z - d], [X + x, y, Z + d], 0.035, STEEL); }
    for (const z of [-d, d]) { k.rod([X - w, 0.5, Z + z], [X + w, h1, Z + z], 0.03, STEEL); } for (const x of [-w, w]) { k.rod([X + x, 0.5, Z - d], [X + x, h1, Z + d], 0.03, STEEL); }
    k.box(2.9, 0.09, 2.3, X, h1 + 0.05, Z, WOOD); k.box(2.72, 0.78, 0.05, X, h1 + 0.46, Z + d + 0.05, 0x1f6fc2); k.box(0.05, 0.78, 2.1, X - w - 0.05, h1 + 0.46, Z, 0x1f6fc2); k.box(2.72, 0.16, 0.055, X, h1 + 0.5, Z + d + 0.052, WHITE); k.box(2.3, 0.07, 0.5, X, h1 + 0.9, Z - d + 0.35, PALE);
    k.prism([[-d - 0.4, 0], [0, 0.62], [d + 0.4, 0], [d + 0.4, 0.07], [0, 0.71], [-d - 0.4, 0.07]], 3.3, X, h2, Z, 0x2a86de, [0, -Math.PI / 2, 0]); for (let i = 0; i < 8; i++) k.box(0.4, 0.2, 0.03, X - 1.45 + i * 0.414, h2 - 0.06, Z + d + 0.4, i % 2 ? WHITE : 0x2a86de);
    for (let i = 0; i < 7; i++) k.rod([X + w + 0.12, 0.15 + i * 0.27, Z - 0.25], [X + w + 0.12, 0.15 + i * 0.27, Z + 0.25], 0.025, STEEL); k.box(0.55, 0.8, 0.5, X - 0.6, 0.4, Z + 0.4, 0x20262e); k.cyl(0.18, 0.18, 0.03, X - 0.6, 0.45, Z + 0.66, 0x59636c, [Math.PI / 2, 0, 0], 10);
    feather(-3.3, 0.9, 3.9, RED, YELLOW); feather(-4.2, 0.2, 3.5, NAVY, WHITE); feather(2.75, 1.7, 3.6, TEAL, WHITE);
    bunting([R + 0.1, 2.5, 0.05], [X - w, h2 - 0.3, Z + d], 7); bunting([-R - 0.1, 2.5, 0.05], [-3.3, 3.5, 0.9], 5);
    k.pop(); for (const x of [-R, R]) block(s, x, 0, 0.35, 0.35, 0.4); block(s, X, Z, w + 0.2, d + 0.1); }

  // --- the van: two-tone camper, roof rack, side awning
  { const s = SITES.van; at(s); const w = 1.75, side: [number, number][] = [[-2.15, 0.42], [2.1, 0.42], [2.22, 0.75], [2.16, 1.2], [1.78, 1.92], [1.5, 2.06], [-1.95, 2.06], [-2.13, 1.9], [-2.2, 1.15]], lower: [number, number][] = [[-2.17, 0.4], [2.12, 0.4], [2.25, 0.75], [2.19, 1.18], [-2.23, 1.18]];
    const body = (p: [number, number][], d: number, c: number) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(p.map(q => new THREE.Vector2(...q))), { depth: d - 0.16, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.08, bevelSegments: 2 }); g.translate(0, 0, -(d - 0.16) / 2); k.add(g, c); };
    body(side, w, CREAM); body(lower, w + 0.035, 0xef7a2f); k.box(4.5, 0.07, w + 0.13, 0, 1.17, 0, WHITE); for (const x of [-2.27, 2.29]) k.box(0.12, 0.17, w + 0.1, x, 0.52, 0, STEEL);
    for (const x of [-1.35, 1.38]) for (const z of [-w / 2 + 0.06, w / 2 - 0.02]) { k.cyl(0.36, 0.36, 0.24, x, 0.33, z, 0x23262b, [Math.PI / 2, 0, 0], 14); k.cyl(0.19, 0.19, 0.26, x, 0.33, z, 0xe8e4da, [Math.PI / 2, 0, 0], 10); }
    const gl = 0x31505e, f = w / 2 + 0.028; k.box(0.72, 0.52, 0.03, -1.52, 1.55, f, gl); k.box(0.66, 0.52, 0.03, 1.33, 1.55, f, gl); k.box(0.05, 0.55, w - 0.35, 1.99, 1.55, 0, gl, [0, 0, 0.48]); for (const z of [-0.55, 0.55]) k.cyl(0.13, 0.13, 0.08, 2.29, 0.85, z, 0xfff6d8, [0, 0, Math.PI / 2], 10);
    // sliding door open: warm interior, bunk and curtain
    k.box(1.62, 1.42, 0.03, -0.16, 1.2, f, 0x3a2a22); k.box(1.5, 0.36, 0.05, -0.16, 0.78, f + 0.01, 0xd8c39a); k.box(1.5, 0.16, 0.06, -0.16, 1.02, f + 0.015, TEAL); k.box(0.3, 1.34, 0.06, -0.8, 1.22, f + 0.02, 0xffd98a); k.box(0.24, 0.24, 0.07, 0.3, 1.18, f + 0.02, WHITE); k.box(0.5, 0.05, 0.3, -0.16, 0.4, f + 0.16, 0x8a8f94);
    // rack with boards strapped on
    for (const x of [-1.4, 0, 1.25]) { k.box(0.06, 0.05, w + 0.1, x, 2.24, 0, 0x2a2f35); for (const z of [-0.8, 0.8]) k.box(0.05, 0.2, 0.05, x, 2.16, z, 0x2a2f35); } board(-0.85, 2.34, -0.25, [0, 0.05, 0], 0, 1.15); board(-0.8, 2.42, -0.2, [0, -0.1, 0], 1, 1.1); board(0.65, 2.34, 0.28, [0, 0.08, 0], 6, 1.15); k.add(new THREE.SphereGeometry(1, 12, 6), 0xf7f3e8, new THREE.Matrix4().compose(new THREE.Vector3(0.3, 2.36, -0.45), new THREE.Quaternion(), new THREE.Vector3(1.5, 0.05, 0.27)));
    // awning on two poles, with a chair and an esky in its shade
    for (let i = 0; i < 7; i++) { const x0 = -1.35 + i * 0.36, c = i % 2 ? WHITE : TEAL; k.tris([x0, 2.05, f, x0, 1.92, f + 1.35, x0 + 0.36, 1.92, f + 1.35, x0, 2.05, f, x0 + 0.36, 1.92, f + 1.35, x0 + 0.36, 2.05, f], c, undefined, 0.02); } for (const x of [-1.33, 1.15]) k.rod([x, -0.2, f + 1.33], [x, 1.92, f + 1.33], 0.025, STEEL);
    k.box(0.6, 0.34, 0.38, -1.75, 0.18, f + 0.62, 0x2f77c9); k.box(0.63, 0.09, 0.41, -1.75, 0.39, f + 0.62, WHITE); k.box(0.5, 0.05, 0.48, 1.85, 0.42, f + 0.8, RED, [0.08, -0.4, 0]); k.box(0.5, 0.55, 0.05, 1.94, 0.68, f + 0.58, RED, [-0.25, -0.4, 0]); for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) k.rod([1.85 + a, -0.1, f + 0.8 + b], [1.85 + a, 0.42, f + 0.8 + b], 0.018, STEEL);
    k.pop(); block(s, 0, 0, 2.3, w / 2 + 0.12); block(s, -1.75, 1.5, 0.35, 0.25, 0.3); block(s, 1.85, 1.65, 0.3, 0.3, 0.3); }

  // --- rankings: roofed noticeboard
  { const s = SITES.board; at(s); for (const x of [-1.05, 1.05]) k.box(0.13, 2.4, 0.13, x, 1.0, 0, DARKWOOD); k.box(2.35, 1.6, 0.09, 0, 1.3, 0, WOOD); k.box(2.45, 0.09, 0.15, 0, 0.5, 0, DARKWOOD); k.box(2.45, 0.09, 0.15, 0, 2.1, 0, DARKWOOD); signs.quad(k.world(0, 1.3, 0.055), 2.06, 1.44, SIGN.ranks);
    k.prism([[-0.42, 0], [0, 0.32], [0.42, 0], [0.42, 0.07], [0, 0.4], [-0.42, 0.07]], 2.75, 0, 2.18, 0, 0x2f6f8f, [0, -Math.PI / 2, 0]); k.cyl(0.14, 0.17, 0.08, 0, 2.6, 0, NAVY, undefined, 10); k.cyl(0.035, 0.07, 0.14, 0, 2.7, 0, YELLOW, undefined, 8); k.cyl(0.2, 0.08, 0.26, 0, 2.88, 0, YELLOW, undefined, 12); for (const sd of [-1, 1]) k.add(new THREE.TorusGeometry(0.085, 0.022, 5, 10), YELLOW, new THREE.Matrix4().makeTranslation(sd * 0.2, 2.9, 0)); k.pop(); block(s, 0, 0, 1.25, 0.16, 0.8); }

  // --- paddle out: teal flag and a marker buoy at the water's edge
  { const s = SITES.water; k.push(s.x, ground(s.x, s.z, pal.rise), s.z); k.rod([0, -0.4, 0], [0, 3.35, 0], 0.045, WHITE, 6); k.ball(0.09, 0, 3.4, 0, YELLOW); const h0 = 1.05, h1 = 3.25, W = 0.95;
    for (let j = 0; j < 6; j++) { const y0 = h0 + (h1 - h0) * j / 6, y1 = h0 + (h1 - h0) * (j + 1) / 6; for (let i = 0; i < 4; i++) { const a = i / 4 * W, b = (i + 1) / 4 * W; k.tris([a, y0, 0, b, y0, 0, b, y1, 0, a, y0, 0, b, y1, 0, a, y1, 0], j === 0 || j === 5 ? YELLOW : TEAL, x => [0, x * 0.9], 0.02); } }
    k.cyl(0.32, 0.4, 0.18, 0, 0.02, 0, WHITE, undefined, 10); k.pop(); boxes.push({ x: s.x, z: s.z, hw: 0.3, hd: 0.3, c: 1, s: 0 }); blots.push({ x: s.x, z: s.z, r: 1, k: 0.3 }); }

  // --- boardwalk: a sandy plank path past every door, and a spur down to the water
  { const o = k.ao; k.ao = 0; for (const [run, pts] of [[0, [[-15.6, 8.9], [-12.6, 7.9], [-7.6, 3.9], [-2, 2.3], [3.3, 2.5], [8, 2.2], [10.6, 4.4], [12.2, 7.4], [14.4, 8.3]]], [1, [[0.7, 1.3], [0.9, -2], [1.0, -5.4], [2.1, -8.9]]]] as [number, [number, number][]][]) {
      const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1]))), n = Math.floor(c.getLength() / 0.31); for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n), d = c.getTangentAt(i / n); path.push(p.x, p.z); k.box(0.26, 0.09, (run ? 1.25 : 1.5) + (rng.next() - 0.5) * 0.14, p.x, ground(p.x, p.z, pal.rise) + 0.012 - rng.next() * 0.026, p.z, rng.next() > 0.5 ? 0xb99668 : 0xa58258, [(rng.next() - 0.5) * 0.03, Math.atan2(-d.z, d.x) + (rng.next() - 0.5) * 0.05, 0], 0.2); } } k.ao = o; }

  // --- things people leave on a beach
  const prop = (x: number, z: number, ry: number, f: () => void) => { k.push(x, ground(x, z, pal.rise), z, ry); f(); k.pop(); };
  const umbrella = (x: number, z: number, a: number, b: number) => { prop(x, z, rng.next() * 6, () => { k.rod([0, -0.2, 0], [0.18, 2.1, 0], 0.03, WHITE); for (let i = 0; i < 10; i++) { const u = i / 10 * TAU, v = (i + 1) / 10 * TAU, r = 1.25; k.tris([0.18, 2.2, 0, 0.12 + Math.cos(u) * r, 1.72 - Math.cos(u) * 0.12, Math.sin(u) * r, 0.12 + Math.cos(v) * r, 1.72 - Math.cos(v) * 0.12, Math.sin(v) * r], i % 2 ? a : b, undefined, 0.02); } }); boxes.push({ x, z, hw: 0.15, hd: 0.15, c: 1, s: 0 }); blots.push({ x, z, r: 1.7, k: 0.2 }); };
  const towel = (x: number, z: number, ry: number, a: number, b: number) => prop(x, z, ry, () => { const o = k.ao; k.ao = 0; for (let i = 0; i < 5; i++) k.box(0.95, 0.03, 0.36, 0, 0.02, -0.72 + i * 0.36, i % 2 ? a : b, undefined, 0.02); k.ao = o; });
  umbrella(-13.2, -6.4, YELLOW, WHITE); towel(-12.2, -5.2, 0.3, TEAL, WHITE); towel(-14.4, -5.4, -0.2, RED, CREAM); umbrella(18.5, -6.8, RED, WHITE); towel(17.2, -5.6, -0.4, 0x3f6fb5, WHITE);
  // boards stuck in the sand, and a beach fire ring with log seats
  for (const [x, z, i] of [[5.7, -10.3, 1], [6.4, -10.6, 6], [-5.2, -9.9, 7]] as const) { k.push(x, ground(x, z, pal.rise), z, i * 0.2 - 0.5); stand(0, 0.4, 0, 0.14, 0, i, 1, 0.12); k.pop(); boxes.push({ x, z, hw: 0.2, hd: 0.2, c: 1, s: 0 }); blots.push({ x, z, r: 0.8, k: 0.25 }); }
  prop(8.6, 7.2, 0.3, () => { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; k.rock(0.17, Math.cos(a) * 0.62, 0.05, Math.sin(a) * 0.62, pal.rock2); } for (let i = 0; i < 4; i++) k.rod([Math.cos(i * 1.6) * 0.42, 0.02, Math.sin(i * 1.6) * 0.42], [0, 0.4, 0], 0.05, 0x3a2a22); for (const [x, z, r] of [[-1.5, 0.2, 0.2], [0.5, -1.5, 1.4], [1.45, 0.7, 2.8]] as const) k.cyl(0.19, 0.21, 1.4, x, 0.14, z, DARKWOOD, [Math.PI / 2, 0, r]); }); boxes.push({ x: 8.6, z: 7.2, hw: 0.8, hd: 0.8, c: 1, s: 0 }); blots.push({ x: 8.6, z: 7.2, r: 1.5, k: 0.3 });
}
