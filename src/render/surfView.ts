// Draws a surf session on the force-based wave: the water (PeelWater owns the frame), every rider on their board, the ski, and the camera.
import * as THREE from 'three';
import type { Engine } from './engine';
import { RiderModel, DEFAULT_LOOK, type RiderLook } from './riderModel';
import { PeelWater, type LookName, type Quality } from '../peel/render/water';
import type { Session, Surfer } from '../peel/session';
import { qrot } from '../peel/vec';

export type CamMode = 'chase' | 'beach' | 'high';
interface Rig { model: RiderModel; ski: THREE.Group; wake: [number, number, number, number][]; wakeT: number; tuck: number }
const V = () => new THREE.Vector3();

function skiModel() { // a small rescue ski with a driver, low detail
  const g = new THREE.Group(), M = (c: number, r = 0.5) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 2.2, 4, 10), M(0xf2f4f5, 0.35)); hull.rotation.z = Math.PI / 2; hull.scale.set(1, 1, 0.55); hull.position.y = 0.2;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.3, 0.42), M(0x16242c)); seat.position.set(-0.3, 0.72, 0); const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 0.7), M(0xe0452f)); bar.position.set(0.55, 0.85, 0);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.5, 4, 8), M(0xe0452f)); body.position.set(-0.1, 1.25, 0); const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), M(0xc98d6b)); head.position.set(-0.05, 1.75, 0);
  const sled = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 1.0), M(0xf0b429)); sled.position.set(-2.3, 0.12, 0); g.add(hull, seat, bar, body, head, sled); g.traverse(o => { (o as THREE.Mesh).castShadow = true; }); return g;
}

export class SurfView {
  readonly water: PeelWater; readonly camera = new THREE.PerspectiveCamera(58, 1, 0.05, 3800); readonly solids = new THREE.Scene(); mode: CamMode = 'chase'; /** Whose eyes. */ focusId: string;
  private sun = new THREE.DirectionalLight(); private hemi = new THREE.HemisphereLight(); private rigs = new Map<string, Rig>(); private cp = V(); private ct = V(); private dir = V().set(0, 0, 1); private first = true; private want = V(); private look = V(); shake = 0;
  constructor(readonly eng: Engine, readonly session: Session, opts: { look?: LookName; quality?: Quality; riders?: Record<string, RiderLook> } = {}) {
    this.water = new PeelWater(eng, session.field, { look: opts.look ?? 'coastal', quality: opts.quality ?? 1 }); this.solids.add(this.sun, this.sun.target, this.hemi); this.focusId = session.surfers[0].id;
    for (const s of session.surfers) { const model = new RiderModel(opts.riders?.[s.id] ?? DEFAULT_LOOK), ski = skiModel(); ski.visible = false; this.solids.add(model.root, ski); this.rigs.set(s.id, { model, ski, wake: [], wakeT: 0, tuck: 0 }); }
  }
  setLook(l: LookName) { this.water.setLook(l); } setQuality(q: Quality) { this.water.setQuality(q); }
  private placeRider(s: Surfer, rig: Rig, t: number, dt: number) {
    const b = s.board, P = b.p, N = qrot(b.q, [0, 1, 0]), m = rig.model, r = b.ride;
    m.root.position.set(P[0] - N[0] * b.com, P[1] - N[1] * b.com, P[2] - N[2] * b.com); m.root.quaternion.set(b.q[0], b.q[1], b.q[2], b.q[3]);
    rig.tuck += ((r.airborne ? 1 : 0) - rig.tuck) * Math.min(1, dt * 8); m.pose(t, Math.max(b.kickEffort, s.phase === 'ski' ? 0 : b.effort * 0.5), r.riding ? 0.6 : 0.25, rig.tuck);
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
    this.look.set(dx / dl, 0, dz / dl); if (this.first) this.dir.copy(this.look); else this.dir.lerp(this.look, 1 - Math.exp(-dt * (riding ? 2.2 : 1.4))).normalize();
    const sc = 0.75 + 0.55 * L, want = this.want;
    if (this.mode === 'chase') { const back = (riding ? 4.2 : 4.8) * sc, up = (riding ? 1.5 : 1.9) * sc, shore = riding ? (r.inBarrel ? 0.6 : 2.4) * sc : 0; want.set(P[0] - this.dir.x * back, P[1] + up, P[2] - this.dir.z * back + shore); }
    else if (this.mode === 'beach') want.set(P[0] + S.opt.side * 5 * sc, 1.5 * sc, P[2] + 10 * sc); else want.set(P[0] - this.dir.x * 9, P[1] + 9 * sc, P[2] - this.dir.z * 9 + 5);
    if (this.first) { this.cp.copy(want); this.first = false; } else this.cp.lerp(want, 1 - Math.exp(-dt * (riding ? 5 : 3)));
    const floor = S.field.heightAt(this.cp.x, this.cp.z, t) + 0.35 * sc; if (this.cp.y < floor) this.cp.y = floor;
    const ahead = this.mode === 'chase' ? 1.6 : 0; this.ct.set(P[0] + this.dir.x * ahead, P[1] + 0.35, P[2] + this.dir.z * ahead);
    const cam = this.camera; cam.position.copy(this.cp); if (this.shake > 0) { cam.position.x += (Math.random() - 0.5) * this.shake; cam.position.y += (Math.random() - 0.5) * this.shake; this.shake = Math.max(0, this.shake - dt * 1.5); }
    cam.up.set(0, 1, 0); cam.lookAt(this.ct); cam.aspect = eng.w / eng.h; cam.fov = eng.w < eng.h ? 74 : 58; cam.updateProjectionMatrix();
    const R = qrot(b.q, [0, 0, 1]), rig = this.rigs.get(me.id)!;
    this.water.render(t, cam, { focus: [P[0], P[1], P[2]], solids: this.solids, wake: rig.wake, board: me.phase === 'ski' ? undefined : { position: [P[0], P[1], P[2]], forward: F, right: R, length: 1.06, width: 0.55 } });
  }
  resize() { this.water.resize(); }
  dispose() { for (const r of this.rigs.values()) r.model.dispose(); this.water.dispose(); }
}
