// Spray, mist and splashes: one pool of soft points.
import * as THREE from 'three';
const N = 5000;
export class Spray {
  readonly points: THREE.Points; private p = new Float32Array(N * 3); private vel = new Float32Array(N * 3); private life = new Float32Array(N); private max = new Float32Array(N); private size = new Float32Array(N); private a = new Float32Array(N); private grav = new Float32Array(N); private next = 0; private mat: THREE.ShaderMaterial;
  constructor(foam: number, shade: number) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aSize', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aAlpha', new THREE.BufferAttribute(this.a, 1).setUsage(THREE.DynamicDrawUsage));
    const c = (h: number) => { const k = new THREE.Color(); k.setHex(h, THREE.LinearSRGBColorSpace); return k; };
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uCol: { value: c(foam) }, uShade: { value: c(shade) }, uScale: { value: 600 } },
      vertexShader: `attribute float aSize; attribute float aAlpha; varying float vA; uniform float uScale; void main(){ vA = aAlpha; vec4 mv = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = aAlpha <= 0. ? 0. : aSize * uScale / max(0.1, -mv.z); }`,
      fragmentShader: `precision mediump float; varying float vA; uniform vec3 uCol, uShade; void main(){ vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.; if (r > 1.) discard; float a = (1. - r); a *= a; gl_FragColor = vec4(mix(uShade, uCol, 0.55 + 0.45 * (0.5 - d.y)), a * vA); }` });
    this.points = new THREE.Points(g, this.mat); this.points.frustumCulled = false; this.points.renderOrder = 5;
  }
  setScale(h: number, fovDeg: number) { this.mat.uniforms.uScale.value = h / (2 * Math.tan(fovDeg * Math.PI / 360)); }
  emit(x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, size: number, alpha = 0.8, grav = 9) {
    const i = this.next; this.next = (i + 1) % N; const k = i * 3; this.p[k] = x; this.p[k + 1] = y; this.p[k + 2] = z; this.vel[k] = vx; this.vel[k + 1] = vy; this.vel[k + 2] = vz; this.life[i] = life; this.max[i] = life; this.size[i] = size; this.a[i] = alpha; this.base[i] = alpha; this.grav[i] = grav;
  }
  burst(x: number, y: number, z: number, n: number, speed: number, up: number, size: number, life = 0.9, dirx = 0, dirz = 0) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = speed * (0.3 + Math.random() * 0.9); this.emit(x + (Math.random() - 0.5) * 0.5, y + Math.random() * 0.3, z + (Math.random() - 0.5) * 0.5, Math.cos(a) * s + dirx, up * (0.4 + Math.random()), Math.sin(a) * s + dirz, life * (0.5 + Math.random() * 0.8), size * (0.5 + Math.random()), 0.5 + Math.random() * 0.4); } }
  private base = new Float32Array(N);
  update(dt: number) {
    const p = this.p, v = this.vel; for (let i = 0; i < N; i++) { if (this.life[i] <= 0) continue; const k = i * 3; this.life[i] -= dt; if (this.life[i] <= 0) { this.a[i] = 0; continue; } v[k + 1] -= this.grav[i] * dt; const dr = 1 - 0.9 * dt; v[k] *= dr; v[k + 2] *= dr; p[k] += v[k] * dt; p[k + 1] += v[k + 1] * dt; p[k + 2] += v[k + 2] * dt; if (p[k + 1] < 0 && v[k + 1] < 0) { this.life[i] = Math.min(this.life[i], 0.12); v[k + 1] = 0; } const f = this.life[i] / this.max[i]; this.a[i] = this.base[i] * Math.min(1, f * 2.2); this.size[i] *= 1 + 0.9 * dt; }
    const g = this.points.geometry; g.attributes.position.needsUpdate = true; g.attributes.aSize.needsUpdate = true; g.attributes.aAlpha.needsUpdate = true;
  }
  clear() { this.life.fill(0); this.a.fill(0); }
  dispose() { this.points.geometry.dispose(); this.mat.dispose(); }
}

/** The foam trail the board leaves on the face. Points live in wave coordinates so the trail stays glued to the moving surface. */
import { Wave, newSample, facePoint } from '../sim/wave';
const WN = 90;
export class Wake {
  readonly mesh: THREE.Mesh; private lx = new Float32Array(WN); private lv = new Float32Array(WN); private rx = new Float32Array(WN); private rv = new Float32Array(WN); private age = new Float32Array(WN).fill(99); private str = new Float32Array(WN); private head = 0; private count = 0; private acc = 0;
  private pos = new Float32Array(WN * 2 * 3); private al = new Float32Array(WN * 2); private s = newSample(); private fp: [number, number, number] = [0, 0, 0];
  constructor(foam: number) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aA', new THREE.BufferAttribute(this.al, 1).setUsage(THREE.DynamicDrawUsage));
    const idx: number[] = []; for (let i = 0; i < WN - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(idx);
    const c = new THREE.Color(); c.setHex(foam, THREE.LinearSRGBColorSpace);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { uCol: { value: c } },
      vertexShader: `attribute float aA; varying float vA; varying float vE; void main(){ vA = aA; vE = mod(float(gl_VertexID), 2.) * 2. - 1.; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`, fragmentShader: `precision mediump float; varying float vA; varying float vE; uniform vec3 uCol; void main(){ float e = 1. - abs(vE); gl_FragColor = vec4(uCol, vA * smoothstep(0., 0.7, e) * (0.55 + 0.45 * e)); }` }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 2;
  }
  clear() { this.age.fill(99); this.count = 0; }
  /** Drop a new cross-bar of the trail at (x, v) with heading th. */
  add(dt: number, x: number, v: number, th: number, S: number, width: number, strength: number) {
    this.acc += dt; if (this.acc < 0.028) return; this.acc = 0; const i = this.head; this.head = (i + 1) % WN; this.count = Math.min(WN, this.count + 1);
    const px = -Math.sin(th) * width * 0.5, pv = Math.cos(th) * width * 0.5 / S; this.lx[i] = x + px; this.lv[i] = v + pv; this.rx[i] = x - px; this.rv[i] = v - pv; this.age[i] = 0; this.str[i] = strength;
  }
  /** Break the ribbon (after an air, say) so it does not stretch across the gap. */
  cut() { const i = this.head; this.head = (i + 1) % WN; this.age[i] = 99; this.str[i] = 0; }
  update(dt: number, wave: Wave, t: number, dir: number) {
    const s = this.s, fp = this.fp, pos = this.pos, al = this.al;
    for (let k = 0; k < WN; k++) { const i = (this.head + k) % WN, o = k * 2; this.age[i] += dt; const a = this.age[i];
      if (a > 1.8 || this.str[i] <= 0) { al[o] = al[o + 1] = 0; if (k > 0) { pos.copyWithin(o * 3, (o - 2) * 3, o * 3); } continue; }
      const drift = 0.5 * dt; this.lv[i] += drift / 3; this.rv[i] += drift / 3; const spread = 1 + a * 0.5, mx = (this.lx[i] + this.rx[i]) / 2, mv = (this.lv[i] + this.rv[i]) / 2;
      for (let e = 0; e < 2; e++) { const x = mx + ((e ? this.rx[i] : this.lx[i]) - mx) * spread, v = Math.min(0.98, mv + ((e ? this.rv[i] : this.lv[i]) - mv) * spread); wave.sample(x, t, s); facePoint(s, v, fp); const j = (o + e) * 3, n = 0.035; pos[j] = x * dir; pos[j + 1] = fp[1] + n * Math.cos(fp[2]); pos[j + 2] = fp[0] + n * Math.sin(fp[2]); al[o + e] = s.b > 0.9 ? 0 : this.str[i] * Math.min(1, a * 12) * Math.pow(1 - a / 1.8, 1.5) * 0.7; }
    }
    // hide bridges across cuts: a dead bar zeroes its own alpha, neighbours fade into it naturally
    const g = this.mesh.geometry; g.attributes.position.needsUpdate = true; g.attributes.aA.needsUpdate = true;
  }
  dispose() { this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}
