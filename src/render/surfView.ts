// Draws a surf session on the force-based wave: the water (PeelWater owns the frame), every rider on their board, the ski, and the camera.
import * as THREE from 'three';
import type { Engine } from './engine';
import { RiderModel, DEFAULT_LOOK, type RiderLook } from './riderModel';
import { PeelWater, type LookName, type Quality } from '../peel/render/water';
import type { Session, Surfer } from '../peel/session';
import { qrot } from '../peel/vec';
import { jetSki, MAT, SLED } from './jetSki';
import { TakeoffMarker } from './takeoffMarker';

/** chase: close behind the rider. side: from the water off the shoulder, looking back at the rider and the breaking wave (close behind when not riding). */ export type CamMode = 'chase' | 'side' | 'beach' | 'high';
/** A drop of spray thrown up by a rider. */ interface Drop { x: number; y: number; z: number; vx: number; vy: number; vz: number; age: number; life: number; r: number }
interface Rig { model: RiderModel; ski: THREE.Group; wake: [number, number, number, number][]; wakeT: number; tuck: number; stroke: number; stall: number; drag: number; dive: number; lean: number; float: number; /** The ski: where the sled was last frame, speed, heading, bank, and seconds since it dropped the rider off (it drives away). */ run: { x: number; z: number; v: number; h: number; bank: number; pitch: number; away: number; on: boolean } }
const V = () => new THREE.Vector3();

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
  readonly water: PeelWater; readonly camera = new THREE.PerspectiveCamera(58, 1, 0.05, 3800); readonly solids = new THREE.Scene(); mode: CamMode = 'chase'; /** 0 close behind the rider .. 1 pulled back to watch the sets. */ private zoom = 0; /** 0 outside .. 1 the camera is in the tube with the rider. */ private tube = 0; private lat = 0; /** Whose eyes. */ focusId: string;
  readonly marker = new TakeoffMarker(); private sun = new THREE.DirectionalLight(); private hemi = new THREE.HemisphereLight(); private rigs = new Map<string, Rig>(); private cp = V(); private ct = V(); private dir = V().set(0, 0, 1); private first = true; private want = V(); private look = V(); shake = 0;
  constructor(readonly eng: Engine, readonly session: Session, opts: { look?: LookName; quality?: Quality; riders?: Record<string, RiderLook> } = {}) {
    this.water = new PeelWater(eng, session.field, { look: opts.look ?? 'coastal', quality: opts.quality ?? 1, clarity: ['lagoon', 'golden', 'atlantic', 'sunrise'].includes(opts.look ?? '') ? 1.9 : 1.15 /* reef breaks are clear and shallow: the bottom shows */ }); this.solids.add(this.sun, this.sun.target, this.hemi); this.focusId = session.surfers[0].id;
    this.solids.add(beach(session));
    for (const s of session.surfers) { const model = new RiderModel(opts.riders?.[s.id] ?? DEFAULT_LOOK), ski = jetSki(); ski.visible = false; model.setSide(session.opt.side); this.solids.add(model.root, ski); this.rigs.set(s.id, { model, ski, wake: [], wakeT: 0, tuck: 0, stroke: 0, stall: 0, drag: 0, dive: 0, lean: 0, float: 0, run: { x: 0, z: 0, v: 0, h: 0, bank: 0, pitch: 0, away: 99, on: false } }); }
  }
  /** Jump the camera to its place on the next frame, and drop the spray and wake of where it was. */ cut() { this.first = true; this.drops = []; this.flew.clear(); this.tube = this.mouth = 0; for (const r of this.rigs.values()) { r.wake = []; r.wakeT = 0; } }
  setLook(l: LookName) { this.water.setLook(l); } setQuality(q: Quality) { this.water.setQuality(q); }
  private placeRider(s: Surfer, rig: Rig, t: number, dt: number) {
    const b = s.board, P = b.p, N = qrot(b.q, [0, 1, 0]), m = rig.model, r = b.ride;
    // Lying still or paddling, the board rides awash and the legs trail level at the surface. The hull sits a little deeper in the physics than a board looks under a rider, so the figure is drawn that much higher: otherwise only a torso and two fin tips show.
    const afloat = s.phase !== 'ski' && !r.riding && !r.airborne && !r.diving && b.status === 'active'; rig.float += ((afloat ? 1 : 0) - rig.float) * Math.min(1, dt * 4);
    m.root.position.set(P[0] - N[0] * b.com, P[1] - N[1] * b.com + 0.11 * rig.float + (s.phase === 'ski' ? MAT + 0.1 : 0), P[2] - N[2] * b.com); m.root.quaternion.set(b.q[0], b.q[1], b.q[2], b.q[3]);
    rig.tuck += ((r.airborne ? 1 : 0) - rig.tuck) * Math.min(1, dt * 8); const on = r.riding || r.airborne, side = this.session.opt.side, wet = s.phase !== 'ski' && b.status === 'active', ease = (cur: number, to: number, rate = 7) => cur + (to - cur) * Math.min(1, dt * rate);
    // The body follows what the rider is doing: arms stroke when paddling, the inside hand trails in the face in the tube and in a stall, the weight slides back to stall and onto the inside rail in a turn.
    rig.stroke = ease(rig.stroke, wet && !on && !r.diving ? Math.min(1, b.effort * 1.4) : 0); rig.stall = ease(rig.stall, on ? b.stallAmount : 0); rig.drag = ease(rig.drag, on && !r.airborne && (r.inBarrel || b.stallAmount > 0.5) ? 1 : 0, 5); rig.dive = ease(rig.dive, r.diving ? 1 : 0, 9); rig.lean = ease(rig.lean, on ? b.controls.lean : 0, 6);
    m.pose(t, Math.max(b.kickEffort, s.phase === 'ski' ? 0 : b.effort * 0.5), r.riding ? 0.6 : 0.25, rig.tuck, { stroke: rig.stroke, lean: rig.lean, stall: rig.stall, drag: rig.drag, dive: rig.dive, float: rig.float }); void side;
    this.placeSki(s, rig, t, dt);
    // foam trail: a point every few centimetres of travel while the hull is in the water and moving
    if (s.id === this.focusId) { const towed = s.phase === 'ski', sp = towed ? rig.run.v : Math.hypot(b.v[0], b.v[2]); rig.wakeT += dt; if ((towed || b.wet > 0.2) && sp > 1.6 && rig.wakeT > 0.05) { rig.wakeT = 0; rig.wake.unshift([P[0], P[1], P[2], t]); if (rig.wake.length > 40) rig.wake.pop(); } while (rig.wake.length && t - rig.wake[rig.wake.length - 1][3] > 4) rig.wake.pop(); }
  }
  /** The ski pulls the sled the rider lies on; when it has dropped them off it turns for the channel and is gone. */
  private placeSki(s: Surfer, rig: Rig, t: number, dt: number) {
    const R = rig.run, P = s.board.p, f = this.session.field, towing = s.phase === 'ski', turn = (to: number, rate: number) => { let d = to - R.h; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; const step = d * (1 - Math.exp(-dt * rate)); R.h += step; return step / Math.max(dt, 1e-3); }; let yaw = 0;
    if (towing) { const F = qrot(s.board.q, [1, 0, 0]), h = Math.atan2(-F[2], F[0]); if (!R.on || Math.hypot(P[0] - R.x, P[2] - R.z) > 8) { R.h = h; R.v = 0; R.bank = R.pitch = 0; } else if (dt > 0) { R.v += (Math.min(40, Math.hypot(P[0] - R.x, P[2] - R.z) / dt) - R.v) * Math.min(1, dt * 6); yaw = turn(h, 9); } R.x = P[0]; R.z = P[2]; R.away = 0; }
    else if (R.on && R.away < 5 && s.phase === 'lineup') { R.away += dt; R.v = Math.max(R.v * Math.exp(-dt * 2), Math.min(15, 3 + R.away * 5)); yaw = turn(this.session.opt.side > 0 ? 0.35 : Math.PI - 0.35, 1.6); R.x += Math.cos(R.h) * R.v * dt; R.z -= Math.sin(R.h) * R.v * dt; }
    R.on = rig.ski.visible = towing || R.on && R.away < 5 && s.phase === 'lineup'; if (!R.on) return;
    const C = Math.cos(R.h), D = -Math.sin(R.h), at = (d: number) => f.heightAt(R.x + C * d, R.z + D * d, t), bow = at(SLED + 1.3), stern = at(SLED - 1.3), plane = Math.min(1, R.v / 12), k = 1 - Math.exp(-dt * 8);
    R.pitch += (Math.atan2(bow - stern, 2.6) - R.pitch) * (dt > 0 ? k : 1); R.bank += (Math.max(-0.4, Math.min(0.4, -yaw * 0.22 * plane)) - R.bank) * k;
    rig.ski.rotation.order = 'YZX'; rig.ski.rotation.set(R.bank, R.h, R.pitch); const mid = (bow + stern) / 2 + Math.sin(t * 9) * 0.015 * plane, hull = rig.ski.children[0]; hull.rotation.z = 0.075 * plane; hull.position.y = -0.1 + 0.08 * plane; rig.ski.position.set(R.x + C * SLED, mid, R.z + D * SLED);
  }
  /** Spray from the ski: the jet's tail and a sheet off each side of the bow. */
  private skiSpray(rig: Rig, dt: number) {
    const R = rig.run, v = R.v; if (v < 3) return; const rnd = Math.random, C = Math.cos(R.h), D = -Math.sin(R.h), y = rig.ski.position.y, n = Math.min(26, dt * 900 * Math.min(1, v / 14));
    for (let i = 0; i < n && this.drops.length < 1000; i++) { const jet = rnd() < 0.4, sd = rnd() < 0.5 ? 1 : -1, d = SLED + (jet ? -1.8 : 0.9 - rnd() * 1.6), o = jet ? (rnd() - 0.5) * 0.3 : 0.55 * sd, out = jet ? (rnd() - 0.5) * 1.6 : sd * (1.2 + rnd() * 2.4), big = rnd() < 0.22;
      this.drops.push({ x: R.x + C * d - D * o, y: y + 0.03, z: R.z + D * d + C * o, vx: C * v * (jet ? 0.1 : 0.55) - D * out, vy: (jet ? 2.2 : 1) + rnd() * (jet ? 2.2 : 1.5), vz: D * v * (jet ? 0.1 : 0.55) + C * out, age: 0, life: 0.35 + rnd() * 0.5, r: big ? 0.14 + rnd() * 0.2 : 0.008 + rnd() * rnd() * 0.022 }); }
  }
  private drops: Drop[] = []; private dropBuf = new Float32Array(1024 * 5); private flew = new Map<string, boolean>(); private carve = 0; /** 0 .. 1 the side camera is looking into the tube. */ private mouth = 0;
  /** Throw `n` drops from a rider's board: outward (ox, oz), up, with the board's own speed carried along. */
  private burst(s: Surfer, n: number, up: number, out: number, ox: number, oz: number, size = 1) {
    const b = s.board, R = Math.random; for (let i = 0; i < n && this.drops.length < 1000; i++) { const k = 0.35 + R() * 0.9, a = (R() - 0.5) * 1.5, c = Math.cos(a), d = Math.sin(a), big = R() < 0.15;
      this.drops.push({ x: b.p[0] + (R() - 0.5) * 0.7, y: b.p[1] + 0.05 + R() * 0.12, z: b.p[2] + (R() - 0.5) * 0.7, vx: b.v[0] * 0.5 + (ox * c - oz * d) * out * k, vy: Math.max(0, b.v[1]) * 0.4 + up * k * (0.5 + R() * 0.7), vz: b.v[2] * 0.75 + (ox * d + oz * c) * out * k, age: 0, life: 0.45 + R() * 0.65, r: (big ? 0.16 + R() * 0.24 : 0.006 + R() * R() * 0.022) * size }); }
  }
  /** Spray thrown by the riders: a fan off the rail in a hard turn, a burst off the lip and on landing. Drawing only; the physics never sees it. */
  private spray(dt: number): Float32Array {
    const L = this.session.L, sz = 0.8 + 0.4 * L;
    for (const s of this.session.surfers) { const b = s.board, r = b.ride, was = this.flew.get(s.id) ?? false, now = r.airborne; this.flew.set(s.id, now); if (dt <= 0) continue; if (this.rigs.get(s.id)!.ski.visible) this.skiSpray(this.rigs.get(s.id)!, dt); if (s.phase === 'ski') continue; const F = qrot(b.q, [1, 0, 0]), Rt = qrot(b.q, [0, 0, 1]), sp = Math.hypot(b.v[0], b.v[2]);
      if (now && !was && b.v[1] > 1.2 && sp > 3) this.burst(s, 170, 3.4, 1.6, -F[0], -F[2], sz); else if (!now && was && b.v[1] < -0.5) this.burst(s, 210, 2.6, 2.6, -F[0], -F[2], sz);
      const lean = Math.abs(b.controls.lean); if (r.riding && !now && b.wet > 0.15 && sp > 4 && lean > 0.45) { this.carve += dt * 620 * (lean - 0.35) * Math.min(1.5, sp / 8); const n = Math.floor(this.carve); this.carve -= n; const o = -Math.sign(b.controls.lean); this.burst(s, Math.min(n, 30), 1.6 + sp * 0.16, 1.2 + sp * 0.2, Rt[0] * o * 0.8 - F[0] * 0.5, Rt[2] * o * 0.8 - F[2] * 0.5, sz * 0.9); } }
    let n = 0; const B = this.dropBuf; this.drops = this.drops.filter(d => (d.age += dt) < d.life);
    for (const d of this.drops) { const drag = Math.exp(-dt * 0.9); d.vx *= drag; d.vz *= drag; d.vy -= 9.81 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; if (n >= 1024) break; const k = d.age / d.life, puff = d.r > 0.09; B[n * 5] = d.x; B[n * 5 + 1] = d.y; B[n * 5 + 2] = d.z; B[n * 5 + 3] = (puff ? 0.2 : 0.9) * Math.min(1, k * 8) * (1 - k * k); B[n * 5 + 4] = d.r * (1 + k * (puff ? 2.2 : 0.3)); n++; }
    return B.subarray(0, n * 5);
  }
  /** Draw the frame for session time now. `dt` is wall seconds since the last frame (for smoothing only). */
  render(dt: number) {
    const S = this.session, t = S.t, eng = this.eng, Lt = this.water.lighting, me = S.surfer(this.focusId), b = me.board, P = b.p, L = S.L; this.marker.update(S, me, dt);
    for (const s of S.surfers) this.placeRider(s, this.rigs.get(s.id)!, t, dt);
    this.sun.color.setRGB(...Lt.sunColor); this.sun.intensity = Lt.sunIntensity; this.sun.position.set(P[0] + Lt.sunDir[0] * 50, P[1] + Lt.sunDir[1] * 50, P[2] + Lt.sunDir[2] * 50); this.sun.target.position.set(P[0], P[1], P[2]); this.hemi.color.setRGB(...Lt.ambientSky); this.hemi.groundColor.setRGB(...Lt.ambientGround); this.hemi.intensity = Lt.ambientIntensity;
    // Camera. Follow the direction of travel (the nose when slow), smoothed, and sit behind, above and to the beach side so the wave never comes between the lens and the rider.
    const F = qrot(b.q, [1, 0, 0]), sp = Math.hypot(b.v[0], b.v[2]), k = Math.min(1, sp / 3), dx = b.v[0] / (sp || 1) * k + F[0] * (1 - k), dz = b.v[2] / (sp || 1) * k + F[2] * (1 - k), dl = Math.hypot(dx, dz) || 1, riding = me.phase === 'riding', r = b.ride, side = this.mode === 'side' && riding, chase = this.mode === 'chase' || this.mode === 'side' && !riding;
    // Waiting in the line-up the camera looks out to sea whatever way the rider is turned, so the sets can be seen coming and the wave stays in view through the take-off.
    // It pulls back and up while the next wave is far off, and comes in close as it arrives.
    const cw = Math.sqrt(L), waiting = chase && me.phase === 'lineup' && !r.riding && b.status === 'active', zoomTo = waiting ? Math.max(0, Math.min(1, (me.eta - 5 * cw) / (9 * cw))) : 0; this.zoom += (zoomTo - this.zoom) * (1 - Math.exp(-dt * 2.2));
    if (waiting) this.look.set(0, 0, -1); else this.look.set(dx / dl, 0, dz / dl);
    if (this.first) this.dir.copy(this.look); else { const a0 = Math.atan2(this.dir.x, this.dir.z), a1 = Math.atan2(this.look.x, this.look.z); let d = a1 - a0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; const a = a0 + d * (1 - Math.exp(-dt * (riding ? 2.2 : 1.6))); this.dir.set(Math.sin(a), 0, Math.cos(a)); }
    const sc = 0.75 + 0.55 * L, want = this.want;
    if (chase) { // Riding, the lens stays about a board length off the water and close behind whatever the size of the wave, so a big wave stands over the rider and is not shrunk to fit the frame.
      // On a wave the camera sits behind the rider along the line of the wave and a little to the beach side, so the rider is close and the face they are riding stands beside them in the frame.
      // `lat` is how much of the travel is along the wave: heading straight in, it is an ordinary view from behind.
      const z = this.zoom, near = 0.85 + 0.12 * L, lat = riding ? Math.max(-1, Math.min(1, this.dir.x * 1.5)) : 0, al = Math.abs(lat); this.lat = lat;
      if (riding) want.set(P[0] - lat * 4.6 * near - this.dir.x * (1 - al) * 4.2 * near, P[1] + 1.15 * near, P[2] - this.dir.z * (1 - al) * 4.2 * near + al * 1.9 * near);
      else want.set(P[0] - this.dir.x * (4.4 + 4.5 * z) * sc, P[1] + (1.5 + 1.5 * z) * sc, P[2] - this.dir.z * (4.4 + 4.5 * z) * sc); }
    else if (side) { // Off the shoulder and toward the beach, looking back along the wave: the face, the rider and the white water behind them in one picture.
      // With the rider in the barrel it swings round toward the mouth of the tube, to look in past the lip.
      const run = this.session.opt.side, d = 0.7 + 0.5 * L; this.mouth += ((r.inBarrel || r.curl > 0.3 ? 1 : 0) - this.mouth) * (1 - Math.exp(-dt * 2.5)); const m = this.mouth; want.set(P[0] + run * (5.2 + 2.8 * m) * d, Math.max(P[1] * 0.45, 0) + 1.1 - 0.3 * m + (0.7 - 0.35 * m) * L, P[2] + (6.4 - 4.6 * m) * d); this.lat = 0; }
    else if (this.mode === 'beach') want.set(P[0] + S.opt.side * 5 * sc, 1.5 * sc, P[2] + 10 * sc); else want.set(P[0] - this.dir.x * 9, P[1] + 9 * sc, P[2] - this.dir.z * 9 + 5);
    // In the barrel the camera comes in under the lip: low, right behind the rider on the wave's own line, looking out through the tube at the exit.
    const air = (x: number, y: number, z: number) => S.field.waterProbe([x, y, z], t).distance, run = Math.sign(b.v[0]) || S.opt.side; let inTube = chase && riding && r.inBarrel && b.status === 'active';
    // Riding in the open, the water must not come between the lens and the rider. Under a pitching lip the place behind the rider is often inside the wave, so the lens moves toward the beach and in closer until it has a clear line.
    if (chase && riding && !inTube) { const wx = want.x, wy = want.y, wz = want.z; for (let k = 0; k < 6; k++) { const cx = wx + (P[0] - wx) * k * 0.1, cz = wz + k * 1.1 * (0.7 + 0.3 * L), cy = wy + k * 0.12; let clear = air(cx, cy, cz) > 0.25; for (const u of [0.3, 0.55, 0.8]) clear = clear && air(cx + (P[0] - cx) * u, cy + (P[1] + 0.35 - cy) * u, cz + (P[2] - cz) * u) > 0.05; if (clear || k === 5) { want.set(cx, cy, cz); break; } } }
    let bx = P[0], by = P[1] + 0.3, bz = P[2], room = false;
    if (inTube || this.tube > 0.01) {
      // walk back along the tube from the rider's head for as long as there is air around the lens, so it never ends up inside the water
      // At each step back the lens takes the roomiest place in the tube's cross-section (height and distance from the face), and stops where the tube gets too tight.
      for (let d = 0.5; d <= 3.01 * (0.7 + 0.3 * L); d += 0.5) { let best = 0.24, fy = 0, fz = 0; for (const oy of [0.25, 0.5, 0.8, 1.15]) for (const oz of [-0.3, 0.15, 0.6]) { const a = air(P[0] - run * d, P[1] + oy * L ** 0.5, P[2] + oz); if (a > best) { best = a; fy = P[1] + oy * L ** 0.5; fz = P[2] + oz; } } if (!fy) break; bx = P[0] - run * d; by = fy; bz = fz; room = d >= 1; }
    }
    // A tube too tight to hold the lens a metre behind the rider is watched from outside.
    inTube = inTube && room; this.tube += ((inTube ? 1 : 0) - this.tube) * (1 - Math.exp(-dt * (inTube ? 6 : 2.5))); const tb = room ? this.tube : (this.tube = Math.min(this.tube, 0.0));
    if (tb > 0.01) { want.x += (bx - want.x) * tb; want.y += (by - want.y) * tb; want.z += (bz - want.z) * tb; }
    if (this.first) { this.cp.copy(want); this.first = false; } else { this.cp.lerp(want, 1 - Math.exp(-dt * (riding ? 5 : 3))); /* in the tube there is no room to trail behind: at speed a lagging lens ends up in the water, so it is held to its place by the rider */ if (tb > 0.01) this.cp.lerp(want, tb); }
    // Outside the tube the lens stays above the highest water over it. Under the lip that would lift it out through the roof, so there it only has to be in air.
    if (tb < 0.5 && !riding) { const floor = S.field.heightAt(this.cp.x, this.cp.z, t) + 0.35 * sc; if (this.cp.y < floor) this.cp.y = floor; }
    else if (tb < 0.5) { // Pull in toward the rider, where there is air. Lifting the lens would take it out through a closing lip; that is only for when there is no room beside the rider either.
      const hx = P[0] - run * 0.9, hy = P[1] + 0.75, hz = P[2] + 0.45; let ok = false;
      for (let k = 0; k < 8 && !ok; k++) { ok = air(this.cp.x, this.cp.y, this.cp.z) > 0.28; if (!ok) { this.cp.x += (hx - this.cp.x) * 0.3; this.cp.y += (hy - this.cp.y) * 0.3; this.cp.z += (hz - this.cp.z) * 0.3; } }
      if (!ok) this.cp.y += Math.min(0.5, Math.max(0, 0.3 - air(this.cp.x, this.cp.y, this.cp.z))); }
    const ahead = chase ? 1.6 + 7 * this.zoom : 0, la = Math.abs(this.lat); this.ct.set(P[0] + this.dir.x * ahead * (1 - la) + this.lat * 3.4, P[1] + 0.35, P[2] + this.dir.z * ahead * (1 - la) - 0.7 * la); if (tb > 0.01) { this.ct.x += (P[0] + run * 4 - this.ct.x) * tb; this.ct.y += (P[1] + 0.25 - this.ct.y) * tb; this.ct.z += (P[2] + 0.6 - this.ct.z) * tb; }
    if (side) { const run = this.session.opt.side, d = 0.7 + 0.5 * L; this.ct.set(P[0] - run * 1.9 * d, Math.max(P[1], 0) * 0.6 + 0.55 + 0.75 * L, P[2]); }
    const cam = this.camera; cam.position.copy(this.cp); if (this.shake > 0) { cam.position.x += (Math.random() - 0.5) * this.shake; cam.position.y += (Math.random() - 0.5) * this.shake; this.shake = Math.max(0, this.shake - dt * 1.5); }
    cam.up.set(0, 1, 0); cam.lookAt(this.ct); cam.aspect = eng.w / eng.h; cam.fov = eng.w < eng.h ? 74 : 58; cam.updateProjectionMatrix();
    const R = qrot(b.q, [0, 0, 1]), rig = this.rigs.get(me.id)!;
    this.water.render(t, cam, { focus: [P[0], P[1], P[2]], solids: this.solids, overlay: this.marker.scene, droplets: this.spray(dt), wake: rig.wake, board: me.phase === 'ski' ? undefined : { position: [P[0], P[1], P[2]], forward: F, right: R, length: 1.06, width: 0.55 } });
  }
  resize() { this.water.resize(); }
  dispose() { for (const r of this.rigs.values()) r.model.dispose(); this.water.dispose(); this.marker.dispose(); }
}
