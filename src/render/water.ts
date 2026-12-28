// The wave itself: a grid rebuilt on the CPU every frame from the same cross-section the simulation uses.
import * as THREE from 'three';
import { Wave, newSample, profile, ROWS, FLAT_ROWS, FACE_ROWS, LIP_ROWS, type Sample } from '../sim/wave';
import { clamp, smooth } from '../sim/math';
import type { Look } from './looks';
import { NOISE } from './glsl';

const COLS = 210, STEP = 0.7, BACK = 9, R = ROWS + BACK;
const VERT = /* glsl */`
attribute float aFoam; attribute float aThin; attribute vec2 aUv;
varying vec3 vW; varying vec3 vN; varying float vFoam; varying float vThin; varying vec2 vUv;
void main(){ vW = position; vN = normal; vFoam = aFoam; vThin = aThin; vUv = aUv; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`;
const FRAG = /* glsl */`
precision highp float;
uniform vec3 uDeep, uMid, uLit, uSky, uHorizon, uSun, uSunDir, uFoam, uFoamShade; uniform float uTime, uHaze, uFlow, uReef; uniform vec3 uReefCol;
varying vec3 vW; varying vec3 vN; varying float vFoam; varying float vThin; varying vec2 vUv;
${NOISE}
void main(){
  vec2 uv = vec2(vUv.x, vUv.y - uTime * uFlow);
  float e = 0.35;
  float n0 = fbm(uv * 0.55 + vec2(0., uTime * 0.15));
  float nx = fbm((uv + vec2(e, 0.)) * 0.55 + vec2(0., uTime * 0.15)) - n0, ny = fbm((uv + vec2(0., e)) * 0.55 + vec2(0., uTime * 0.15)) - n0;
  float fine = vnoise(uv * 3.1 + uTime * vec2(0.3, -0.6));
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  N = normalize(N + vec3(nx, 0.25 * (fine - 0.5) * 0.4, ny) * 1.6);
  vec3 V = normalize(cameraPosition - vW);
  float ndv = max(dot(N, V), 0.);
  float fres = 0.03 + 0.85 * pow(1. - ndv, 4.);
  vec3 Rf = reflect(-V, N); Rf.y = abs(Rf.y);
  vec3 sky = mix(uHorizon, uSky, pow(clamp(Rf.y, 0., 1.), 0.55));
  float thin = clamp(vThin, 0., 1.);
  float back = 0.55 + 0.45 * clamp(dot(-V, uSunDir) * 0.5 + 0.5, 0., 1.);
  vec3 body = mix(uDeep, uMid, smoothstep(0., 0.7, thin + (n0 - 0.5) * 0.25));
  body = mix(body, uLit, smoothstep(0.55, 1.05, thin) * back);
  // shallow reef showing through, sliding under the wave as it moves in
  if (uReef > 0.) { vec2 rp = vec2(vW.x, vW.z + uTime * 5.5) * 0.11; float rk = fbm(rp) * 0.7 + fbm(rp * 3.3 + 7.) * 0.3; float m = smoothstep(0.42, 0.62, rk) * uReef * (1. - smoothstep(0.05, 0.5, thin)) * smoothstep(60., 8., length(cameraPosition.xz - vW.xz)); body = mix(body, uReefCol * (0.7 + 0.6 * fbm(rp * 9.)), m * 0.78); }
  float diff = clamp(dot(N, uSunDir), 0., 1.);
  body *= 0.72 + 0.4 * diff;
  vec3 col = mix(body, mix(sky, body, 0.22), fres * (1. - 0.6 * thin));
  vec3 Hh = normalize(uSunDir + V);
  float spec = pow(max(dot(N, Hh), 0.), 180.) * 2.2 + pow(max(dot(N, Hh), 0.), 24.) * 0.12;
  col += uSun * spec;
  // foam: streaky on the face, solid in the whitewater
  float fa = clamp(vFoam, 0., 1.4);
  float streak = fbm(vec2(vUv.x * 1.3, vUv.y * 0.55 - uTime * uFlow * 0.6) + n0 * 1.5);
  float cell = fbm(vUv * 1.7 + vec2(uTime * 0.35, -uTime * 0.5));
  float fmask = smoothstep(0.52, 0.78, fa * 1.25 + (mix(streak, cell, clamp(fa, 0., 1.)) - 0.5) * (1.25 - 0.55 * clamp(fa, 0., 1.)));
  vec3 fcol = mix(uFoamShade, uFoam, clamp(0.35 + 0.5 * diff + 0.55 * (cell - 0.35) + 0.25 * N.y, 0., 1.));
  col = mix(col, fcol, fmask);
  float d = length(cameraPosition - vW);
  float fog = 1. - exp(-pow(d * uHaze, 1.6));
  col = mix(col, uHorizon, clamp(fog, 0., 1.));
  gl_FragColor = vec4(col, 1.);
}`;

export class WaterMesh {
  readonly mesh: THREE.Mesh; readonly mat: THREE.ShaderMaterial; readonly far: THREE.Mesh;
  private pos: Float32Array; private nor: Float32Array; private foam: Float32Array; private thin: Float32Array; private uv: Float32Array;
  private s: Sample = newSample(); private zs = new Float32Array(ROWS); private ys = new Float32Array(ROWS);
  /** Lip tip positions per column, for spray: x, y, z, b. */ readonly tips = new Float32Array(COLS * 4);
  readonly cols = COLS; x0 = 0;
  constructor(look: Look, readonly dir: number, reef = 0) {
    const g = new THREE.BufferGeometry(), n = COLS * R;
    this.pos = new Float32Array(n * 3); this.nor = new Float32Array(n * 3); this.foam = new Float32Array(n); this.thin = new Float32Array(n); this.uv = new Float32Array(n * 2);
    const A = (a: Float32Array, k: number) => { const b = new THREE.BufferAttribute(a, k); b.setUsage(THREE.DynamicDrawUsage); return b; };
    g.setAttribute('position', A(this.pos, 3)); g.setAttribute('normal', A(this.nor, 3)); g.setAttribute('aFoam', A(this.foam, 1)); g.setAttribute('aThin', A(this.thin, 1)); g.setAttribute('aUv', A(this.uv, 2));
    const idx: number[] = [];
    // row order inside a column: [back rows (far behind .. just behind crest)] is stored after the main rows
    for (let c = 0; c < COLS - 1; c++) {
      for (let r = 0; r < ROWS - 1; r++) { const a = c * R + r, b = a + R; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      const crest = FLAT_ROWS + FACE_ROWS;
      for (let k = 0; k < BACK; k++) { const a = c * R + (k === 0 ? crest : ROWS + k - 1), a1 = c * R + ROWS + k, b = a + R, b1 = a1 + R; idx.push(a, b, a1, b, b1, a1); }
    }
    g.setIndex(idx);
    const C = (h: number) => new THREE.Color(h).convertLinearToSRGB(); // palette is authored in display space
    const col = (h: number) => { const c = new THREE.Color(); c.setHex(h, THREE.LinearSRGBColorSpace); return c; };
    void C;
    this.mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: {
      uDeep: { value: col(look.deep) }, uMid: { value: col(look.mid) }, uLit: { value: col(look.lit) }, uSky: { value: col(look.skyTop) }, uHorizon: { value: col(look.horizon) }, uSun: { value: col(look.sun) },
      uSunDir: { value: new THREE.Vector3(...look.sunDir).normalize() }, uFoam: { value: col(look.foam) }, uFoamShade: { value: col(look.foamShade) }, uTime: { value: 0 }, uHaze: { value: look.haze }, uFlow: { value: 2.2 }, uReef: { value: 0 }, uReefCol: { value: col(0x3a4a34) } } });
    this.mat.uniforms.uReef.value = reef; this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false;
    // far sea out to the horizon
    const fg = new THREE.PlaneGeometry(6000, 4000, 60, 40); fg.rotateX(-Math.PI / 2); const fn = fg.attributes.position.count;
    fg.setAttribute('aFoam', new THREE.BufferAttribute(new Float32Array(fn), 1)); fg.setAttribute('aThin', new THREE.BufferAttribute(new Float32Array(fn), 1));
    const fu = new Float32Array(fn * 2); for (let i = 0; i < fn; i++) { fu[i * 2] = fg.attributes.position.getX(i) * dir; fu[i * 2 + 1] = 60 - fg.attributes.position.getZ(i); } fg.setAttribute('aUv', new THREE.BufferAttribute(fu, 2));
    fg.translate(0, -0.22, 0); this.far = new THREE.Mesh(fg, this.mat); this.far.frustumCulled = false; this.far.renderOrder = -1; // the shader ignores the model matrix, so the drop is baked in
  }
  /** Rebuild around focus x for wave time t. */
  update(wave: Wave, t: number, focus: number, time: number) {
    const dir = this.dir, pos = this.pos, foam = this.foam, thin = this.thin, uv = this.uv, zs = this.zs, ys = this.ys, s = this.s;
    const x0 = this.x0 = (Math.floor(focus / STEP) - Math.floor(COLS * 0.4)) * STEP; this.mat.uniforms.uTime.value = time;
    const crest = FLAT_ROWS + FACE_ROWS;
    for (let c = 0; c < COLS; c++) {
      const x = x0 + c * STEP; wave.sample(x, t, s);
      const edge = smooth(Math.min(c, COLS - 1 - c) / 14); s.H *= 0.25 + 0.75 * edge; s.S = s.S * (0.25 + 0.75 * edge);
      const wob = Math.sin(x * 1.7 + time * 2.1) * 0.5 + Math.sin(x * 0.63 - time * 1.3) * 0.5;
      if (s.b > 0) s.b = Math.max(0.001, s.b + wob * 0.05);
      profile(s, zs, ys, wob);
      const b = s.b, X = x * dir, o = c * R, age = b > 1 ? (b - 1) * s.tau : 0, oldFoam = Math.exp(-age / 5);
      let arc = 0, arcF = 0;
      for (let r = 0; r < ROWS; r++) {
        const i = o + r, i3 = i * 3; pos[i3] = X; pos[i3 + 1] = ys[r]; pos[i3 + 2] = zs[r];
        if (r > 0) arc += Math.hypot(zs[r] - zs[r - 1], ys[r] - ys[r - 1]); uv[i * 2] = x; uv[i * 2 + 1] = r <= FLAT_ROWS ? 60 - zs[r] : 60 - zs[FLAT_ROWS] + (arc - arcF); if (r === FLAT_ROWS) arcF = arc;
        let f = 0, th = 0;
        if (r < FLAT_ROWS) { const k = (FLAT_ROWS - r) / FLAT_ROWS; f = b > 1 ? (1 - k) * 0.95 * (0.35 + 0.65 * oldFoam) + 0.3 * oldFoam * (1 - k * k) : 0; th = 0; if (b > 1 && r === FLAT_ROWS - 1) f = 1; }
        else if (r <= crest) { const v = (r - FLAT_ROWS) / FACE_ROWS; th = 0.12 * smooth(v * 4) + v * v * 0.85; f = b <= 0 ? 0.3 * s.p * s.p * v * v * v : b < 1 ? 0.22 * v + (v > 0.9 ? b * 0.5 : 0) + smooth((b - 0.75) / 0.25) * (1 - v) * 0.8 : 1.05; if (b > 1) f = 0.75 + 0.45 * oldFoam; }
        else { const w = (r - crest) / LIP_ROWS; th = 0.9 + 0.3 * w; f = b >= 1 ? 1.2 : 0.16 + w * w * w * (0.5 + 0.5 * b) + (w > 0.9 ? 0.55 : 0) + smooth((b - 0.8) / 0.2) * 0.7; }
        foam[i] = f; thin[i] = th;
      }
      // back of the wave
      const zc = zs[crest], yc = ys[crest];
      for (let k = 0; k < BACK; k++) { const u = (k + 1) / BACK, d = u * u * 60 + u * 2.4 * s.H, i = o + ROWS + k, i3 = i * 3; pos[i3] = X; pos[i3 + 1] = yc * (1 - smooth(Math.min(1, d / (3.2 * s.H + 2)))); pos[i3 + 2] = zc - d; uv[i * 2] = x; uv[i * 2 + 1] = -d; foam[i] = b > 1 ? 0.5 * (1 - u) * oldFoam : b > 0 ? 0.25 * (1 - u * 3) : 0; thin[i] = 0.25 * (1 - u); }
      const tr = ROWS - 1, t4 = c * 4; this.tips[t4] = X; this.tips[t4 + 1] = ys[tr]; this.tips[t4 + 2] = zs[tr]; this.tips[t4 + 3] = b;
    }
    this.normals();
    const g = this.mesh.geometry; g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.attributes.aFoam.needsUpdate = true; g.attributes.aThin.needsUpdate = true; g.attributes.aUv.needsUpdate = true;
    this.far.position.x = 0;
  }
  private normals() {
    const p = this.pos, n = this.nor, dir = this.dir, crest = FLAT_ROWS + FACE_ROWS;
    for (let c = 0; c < COLS; c++) { const cl = Math.max(0, c - 1), cr = Math.min(COLS - 1, c + 1);
      for (let r = 0; r < R; r++) {
        // neighbours along the profile
        let ru: number, rd: number;
        if (r < ROWS) { ru = Math.min(ROWS - 1, r + 1); rd = Math.max(0, r - 1); } else { const k = r - ROWS; rd = k === 0 ? crest : r - 1; ru = k === BACK - 1 ? r : r + 1; }
        const i = (c * R + r) * 3, a = (cl * R + r) * 3, b = (cr * R + r) * 3, u = (c * R + ru) * 3, d = (c * R + rd) * 3;
        const ax = p[b] - p[a], ay = p[b + 1] - p[a + 1], az = p[b + 2] - p[a + 2], bx = p[u] - p[d], by = p[u + 1] - p[d + 1], bz = p[u + 2] - p[d + 2];
        let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const sgn = dir; nx *= sgn; ny *= sgn; nz *= sgn;
        const l = Math.hypot(nx, ny, nz) || 1; n[i] = nx / l; n[i + 1] = ny / l; n[i + 2] = nz / l;
      } }
  }
  dispose() { this.mesh.geometry.dispose(); this.far.geometry.dispose(); this.mat.dispose(); }
}
