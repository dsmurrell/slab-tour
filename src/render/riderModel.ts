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
    // rider, prone: hips near the tail, chest up on the elbows
    const B = this.body, T = this.torso; T.position.set(-0.38, 0.1, 0);
    // An athlete's shape: shoulders wider than the waist, a waist narrower than the hips, long toned limbs. `build` moves those proportions; `outfit` decides what is suit and what is skin.
    const build = look.build ?? 0, fit = look.outfit ?? 0, broad = build === 0, curvy = build === 1, bare = fit === 2, short = fit >= 1;
    const sw = broad ? 1.5 : curvy ? 1.22 : 1.3, ww = broad ? 1.02 : curvy ? 0.88 : 0.92, hw2 = broad ? 1.14 : curvy ? 1.42 : 1.16, torsoM = bare ? skin : suit;
    const chest = cap(broad ? 0.122 : 0.108, 0.16, torsoM); chest.rotation.z = Math.PI / 2 - 0.24; chest.position.set(0.37, 0.1, 0); chest.scale.set(1, 1, sw); T.add(chest);
    const waist = cap(0.098, 0.16, torsoM); waist.rotation.z = Math.PI / 2 - 0.12; waist.position.set(0.19, 0.055, 0); waist.scale.set(0.92, 1, ww); T.add(waist);
    const hips = cap(0.112, 0.1, bare || short ? suit2 : suit); hips.rotation.z = Math.PI / 2; hips.position.set(0.02, 0.035, 0); hips.scale.set(1, 1, hw2); T.add(hips);
    for (const z of [-1, 1]) { const g = new THREE.Mesh(new THREE.SphereGeometry(curvy ? 0.098 : 0.088, 12, 9), bare || short ? suit2 : suit); g.position.set(-0.02, 0.075, z * (curvy ? 0.075 : 0.062)); g.scale.set(1.15, 0.9, 1); T.add(g);
      const sho = new THREE.Mesh(new THREE.SphereGeometry(broad ? 0.068 : 0.054, 10, 8), bare ? skin : suit); sho.position.set(0.455, 0.125, z * 0.118 * sw); T.add(sho); }
    if (!bare) { const band = cap((broad ? 0.122 : 0.108) + 0.003, 0.04, suit2); band.rotation.z = Math.PI / 2 - 0.24; band.position.set(0.4, 0.108, 0); band.scale.set(1, 1, sw + 0.01); T.add(band); }
    else if (!broad) { const topB = cap(0.111, 0.05, suit2); topB.rotation.z = Math.PI / 2 - 0.24; topB.position.set(0.4, 0.108, 0); topB.scale.set(1, 1, sw + 0.01); T.add(topB); }
    else if (build === 0) { for (const z of [-1, 1]) { const pec = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), skin); pec.position.set(0.4, 0.07, z * 0.075); pec.scale.set(1.1, 0.7, 1.15); T.add(pec); } }
    this.head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 10), skin); this.head.position.set(0.62, 0.24, 0); T.add(this.head);
    // hair and hat: a group on the head whose +y is the crown and -x the back of the head
    const hd = new THREE.Group(); hd.position.copy(this.head.position); hd.rotation.z = 0.5; T.add(hd); this.top = hd;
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
    const neck = cap(0.05, 0.05, skin); neck.position.set(0.53, 0.18, 0); neck.rotation.z = -0.9; T.add(neck);
    const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    // arms: shoulders -> elbows on the deck -> hands. The nose hand (+z) is the inside hand; the other holds the outside rail.
    // Each is a shoulder group holding an elbow group, so the arm can stroke, reach and drag.
    const A = this.arms; T.add(A);
    const arm = (sh: THREE.Vector3, el: THREE.Vector3, hand: THREE.Vector3) => { const S = new THREE.Group(); S.position.copy(sh); const E = new THREE.Group(); E.position.copy(el).sub(sh); limb(S, V(0, 0, 0), E.position.clone(), broad ? 0.05 : 0.04, bare ? skin : suit); const f = hand.clone().sub(el); limb(E, V(0, 0, 0), f, broad ? 0.04 : 0.034, short ? skin : suit); const h = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), skin); h.position.copy(f).multiplyScalar(1.07); E.add(h); S.add(E); A.add(S); return { S, E }; };
    this.armIn = arm(V(0.46, 0.12, 0.118 * sw), V(0.6, -0.02, 0.2), V(0.88, 0.0, 0.1)); this.armOut = arm(V(0.46, 0.12, -0.118 * sw), V(0.56, -0.02, -0.24), V(0.74, 0.0, -0.265));
    // legs trail off the tail, knees slightly bent, fins up
    for (const [G, z] of [[this.legL, -0.085], [this.legR, 0.085]] as const) { G.position.set(-0.06, 0.02, z); const th = limb(G, V(0, 0, 0), V(-0.42, -0.02, z * 0.4), curvy ? 0.074 : 0.068, bare ? skin : suit); th.scale.set(1, 1, 1); if (bare && broad) limb(G, V(0.02, 0, 0), V(-0.2, -0.01, z * 0.2), 0.078, suit2); const shin = new THREE.Group(); shin.position.set(-0.42, -0.02, z * 0.4); limb(shin, V(0, 0, 0), V(-0.38, 0.1, 0), 0.046, short ? skin : suit); const calf = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), short ? skin : suit); calf.position.set(-0.12, 0.03, 0); calf.scale.set(1.5, 0.95, 0.95); shin.add(calf); const f = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.025, 0.17), fin); f.position.set(-0.54, 0.16, 0); f.rotation.z = -0.35; shin.add(f); G.add(shin); (G as any).shin = shin; T.add(G); }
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
  pose(time: number, kick: number, arch: number, tuck: number, more?: { stroke?: number; lean?: number; stall?: number; drag?: number; dive?: number }) {
    const st = more?.stroke ?? 0, lean = more?.lean ?? 0, stall = more?.stall ?? 0, drag = more?.drag ?? 0, dive = more?.dive ?? 0, z = this.sideZ;
    const k = Math.sin(time * 14) * 0.22 * kick; this.legL.rotation.z = k - tuck * 0.15 + stall * 0.28 + dive * 0.1; this.legR.rotation.z = -k - tuck * 0.15 + stall * 0.28 - dive * 0.5;
    ((this.legL as any).shin as THREE.Group).rotation.z = -tuck * 0.9 - Math.max(0, k) * 0.6 + stall * 0.35; ((this.legR as any).shin as THREE.Group).rotation.z = -tuck * 0.9 - Math.max(0, -k) * 0.6 + stall * 0.35 - dive * 1.1;
    const T = this.torso; T.rotation.z = arch * 0.08 + stall * 0.07 + dive * 0.16; T.rotation.x = -lean * 0.16; T.position.set(-0.38 - stall * 0.1 + dive * 0.05, 0.1, lean * 0.045);
    this.head.position.y = 0.24 + arch * 0.02; this.top.position.y = this.head.position.y;
    // arms: rest on the deck; alternate strokes when paddling; inside hand off the nose and into the face when dragging; both straight when diving
    const ph = time * 7.5, sIn = st * (1 - drag) * (1 - dive), I = this.armIn, O = this.armOut;
    I.S.rotation.set(-0.55 * sIn - drag * 0.75, -drag * 1.15, sIn * (-0.25 + 0.85 * Math.sin(ph)) + dive * 0.25); I.E.rotation.set(0, 0, sIn * (0.35 + 0.35 * Math.cos(ph)) - dive * 0.3); I.E.rotation.y = drag * 0.5;
    O.S.rotation.set(0.55 * sIn, 0, sIn * (-0.25 + 0.85 * Math.sin(ph + Math.PI)) + dive * 0.25); O.E.rotation.set(0, 0, sIn * (0.35 + 0.35 * Math.cos(ph + Math.PI)) - dive * 0.3);
    void z;
  }
  dispose() { this.root.traverse(o => (o as THREE.Mesh).geometry?.dispose()); this.mats.forEach(m => m.dispose()); }
}
