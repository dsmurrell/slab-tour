// The rider and board, built from simple shapes. Local axes: +X nose, +Y up off the deck, +Z rider's right.
import * as THREE from 'three';
export interface RiderLook { deck: number; slick: number; rail: number; suit: number; suit2: number; skin: number; hair: number; fins: number; tail?: 'crescent' | 'bat'; }
export const DEFAULT_LOOK: RiderLook = { deck: 0xffd23f, slick: 0x1a1a22, rail: 0xff5a3c, suit: 0x16202c, suit2: 0x1fb6a6, skin: 0xd9a27a, hair: 0x3a2a1c, fins: 0xff5a3c };
const cap = (r: number, l: number, m: THREE.Material) => new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 4, 10), m);
function limb(parent: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material) { const d = b.clone().sub(a), l = d.length(), c = cap(r, Math.max(0.01, l - r * 0.6), m); c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); c.castShadow = true; parent.add(c); return c; }
export class RiderModel {
  readonly root = new THREE.Group(); readonly spin = new THREE.Group(); readonly body = new THREE.Group(); readonly board = new THREE.Group();
  private legL = new THREE.Group(); private legR = new THREE.Group(); private torso = new THREE.Group(); private head!: THREE.Mesh; private mats: THREE.Material[] = [];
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
    const chest = cap(0.125, 0.3, suit); chest.rotation.z = Math.PI / 2 - 0.2; chest.position.set(0.3, 0.085, 0); chest.scale.set(1, 1, 1.3); T.add(chest);
    const band = cap(0.128, 0.05, suit2); band.rotation.z = Math.PI / 2 - 0.2; band.position.set(0.37, 0.1, 0); band.scale.set(1, 1, 1.31); T.add(band);
    const hips = cap(0.115, 0.14, suit); hips.rotation.z = Math.PI / 2; hips.position.set(0.02, 0.03, 0); hips.scale.set(1, 1, 1.25); T.add(hips);
    this.head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 10), skin); this.head.position.set(0.62, 0.24, 0); T.add(this.head);
    const hr = new THREE.Mesh(new THREE.SphereGeometry(0.111, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hair); hr.position.copy(this.head.position); hr.rotation.z = 0.5; T.add(hr);
    const neck = cap(0.05, 0.05, skin); neck.position.set(0.53, 0.18, 0); neck.rotation.z = -0.9; T.add(neck);
    const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    // arms: shoulders -> elbows on the deck -> hands on nose and rail
    limb(T, V(0.46, 0.12, 0.15), V(0.6, -0.02, 0.2), 0.045, suit); limb(T, V(0.6, -0.02, 0.2), V(0.88, 0.0, 0.1), 0.04, suit); const hR = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), skin); hR.position.set(0.9, 0.0, 0.09); T.add(hR);
    limb(T, V(0.46, 0.12, -0.15), V(0.56, -0.02, -0.24), 0.045, suit); limb(T, V(0.56, -0.02, -0.24), V(0.74, 0.0, -0.265), 0.04, suit); const hL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), skin); hL.position.set(0.76, 0.0, -0.265); T.add(hL);
    // legs trail off the tail, knees slightly bent, fins up
    for (const [G, z] of [[this.legL, -0.085], [this.legR, 0.085]] as const) { G.position.set(-0.06, 0.02, z); limb(G, V(0, 0, 0), V(-0.4, -0.02, z * 0.4), 0.07, suit); const shin = new THREE.Group(); shin.position.set(-0.4, -0.02, z * 0.4); limb(shin, V(0, 0, 0), V(-0.36, 0.1, 0), 0.052, suit); const f = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.025, 0.17), fin); f.position.set(-0.52, 0.16, 0); f.rotation.z = -0.35; shin.add(f); G.add(shin); (G as any).shin = shin; T.add(G); }
    B.add(T); B.add(this.board); this.spin.add(B); this.root.add(this.spin);
    this.root.traverse(o => { (o as THREE.Mesh).castShadow = true; });
  }
  /** Small procedural animation. kick 0..1 leg flutter, arch 0..1 chest up, tuck 0..1 knees in for airs. */
  pose(time: number, kick: number, arch: number, tuck: number) {
    const k = Math.sin(time * 14) * 0.22 * kick; this.legL.rotation.z = k - tuck * 0.15; this.legR.rotation.z = -k - tuck * 0.15;
    ((this.legL as any).shin as THREE.Group).rotation.z = -tuck * 0.9 - Math.max(0, k) * 0.6; ((this.legR as any).shin as THREE.Group).rotation.z = -tuck * 0.9 - Math.max(0, -k) * 0.6;
    this.torso.rotation.z = arch * 0.08; this.head.position.y = 0.24 + arch * 0.02;
  }
  dispose() { this.root.traverse(o => (o as THREE.Mesh).geometry?.dispose()); this.mats.forEach(m => m.dispose()); }
}
