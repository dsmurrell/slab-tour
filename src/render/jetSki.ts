// The rescue ski that takes riders back out: a lofted hull with a moulded deck, stepped seat, bars and screen, a driver astride it in a vest and
// helmet, and a padded rescue sled behind. Points along +x, water line at y = 0, the middle of the sled at x = -SLED.
import * as THREE from 'three';
/** From the middle of the ski back to the middle of the sled, where the rider lies, metres. */ export const SLED = 2.75; /** How far the sled's mat stands above the water. */ export const MAT = 0.17;
type P2 = [number, number]; type Station = [number, P2[]];
const mix = (a: number, b: number, c: number, d: number, k: number) => 0.5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (3 * b - a - 3 * c + d) * k * k * k);

/** A skin stretched over cross-sections given as [x, [half-width, height][]], mirrored to both sides. `tint` colours it by place along (0..1) and around (0..1). */
function loft(st: Station[], tint?: (u: number, v: number, x: number) => THREE.Color, nu = 44, per = 5): THREE.BufferGeometry {
  const m = st[0][1].length, nv = (m - 1) * per, pos: number[] = [], col: number[] = [], idx: number[] = [], S = (i: number) => st[Math.max(0, Math.min(st.length - 1, i))];
  for (let a = 0; a <= nu; a++) { const f = a / nu * (st.length - 1), i = Math.min(st.length - 2, Math.floor(f)), k = f - i, x = S(i)[0] + (S(i + 1)[0] - S(i)[0]) * k, row: P2[] = Array.from({ length: m }, (_, j) => [0, 1].map(c => mix(S(i - 1)[1][j][c], S(i)[1][j][c], S(i + 1)[1][j][c], S(i + 2)[1][j][c], k)) as P2), R = (j: number) => row[Math.max(0, Math.min(m - 1, j))];
    for (const sd of [1, -1]) for (let b = 0; b <= nv; b++) { const g = b / per, j = Math.min(m - 2, Math.floor(g)), q = g - j; pos.push(x, mix(R(j - 1)[1], R(j)[1], R(j + 1)[1], R(j + 2)[1], q), sd * Math.max(0, mix(R(j - 1)[0], R(j)[0], R(j + 1)[0], R(j + 2)[0], q))); if (tint) { const c = tint(a / nu, b / nv, x); col.push(c.r, c.g, c.b); } } }
  const w = nv + 1; for (let a = 0; a < nu; a++) for (const s of [0, 1]) for (let b = 0; b < nv; b++) { const p = (a * 2 + s) * w + b, q = p + 2 * w; if (s) idx.push(p, p + 1, q, p + 1, q + 1, q); else idx.push(p, q, p + 1, p + 1, q, q + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (tint) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const HULL: Station[] = [
  [-1.62, [[0, -0.2], [0.28, -0.15], [0.48, -0.04], [0.56, 0.22]]], [-0.7, [[0, -0.24], [0.31, -0.16], [0.54, -0.02], [0.61, 0.26]]], [0.3, [[0, -0.24], [0.3, -0.13], [0.52, 0.03], [0.6, 0.31]]],
  [0.95, [[0, -0.14], [0.22, -0.02], [0.41, 0.14], [0.5, 0.39]]], [1.4, [[0, 0.06], [0.11, 0.15], [0.22, 0.28], [0.31, 0.47]]], [1.72, [[0, 0.36], [0.03, 0.4], [0.06, 0.46], [0.09, 0.53]]], [1.8, [[0, 0.52], [0.005, 0.53], [0.01, 0.54], [0.015, 0.55]]]];
const DECK: Station[] = [
  [-1.62, [[0.56, 0.22], [0.5, 0.29], [0.4, 0.3], [0.28, 0.3], [0.14, 0.3], [0, 0.3]]], [-1.15, [[0.6, 0.24], [0.53, 0.32], [0.42, 0.25], [0.27, 0.26], [0.2, 0.44], [0, 0.48]]], [-0.35, [[0.61, 0.27], [0.54, 0.35], [0.42, 0.21], [0.27, 0.23], [0.19, 0.5], [0, 0.54]]],
  [0.35, [[0.6, 0.31], [0.53, 0.41], [0.42, 0.27], [0.3, 0.38], [0.22, 0.66], [0, 0.72]]], [0.75, [[0.54, 0.36], [0.5, 0.48], [0.43, 0.56], [0.34, 0.7], [0.2, 0.84], [0, 0.88]]], [1.15, [[0.42, 0.43], [0.39, 0.53], [0.33, 0.62], [0.24, 0.72], [0.13, 0.78], [0, 0.8]]],
  [1.55, [[0.21, 0.5], [0.19, 0.56], [0.16, 0.61], [0.11, 0.65], [0.06, 0.67], [0, 0.68]]], [1.8, [[0.015, 0.55], [0.014, 0.555], [0.012, 0.56], [0.01, 0.565], [0.005, 0.57], [0, 0.57]]]];

const M = (c: number, r = 0.5, metal = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: metal });
let kit: THREE.Group | null = null;
/** One ski with its driver (first child, which may ride nose-up by itself) and sled (second). Copies share their shapes and materials. */
export function jetSki(): THREE.Group { kit ??= build(); return kit.clone(true); }
function build(): THREE.Group {
  const whole = new THREE.Group(), g = new THREE.Group(), sled = new THREE.Group(); let into = g; const white = new THREE.Color(0xf4f6f7), red = new THREE.Color(0xe23b24), dark = new THREE.Color(0x1c262d), V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const rubber = M(0x1a2228, 0.85), grey = M(0x59656d, 0.55), steel = M(0xaab4ba, 0.3, 0.7), redM = M(0xe23b24, 0.35), yellow = M(0xf6b71e, 0.6), mat = M(0x25343c, 0.95), skin = M(0xb97f58, 0.7), suit = M(0x1d2a33, 0.75), vest = M(0xf05a22, 0.65), shell = M(0xf4f6f7, 0.25), glass = new THREE.MeshStandardMaterial({ color: 0x0d1a22, roughness: 0.08, metalness: 0.3 });
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); into.add(o); return o; };
  const limb = (a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number, m: THREE.Material) => { const d = b.clone().sub(a), o = add(new THREE.CylinderGeometry(r1, r0, d.length(), 12, 1), m); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); for (const [p, r] of [[a, r0], [b, r1]] as const) add(new THREE.SphereGeometry(r, 12, 9), m, p.x, p.y, p.z); };
  const tube = (pts: THREE.Vector3[], r: number, m: THREE.Material, n = 40) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, 8), m);
  const slab = (pts: P2[], wide: number, bevel: number, m: THREE.Material) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); s.splineThru(pts.slice(1).concat([pts[0]]).map(p => new THREE.Vector2(...p))); return add(new THREE.ExtrudeGeometry(s, { depth: wide - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 20 }), m, 0, 0, -(wide / 2 - bevel)); };
  // hull, deck, bumper
  add(loft(HULL, (_u, v) => v > 0.62 ? red : dark), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3 }));
  add(loft(DECK, (_u, v, x) => v > 0.3 && v < 0.62 && x < 0.45 ? dark : x > 0.5 && v > 0.52 && v < 0.74 || x > 0.5 && v > 0.9 ? red : white), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28 }));
  for (const s of [1, -1]) tube([V(-1.63, 0.23, 0.55 * s), V(-0.7, 0.27, 0.625 * s), V(0.3, 0.32, 0.615 * s), V(0.95, 0.4, 0.51 * s), V(1.4, 0.48, 0.32 * s), V(1.74, 0.55, 0.09 * s), V(1.81, 0.56, 0)], 0.032, rubber);
  add(new THREE.BoxGeometry(0.05, 0.4, 1.0), rubber, -1.62, 0.03, 0); add(new THREE.CylinderGeometry(0.11, 0.09, 0.2, 16), steel, -1.72, -0.06, 0, 0, 0, Math.PI / 2); add(new THREE.BoxGeometry(0.36, 0.02, 0.78), mat, -1.42, 0.315, 0);
  // stepped seat, screen, bars, mirrors
  slab([[-1.2, 0.5], [-1.14, 0.68], [-0.72, 0.68], [-0.52, 0.64], [-0.2, 0.65], [0.2, 0.74], [0.38, 0.84], [0.44, 0.72], [0.2, 0.55], [-0.5, 0.48]], 0.34, 0.05, rubber); add(new THREE.BoxGeometry(0.05, 0.03, 0.3), redM, -0.66, 0.705, 0);
  // a low wrap-round screen: foot on the hood, curved back at the sides, raked toward the driver
  { const pos: number[] = [], ix: number[] = [], n = 20; for (let i = 0; i <= n; i++) { const q = (i / n - 0.5) * 2, z = q * 0.27, foot = 0.86 - q * q * 0.2, e = 1 - q * q * q * q; pos.push(foot, 0.83 - q * q * 0.06, z, foot - 0.17 * e, 0.83 - q * q * 0.06 + 0.2 * e, z * 0.86); if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    const w = new THREE.BufferGeometry(); w.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); w.setIndex(ix); w.computeVertexNormals(); add(w, glass); glass.side = THREE.DoubleSide; }
  limb(V(0.62, 0.84, 0), V(0.44, 1.04, 0), 0.07, 0.055, rubber); tube([V(0.36, 1.06, -0.38), V(0.44, 1.07, -0.18), V(0.46, 1.05, 0), V(0.44, 1.07, 0.18), V(0.36, 1.06, 0.38)], 0.018, steel, 20); add(new THREE.BoxGeometry(0.1, 0.05, 0.16), rubber, 0.45, 1.08, 0);
  for (const s of [1, -1]) { add(new THREE.CylinderGeometry(0.026, 0.026, 0.13, 10), rubber, 0.375, 1.063, 0.33 * s, Math.PI / 2, 0.35 * s, 0); const mi = add(new THREE.SphereGeometry(0.09, 14, 10), shell, 0.74, 0.96, 0.4 * s); mi.scale.set(0.7, 0.6, 1); limb(V(0.76, 0.84, 0.28 * s), V(0.74, 0.93, 0.37 * s), 0.025, 0.02, rubber); }
  tube([V(-1.5, 0.32, -0.2), V(-1.5, 0.5, -0.17), V(-1.5, 0.56, 0), V(-1.5, 0.5, 0.17), V(-1.5, 0.32, 0.2)], 0.02, steel, 20);
  // driver, astride and leaning to the bars
  const torso = add(new THREE.CapsuleGeometry(0.165, 0.32, 6, 16), vest, -0.17, 1.03, 0, 0, 0, -0.3); torso.scale.set(0.82, 1, 1.15); for (const y of [0.93, 1.07]) { const b = add(new THREE.TorusGeometry(0.168, 0.014, 6, 24), rubber, -0.17 + (y - 1.03) * 0.3, y, 0, Math.PI / 2, 0.3, 0); b.scale.set(0.84, 1.16, 1); }
  const hip = add(new THREE.SphereGeometry(0.17, 14, 10), suit, -0.27, 0.77, 0); hip.scale.set(1, 0.8, 1.1); limb(V(-0.07, 1.27, 0), V(-0.03, 1.38, 0), 0.06, 0.055, skin);
  for (const s of [1, -1]) { limb(V(-0.26, 0.76, 0.1 * s), V(0.14, 0.66, 0.3 * s), 0.105, 0.075, suit); limb(V(0.14, 0.66, 0.3 * s), V(-0.04, 0.3, 0.37 * s), 0.07, 0.05, suit); const ft = add(new THREE.CapsuleGeometry(0.05, 0.15, 4, 10), rubber, 0.03, 0.265, 0.37 * s, 0, 0, Math.PI / 2); ft.scale.y = 1;
    limb(V(-0.08, 1.22, 0.19 * s), V(0.1, 1.03, 0.31 * s), 0.068, 0.05, suit); limb(V(0.1, 1.03, 0.31 * s), V(0.35, 1.075, 0.33 * s), 0.046, 0.036, skin); add(new THREE.SphereGeometry(0.05, 10, 8), rubber, 0.37, 1.075, 0.33 * s); }
  const face = add(new THREE.SphereGeometry(0.105, 16, 12), skin, 0.015, 1.47, 0); face.scale.set(1, 1.15, 0.9); const hat = add(new THREE.SphereGeometry(0.135, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), shell, -0.005, 1.5, 0, 0, 0, 0.12); hat.scale.set(1.08, 1, 0.95); const band = add(new THREE.TorusGeometry(0.133, 0.014, 6, 28), redM, -0.005, 1.49, 0, Math.PI / 2, -0.12, 0); band.scale.set(1.08, 0.95, 1); const vis = add(new THREE.SphereGeometry(0.1, 14, 8, 0, Math.PI * 2, 0.9, 0.75), glass, 0.035, 1.47, 0, 0, 0, 0); vis.scale.set(1, 0.9, 0.9);
  into = sled;
  // rescue sled: a rounded, padded board with a dark mat and grab handles, tied on by two straps
  const rr = (l: number, w: number, r: number) => { const s = new THREE.Shape(), a = l / 2, b = w / 2; s.moveTo(-a + r, -b); s.lineTo(a - r * 1.6, -b); s.quadraticCurveTo(a, -b, a, -b + r * 1.6); s.lineTo(a, b - r * 1.6); s.quadraticCurveTo(a, b, a - r * 1.6, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; };
  add(new THREE.ExtrudeGeometry(rr(1.8, 1.06, 0.2), { depth: 0.1, bevelEnabled: true, bevelSize: 0.045, bevelThickness: 0.045, bevelSegments: 5, curveSegments: 12 }), yellow, -SLED, MAT - 0.05, 0, Math.PI / 2, 0, 0); add(new THREE.ExtrudeGeometry(rr(1.56, 0.82, 0.14), { depth: 0.02, bevelEnabled: false, curveSegments: 10 }), mat, -SLED, MAT + 0.012, 0, Math.PI / 2, 0, 0);
  for (const s of [1, -1]) { for (const x of [-0.5, 0.05, 0.55]) tube([V(-SLED + x - 0.13, MAT - 0.01, 0.53 * s), V(-SLED + x - 0.08, MAT + 0.08, 0.55 * s), V(-SLED + x + 0.08, MAT + 0.08, 0.55 * s), V(-SLED + x + 0.13, MAT - 0.01, 0.53 * s)], 0.018, rubber, 14); tube([V(-SLED + 0.88, MAT - 0.02, 0.34 * s), V(-1.74, 0.16, 0.32 * s), V(-1.6, 0.2, 0.3 * s)], 0.022, rubber, 8); } void grey;
  whole.add(g, sled); whole.traverse(o => { (o as THREE.Mesh).castShadow = true; }); return whole;
}
