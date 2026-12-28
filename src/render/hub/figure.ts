// A standing low-poly person as one skinned mesh. Local axes: facing +Z, +Y up, so the person's right side is -X.
import * as THREE from 'three';
import type { RiderLook } from '../riderModel';
import { clamp, lerp } from '../../sim/math';
import { boardShells } from './kit';

export interface Outfit extends RiderLook { short?: boolean; carry?: boolean; hat?: number; longHair?: boolean; }
// name, parent, bind position (world, metres)
const BONES: [string, number, number, number, number][] = [
  ['hips', -1, 0, 0.9, 0], ['torso', 0, 0, 0.98, 0], ['head', 1, 0, 1.47, 0],
  ['armL', 1, 0.205, 1.37, 0], ['foreL', 3, 0.205, 1.1, 0], ['armR', 1, -0.205, 1.37, 0], ['foreR', 5, -0.205, 1.1, 0],
  ['thighL', 0, 0.09, 0.88, 0], ['shinL', 7, 0.09, 0.48, 0], ['thighR', 0, -0.09, 0.88, 0], ['shinR', 9, -0.09, 0.48, 0], ['board', 1, -0.3, 1.02, 0.05]];
const HIPS = 0, TORSO = 1, HEAD = 2, ARML = 3, FOREL = 4, ARMR = 5, FORER = 6, THL = 7, SHL = 8, THR = 9, SHR = 10, BOARD = 11;

function geometry(o: Outfit) {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], si: number[] = [], sw: number[] = [], c = new THREE.Color();
  const put = (g: THREE.BufferGeometry, bone: number, hex: number, x: number, y: number, z: number, s: [number, number, number] = [1, 1, 1], r: [number, number, number] = [0, 0, 0]) => {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s)); g.applyMatrix4(m); const q = g.index ? g.toNonIndexed() : g, P = q.attributes.position, N = q.attributes.normal; c.setHex(hex);
    for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); col.push(c.r, c.g, c.b); si.push(bone, 0, 0, 0); sw.push(1, 0, 0, 0); } if (q !== g) q.dispose(); g.dispose();
  };
  const cap = (r: number, l: number) => new THREE.CapsuleGeometry(r, l, 3, 9), sph = (r: number, a = 12, b = 9) => new THREE.SphereGeometry(r, a, b);
  const taper = (r1: number, r2: number, h: number) => new THREE.CylinderGeometry(r1, r2, h, 9, 1);
  const arm = o.short ? o.skin : o.suit, leg = o.short ? o.skin : o.suit;
  // trunk: hips, waist, broad chest with the accent colour across the shoulders
  put(cap(0.135, 0.07), HIPS, o.suit, 0, 0.93, 0, [1.12, 1, 0.84]);
  put(taper(0.165, 0.125, 0.34), TORSO, o.suit, 0, 1.16, 0, [1.12, 1, 0.76]);
  put(taper(0.152, 0.167, 0.13), TORSO, o.suit2, 0, 1.335, 0, [1.13, 1, 0.78]); put(sph(0.152, 12, 8), TORSO, o.suit2, 0, 1.4, 0, [1.13, 0.4, 0.78]);
  put(taper(0.142, 0.138, 0.045), TORSO, o.suit2, 0, 1.06, 0, [1.12, 1, 0.8]);
  put(taper(0.055, 0.065, 0.12), TORSO, o.skin, 0, 1.47, 0.005);
  // head
  put(sph(0.125), HEAD, o.skin, 0, 1.62, 0.012, [0.9, 1.08, 0.98]);
  put(new THREE.SphereGeometry(0.138, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), HEAD, o.hat ?? o.hair, 0, 1.635, -0.012, [0.94, 1.05, 1], [-0.34, 0, 0]);
  if (o.hat != null) put(new THREE.CylinderGeometry(0.115, 0.13, 0.02, 10), HEAD, o.hat, 0, 1.68, 0.12, [0.9, 1, 1], [0.12, 0, 0]);
  if (o.longHair) put(cap(0.075, 0.16), HEAD, o.hair, 0, 1.5, -0.105, [1.15, 1, 0.6]);
  put(sph(0.022, 6, 5), HEAD, o.skin, 0, 1.605, 0.138); for (const s of [-1, 1]) { put(sph(0.016, 6, 5), HEAD, 0x1a1512, s * 0.043, 1.637, 0.118); put(sph(0.028, 6, 5), HEAD, o.skin, s * 0.114, 1.61, 0, [0.6, 1, 1]); }
  // arms and hands
  for (const [A, F, s] of [[ARML, FOREL, 1], [ARMR, FORER, -1]] as const) {
    put(sph(0.066, 9, 7), A, o.suit2, s * 0.2, 1.37, 0); put(cap(0.05, 0.2), A, arm, s * 0.205, 1.235, 0); put(cap(0.042, 0.17), F, arm, s * 0.205, 0.99, 0); put(sph(0.047, 8, 6), F, o.skin, s * 0.205, 0.845, 0.01, [0.8, 1.15, 1]);
    if (!o.short) put(taper(0.046, 0.044, 0.03), F, o.suit2, s * 0.205, 0.905, 0);
  }
  // legs and bare feet
  for (const [T, S, s] of [[THL, SHL, 1], [THR, SHR, -1]] as const) {
    put(cap(0.08, 0.3), T, o.short ? o.suit2 : o.suit, s * 0.09, 0.69, 0, [1, o.short ? 0.75 : 1, 1]); if (o.short) put(cap(0.066, 0.2), T, leg, s * 0.09, 0.6, 0); put(cap(0.06, 0.32), S, leg, s * 0.09, 0.31, -0.004); if (!o.short) put(taper(0.064, 0.062, 0.04), S, o.suit2, s * 0.09, 0.15, -0.004);
    put(cap(0.043, 0.13), S, o.skin, s * 0.09, 0.043, 0.055, [1, 1, 0.8], [Math.PI / 2, 0, 0]);
  }
  if (o.carry) {
    // board on edge under the right arm: nose forward and turned out a little so the deck shows from behind
    const b = boardShells(o.tail, 1.06, 8), M = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, -1, 0)), t = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-0.1, -0.42, 0.1));
    for (const [g, h] of [[b.rail, o.rail], [b.deck, o.deck], [b.slick, o.slick]] as const) { g.applyMatrix4(M); g.applyMatrix4(t); put(g, BOARD, h, -0.31, 1.07, 0.07); }
    // fins hang from the left hand
    for (const s of [-1, 1]) { put(taper(0.05, 0.105, 0.27), FOREL, o.fins, 0.225 + s * 0.035, 0.64, 0.02 + s * 0.02, [1, 1, 0.22], [0.1 * s, 1.1, 0.12 * s]); put(taper(0.05, 0.05, 0.09), FOREL, 0x14181f, 0.225 + s * 0.035, 0.79, 0.02, [1, 1, 0.5], [0, 1.1, 0]); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); return g;
}

export class Figure {
  readonly root = new THREE.Group(); readonly mesh: THREE.SkinnedMesh; readonly ghost: THREE.SkinnedMesh | null = null; readonly bones: THREE.Bone[] = [];
  /** Walk cycle angle. A foot lands at PI/2 (left) and 3PI/2 (right). */ phase = 0;
  constructor(public outfit: Outfit, mat: THREE.Material, ghostMat?: THREE.Material) {
    for (const [name, par, x, y, z] of BONES) { const b = new THREE.Bone(); b.name = name; if (par >= 0) { const p = BONES[par]; b.position.set(x - p[2], y - p[3], z - p[4]); this.bones[par].add(b); } else b.position.set(x, y, z); this.bones.push(b); }
    const g = geometry(outfit); this.mesh = new THREE.SkinnedMesh(g, mat); this.mesh.add(this.bones[0]); this.mesh.updateMatrixWorld(true); const sk = new THREE.Skeleton(this.bones); this.mesh.bind(sk); this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.root.add(this.mesh);
    if (ghostMat) { this.ghost = new THREE.SkinnedMesh(g, ghostMat); this.ghost.bind(sk, this.mesh.bindMatrix); this.ghost.frustumCulled = false; this.ghost.renderOrder = 1; this.root.add(this.ghost); }
  }
  dress(o: Outfit) { this.outfit = o; const old = this.mesh.geometry, g = geometry(o); this.mesh.geometry = g; if (this.ghost) this.ghost.geometry = g; old.dispose(); }
  /** go 0..1 how much of a full stride, jog 0..1, turn = lean into a corner, wade 0..1 high knees. */
  pose(t: number, go: number, jog: number, turn: number, wade: number) {
    const B = this.bones, p = this.phase, s = Math.sin(p), c = Math.cos(p), A = go * lerp(0.5, 0.82, jog), K = go * (lerp(0.75, 1.45, jog) + wade * 0.5), breathe = Math.sin(t * 1.9), still = 1 - go;
    const tl = -A * s - go * jog * 0.18 - go * wade * 0.35 * Math.max(0, c), tr = A * s - go * jog * 0.18 - go * wade * 0.35 * Math.max(0, -c), kl = 0.06 + K * Math.max(0, c) + go * jog * 0.2, kr = 0.06 + K * Math.max(0, -c) + go * jog * 0.2;
    B[THL].rotation.x = tl - 0.03; B[SHL].rotation.x = kl; B[THR].rotation.x = tr - 0.03; B[SHR].rotation.x = kr; B[THL].rotation.z = 0.05 * still; B[THR].rotation.z = -0.05 * still;
    // hang the hips from whichever foot reaches lower, so feet never float or sink
    const reach = Math.max(0.4 * Math.cos(tl) + 0.44 * Math.cos(tl + kl), 0.4 * Math.cos(tr) + 0.44 * Math.cos(tr + kr)); B[HIPS].position.y = reach + 0.055 + go * jog * 0.07 * Math.abs(c);
    B[HIPS].position.x = -Math.sin(t * 0.6) * 0.012 * still; B[HIPS].rotation.set(go * lerp(0.03, 0.12, jog), s * 0.12 * go, -turn * 0.5 + 0.03 * c * go);
    B[TORSO].rotation.set(go * lerp(0.02, 0.08, jog) + breathe * 0.012 * still, -s * 0.2 * go, -turn * 0.3); B[TORSO].scale.set(1, 1 + breathe * 0.006, 1 + breathe * 0.018 * still);
    B[HEAD].rotation.set(-go * lerp(0.04, 0.16, jog), s * 0.08 * go + Math.sin(t * 0.43) * 0.32 * still, 0);
    // left arm swings free with the fins; the right one is wrapped over the board
    B[ARML].rotation.set(s * go * lerp(0.55, 0.85, jog) + breathe * 0.02, 0, 0.1); B[FOREL].rotation.x = -0.12 - go * lerp(0.15, 0.55, jog);
    if (this.outfit.carry) { B[ARMR].rotation.set(0.1 - s * 0.05 * go, 0, -0.55); B[FORER].rotation.set(-0.12, 0, 0.62); B[BOARD].rotation.set(s * 0.05 * go, 0, 0.02 * c * go); }
    else { B[ARMR].rotation.set(-s * go * 0.55 + breathe * 0.02, 0, -0.1); B[FORER].rotation.x = -0.15 - go * 0.2; }
  }
  /** Small set of standing gestures for the people around the beach. */
  gesture(kind: 'watch' | 'crossed' | 'wave' | 'point' | 'hips', t: number) {
    this.pose(t, 0, 0, 0, 0); const B = this.bones, k = Math.sin(t * 1.3);
    if (kind === 'crossed') { B[ARML].rotation.set(-0.55, 0, 0.12); B[FOREL].rotation.set(-1.5, 0, -1.15); B[ARMR].rotation.set(-0.5, 0, -0.12); B[FORER].rotation.set(-1.4, 0, 1.15); }
    else if (kind === 'hips') { B[ARML].rotation.set(0.35, 0, 0.75); B[FOREL].rotation.set(-0.5, 0, -1.5); B[ARMR].rotation.set(0.35, 0, -0.75); B[FORER].rotation.set(-0.5, 0, 1.5); }
    else if (kind === 'wave') { const w = clamp(Math.sin(t * 0.5) * 4); B[ARMR].rotation.set(0, 0, -0.1 - 2.5 * w); B[FORER].rotation.set(0, 0, -0.3 * w + Math.sin(t * 9) * 0.35 * w); }
    else if (kind === 'point') { B[ARMR].rotation.set(-1.45 + k * 0.05, 0, -0.15); B[FORER].rotation.set(-0.06, 0, 0); B[ARML].rotation.set(0.35, 0, 0.75); B[FOREL].rotation.set(-0.5, 0, -1.5); }
    else { B[ARML].rotation.set(-0.95, 0, 0.35); B[FOREL].rotation.set(-1.9, 0, -0.55); } // shading the eyes to watch the surf
  }
  dispose() { this.mesh.geometry.dispose(); this.mesh.skeleton.dispose(); }
}
