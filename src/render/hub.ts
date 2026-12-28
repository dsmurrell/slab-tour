// The beach between sessions: walk about, and walk up to things to use them.
import * as THREE from 'three';
import type { Engine } from './engine';
import type { Spot } from '../sim/spots';
import type { RiderLook } from './riderModel';
import { LOOKS, type Look } from './looks';
import { Sky } from './sky';
import { Kit, propMaterial, reseed } from './hub/kit';
import { Signs } from './hub/signs';
import { Figure, type Outfit } from './hub/figure';
import { PALS, SHORE, Sea, ground, sandGeometry, sandMaterial, swash, type Blot, type Pal } from './hub/shore';
import { SITES, buildPlaces, type Box, type Site } from './hub/places';
import { buildScenery } from './hub/scenery';
import { angDiff, clamp, lerp, TAU } from '../sim/math';

export type PlaceId = 'shop' | 'shaper' | 'coach' | 'contest' | 'water' | 'van' | 'board';
export interface HubPlace { id: PlaceId; name: string; hint: string; }
const PLACES: HubPlace[] = [
  { id: 'shop', name: 'Surf shop', hint: 'Boards and fins' }, { id: 'shaper', name: 'Shaper', hint: 'Custom boards' }, { id: 'coach', name: 'Coach', hint: 'Learn new moves' }, { id: 'contest', name: 'Contest', hint: 'Enter a heat' },
  { id: 'water', name: 'Paddle out', hint: 'Surf this break' }, { id: 'van', name: 'Your van', hint: 'Travel and rest' }, { id: 'board', name: 'Rankings', hint: 'Tour standings' }];
const WALK = 4, JOG = 6.5, RADIUS = 0.34, X = 19.6, Z0 = SHORE - 4.6, Z1 = 9.6, IN = 1.7, OUT = 2.1, PRINTS = 56;
type Gesture = 'watch' | 'crossed' | 'wave' | 'point' | 'hips';
interface Extra { fig: Figure; g: Gesture; t0: number; }

export class HubView {
  readonly scene = new THREE.Scene(); readonly cam = new THREE.PerspectiveCamera(44, 1, 0.3, 3000);
  readonly places = PLACES; near: PlaceId | null = null; onNear: (p: HubPlace | null) => void = () => {}; onStep: () => void = () => {};
  /** Feet position, heading and speed, readable by the harness. */ readonly pos = new THREE.Vector3(-0.4, 0, 3.4); yaw = Math.PI; speed = 0;
  time = 0;
  private look: Look; private pal: Pal; private uTime = { value: 0 }; private uNear = { value: -1 };
  private sky: Sky; private sea: Sea; private signs = new Signs(); private sun = new THREE.DirectionalLight(); private owned: { dispose(): void }[] = [];
  private me: Figure; private extras: Extra[] = []; private boxes: Box[] = []; private path: number[] = [];
  private vel = new THREE.Vector2(); private go = 0; private jog = 0; private turn = 0; private wade = 0; private deck = 0; private camP = new THREE.Vector3(); private camL = new THREE.Vector3(); private first = true; private lead = new THREE.Vector2(); private tmp = new THREE.Vector3();
  private prints: THREE.InstancedMesh; private printAt = 0; private m4 = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(); private one = new THREE.Vector3(1, 1, 1);
  private badges = new Map<PlaceId, THREE.Mesh>(); private sunOff = new THREE.Vector3(); private hadShadows: boolean;

  constructor(readonly eng: Engine, readonly spot: Spot, look: RiderLook) {
    reseed(77 + spot.id.length * 131 + spot.id.charCodeAt(0)); const L = this.look = LOOKS[spot.look], pal = this.pal = PALS[spot.look], S = this.scene;
    this.hadShadows = eng.r.shadowMap.enabled; eng.r.shadowMap.enabled = true; eng.r.shadowMap.type = THREE.PCFShadowMap;
    S.fog = new THREE.FogExp2(L.horizon, L.haze * 0.36);
    this.sky = new Sky(L, spot.id.length * 13 + spot.wave.H * 10); S.add(this.sky.group);
    // static world
    const near = new Kit(), far = new Kit(), blots: Blot[] = []; far.ao = 0.15; buildPlaces(near, this.signs, pal, this.boxes, blots, this.path); buildScenery(near, far, L, pal, spot.dir, this.boxes, blots);
    const pm = propMaterial(this.uTime, pal.wind), props = new THREE.Mesh(near.build(), pm), lands = new THREE.Mesh(far.build(), pm); props.castShadow = props.receiveShadow = true; const signs = this.signs.build(); signs.receiveShadow = true;
    const sm = sandMaterial(pal, L, { uTime: this.uTime, uNear: this.uNear, uSpots: { value: PLACES.map(p => new THREE.Vector3(SITES[p.id].sx, SITES[p.id].sz, 0)) } }), sand = new THREE.Mesh(sandGeometry(pal, blots), sm); sand.receiveShadow = true; sand.renderOrder = 2;
    this.sea = new Sea(L, spot.dir, 0.85 + spot.wave.H * 0.3, this.uTime);
    for (const m of [props, lands, signs, sand]) { m.matrixAutoUpdate = false; m.frustumCulled = false; this.owned.push(m.geometry, m.material as THREE.Material); }
    S.add(props, lands, signs, sand, this.sea.mesh);
    this.lights();
    // footprints: a ring buffer of dents
    { const g = new THREE.CircleGeometry(0.13, 10); g.rotateX(-Math.PI / 2); g.scale(0.55, 1, 1.15); const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(pal.sand2).multiplyScalar(0.42), transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); this.prints = new THREE.InstancedMesh(g, m, PRINTS); this.m4.makeScale(0, 0, 0); for (let i = 0; i < PRINTS; i++) this.prints.setMatrixAt(i, this.m4); this.prints.frustumCulled = false; this.prints.renderOrder = 2; S.add(this.prints); this.owned.push(g, m, this.prints); }
    // people
    const skin = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }), ghost = new THREE.MeshBasicMaterial({ color: 0xffffff, depthFunc: THREE.GreaterDepth, depthWrite: false, fog: false }); this.owned.push(skin, ghost);
    ghost.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'if (mod(floor(gl_FragCoord.x * 0.5) + floor(gl_FragCoord.y * 0.5), 2.) < 0.5) discard;\n#include <opaque_fragment>'); };
    this.me = new Figure({ ...look, carry: true }, skin, ghost); this.me.mesh.renderOrder = 2; S.add(this.me.root);
    const crowd = (o: Partial<Outfit>, x: number, z: number, yaw: number, g: Gesture, y?: number) => { const f = new Figure({ deck: 0, slick: 0, rail: 0, fins: 0, suit: 0x1c2733, suit2: 0xe2452f, skin: 0xd9a27a, hair: 0x2a1c12, ...o }, skin); f.root.position.set(x, y ?? ground(x, z, pal.rise), z); f.root.rotation.y = yaw; S.add(f.root); this.extras.push({ fig: f, g, t0: this.extras.length * 2.7 }); if (y == null) this.boxes.push({ x, z, hw: 0.04, hd: 0.04, c: 1, s: 0 }); };
    const c = SITES.contest, tw = (lx: number, lz: number): [number, number] => [c.x + lx * Math.cos(c.ry) + lz * Math.sin(c.ry), c.z - lx * Math.sin(c.ry) + lz * Math.cos(c.ry)];
    crowd({ short: true, suit: 0xffc533, suit2: 0xd8372f, skin: 0xb87a52, hat: 0xd8372f }, -3.4, -5.0, 0.35, 'hips');                            // the coach
    crowd({ short: true, suit: 0xf4f1e6, suit2: 0x3f6fb5, longHair: true, hair: 0xc48a3c }, 6.8, -3.2, Math.PI - 0.3, 'watch'); crowd({ short: true, suit: 0xf59ac0, suit2: 0x2b3440, skin: 0x8a5a3a }, 7.5, -2.7, Math.PI + 0.1, 'crossed');
    crowd({ suit: 0x18222e, suit2: 0x7ac74f, hair: 0x6a4a2c }, 7.7, -9.4, Math.PI + 0.35, 'point'); const [jx, jz] = tw(4.7, -0.75); crowd({ short: true, suit: 0xffffff, suit2: 0x1c3560, hat: 0x1c3560 }, jx, jz, Math.PI + 0.25, 'watch', ground(c.x, c.z, pal.rise) + 2.0);
    crowd({ short: true, suit: 0x9c3b2c, suit2: 0x6f5a48, skin: 0xe0b08a, hair: 0xd9d2c4 }, 17.3, 4.6, -0.5, 'crossed');                          // the shaper
    this.gulls(); this.badgeMeshes(); this.update(0, [0, 0]);
  }
  private lights() {
    const L = this.look, S = this.scene, d = L.sunDir, k = this.pal.key; // the sun hangs over the sea: swing it a little toward the side so faces catch some of it
    this.sunOff.set(d[0] * 1.35 || 0.3, Math.max(d[1], 0.42), Math.min(d[2] * 0.42, -0.1)).normalize().multiplyScalar(45);
    const s = this.sun; s.color.set(L.sun); s.intensity = L.sunLight * 1.62 * k / Math.pow(this.sunOff.y / 45 / 0.9, 0.75); // a low sun is turned up so the sand stays bright
    s.castShadow = true; const n = this.eng.quality >= 2 ? 2048 : 1024; s.shadow.mapSize.set(n, n); const c = s.shadow.camera; c.left = -23; c.right = 23; c.top = 20; c.bottom = -20; c.near = 1; c.far = 100; s.shadow.bias = -0.0006; s.shadow.normalBias = 0.05; s.shadow.radius = 2.5; s.shadow.intensity = 0.8;
    const hemi = new THREE.HemisphereLight(new THREE.Color(L.skyMid).lerp(new THREE.Color(0xffffff), 0.35), new THREE.Color(this.pal.sand), L.amb * 1.15 * k);
    // light thrown back off the beach onto everything facing the camera
    const fill = new THREE.DirectionalLight(new THREE.Color(L.horizon).lerp(new THREE.Color(0xffffff), 0.4), 1.35 * k); fill.position.set(-Math.sign(d[0] || 1) * 10, 9, 26); S.add(hemi, fill, s, s.target);
  }
  /** All the gulls are one mesh; the vertex shader flies them. */
  private gulls() {
    const p: number[] = [], a: number[] = [], n = 9, tri = (v: number[]) => p.push(...v);
    for (let i = 0; i < n; i++) { const at = p.length / 3; for (const s of [-1, 1]) { tri([0, 0, 0.16, s * 0.55, 0, 0.1, 0, 0, -0.12]); tri([s * 0.55, 0, 0.1, s * 0.5, 0, -0.1, 0, 0, -0.12]); tri([s * 0.55, 0, 0.1, s * 1.15, 0, -0.16, s * 0.5, 0, -0.1]); } tri([-0.09, 0.02, 0.1, 0.09, 0.02, 0.1, 0, 0.0, 0.46]); tri([-0.09, 0.02, 0.1, 0, 0, -0.45, 0.09, 0.02, 0.1]); for (let j = at; j < p.length / 3; j++) a.push(i, (i * 0.618) % 1, (i * 0.377) % 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aG', new THREE.Float32BufferAttribute(a, 3)); const h = new THREE.Color(); h.setHex(this.look.horizon, THREE.LinearSRGBColorSpace);
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uTime: this.uTime, uH: { value: h } }, vertexShader: `attribute vec3 aG; uniform float uTime; varying float vS; void main(){ float r = 7. + aG.y * 15., w = (0.32 + aG.z * 0.2) * (mod(aG.x, 2.) * 2. - 1.), a = uTime * w + aG.x * 2.1; vec3 c = vec3(-14. + aG.y * 32., 6.2 + aG.z * 5.5, -34. - aG.z * 26.);
      float glide = smoothstep(-0.2, 0.5, sin(uTime * 0.6 + aG.x * 2.)), f = sin(uTime * 9. + aG.x * 3.) * mix(0.5, 0.05, glide) + 0.12; vec3 p = position; float s = abs(p.x); p.y += s * f - s * s * 0.18; p.xy = mat2(cos(0.35), sin(0.35), -sin(0.35), cos(0.35)) * p.xy; if (w < 0.) p.z = -p.z;
      p.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.xz; vS = s; gl_Position = projectionMatrix * viewMatrix * vec4(c + vec3(cos(a) * r, sin(uTime * 0.5 + aG.x) * 0.8, sin(a) * r * 0.7) + p * 1.5, 1.); }`, fragmentShader: `varying float vS; uniform vec3 uH; void main(){ vec3 c = mix(vec3(0.97), vec3(0.62, 0.66, 0.7), smoothstep(0.1, 0.7, vS)); c = mix(c, vec3(0.16), step(0.92, vS)); gl_FragColor = vec4(mix(c, uH, 0.12), 1.); }` });
    const me = new THREE.Mesh(g, m); me.frustumCulled = false; this.scene.add(me); this.owned.push(g, m);
  }
  private badgeMeshes() { // an exclamation mark in an orange pip, always facing the camera's side
    const k = new Kit(); k.ao = 0; k.add(new THREE.CylinderGeometry(0.36, 0.36, 0.13, 20), 0xff6a2a, new THREE.Matrix4().makeRotationX(Math.PI / 2), { vary: 0 }); k.prism([[-0.2, -0.26], [0.2, -0.26], [0, -0.56]], 0.13, 0, 0, 0, 0xff6a2a); k.prism([[-0.075, 0.23], [0.075, 0.23], [0.045, -0.04], [-0.045, -0.04]], 0.05, 0, 0, 0.075, 0xffffff); k.cyl(0.055, 0.055, 0.05, 0, -0.14, 0.075, 0xffffff, [Math.PI / 2, 0, 0], 10);
    const g = k.build(), m = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }); this.owned.push(g, m); for (const p of PLACES) { const b = new THREE.Mesh(g, m); b.visible = false; b.renderOrder = 4; this.badges.set(p.id, b); this.scene.add(b); }
  }

  update(dt: number, stick: [number, number], run = false): void {
    dt = Math.min(dt, 0.05); this.time += dt; const t = this.time, P = this.pos, v = this.vel; this.uTime.value = t;
    // walk: the stick is camera-relative and the camera never turns, so up is out to sea
    const m = Math.hypot(stick[0], stick[1]), k = m > 1 ? 1 / m : 1, dead = m < 0.12 ? 0 : 1; this.wade += (clamp((SHORE - P.z) / 3.2) - this.wade) * Math.min(1, dt * 6);
    const top = (run ? JOG : WALK) * lerp(1, 0.42, this.wade) * dead * k, rate = 1 - Math.exp(-dt * (dead ? 11 : 15)); v.x += (stick[0] * top - v.x) * rate; v.y += (-stick[1] * top - v.y) * rate;
    const ox = P.x, oz = P.z; P.x += v.x * dt; P.z += v.y * dt; this.collide(m > 0.3 ? 2.2 * dt : 0, stick[0] / (m || 1), -stick[1] / (m || 1));
    if (dt > 0) { this.speed = Math.min(JOG, Math.hypot(P.x - ox, P.z - oz) / dt); const rx = (P.x - ox) / dt, rz = (P.z - oz) / dt; v.x += (rx - v.x) * 0.5; v.y += (rz - v.y) * 0.5; const sp = Math.hypot(v.x, v.y); if (sp > JOG) v.multiplyScalar(JOG / sp); } // walking into a wall costs you your speed
    P.y = ground(P.x, P.z, this.pal.rise); this.deck += ((this.onPlanks() ? 0.05 : 0) - this.deck) * Math.min(1, dt * 14); P.y += this.deck;
    let bend = 0; if (dead && m > 0.12) { const w = Math.atan2(stick[0], -stick[1]), d = angDiff(w, this.yaw), s = d * (1 - Math.exp(-dt * 13)); this.yaw = angDiff(this.yaw + s, 0); bend = clamp(d, -0.5, 0.5) * clamp(this.speed / 5); } this.turn += (bend - this.turn) * Math.min(1, dt * 9);
    // legs keep time with the ground actually covered
    const go = clamp(this.speed / 2.6), jog = clamp((this.speed - 4.2) / 2); this.go += (go - this.go) * Math.min(1, dt * 12); this.jog += (jog - this.jog) * Math.min(1, dt * 8);
    const ph = this.me.phase, ph2 = ph + dt * TAU * this.speed / lerp(1.75, 2.75, this.jog) * lerp(1, 1.5, this.wade); if (this.speed > 0.4) for (const [foot, at] of STEPS) if (Math.floor((ph2 - at) / TAU) > Math.floor((ph - at) / TAU)) { this.print(foot); this.onStep(); } this.me.phase = ph2 > 1000 * TAU ? ph2 % TAU : ph2;
    this.me.root.position.copy(P); this.me.root.rotation.y = this.yaw; this.me.pose(t, this.go, this.jog, this.turn, this.wade);
    const w = this.sea.mat.uniforms.uWader.value as THREE.Vector3, wet = P.z < swash(P.x, t) - 0.2; w.set(P.x, P.z, wet ? 0.35 + 0.65 * this.go : 0);
    for (const e of this.extras) e.fig.gesture(e.g, t + e.t0);
    // what can be used from here; leaving takes a step more than arriving so the prompt does not flicker
    let best: HubPlace | null = null, bd = 1e9; for (const p of PLACES) { const s = SITES[p.id], d = Math.hypot(P.x - s.sx, P.z - s.sz); if (d < (p.id === this.near ? OUT : IN) && d < bd) { bd = d; best = p; } }
    if ((best?.id ?? null) !== this.near) { this.near = best?.id ?? null; this.uNear.value = best ? PLACES.indexOf(best) : -1; this.onNear(best); }
    for (const [id, b] of this.badges) if (b.visible) { const s = SITES[id], q = Math.abs(Math.sin(t * 3.4 + s.x)); b.position.set(s.lx, s.top + 0.75 + q * 0.32, s.lz + 0.9); const u = 1 + 0.1 * (1 - q); b.scale.set(u * 1.25, 1.25 / u, 1.25); b.rotation.y = Math.sin(t * 1.7 + s.x) * 0.35; }
    this.camera(dt); this.sky.update(this.cam, t, this.spot.dir);
  }
  /** slip: metres to ease sideways round small things met head-on, so a post never stops you dead. */
  private collide(slip: number, wx: number, wz: number) {
    const P = this.pos; for (let pass = 0; pass < 2; pass++) for (const b of this.boxes) {
      const dx = P.x - b.x, dz = P.z - b.z, lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c, ex = b.hw + RADIUS, ez = b.hd + RADIUS; if (Math.abs(lx) >= ex || Math.abs(lz) >= ez) continue;
      const cx = clamp(lx, -b.hw, b.hw), cz = clamp(lz, -b.hd, b.hd), nx = lx - cx, nz = lz - cz, d = Math.hypot(nx, nz); let ox: number, oz: number; if (d > 1e-5) { if (d >= RADIUS) continue; ox = cx + nx / d * RADIUS; oz = cz + nz / d * RADIUS; } else if (ex - Math.abs(lx) < ez - Math.abs(lz)) { ox = Math.sign(lx || 1) * ex; oz = lz; } else { ox = lx; oz = Math.sign(lz || 1) * ez; }
      if (slip && pass === 0) { const tx = wx * b.c - wz * b.s, tz = wx * b.s + wz * b.c; // go the way the stick leans, else to the nearer corner
        if (b.hw < 1.5 && Math.abs(nz) > Math.abs(nx) * 1.5) ox += Math.sign(Math.abs(tx) > 0.2 ? tx : lx || 1) * slip; else if (b.hd < 1.5 && Math.abs(nx) > Math.abs(nz) * 1.5) oz += Math.sign(Math.abs(tz) > 0.2 ? tz : lz || 1) * slip; }
      P.x = b.x + ox * b.c + oz * b.s; P.z = b.z - ox * b.s + oz * b.c; }
    P.x = clamp(P.x, -X, X); P.z = clamp(P.z, Z0, Z1);
  }
  private onPlanks() { const p = this.path, P = this.pos; for (let i = 0; i < p.length; i += 2) { const dx = P.x - p[i], dz = P.z - p[i + 1]; if (dx * dx + dz * dz < 0.5) return true; } return false; }
  private print(foot: number) {
    const P = this.pos, c = Math.cos(this.yaw), s = Math.sin(this.yaw); if (P.z < swash(P.x, this.time) + 0.1 || this.deck > 0.02) return; const x = P.x + c * foot * 0.1 + s * 0.15, z = P.z - s * foot * 0.1 + c * 0.15;
    this.m4.compose(this.tmp.set(x, ground(x, z, this.pal.rise) + 0.018, z), this.q.setFromEuler(this.e.set(0, this.yaw, 0)), this.one); this.prints.setMatrixAt(this.printAt, this.m4); this.printAt = (this.printAt + 1) % PRINTS; this.prints.instanceMatrix.needsUpdate = true;
  }
  private camera(dt: number) {
    const P = this.pos, asp = this.eng.w / this.eng.h, tall = clamp((1.45 - asp) / 1.0), cam = this.cam, f = this.first; // tall screens see a narrow strip, so stand back and widen
    this.lead.x += (this.vel.x * 0.42 - this.lead.x) * (f ? 1 : 1 - Math.exp(-dt * 2.6)); this.lead.y += (this.vel.y * 0.3 - this.lead.y) * (f ? 1 : 1 - Math.exp(-dt * 2.6));
    const fx = clamp(P.x + this.lead.x, -17, 17), fz = clamp(P.z + this.lead.y, SHORE - 4, 8.5), back = lerp(10.2, 12.6, tall), up = lerp(4.8, 6.1, tall), e = f ? 1 : 1 - Math.exp(-dt * 5.5);
    this.tmp.set(fx * 0.97, up, fz + back); this.camP.lerp(this.tmp, e); this.tmp.set(fx, 2.2, fz - 3); this.camL.lerp(this.tmp, e); cam.position.copy(this.camP); cam.lookAt(this.camL);
    const fov = lerp(46, 58, tall); if (cam.aspect !== asp || cam.fov !== fov) { cam.aspect = asp; cam.fov = fov; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); this.first = false;
    // shadows follow in whole steps so their edges do not crawl
    const g = 1.5, s = this.sun; s.target.position.set(Math.round(fx * 0.6 / g) * g, 0, Math.round((fz * 0.5 - 4) / g) * g); s.position.copy(s.target.position).add(this.sunOff); s.target.updateMatrixWorld();
  }
  render(): void { this.eng.r.render(this.scene, this.cam); }

  private project(x: number, y: number, z: number, o: { x: number; y: number }) { const v = this.tmp.set(x, y, z).project(this.cam); if (v.z > 1 || v.z < -1) return false; o.x = (v.x * 0.5 + 0.5) * this.eng.w; o.y = (0.5 - v.y * 0.5) * this.eng.h; return true; }
  screenPos(id: PlaceId): { x: number; y: number } | null { const s: Site = SITES[id], o = { x: 0, y: 0 }, up = this.badges.get(id)!.visible ? 1.75 : 0.2; if (!this.project(s.lx, s.top + up, s.lz, o)) return null; return o.x < -40 || o.x > this.eng.w + 40 || o.y < -40 || o.y > this.eng.h + 40 ? null : o; }
  playerScreen(): { x: number; y: number } { const o = { x: 0, y: 0 }; this.project(this.pos.x, this.pos.y + 1.95, this.pos.z, o); return o; }
  standAt(id: PlaceId): void {
    const s = SITES[id]; this.pos.set(s.sx, 0, s.sz); this.yaw = id === 'water' ? Math.PI : Math.atan2(s.x - s.sx, s.z - s.sz); this.vel.set(0, 0); this.lead.set(0, 0); this.speed = this.go = this.jog = 0; this.first = true; this.update(0, [0, 0]);
  }
  setLook(look: RiderLook): void { this.me.dress({ ...look, carry: true }); }
  setBadges(ids: PlaceId[]): void { for (const [id, b] of this.badges) b.visible = ids.includes(id); }
  dispose(): void {
    this.eng.r.shadowMap.enabled = this.hadShadows; for (const o of this.owned) o.dispose(); this.sea.dispose(); this.sky.dispose(); this.signs.dispose(); this.me.dispose(); for (const e of this.extras) e.fig.dispose(); this.sun.dispose();
  }
}
const STEPS: [number, number][] = [[1, Math.PI / 2], [-1, Math.PI * 1.5]];
