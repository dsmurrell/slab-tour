// Small living details in the ride scene: gulls overhead and the water patrol ski idling in the channel.
import * as THREE from 'three';
const lin = (h: number) => { const c = new THREE.Color(); c.setHex(h); return c; };
export class Extras {
  readonly group = new THREE.Group(); private gulls: { g: THREE.Group; l: THREE.Mesh; r: THREE.Mesh; ph: number; rad: number; h: number; sp: number; cx: number; cz: number }[] = []; private ski = new THREE.Group(); private floaters: { o: THREE.Object3D; x: number; z: number; rot: number }[] = [];
  constructor(seed: number) {
    let s = seed * 7 + 3; const rnd = () => { s = (s * 16807) % 2147483647; return (s & 0xffff) / 0xffff; };
    const wing = new THREE.BufferGeometry(); wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.75, 0.08, 0.1, 0.35, 0, -0.22, 0.75, 0.08, 0.1, 1.25, -0.05, -0.05, 0.35, 0, -0.22], 3)); wing.computeVertexNormals();
    const wm = new THREE.MeshBasicMaterial({ color: lin(0xf4f4f0), side: THREE.DoubleSide }), bm = new THREE.MeshBasicMaterial({ color: lin(0xdadad2) });
    for (let i = 0; i < 6; i++) { const g = new THREE.Group(), l = new THREE.Mesh(wing, wm), r = new THREE.Mesh(wing, wm); r.scale.x = -1; const b = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.5, 5), bm); b.rotation.x = Math.PI / 2; g.add(l, r, b); this.group.add(g); this.gulls.push({ g, l, r, ph: rnd() * 6.28, rad: 14 + rnd() * 22, h: 7 + rnd() * 9, sp: (0.25 + rnd() * 0.2) * (rnd() < 0.5 ? -1 : 1), cx: (rnd() - 0.5) * 50, cz: -18 - rnd() * 40 }); }
    // patrol ski: hull, seat, rider
    const M = (c: number, rough = 0.5) => new THREE.MeshStandardMaterial({ color: c, roughness: rough });
    const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 2.0, 4, 10), M(0xf2f2ee, 0.3)); hull.rotation.z = Math.PI / 2; hull.scale.set(1, 1, 1.15); hull.position.y = 0.18;
    const stripe = new THREE.Mesh(new THREE.CapsuleGeometry(0.43, 1.2, 4, 10), M(0xff5a3c, 0.4)); stripe.rotation.z = Math.PI / 2; stripe.scale.set(0.5, 1, 1.16); stripe.position.set(0.1, 0.3, 0);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.25, 0.42), M(0x16202c, 0.8)); seat.position.set(-0.25, 0.68, 0); const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.35, 0.7), M(0x16202c)); bar.position.set(0.45, 0.85, 0);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.5, 4, 8), M(0xffc93c, 0.7)); body.position.set(-0.2, 1.2, 0); body.rotation.z = -0.25; const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), M(0xd9a27a, 0.7)); head.position.set(-0.08, 1.72, 0);
    const sled = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 1.0), M(0xffc93c, 0.8)); sled.position.set(-2.2, 0.1, 0);
    this.ski.add(hull, stripe, seat, bar, body, head, sled); this.group.add(this.ski); this.floaters.push({ o: this.ski, x: 0, z: -12, rot: 2.6 });
    // riders waiting out the back, sitting on their boards
    const cols = [0xff5a3c, 0x23b5c4, 0xb6e34a, 0xf2f2ee];
    for (let i = 0; i < 4; i++) { const g = new THREE.Group(), bd = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.07, 0.5), M(cols[i], 0.7)); bd.position.y = 0.02; bd.rotation.z = 0.25; const t = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.42, 4, 8), M(0x16202c, 0.6)); t.position.set(-0.1, 0.42, 0); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), M([0xd9a27a, 0xb0774f, 0xf2c9a5, 0x7d4e31][i], 0.7)); hd.position.set(-0.08, 0.86, 0); g.add(bd, t, hd); this.group.add(g); this.floaters.push({ o: g, x: 0, z: -10, rot: rnd() * 6.28 }); }
  }
  /** riderX is in world units along the wave; dir is the way the wave peels on screen. */
  update(dt: number, time: number, riderX: number, dir: number, z0: number) {
    for (const b of this.gulls) { const a = b.ph + time * b.sp, x = riderX + b.cx + Math.cos(a) * b.rad, z = b.cz + Math.sin(a) * b.rad * 0.6; b.g.position.set(x, b.h + Math.sin(time * 0.7 + b.ph) * 1.2, z); b.g.rotation.y = -a + (b.sp > 0 ? -Math.PI / 2 : Math.PI / 2) + Math.PI / 2; const f = Math.sin(time * 5.5 + b.ph * 3) * 0.55; b.l.rotation.z = f; b.r.rotation.z = -f; }
    // things fixed in the sea out the back: the wave leaves them behind, so they slide past as you ride
    for (let k = 0; k < this.floaters.length; k++) { const f = this.floaters[k]; f.z -= 2.2 * dt; const rel = (f.x - riderX) * dir; if (rel < -45 || f.z < -70) { f.x = riderX + dir * (55 + (k * 37 % 50)); f.z = -9 - (k * 13 % 9); }
      f.o.position.set(f.x, Math.sin(time * 1.5 + k * 2.1) * 0.12 - (k ? 0.05 : 0), f.z); f.o.rotation.set(Math.sin(time * 1.3 + k) * 0.05, f.rot + (dir > 0 ? 0 : Math.PI), Math.sin(time * 1.1 + k) * 0.05); }
    void z0;
  }
  reset(riderX: number, dir: number) { this.floaters.forEach((f, k) => { f.x = riderX + dir * (8 + k * 24); f.z = -9 - (k * 13 % 9) - k * 2; }); }
  dispose() { this.group.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose(); const mt = m.material as THREE.Material | undefined; mt?.dispose?.(); }); }
}
