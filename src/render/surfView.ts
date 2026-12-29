// Draws a surf session on the force-based wave: the water (PeelWater owns the frame), every rider on their board, the ski, and the camera.
import * as THREE from 'three';
import type { Engine } from './engine';
import { RiderModel, DEFAULT_LOOK, type RiderLook } from './riderModel';
import { PeelWater, type LookName, type Quality } from '../peel/render/water';
import type { Session, Surfer } from '../peel/session';
import { qrot } from '../peel/vec';

export type CamMode = 'chase' | 'beach' | 'high';
interface Rig { model: RiderModel; ski: THREE.Group; wake: [number, number, number, number][]; wakeT: number; tuck: number; stroke: number; stall: number; drag: number; dive: number; lean: number }
const V = () => new THREE.Vector3();

function skiModel() { // a small rescue ski with a driver, low detail
  const g = new THREE.Group(), M = (c: number, r = 0.5) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 2.2, 4, 10), M(0xf2f4f5, 0.35)); hull.rotation.z = Math.PI / 2; hull.scale.set(1, 1, 0.55); hull.position.y = 0.2;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.3, 0.42), M(0x16242c)); seat.position.set(-0.3, 0.72, 0); const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 0.7), M(0xe0452f)); bar.position.set(0.55, 0.85, 0);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.5, 4, 8), M(0xe0452f)); body.position.set(-0.1, 1.25, 0); const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), M(0xc98d6b)); head.position.set(-0.05, 1.75, 0);
  const sled = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 1.0), M(0xf0b429)); sled.position.set(-2.3, 0.12, 0); g.add(hull, seat, bar, body, head, sled); g.traverse(o => { (o as THREE.Mesh).castShadow = true; }); return g;
}

/**
 * The shore, for a sense of place and distance: wet sand running up to dry sand, dunes with grass behind, and a few palms, huts and a lifeguard tower.
 * It sits well inside the break, along the whole view. The waves are not stopped by it; what is left of them runs up the sand.
 */
function beach(S: Session): THREE.Group {
  const g = new THREE.Group(), L = S.L, x0 = S.spot(0)[0]; let z0 = -Infinity; for (let x = x0 - 160 * L; x <= x0 + 160 * L; x += 16 * L) z0 = Math.max(z0, S.breakZ(x)); z0 += 112 * L;
  const W = 1400, D = 190, nx = 70, nz = 26, geo = new THREE.PlaneGeometry(W, D, nx, nz); geo.rotateX(-Math.PI / 2); const P = geo.attributes.position, col = new Float32Array(P.count * 3), c = new THREE.Color();
  const wet = new THREE.Color(0x9a8a6c), dry = new THREE.Color(0xe9d9ae), grass = new THREE.Color(0x6f9a52), hill = new THREE.Color(0x4f7a48), h = (x: number, d: number) => d < 0 ? d * 0.09 : d < 26 ? d * 0.065 : d < 60 ? 1.7 + (d - 26) * 0.11 + Math.sin(x * 0.07) * 0.5 + Math.sin(x * 0.19 + 1) * 0.25 : 5.4 + (d - 60) * 0.16 + Math.sin(x * 0.023) * 3 + Math.sin(x * 0.011 + 2) * 4;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), d = P.getZ(i) + D / 2 - 12; P.setY(i, h(x, d)); if (d < 7) c.copy(wet); else if (d < 34) c.copy(wet).lerp(dry, Math.min(1, (d - 7) / 6)); else if (d < 62) c.copy(dry).lerp(grass, Math.min(1, (d - 34) / 16)); else c.copy(grass).lerp(hill, Math.min(1, (d - 62) / 40)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); const land = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 })); land.position.set(x0, 0, z0 + D / 2 - 12); land.receiveShadow = true; g.add(land);
  const mat = (cl: number, r = 0.9) => new THREE.MeshStandardMaterial({ color: cl, roughness: r }), trunk = mat(0x8a6a48), frond = mat(0x3f7f3a), wood = mat(0xd8c9a8), red = mat(0xd9452f), white = mat(0xf2efe6); let seed = 12345; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 26; i++) { const x = x0 + (rnd() - 0.5) * 520, d = 30 + rnd() * 26, ht = 5 + rnd() * 4, t = new THREE.Group(), tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, ht, 6), trunk); tr.position.y = ht / 2; tr.rotation.z = (rnd() - 0.5) * 0.25; t.add(tr);
    for (let k = 0; k < 6; k++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.55, 3.4, 5), frond); f.position.set(Math.cos(k * 1.05) * 1.3, ht - 0.25, Math.sin(k * 1.05) * 1.3); f.rotation.set(Math.sin(k * 1.05) * 1.15, 0, -Math.cos(k * 1.05) * 1.15); t.add(f); } t.position.set(x, h(x - x0, d), z0 + d); g.add(t); }
  for (let i = 0; i < 5; i++) { const x = x0 + (i - 2) * 85 + (rnd() - 0.5) * 30, d = 27 + rnd() * 4, hut = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.6, 3.4), i % 2 ? wood : white); body.position.y = 1.3; const roof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 1.6, 4), i % 2 ? red : trunk); roof.position.y = 3.4; roof.rotation.y = Math.PI / 4; hut.add(body, roof); hut.position.set(x, h(x - x0, d), z0 + d); g.add(hut); }
  { const x = x0 + 14, d = 16, tw = new THREE.Group(); for (const [px, pz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3, 5), wood); leg.position.set(px, 1.5, pz); tw.add(leg); } const cab = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.5, 2.3), white); cab.position.y = 3.75; const top = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.14, 2.7), red); top.position.y = 4.6; const flag = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.04), red); flag.position.set(1.2, 5.6, 0); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 4), wood); pole.position.set(0.75, 5.3, 0); tw.add(cab, top, flag, pole); tw.position.set(x, h(14, d), z0 + d); g.add(tw); }
  g.traverse(o => { (o as THREE.Mesh).castShadow = false; }); return g;
}
export class SurfView {
  readonly water: PeelWater; readonly camera = new THREE.PerspectiveCamera(58, 1, 0.05, 3800); readonly solids = new THREE.Scene(); mode: CamMode = 'chase'; /** 0 close behind the rider .. 1 pulled back to watch the sets. */ private zoom = 0; /** Whose eyes. */ focusId: string;
  private sun = new THREE.DirectionalLight(); private hemi = new THREE.HemisphereLight(); private rigs = new Map<string, Rig>(); private cp = V(); private ct = V(); private dir = V().set(0, 0, 1); private first = true; private want = V(); private look = V(); shake = 0;
  constructor(readonly eng: Engine, readonly session: Session, opts: { look?: LookName; quality?: Quality; riders?: Record<string, RiderLook> } = {}) {
    this.water = new PeelWater(eng, session.field, { look: opts.look ?? 'coastal', quality: opts.quality ?? 1 }); this.solids.add(this.sun, this.sun.target, this.hemi); this.focusId = session.surfers[0].id;
    this.solids.add(beach(session));
    for (const s of session.surfers) { const model = new RiderModel(opts.riders?.[s.id] ?? DEFAULT_LOOK), ski = skiModel(); ski.visible = false; model.setSide(session.opt.side); this.solids.add(model.root, ski); this.rigs.set(s.id, { model, ski, wake: [], wakeT: 0, tuck: 0, stroke: 0, stall: 0, drag: 0, dive: 0, lean: 0 }); }
  }
  setLook(l: LookName) { this.water.setLook(l); } setQuality(q: Quality) { this.water.setQuality(q); }
  private placeRider(s: Surfer, rig: Rig, t: number, dt: number) {
    const b = s.board, P = b.p, N = qrot(b.q, [0, 1, 0]), m = rig.model, r = b.ride;
    m.root.position.set(P[0] - N[0] * b.com, P[1] - N[1] * b.com, P[2] - N[2] * b.com); m.root.quaternion.set(b.q[0], b.q[1], b.q[2], b.q[3]);
    rig.tuck += ((r.airborne ? 1 : 0) - rig.tuck) * Math.min(1, dt * 8); const on = r.riding || r.airborne, side = this.session.opt.side, wet = s.phase !== 'ski' && b.status === 'active', ease = (cur: number, to: number, rate = 7) => cur + (to - cur) * Math.min(1, dt * rate);
    // The body follows what the rider is doing: arms stroke when paddling, the inside hand trails in the face in the tube and in a stall, the weight slides back to stall and onto the inside rail in a turn.
    rig.stroke = ease(rig.stroke, wet && !on && !r.diving ? Math.min(1, b.effort * 1.4) : 0); rig.stall = ease(rig.stall, on ? b.stallAmount : 0); rig.drag = ease(rig.drag, on && !r.airborne && (r.inBarrel || b.stallAmount > 0.5) ? 1 : 0, 5); rig.dive = ease(rig.dive, r.diving ? 1 : 0, 9); rig.lean = ease(rig.lean, on ? b.controls.lean : 0, 6);
    m.pose(t, Math.max(b.kickEffort, s.phase === 'ski' ? 0 : b.effort * 0.5), r.riding ? 0.6 : 0.25, rig.tuck, { stroke: rig.stroke, lean: rig.lean, stall: rig.stall, drag: rig.drag, dive: rig.dive }); void side;
    rig.ski.visible = s.phase === 'ski'; if (s.phase === 'ski') { const F = qrot(b.q, [1, 0, 0]), h = Math.atan2(-F[2], F[0]), y = this.session.field.heightAt(P[0] + F[0] * 2.6, P[2] + F[2] * 2.6, t); rig.ski.position.set(P[0] + F[0] * 2.6, y, P[2] + F[2] * 2.6); rig.ski.rotation.set(0, h, 0); }
    // foam trail: a point every few centimetres of travel while the hull is in the water and moving
    if (s.id === this.focusId) { const sp = Math.hypot(b.v[0], b.v[2]); rig.wakeT += dt; if (b.wet > 0.2 && sp > 1.6 && rig.wakeT > 0.05) { rig.wakeT = 0; rig.wake.unshift([P[0], P[1], P[2], t]); if (rig.wake.length > 40) rig.wake.pop(); } while (rig.wake.length && t - rig.wake[rig.wake.length - 1][3] > 4) rig.wake.pop(); }
  }
  /** Draw the frame for session time now. `dt` is wall seconds since the last frame (for smoothing only). */
  render(dt: number) {
    const S = this.session, t = S.t, eng = this.eng, Lt = this.water.lighting, me = S.surfer(this.focusId), b = me.board, P = b.p, L = S.L;
    for (const s of S.surfers) this.placeRider(s, this.rigs.get(s.id)!, t, dt);
    this.sun.color.setRGB(...Lt.sunColor); this.sun.intensity = Lt.sunIntensity; this.sun.position.set(P[0] + Lt.sunDir[0] * 50, P[1] + Lt.sunDir[1] * 50, P[2] + Lt.sunDir[2] * 50); this.sun.target.position.set(P[0], P[1], P[2]); this.hemi.color.setRGB(...Lt.ambientSky); this.hemi.groundColor.setRGB(...Lt.ambientGround); this.hemi.intensity = Lt.ambientIntensity;
    // Camera. Follow the direction of travel (the nose when slow), smoothed, and sit behind, above and to the beach side so the wave never comes between the lens and the rider.
    const F = qrot(b.q, [1, 0, 0]), sp = Math.hypot(b.v[0], b.v[2]), k = Math.min(1, sp / 3), dx = b.v[0] / (sp || 1) * k + F[0] * (1 - k), dz = b.v[2] / (sp || 1) * k + F[2] * (1 - k), dl = Math.hypot(dx, dz) || 1, riding = me.phase === 'riding', r = b.ride;
    // Waiting in the line-up the camera looks out to sea whatever way the rider is turned, so the sets can be seen coming and the wave stays in view through the take-off.
    // It pulls back and up while the next wave is far off, and comes in close as it arrives.
    const cw = Math.sqrt(L), waiting = this.mode === 'chase' && me.phase === 'lineup' && !r.riding && b.status === 'active', zoomTo = waiting ? Math.max(0, Math.min(1, (me.eta - 2 * cw) / (7 * cw))) : 0; this.zoom += (zoomTo - this.zoom) * (1 - Math.exp(-dt * 1.2));
    if (waiting) this.look.set(0, 0, -1); else this.look.set(dx / dl, 0, dz / dl);
    if (this.first) this.dir.copy(this.look); else { const a0 = Math.atan2(this.dir.x, this.dir.z), a1 = Math.atan2(this.look.x, this.look.z); let d = a1 - a0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; const a = a0 + d * (1 - Math.exp(-dt * (riding ? 2.2 : 1.6))); this.dir.set(Math.sin(a), 0, Math.cos(a)); }
    const sc = 0.75 + 0.55 * L, want = this.want;
    if (this.mode === 'chase') { // Riding, the lens stays about a board length off the water and close behind whatever the size of the wave, so a big wave stands over the rider and is not shrunk to fit the frame.
      const z = this.zoom, near = 0.85 + 0.12 * L, back = riding ? 4.4 * near : (4.8 + 6.5 * z) * sc, up = riding ? (r.inBarrel ? 0.75 : 1.05) * near : (1.9 + 3.2 * z) * sc, shore = riding ? (r.inBarrel ? 0.5 : 2.2) * near : 0; want.set(P[0] - this.dir.x * back, P[1] + up, P[2] - this.dir.z * back + shore); }
    else if (this.mode === 'beach') want.set(P[0] + S.opt.side * 5 * sc, 1.5 * sc, P[2] + 10 * sc); else want.set(P[0] - this.dir.x * 9, P[1] + 9 * sc, P[2] - this.dir.z * 9 + 5);
    if (this.first) { this.cp.copy(want); this.first = false; } else this.cp.lerp(want, 1 - Math.exp(-dt * (riding ? 5 : 3)));
    const floor = S.field.heightAt(this.cp.x, this.cp.z, t) + 0.35 * sc; if (this.cp.y < floor) this.cp.y = floor;
    const ahead = this.mode === 'chase' ? 1.6 + 7 * this.zoom : 0; this.ct.set(P[0] + this.dir.x * ahead, P[1] + 0.35, P[2] + this.dir.z * ahead);
    const cam = this.camera; cam.position.copy(this.cp); if (this.shake > 0) { cam.position.x += (Math.random() - 0.5) * this.shake; cam.position.y += (Math.random() - 0.5) * this.shake; this.shake = Math.max(0, this.shake - dt * 1.5); }
    cam.up.set(0, 1, 0); cam.lookAt(this.ct); cam.aspect = eng.w / eng.h; cam.fov = eng.w < eng.h ? 74 : 58; cam.updateProjectionMatrix();
    const R = qrot(b.q, [0, 0, 1]), rig = this.rigs.get(me.id)!;
    this.water.render(t, cam, { focus: [P[0], P[1], P[2]], solids: this.solids, wake: rig.wake, board: me.phase === 'ski' ? undefined : { position: [P[0], P[1], P[2]], forward: F, right: R, length: 1.06, width: 0.55 } });
  }
  resize() { this.water.resize(); }
  dispose() { for (const r of this.rigs.values()) r.model.dispose(); this.water.dispose(); }
}
