// The rider and board, built from simple shapes. Local axes: +X nose, +Y up off the deck, +Z rider's right.
import * as THREE from 'three';
export interface RiderLook { deck: number; slick: number; rail: number; suit: number; suit2: number; skin: number; hair: number; fins: number; tail?: 'crescent' | 'bat'; /** Haircut, an index into CUTS. */ cut?: number; /** 0 none, then an index into HATS. */ hat?: number; hatColor?: number; /** Body shape, an index into BUILDS. */ build?: number; /** What they surf in, an index into OUTFITS. */ outfit?: number; }
export const CUTS = ['Short', 'Shaggy', 'Long', 'Top knot', 'Mohawk', 'Curls', 'Ponytail', 'Shaved'] as const;
export const BUILDS = ['Broad', 'Curvy', 'Lean'] as const;
export const OUTFITS = ['Full wetsuit', 'Spring suit', 'Swimwear'] as const;
export const HATS = ['No hat', 'Cap', 'Bucket hat', 'Beanie'] as const;
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const SKIN_TONES = [0xf0c8a0, 0xd9a27a, 0xb07a4f, 0x8a5a3a, 0x5c3a24], HAIR_TONES = [0x1b1512, 0x3a2a1c, 0x8a5a2b, 0xd9b36a, 0xa83f24, 0xe8e2d0, 0x2f6fd0, 0xe0508a], SUIT_TONES = [0x16202c, 0x22303a, 0x101014, 0x2a1c3a, 0x0f2a2a, 0x3a1a1a], HAT_TONES = [0xf2efe6, 0xff5a3c, 0xffd23f, 0x1fb6a6, 0x2f6fd0, 0x16202c, 0xe0508a];
/** A look of their own for a rider who has not chosen one (rivals, bots), fixed by their id. About one in three wears a hat. */
export function lookFor(id: string, base: RiderLook = DEFAULT_LOOK): RiderLook { const h = hash(id), pick = <T>(a: readonly T[], shift: number) => a[(h >>> shift) % a.length], hat = (h >>> 20) % 3 === 0 ? 1 + ((h >>> 23) % 3) : 0;
  return { ...base, skin: pick(SKIN_TONES, 0), hair: pick(HAIR_TONES, 4), suit: pick(SUIT_TONES, 8), deck: pick(HAT_TONES, 11), rail: pick(HAT_TONES, 14), fins: pick(HAT_TONES, 14), cut: (h >>> 17) % CUTS.length, hat, hatColor: pick(HAT_TONES, 26), build: (h >>> 5) % 3, outfit: [2, 2, 1, 0, 2, 1][(h >>> 11) % 6] }; }
export const DEFAULT_LOOK: RiderLook = { deck: 0xffd23f, slick: 0x1a1a22, rail: 0xff5a3c, suit: 0x16202c, suit2: 0x1fb6a6, skin: 0xd9a27a, hair: 0x3a2a1c, fins: 0xff5a3c };
const cap = (r: number, l: number, m: THREE.Material) => new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 4, 10), m);
function limb(parent: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material) { const d = b.clone().sub(a), l = d.length(), c = cap(r, Math.max(0.01, l - r * 0.6), m); c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); c.castShadow = true; parent.add(c); return c; }
/** A limb or neck with a changing thickness: `prof` is [distance along 0..1, radius] from `a` to `b`, turned about the line between them. Rounded at both ends. */
function taper(parent: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, prof: [number, number][], m: THREE.Material, flat = 1) {
  const d = b.clone().sub(a), l = d.length(), pts: THREE.Vector2[] = [new THREE.Vector2(0, -prof[0][1] * 0.6)]; for (const [u, r] of prof) pts.push(new THREE.Vector2(r, u * l)); pts.push(new THREE.Vector2(0, l + prof[prof.length - 1][1] * 0.6));
  const g = new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(22), 14), c = new THREE.Mesh(g, m); c.position.copy(a); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); c.scale.x = flat; c.castShadow = true; parent.add(c); return c;
}
/** One ring of a trunk: where its centre is (x along the body, y up), its half width (z), and its half depth above and below the centre. */
type Ring = [x: number, y: number, halfWidth: number, up: number, down: number];
/** A skin over a run of rings: the trunk of a body as one smooth surface. The cross-section is a rounded box-ellipse, flatter underneath where the rider lies on the board. */
function trunk(rings: Ring[], m: THREE.Material, closeA = false, closeB = false): THREE.Mesh {
  const fine: Ring[] = [], N = 20; // resample the rings with a smooth curve so the silhouette has no corners
  for (let i = 0; i < rings.length - 1; i++) { const p0 = rings[Math.max(0, i - 1)], p1 = rings[i], p2 = rings[i + 1], p3 = rings[Math.min(rings.length - 1, i + 2)]; for (let k = 0; k < 6; k++) { const t = k / 6, t2 = t * t, t3 = t2 * t; fine.push(p1.map((_, j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t3)) as Ring); } } fine.push(rings[rings.length - 1]);
  const pos: number[] = [], idx: number[] = [], M = fine.length;
  for (const [x, y, w, up, dn] of fine) for (let k = 0; k < N; k++) { const a = k / N * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), e = sn >= 0 ? 2 : 3, /* a rounded back over a flatter front: a flat-topped trunk catches the light like a plank */ cz = Math.sign(c) * Math.pow(Math.abs(c), 2 / e), cy = Math.sign(sn) * Math.pow(Math.abs(sn), 2 / e); pos.push(x, y + cy * (sn >= 0 ? up : dn), cz * w); }
  for (let i = 0; i < M - 1; i++) for (let k = 0; k < N; k++) { const a = i * N + k, b = i * N + (k + 1) % N, c = a + N, d = b + N; idx.push(a, b, c, b, d, c); }
  const end = (i: number, flip: boolean) => { const o = pos.length / 3, r = fine[i]; pos.push(r[0], r[1] + (r[3] - r[4]) / 2, 0); for (let k = 0; k < N; k++) { const a = i * N + k, b = i * N + (k + 1) % N; if (flip) idx.push(o, b, a); else idx.push(o, a, b); } }; if (closeA) end(0, true); if (closeB) end(M - 1, false);
  for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } // faces wound to look outward: wound the other way the near side is culled and you see into the far wall
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const mesh = new THREE.Mesh(g, m); mesh.castShadow = true; return mesh;
}
export class RiderModel {
  readonly root = new THREE.Group(); readonly spin = new THREE.Group(); readonly body = new THREE.Group(); readonly board = new THREE.Group();
  private legL = new THREE.Group(); private legR = new THREE.Group(); private torso = new THREE.Group(); private head!: THREE.Mesh; private top!: THREE.Group; private arms = new THREE.Group(); private sideZ = 1; private armIn!: { S: THREE.Group; E: THREE.Group }; private armOut!: { S: THREE.Group; E: THREE.Group }; private mats: THREE.Material[] = [];
  constructor(look: RiderLook = DEFAULT_LOOK) {
    const M = (c: number, rough = 0.6) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: 0 }); this.mats.push(m); return m; };
    const deck = M(look.deck, 0.75), slick = M(look.slick, 0.25), rail = M(look.rail, 0.6), suit = M(look.suit, 0.5), suit2 = M(look.suit2, 0.5), skin = M(look.skin, 0.7), hair = M(look.hair, 0.9), fin = M(look.fins, 0.5);
    // board outline (top view): x along length, z across
    const L = 1.06, sh = new THREE.Shape(), hw = 0.27, nose = 0.165, tailW = 0.235;
    sh.moveTo(L / 2, -nose); sh.lineTo(L / 2, nose); sh.quadraticCurveTo(L * 0.42, hw * 0.92, L * 0.12, hw); sh.quadraticCurveTo(-L * 0.25, hw * 1.0, -L / 2, tailW);
    if (look.tail === 'bat') { sh.quadraticCurveTo(-L / 2 + 0.05, tailW * 0.5, -L / 2 + 0.01, 0); sh.quadraticCurveTo(-L / 2 + 0.05, -tailW * 0.5, -L / 2, -tailW); } else sh.quadraticCurveTo(-L / 2 + 0.085, 0, -L / 2, -tailW);
    sh.quadraticCurveTo(-L * 0.25, -hw, L * 0.12, -hw); sh.quadraticCurveTo(L * 0.42, -hw * 0.92, L / 2, -nose);
    const mk = (depth: number, bevel: number) => { const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 10 }); g.rotateX(Math.PI / 2); return g; };
    const core = new THREE.Mesh(mk(0.03, 0.014), rail); core.position.y = 0.03; const top = new THREE.Mesh(mk(0.006, 0.004), deck); top.position.y = 0.05; top.scale.set(0.965, 1, 0.94); const bot = new THREE.Mesh(mk(0.006, 0.004), slick); bot.position.y = -0.006; bot.scale.set(0.975, 1, 0.955);
    // nose rocker: lift the nose a touch
    for (const m of [core, top, bot]) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); if (x > 0.1) p.setY(i, p.getY(i) + Math.pow((x - 0.1) / 0.43, 2) * 0.035); } m.geometry.computeVertexNormals(); m.castShadow = true; this.board.add(m); }
    // rider, prone: hips near the tail, chest propped on the elbows, the back in a long shallow arch up to the shoulders.
    // The trunk is one skin over rings, with the proportions of an athlete about 1.75 m tall lying on a 1.06 m board:
    // men widest at the shoulders (2 head widths) tapering to the waist; women's shoulders narrower and the hips the widest line.
    const B = this.body, T = this.torso; T.position.set(-0.38, 0.1, 0);
    const build = look.build ?? 0, fit = look.outfit ?? 0, broad = build === 0, curvy = build === 1, bare = fit === 2, short = fit >= 1, fem = curvy || build === 2 && (look.cut ?? 0) % 2 === 0;
    const W = broad ? { sh: 0.215, rib: 0.168, waist: 0.146, hip: 0.158, seat: 0.098, chest: 0.078 } : curvy ? { sh: 0.178, rib: 0.136, waist: 0.116, hip: 0.17, seat: 0.098, chest: 0.076 } : { sh: 0.192, rib: 0.146, waist: 0.126, hip: 0.15, seat: 0.088, chest: 0.068 };
    // Seen from the side the back is one unbroken line: it leaves the seat, runs almost level over the small of the back, and climbs to the shoulders. No dip between hips and ribs, and a real depth of chest.
    const rings: Ring[] = [
      [-0.085, 0.045, W.hip * 0.7, 0.065, 0.055], [-0.03, 0.045, W.hip * 0.97, W.seat + 0.004, 0.068], [0.04, 0.046, W.hip, W.seat + 0.002, 0.07], [0.11, 0.05, (W.hip + W.waist) / 2, W.seat - 0.008, 0.07],
      [0.19, 0.058, W.waist, W.seat - 0.014, 0.07], [0.28, 0.074, W.rib, W.seat - 0.006, W.chest], [0.37, 0.094, (W.rib + W.sh) / 2 + 0.008, W.seat, W.chest + 0.006], [0.44, 0.11, W.sh, W.seat - 0.006, W.chest - 0.004], [0.49, 0.128, W.sh * 0.78, 0.07, 0.06], [0.53, 0.15, 0.07, 0.045, 0.045]];
    const pants = bare || short ? suit2 : suit, upper = bare ? skin : suit;
    // waistline: swim shorts and suits end at the waist; briefs and bikini bottoms sit lower
    const cutAt = bare && fem ? 3 : 4; T.add(trunk(rings.slice(0, cutAt + 1), pants, true, false));
    if (bare && fem) { T.add(trunk(rings.slice(cutAt, 6), skin)); T.add(trunk([rings[5], rings[6], rings[7]].map((r, i) => [r[0] + (i === 0 ? 0.03 : i === 2 ? -0.02 : 0), r[1] + (i === 0 ? 0.007 : i === 2 ? -0.004 : 0), r[2] + 0.009, r[3] + 0.009, r[4] + 0.009] as Ring), suit2)); T.add(trunk([rings[5], rings[6], rings[7], rings[8], rings[9]], skin, false, true)); }
    else { T.add(trunk(rings.slice(cutAt), upper, false, true)); if (!bare) T.add(trunk([rings[6], rings[7]].map((r, i) => [r[0] + (i ? -0.02 : 0.02), r[1], r[2] + 0.008, r[3] + 0.008, r[4] + 0.008] as Ring), suit2)); }
    this.head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 14), skin); this.head.position.set(0.64, 0.25, 0); this.head.scale.set(0.9, 0.98, 0.8); T.add(this.head);
    // hair and hat: a group on the head whose +y is the crown and -x the back of the head
    const hd = new THREE.Group(); hd.position.copy(this.head.position); hd.rotation.z = 0.5; hd.scale.set(0.92, 0.96, 0.84); T.add(hd); this.top = hd;
    const R = 0.105, ball = (r: number, x: number, y: number, z: number, m: THREE.Material, sx = 1, sy = 1, sz = 1) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), m); b.position.set(x, y, z); b.scale.set(sx, sy, sz); b.castShadow = true; hd.add(b); return b; };
    const dome = (r: number, cover: number, m: THREE.Material) => { const d = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 10, 0, Math.PI * 2, 0, Math.PI * cover), m); d.castShadow = true; hd.add(d); return d; };
    const hat = look.hat ?? 0, c0 = look.cut ?? 0, cut = hat && (c0 === 3 || c0 === 4 || c0 === 5) ? 0 : c0; // tall hair does not fit under a hat
    if (cut === 7) dome(R + 0.004, 0.5, hair); else dome(R + 0.012, cut === 4 ? 0.42 : 0.6, hair);
    if (cut === 1) { for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; ball(0.045, Math.cos(a) * 0.09, 0.02 + 0.02 * Math.sin(i * 2.3), Math.sin(a) * 0.09, hair, 1, 1.3, 1); } if (!hat) ball(0.06, 0.02, 0.085, 0, hair, 1.3, 0.7, 1.2); }
    else if (cut === 2) { ball(0.085, -0.1, -0.05, 0, hair, 0.6, 1.35, 0.95); ball(0.05, -0.07, 0.02, 0.07, hair, 1, 1.5, 0.7); ball(0.05, -0.07, 0.02, -0.07, hair, 1, 1.5, 0.7); }
    else if (cut === 3) { ball(0.05, -0.06, 0.115, 0, hair); }
    else if (cut === 4) { for (let i = 0; i < 6; i++) { const a = -0.9 + i * 0.42; ball(0.036, Math.sin(a) * 0.12, Math.cos(a) * 0.12, 0, hair, 1.1, 1.5, 0.55).rotation.z = -a; } }
    else if (cut === 5) { ball(0.15, -0.012, 0.035, 0, hair, 1, 0.95, 1.05); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; ball(0.05, Math.cos(a) * 0.13 - 0.01, 0.04 + 0.05 * Math.sin(i * 1.7), Math.sin(a) * 0.13, hair); } }
    else if (cut === 6) { ball(0.04, -0.11, 0.05, 0, hair); const tail = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.24, 8), hair); tail.position.set(-0.17, -0.04, 0); tail.rotation.z = -0.5; tail.castShadow = true; hd.add(tail); }
    if (hat) { const hm = M(look.hatColor ?? 0xf2efe6, 0.8);
      if (hat === 1) { dome(R + 0.022, 0.5, hm); const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.012, 14, 1, false, -Math.PI / 2, Math.PI), hm); brim.position.set(0.1, 0.012, 0); brim.scale.set(1.25, 1, 1); brim.rotation.z = -0.12; brim.castShadow = true; hd.add(brim); ball(0.012, 0, R + 0.022, 0, hm); }
      else if (hat === 2) { const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.118, 0.085, 16), hm); crown.position.y = 0.075; crown.castShadow = true; hd.add(crown); const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.185, 0.03, 18, 1, true), hm); (hm as THREE.MeshStandardMaterial).side = THREE.DoubleSide; brim.position.y = 0.03; brim.castShadow = true; hd.add(brim); }
      else { dome(R + 0.024, 0.52, hm); const cuff = new THREE.Mesh(new THREE.TorusGeometry(R + 0.016, 0.02, 8, 18), hm); cuff.rotation.x = Math.PI / 2; cuff.position.y = -0.004; hd.add(cuff); ball(0.03, 0, R + 0.04, 0, M(0xf2efe6, 0.9)); } }
    const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    taper(T, V(0.5, 0.155, 0), V(0.6, 0.215, 0), [[0, broad ? 0.052 : 0.043], [0.6, broad ? 0.046 : 0.038], [1, broad ? 0.045 : 0.038]], skin);
    // arms: shoulder -> elbow on the deck -> hand. The nose hand (+z) is the inside hand; the other holds the outside rail.
    // Each is a shoulder group holding an elbow group, so the arm can stroke, reach and drag. Upper arm fullest at the shoulder, forearm fullest below the elbow, thin at the wrist.
    const A = this.arms; T.add(A); const ar = broad ? 1 : 0.8;
    const arm = (sh: THREE.Vector3, el: THREE.Vector3, hand: THREE.Vector3) => { const S = new THREE.Group(); S.position.copy(sh); const E = new THREE.Group(); E.position.copy(el).sub(sh);
      taper(S, V(0, 0, 0), E.position.clone(), [[0, 0.05 * ar], [0.3, 0.054 * ar], [0.7, 0.045 * ar], [1, 0.04 * ar]], bare ? skin : suit); const f = hand.clone().sub(el); taper(E, V(0, 0, 0), f, [[0, 0.04 * ar], [0.25, 0.044 * ar], [0.75, 0.032 * ar], [1, 0.027 * ar]], short ? skin : suit);
      const h = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), skin); h.position.copy(f).multiplyScalar(1.1); h.scale.set(1.25, 0.5, 0.9); h.lookAt(h.position.clone().add(f)); h.rotateY(Math.PI / 2); E.add(h); S.add(E); A.add(S); return { S, E }; };
    const sz = W.sh - 0.035; this.armIn = arm(V(0.45, 0.12, sz), V(0.6, -0.02, sz + 0.03), V(0.88, 0.0, 0.1)); this.armOut = arm(V(0.45, 0.12, -sz), V(0.57, -0.02, -sz - 0.05), V(0.75, 0.0, -0.265));
    // legs trail off the tail: a full thigh narrowing to the knee, a calf that swells and runs down to a thin ankle, fins on the feet
    const lr = broad ? 1 : curvy ? 0.98 : 0.9;
    for (const [G, z] of [[this.legL, -W.hip * 0.5], [this.legR, W.hip * 0.5]] as const) { G.position.set(-0.03, 0.055, z); const knee = V(-0.44, -0.02, z * 0.25);
      taper(G, V(0, 0, 0), knee, [[0, 0.08 * lr], [0.3, 0.079 * lr], [0.75, 0.06 * lr], [1, 0.051 * lr]], bare ? skin : suit); if (bare && !fem) taper(G, V(0.01, 0, 0), knee.clone().multiplyScalar(0.55), [[0, 0.085], [0.5, 0.084], [1, 0.078]], suit2); else if (short && !bare) taper(G, V(0.01, 0, 0), knee.clone().multiplyScalar(0.5), [[0, 0.083 * lr], [1, 0.074 * lr]], suit);
      const shin = new THREE.Group(); shin.position.copy(knee); taper(shin, V(0, 0, 0), V(-0.4, 0.085, 0), [[0, 0.048 * lr], [0.28, 0.056 * lr], [0.7, 0.038 * lr], [1, 0.03 * lr]], short ? skin : suit);
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.025, 0.17), fin); f.position.set(-0.56, 0.15, 0); f.rotation.z = -0.35; shin.add(f); G.add(shin); (G as any).shin = shin; T.add(G); }
    B.add(T); B.add(this.board); this.spin.add(B); this.root.add(this.spin);
    this.root.traverse(o => { (o as THREE.Mesh).castShadow = true; });
  }
  /** Which side the wave face is on: +1 puts the inside (nose) hand on the rider's left, as on a wave whose open face is toward +x. */
  setSide(side: 1 | -1) { this.arms.scale.z = side > 0 ? -1 : 1; this.sideZ = side > 0 ? -1 : 1; }
  /**
   * Small procedural animation. kick 0..1 leg flutter, arch 0..1 chest up, tuck 0..1 knees in for airs.
   * `more`: stroke 0..1 arms paddling; lean -1..1 toward the rider's right, the body shifts onto that rail; stall 0..1 slid back with the legs down;
   * drag 0..1 the inside hand reaching into the wave face; dive 0..1 arms straight on the nose, one knee on the tail.
   */
  pose(time: number, kick: number, arch: number, tuck: number, more?: { stroke?: number; lean?: number; stall?: number; drag?: number; dive?: number; float?: number }) {
    const st = more?.stroke ?? 0, lean = more?.lean ?? 0, stall = more?.stall ?? 0, drag = more?.drag ?? 0, dive = more?.dive ?? 0, fl = more?.float ?? 0, z = this.sideZ;
    const k = Math.sin(time * 14) * 0.13 * kick; this.legL.rotation.z = k - tuck * 0.15 + stall * 0.28 + dive * 0.1 - fl * 0.1; this.legR.rotation.z = -k - tuck * 0.15 + stall * 0.28 - dive * 0.5 - fl * 0.1;
    ((this.legL as any).shin as THREE.Group).rotation.z = -tuck * 0.9 - Math.max(0, k) * 0.6 + stall * 0.35; ((this.legR as any).shin as THREE.Group).rotation.z = -tuck * 0.9 - Math.max(0, -k) * 0.6 + stall * 0.35 - dive * 1.1;
    const T = this.torso; T.rotation.z = arch * 0.08 + stall * 0.07 + dive * 0.16; T.rotation.x = -lean * 0.16; T.position.set(-0.38 - stall * 0.1 + dive * 0.05, 0.1, lean * 0.045);
    this.head.position.y = 0.25 + arch * 0.02; this.top.position.y = this.head.position.y;
    // arms: rest on the deck; alternate strokes when paddling; inside hand off the nose and into the face when dragging; both straight when diving
    // Paddling is driven by the fins. The inside hand keeps hold of the nose while the outside arm strokes: it reaches forward past the nose, digs down beside the rail and pulls back along it.
    const ph = time * 5.5, sIn = st * (1 - dive), I = this.armIn, O = this.armOut, reach = Math.sin(ph), dig = Math.max(0, -Math.cos(ph));
    I.S.rotation.set(-drag * 0.75, -drag * 1.15, dive * 0.25); I.E.rotation.set(0, drag * 0.5, -dive * 0.3);
    O.S.rotation.set(0, sIn * 0.35 * reach, sIn * (-0.1 - 0.35 * dig) + dive * 0.25); O.E.rotation.set(0, sIn * (0.25 + 0.5 * reach), -sIn * 0.5 * dig - dive * 0.3);
    void z;
  }
  dispose() { this.root.traverse(o => (o as THREE.Mesh).geometry?.dispose()); this.mats.forEach(m => m.dispose()); }
}
