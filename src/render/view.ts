// Draws one ride: wave, sky, rider, spray, camera.
import * as THREE from 'three';
import type { Engine } from './engine';
import { WaterMesh } from './water';
import { Sky } from './sky';
import { Spray, Wake } from './fx';
import { RiderModel, DEFAULT_LOOK, type RiderLook } from './riderModel';
import { LOOKS, type Look } from './looks';
import { Extras } from './extras';
import type { Spot } from '../sim/spots';
import { Wave, newSample, facePoint, type Sample } from '../sim/wave';
import type { Ride, Ev } from '../sim/ride';
import { clamp, lerp } from '../sim/math';

const v3 = () => new THREE.Vector3();
export class RideView {
  readonly scene = new THREE.Scene(); readonly cam = new THREE.PerspectiveCamera(50, 1, 0.1, 2500);
  readonly water: WaterMesh; readonly sky: Sky; readonly spray: Spray; readonly wakeTrail: Wake; readonly extras: Extras; readonly rider: RiderModel; readonly look: Look; readonly dir: number;
  ride: Ride | null = null; time = 0; shake = 0; shakeOn = true; camMode: 'ride' | 'orbit' = 'ride'; orbit = 0;
  private s: Sample = newSample(); private s2: Sample = newSample(); private fp2: [number, number, number] = [0, 0, 0]; private fp: [number, number, number] = [0, 0, 0]; private rp = v3(); private camP = v3(); private camL = v3(); private first = true; private F = v3(); private Nn = v3(); private Rr = v3(); private m4 = new THREE.Matrix4(); private q = new THREE.Quaternion(); private qa = new THREE.Quaternion();
  private sun: THREE.DirectionalLight; private outSplash = false; private tuck = 0; private prevV = 0; private landKick = 0; private wake = 0;
  constructor(readonly eng: Engine, readonly spot: Spot, riderLook: RiderLook = DEFAULT_LOOK) {
    const look = this.look = LOOKS[spot.look]; this.dir = spot.dir;
    this.water = new WaterMesh(look, this.dir, spot.wave.reef); this.sky = new Sky(look, spot.id.length * 13 + spot.wave.H * 10); this.spray = new Spray(look.foam, look.foamShade); this.wakeTrail = new Wake(look.foam); this.extras = new Extras(spot.id.length * 31 + Math.round(spot.wave.H * 10)); this.rider = new RiderModel(riderLook); this.rider.root.scale.setScalar(1.2);
    this.scene.add(this.extras.group, this.sky.group, this.water.far, this.water.mesh, this.wakeTrail.mesh, this.rider.root, this.spray.points);
    const hemi = new THREE.HemisphereLight(new THREE.Color(look.skyMid), new THREE.Color(look.mid), look.amb * 1.6); this.sun = new THREE.DirectionalLight(new THREE.Color(look.sun), look.sunLight * 2.2); this.sun.position.set(...look.sunDir).multiplyScalar(50);
    // a little fill from the camera side so the rider never goes to silhouette
    const fill = new THREE.DirectionalLight(0xffffff, 0.9); fill.position.set(0, 6, 20);
    this.scene.add(hemi, this.sun, fill);
  }
  setRide(r: Ride) { this.ride = r; this.first = true; this.spray.clear(); this.wakeTrail.clear(); this.outSplash = false; this.extras.reset(r.x * this.dir, this.dir); }
  /** World position of the rider for the current sim state. */
  private place(r: Ride, out: THREE.Vector3) {
    const s = r.wave.sample(r.x, r.t, this.s), fp = this.fp, dir = this.dir;
    if (r.mode === 'air') { facePoint(s, 1, fp); const tl = r.airTimeLeft, pr = r.airT / Math.max(0.05, r.airT + tl), land = facePoint(s, 0.8, [0, 0, 0]); out.set(r.x * dir, fp[1] + r.airH + (land[1] - fp[1]) * pr * pr, fp[0] + Math.sin(pr * Math.PI) * (0.6 + 0.25 * r.airMax) + (land[0] - fp[0]) * pr); fp[2] = 0.9; }
    else { const vv = r.mode === 'done' && r.endWhy !== 'wipeout' ? Math.min(1, r.v + r.doneT * 1.6) : r.v; facePoint(s, vv, fp); out.set(r.x * dir, fp[1] + 0.07 * Math.cos(fp[2]), fp[0] + 0.07 * Math.sin(fp[2])); if (r.inFoam || r.mode === 'wipe') out.y += 0.25 * s.H * clamp(s.b - 0.6) + Math.sin(this.time * 17) * 0.05; }
    return fp[2];
  }
  update(dt: number) {
    this.time += dt; const r = this.ride; if (!r) return; const dir = this.dir, t = this.time;
    const target = v3(), phi = this.place(r, target);
    if (this.first) this.rp.copy(target); else this.rp.lerp(target, 1 - Math.exp(-dt * (r.mode === 'air' ? 40 : 28)));
    const rp = this.rp, s = this.s;
    // orientation
    const sl = r.mode === 'air' ? lerp(1.0, 0.45, clamp(r.airT * 1.5)) : phi, th = r.mode === 'air' ? Math.atan2(r.airVh * 0.6, Math.abs(r.airVx) + 3) * 0.8 + 0.2 : r.th;
    const Tv = v3().set(0, Math.sin(sl), -Math.cos(sl)), N = this.Nn.set(0, Math.cos(sl), Math.sin(sl)), fx = r.mode === 'air' ? (r.airVx >= 0 ? 1 : -1) * Math.cos(th) : Math.cos(th);
    const F = this.F.set(dir * fx, 0, 0).addScaledVector(Tv, Math.sin(th)).normalize(), R = this.Rr.crossVectors(F, N).normalize();
    this.m4.makeBasis(F, N, R); this.q.setFromRotationMatrix(this.m4);
    const root = this.rider.root; root.position.copy(rp); if (this.first) root.quaternion.copy(this.q); else root.quaternion.slerp(this.q, 1 - Math.exp(-dt * 22));
    const sp = this.rider.spin; sp.quaternion.identity();
    const h = dir; // mirrored waves spin the other way on screen
    sp.quaternion.multiply(this.qa.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r.yaw * h));
    sp.quaternion.multiply(this.qa.setFromAxisAngle(new THREE.Vector3(1, 0, 0), (r.rollA + r.invert * 2.6) * -h + r.lean * 0.5 * h));
    sp.quaternion.multiply(this.qa.setFromAxisAngle(new THREE.Vector3(0, 0, 1), r.pitchA));
    sp.position.y = r.mode === 'air' || r.mode === 'wipe' ? 0.15 : 0; this.landKick = Math.max(0, this.landKick - dt * 4);
    this.tuck += ((r.mode === 'air' ? (r.cur ? 1 : 0.5) : r.spinning ? 0.6 : 0) - this.tuck) * Math.min(1, dt * 10);
    this.rider.pose(t, r.mode === 'ride' ? clamp(1.2 - r.V / 6) + (r.stalling ? 0.3 : 0) : 0, clamp(r.V / 10) + this.landKick, this.tuck);
    const gone = (r.mode === 'wipe' && r.wipeT > 0.5) || (r.mode === 'done' && (r.endWhy === 'wipeout' || r.doneT > 0.55)); root.visible = !gone;
    if (r.mode === 'done' && r.endWhy !== 'wipeout' && r.doneT > 0.55 && !this.outSplash) { this.outSplash = true; this.spray.burst(rp.x, rp.y, rp.z - 0.5, 40, 2.5, 3, 0.2, 0.8, 0, -2); }
    if (r.mode === 'ride' && !r.inFoam) this.wakeTrail.add(dt, r.x, r.v, r.th, s.S, 0.5 + Math.abs(r.lean) * 0.5, clamp(r.V / 9) * (0.55 + 0.45 * Math.abs(r.lean)) + (r.spinning ? 0.4 : 0)); else if (r.mode === 'air' && r.airT < 0.05) this.wakeTrail.cut();
    this.wakeTrail.update(dt, r.wave, r.t, dir);
    // water
    this.water.update(r.wave, r.t, r.x + 12, t);
    this.emit(r, dt);
    this.spray.update(dt);
    this.camera(r, dt);
    this.sky.update(this.cam, t, dir); this.extras.update(dt, t, rp.x, dir, facePoint(s, 0, this.fp2)[0]);
    this.first = false; this.prevV = r.V;
  }
  private camera(r: Ride, dt: number) {
    const dir = this.dir, rp = this.rp, H = r.wave.spec.H, k = 0.62 + 0.2 * H, cam = this.cam; let px: number, py: number, pz: number, lx: number, ly: number, lz: number;
    if (this.camMode === 'orbit') { const a = this.orbit; px = rp.x + Math.sin(a) * 9; py = rp.y + 2.5; pz = rp.z + Math.cos(a) * 9 + 3; lx = rp.x; ly = rp.y + 0.3; lz = rp.z; }
    else if (r.inTube) { const cx = r.x + 3.8 + H * 0.45, z0 = facePoint(r.wave.sample(cx, r.t, this.s2), 0, this.fp2)[0]; px = cx * dir; py = Math.max(0.55, rp.y * 0.5 + 0.3); pz = Math.max(rp.z + 1.2, z0 + 0.9 + H * 0.15); lx = rp.x - dir * 1.5; ly = rp.y + 0.2; lz = rp.z - 0.4; }
    else { const air = r.mode === 'air' ? r.airH : 0; px = rp.x + dir * 4.6 * k; py = 1.1 + H * 0.3 + rp.y * 0.35 + air * 0.35; pz = rp.z + 6.4 * k + air * 0.8; lx = rp.x - dir * 1.2 * k; ly = rp.y * 0.75 + H * 0.22 + 0.2; lz = rp.z - 1.2; }
    const e = this.first ? 1 : 1 - Math.exp(-dt * (r.inTube ? 2.6 : 4.2)); this.camP.x += (px - this.camP.x) * (this.first ? 1 : 1 - Math.exp(-dt * 9)); this.camP.y += (py - this.camP.y) * e; this.camP.z += (pz - this.camP.z) * e;
    const el = this.first ? 1 : 1 - Math.exp(-dt * 8); this.camL.x += (lx - this.camL.x) * (this.first ? 1 : 1 - Math.exp(-dt * 12)); this.camL.y += (ly - this.camL.y) * el; this.camL.z += (lz - this.camL.z) * el;
    this.shake = Math.max(0, this.shake - dt * 2.4); const sh = this.shakeOn ? this.shake * this.shake * 0.35 : 0, t = this.time;
    cam.position.set(this.camP.x + Math.sin(t * 47) * sh, Math.max(0.35, this.camP.y + Math.sin(t * 53 + 1) * sh), this.camP.z + Math.sin(t * 41 + 2) * sh);
    cam.lookAt(this.camL); const fov = 50 + clamp((r.V - 5) / 9) * 9 + (r.inTube ? 6 : 0), asp = this.eng.w / this.eng.h; const f2 = asp < 1 ? fov + (1 - asp) * 30 : fov;
    if (Math.abs(cam.fov - f2) > 0.01 || cam.aspect !== asp) { cam.fov += (f2 - cam.fov) * (this.first ? 1 : Math.min(1, dt * 3)); cam.aspect = asp; cam.updateProjectionMatrix(); }
    this.spray.setScale(this.eng.h, cam.fov);
  }
  private emit(r: Ride, dt: number) {
    const sp = this.spray, tips = this.water.tips, n = this.water.cols, dir = this.dir, w = r.wave, H = w.spec.H, rp = this.rp;
    // lip and whitewater: walk the columns near the curl
    for (let c = 4; c < n - 4; c++) { const b = tips[c * 4 + 3]; if (b <= 0) continue; const x = tips[c * 4], y = tips[c * 4 + 1], z = tips[c * 4 + 2];
      if (b < 1) { if (Math.random() < dt * 14) sp.emit(x + (Math.random() - 0.5) * 0.7, y, z + Math.random() * 0.2, dir * (1 + Math.random() * 2), -1 - Math.random() * 2 + (b < 0.3 ? 2.5 : 0), 1 + Math.random() * 2.2, 0.5 + Math.random() * 0.5, 0.09 + Math.random() * 0.12 * H, 0.55, 9); }
      else if (b < 1.5) { if (Math.random() < dt * 30) sp.emit(x + (Math.random() - 0.5) * 0.7, Math.random() * H * 0.5, z + H * (0.5 + Math.random() * 0.8), dir * (Math.random() * 3), 2 + Math.random() * (3 + H * 1.6), 1.5 + Math.random() * 3, 0.7 + Math.random() * 0.9, 0.3 + Math.random() * 0.35 * H, 0.42, 4.5); }
      else if (b < 7 && Math.random() < dt * 5) sp.emit(x + (Math.random() - 0.5) * 0.7, H * 0.25 * Math.random(), z + H * (0.7 + Math.random() * 1.6), 0, 0.5 + Math.random() * 1.5, 1 + Math.random() * 2, 0.8 + Math.random(), 0.3 + Math.random() * 0.4 * H, 0.3, 2); }
    if (r.mode === 'ride') {
      // rail spray, thrown away from the turn, plus a wake
      const pw = clamp(r.V / 11) * (0.25 + Math.abs(r.lean) * 1.4) + (r.spinning ? 0.6 : 0) + (r.stalling ? 0.5 : 0); this.wake += pw * 70 * dt;
      while (this.wake > 1) { this.wake--; const side = (r.lean >= 0 ? 1 : -1), R = this.Rr, F = this.F, N = this.Nn, sv = 1.5 + Math.abs(r.lean) * 4.5 * clamp(r.V / 9);
        sp.emit(rp.x - F.x * 0.4 + R.x * side * 0.2, rp.y + 0.05, rp.z - F.z * 0.4 + R.z * side * 0.2, -F.x * r.V * 0.25 + R.x * side * sv + N.x * 1.5 + (Math.random() - 0.5) * 1.5, 1.2 + Math.random() * 2.2 + Math.abs(r.lean) * 2.5, -F.z * r.V * 0.25 + R.z * side * sv + N.z * 1.5 + (Math.random() - 0.5) * 1.5, 0.35 + Math.random() * 0.5, 0.08 + Math.random() * 0.14, 0.6, 8); }
      if (r.inFoam && Math.random() < dt * 40) sp.emit(rp.x + (Math.random() - 0.5), rp.y, rp.z + Math.random() * 0.5, dir * 2, 2 + Math.random() * 3, 2 * Math.random(), 0.6, 0.35, 0.5, 5);
    } else if (r.mode === 'wipe' && r.wipeT < 0.9 && Math.random() < dt * 60) sp.emit(rp.x + (Math.random() - 0.5), rp.y, rp.z + Math.random(), (Math.random() - 0.5) * 4, 2 + Math.random() * 5, 2 * Math.random() + 1, 0.8, 0.4, 0.55, 6);
  }
  event(e: Ev) {
    const rp = this.rp, sp = this.spray, dir = this.dir, H = this.ride?.wave.spec.H ?? 2;
    if (e.k === 'launch') { sp.burst(rp.x, rp.y, rp.z, 26, 2.2, 3.5 + e.vh * 0.3, 0.16, 0.7, dir * 2, 1); if (e.pop) this.shake = Math.max(this.shake, 0.25); }
    else if (e.k === 'land') { sp.burst(rp.x, rp.y - 0.2, rp.z, 46, 3.2, 3.6, 0.22, 0.8, dir * 2.5, 1.5); this.shake = Math.max(this.shake, e.clean ? 0.4 : 0.6); this.landKick = 1; }
    else if (e.k === 'wipe') { sp.burst(rp.x, rp.y, rp.z, 110, 4, 5.5, 0.36, 1.1, dir * 2, 2); this.shake = 1; }
    else if (e.k === 'tubeOut' && e.made && e.t > 0.6) { for (let i = 0; i < 70; i++) sp.emit(rp.x - dir * (1 + Math.random() * 2), rp.y + (Math.random() - 0.3) * H * 0.3, rp.z + (Math.random() - 0.5) * H * 0.3, dir * (9 + Math.random() * 9), (Math.random() - 0.3) * 2, 0.5 + Math.random() * 1.5, 0.6 + Math.random() * 0.5, 0.25 + Math.random() * 0.4, 0.45, 1.5); this.shake = Math.max(this.shake, 0.35); }
    else if (e.k === 'lip') sp.burst(rp.x, rp.y, rp.z, 16, 2, 3 + e.hard * 0.3, 0.14, 0.6, dir * 2, -1);
    else if (e.k === 'move' && (e.id === 'cutback' || e.id === 'snap')) sp.burst(rp.x, rp.y, rp.z, 30, 3.5, 3.5, 0.17, 0.7, 0, 1.5);
  }
  render() { this.eng.r.render(this.scene, this.cam); }
  dispose() { this.extras.dispose(); this.wakeTrail.dispose(); this.water.dispose(); this.sky.dispose(); this.spray.dispose(); this.rider.dispose(); }
}
