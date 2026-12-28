// Collects coloured primitives into one flat-shaded geometry, so every prop on the beach is a single draw call.
import * as THREE from 'three';
import { NOISE } from '../glsl';
import { Rng, clamp } from '../../sim/math';

export type V3 = [number, number, number];
/** Wind on a vertex: [bend weight (palms, grass), metres from the pole (cloth)]. */
export type Sway = (x: number, y: number, z: number) => [number, number];
export const rng = new Rng(77);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _n = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

export class Kit {
  private pos: number[] = []; private nor: number[] = []; private col: number[] = []; private sway: number[] = [];
  private M = new THREE.Matrix4(); private stack: THREE.Matrix4[] = []; private baseY = 0;
  /** Contact darkening near the ground, 0 = none. */ ao = 0.34;
  push(x: number, y: number, z: number, ry = 0, s = 1) { this.stack.push(this.M.clone()); this.M.multiply(_m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(0, ry, 0)), _s.set(s, s, s))); if (this.stack.length === 1) this.baseY = y; return this; }
  pop() { this.M.copy(this.stack.pop()!); return this; }
  /** World matrix of a local transform, for things drawn by other meshes (signs). */
  world(x: number, y: number, z: number, r: V3 = [0, 0, 0]) { return this.M.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(1, 1, 1))); }
  add(g: THREE.BufferGeometry, color: number, local?: THREE.Matrix4 | null, o: { vary?: number; sway?: Sway; smooth?: boolean } = {}) {
    const src = g.index ? g.toNonIndexed() : g, P = src.attributes.position, N = src.attributes.normal, sw: number[] = [];
    if (o.sway) for (let i = 0; i < P.count; i++) { const w = o.sway(P.getX(i), P.getY(i), P.getZ(i)); sw.push(w[0], w[1]); }
    const m = local ? this.M.clone().multiply(local) : this.M, nm = new THREE.Matrix3().getNormalMatrix(m), v = 1 + (rng.next() - 0.5) * (o.vary ?? 0.06); _c.setHex(color);
    for (let i = 0; i < P.count; i += 3) {
      const at = this.pos.length;
      for (let k = 0; k < 3; k++) { _p.fromBufferAttribute(P, i + k).applyMatrix4(m); this.pos.push(_p.x, _p.y, _p.z); }
      const q = this.pos; _a.set(q[at + 3] - q[at], q[at + 4] - q[at + 1], q[at + 5] - q[at + 2]); _b.set(q[at + 6] - q[at], q[at + 7] - q[at + 1], q[at + 8] - q[at + 2]); _n.crossVectors(_a, _b).normalize();
      for (let k = 0; k < 3; k++) {
        if (o.smooth) _s.fromBufferAttribute(N, i + k).applyMatrix3(nm).normalize(); else _s.copy(_n);
        this.nor.push(_s.x, _s.y, _s.z); const d = v * (1 - this.ao * (1 - clamp((q[at + k * 3 + 1] - this.baseY) / 0.8)));
        this.col.push(_c.r * d, _c.g * d, _c.b * d); if (o.sway) this.sway.push(sw[(i + k) * 2], sw[(i + k) * 2 + 1]); else this.sway.push(0, 0);
      }
    }
    if (src !== g) src.dispose(); g.dispose(); return this;
  }
  private at(x: number, y: number, z: number, r?: V3) { return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r ?? [0, 0, 0]))), new THREE.Vector3(1, 1, 1)); }
  box(w: number, h: number, d: number, x: number, y: number, z: number, c: number, r?: V3, vary?: number) { return this.add(new THREE.BoxGeometry(w, h, d), c, this.at(x, y, z, r), { vary }); }
  cyl(r1: number, r2: number, h: number, x: number, y: number, z: number, c: number, r?: V3, seg = 8) { return this.add(new THREE.CylinderGeometry(r1, r2, h, seg), c, this.at(x, y, z, r)); }
  ball(rad: number, x: number, y: number, z: number, c: number, s: V3 = [1, 1, 1], detail = 1) { return this.add(new THREE.IcosahedronGeometry(rad, detail), c, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(...s))); }
  /** A pipe or rope between two points. */
  rod(a: V3, b: V3, r: number, c: number, seg = 5) { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), l = d.length(); return this.add(new THREE.CylinderGeometry(r, r, l, seg), c, new THREE.Matrix4().compose(A.addScaledVector(d, 0.5), new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()), new THREE.Vector3(1, 1, 1)), { smooth: true }); }
  /** Extrude a side profile (x,y points) along z, centred. */
  prism(pts: [number, number][], d: number, x: number, y: number, z: number, c: number, r?: V3) { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return this.add(g, c, this.at(x, y, z, r)); }
  /** Loose triangles (cloth, leaves), seen from both sides. */
  tris(p: number[], c: number, sway?: Sway, vary = 0.1) { const g = new THREE.BufferGeometry(), q = p.slice(); for (let i = 0; i < p.length; i += 9) q.push(p[i], p[i + 1], p[i + 2], p[i + 6], p[i + 7], p[i + 8], p[i + 3], p[i + 4], p[i + 5]); g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); return this.add(g, c, null, { sway, vary }); }
  /** A boulder: a squashed, jittered ball. */
  rock(r: number, x: number, y: number, z: number, c: number, sq = 0.7) {
    const g = new THREE.IcosahedronGeometry(r, 1), P = g.attributes.position, o = rng.next() * 9;
    for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = P.getY(i), d = P.getZ(i), k = 1 + 0.2 * Math.sin(a * 5 / r + o) * Math.cos(d * 4 / r + o) + 0.12 * Math.sin(b * 6 / r + o * 2); P.setXYZ(i, a * k, b * k, d * k); }
    return this.add(g, c, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, o, 0)), new THREE.Vector3(1, sq, 0.85)), { vary: 0.2 });
  }
  build() {
    const g = new THREE.BufferGeometry(), A = (n: string, a: number[], k: number) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
    A('position', this.pos, 3); A('normal', this.nor, 3); A('color', this.col, 3); A('aSway', this.sway, 2); this.pos = []; this.nor = []; this.col = []; this.sway = []; return g;
  }
}

/** Vertex-coloured material with wind. One shared time uniform drives everything. */
export function propMaterial(uTime: { value: number }, wind: number) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = s => {
    s.uniforms.uTime = uTime; s.uniforms.uWind = { value: wind };
    s.vertexShader = 'attribute vec2 aSway; uniform float uTime, uWind; varying float vFold;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float gust = 0.75 + 0.35 * sin(uTime * 0.7 + position.x * 0.08);
      transformed.x += aSway.x * uWind * gust * (0.6 + sin(uTime * 1.7 + position.x * 0.5 + position.z * 0.3) + 0.25 * sin(uTime * 5.3 + position.x * 3.1));
      transformed.y -= aSway.x * uWind * 0.25 * sin(uTime * 1.9 + position.z);
      float ph = aSway.y * 4.2 - uTime * 7. + position.x * 0.4 + position.y * 0.9;
      transformed.z += sin(ph) * 0.13 * min(aSway.y, 1.4) * uWind; transformed.y += cos(ph) * 0.04 * aSway.y * uWind;
      vFold = min(aSway.y, 1.) * cos(ph) * 0.16;`);
    s.fragmentShader = 'varying float vFold;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= 1. + vFold;');
  };
  return m;
}

/** Bodyboard as three shells, matching the ride scene's board. +X nose, +Y deck, Z across. */
export function boardShells(tail: 'crescent' | 'bat' = 'crescent', L = 1.06, curve = 5) {
  const sh = new THREE.Shape(), hw = 0.27, nose = 0.165, tw = 0.235;
  sh.moveTo(L / 2, -nose); sh.lineTo(L / 2, nose); sh.quadraticCurveTo(L * 0.42, hw * 0.92, L * 0.12, hw); sh.quadraticCurveTo(-L * 0.25, hw, -L / 2, tw);
  if (tail === 'bat') { sh.quadraticCurveTo(-L / 2 + 0.05, tw * 0.5, -L / 2 + 0.01, 0); sh.quadraticCurveTo(-L / 2 + 0.05, -tw * 0.5, -L / 2, -tw); } else sh.quadraticCurveTo(-L / 2 + 0.085, 0, -L / 2, -tw);
  sh.quadraticCurveTo(-L * 0.25, -hw, L * 0.12, -hw); sh.quadraticCurveTo(L * 0.42, -hw * 0.92, L / 2, -nose);
  const mk = (depth: number, bevel: number, y: number, sx: number, sz: number) => { const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: curve }); g.rotateX(Math.PI / 2); g.scale(sx, 1, sz); g.translate(0, y, 0); return g; };
  return { rail: mk(0.03, 0.014, 0.015, 1, 1), deck: mk(0.006, 0.004, 0.038, 0.95, 0.92), slick: mk(0.006, 0.004, -0.032, 0.95, 0.92) };
}
export { NOISE };
/** Same beach every time it is built. */
export const reseed = (s: number) => { (rng as unknown as { s: number }).s = s >>> 0 || 1; };
