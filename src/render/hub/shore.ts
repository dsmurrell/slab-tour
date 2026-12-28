// Sand, sea and the swash between them. World axes: +X along the beach, -Z out to sea. The still waterline is z = SHORE.
import * as THREE from 'three';
import type { Look } from '../looks';
import type { Spot } from '../../sim/spots';
import { clamp, lerp, sstep } from '../../sim/math';
import { NOISE } from './kit';

export const SHORE = -12, BEAT = 6.5;
export interface Pal { sand: number; sand2: number; wet: number; grass: number; grass2: number; leaf: number; rock: number; rock2: number; top: number; key: number; rise: number; wind: number; }
export const PALS: Record<Spot['look'], Pal> = {
  gold: { sand: 0xf2d49c, sand2: 0xdcb276, wet: 0xa07e52, grass: 0x8fa04c, grass2: 0xb9b264, leaf: 0x5f8a3c, rock: 0x8d7a62, rock2: 0xb59d7c, top: 0x7d9450, key: 1, rise: 3.4, wind: 1 },
  cold: { sand: 0xd3c8ae, sand2: 0xb3a68a, wet: 0x7d745f, grass: 0x6f7f4a, grass2: 0x98985e, leaf: 0x4c6b3c, rock: 0x776b58, rock2: 0xa39272, top: 0x66783f, key: 0.95, rise: 1.6, wind: 1.35 },
  emerald: { sand: 0xf0dfb6, sand2: 0xd9bd86, wet: 0xa98c60, grass: 0x4f9a44, grass2: 0x86b94f, leaf: 0x2f8a3e, rock: 0x6d6a5c, rock2: 0x8f8872, top: 0x3a8a40, key: 1, rise: 1.2, wind: 0.8 },
  dusk: { sand: 0xdcab84, sand2: 0xb98468, wet: 0x7c5a58, grass: 0x77704a, grass2: 0x9c8650, leaf: 0x55663e, rock: 0x65545c, rock2: 0x8d7270, top: 0x6a6448, key: 1.02, rise: 0.8, wind: 0.7 },
  dawn: { sand: 0xe0b484, sand2: 0xc08a5c, wet: 0x8a6048, grass: 0x9a8c56, grass2: 0xb9a468, leaf: 0x6b8a4a, rock: 0xa5623f, rock2: 0xd08e5a, top: 0xb87a4c, key: 1.02, rise: 2.2, wind: 0.8 },
  lava: { sand: 0x6e645e, sand2: 0x534b48, wet: 0x2c292b, grass: 0x7c8a4e, grass2: 0xa39a5c, leaf: 0x5a7a40, rock: 0x3a3336, rock2: 0x5c4c46, top: 0x6a5a44, key: 1.12, rise: 1.6, wind: 1.3 },
  tropic: { sand: 0xf4e6c8, sand2: 0xe0c89c, wet: 0xb09a74, grass: 0x4fa04a, grass2: 0x8cc456, leaf: 0x2c8f48, rock: 0x4a4a44, rock2: 0x6e6a5c, top: 0x2f8a4a, key: 0.9, rise: 1.2, wind: 0.9 },
  storm: { sand: 0xecc996, sand2: 0xd0a66e, wet: 0x8e7250, grass: 0x5a8a44, grass2: 0x8aa850, leaf: 0x3a7a3c, rock: 0x50483f, rock2: 0x776a58, top: 0x4a7a40, key: 1.05, rise: 1.6, wind: 1.7 },
};

const H = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function vn(x: number, y: number) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return lerp(lerp(H(i, j), H(i + 1, j), u), lerp(H(i, j + 1), H(i + 1, j + 1), u), v); }
/** Ground height. The sea shader repeats the straight part near the water. */
export function ground(x: number, z: number, rise: number) {
  const s = z - SHORE, base = s < 0 ? 0.09 * s : s < 9 ? 0.05 * s : 0.45 + 0.015 * (s - 9);
  const lumps = sstep(4, 9, s) * (vn(x * 0.16 + 7, z * 0.2) - 0.5) * 0.3, ends = sstep(19, 34, Math.abs(x)) * sstep(2, 15, s) * rise * (0.45 + 0.8 * vn(x * 0.09 + 3, z * 0.09));
  return base + lumps + ends;
}
/** Where the thin edge of the sea is right now. Mirrors `swash` in the shaders. */
export function swash(x: number, t: number) { let p = t / BEAT + 0.07 * Math.sin(x * 0.11); p -= Math.floor(p); const r = p < 0.28 ? sstep(0, 0.28, p) : 1 - sstep(0.28, 1, p); return SHORE - 0.5 + r * (2.1 + 0.55 * Math.sin(x * 0.31) + 0.25 * Math.sin(x * 0.83 + 1)); }
const SWASH = /* glsl */`
float swash(float x, float t){ float p = fract(t / ${BEAT.toFixed(1)} + 0.07 * sin(x * 0.11)); float r = p < 0.28 ? smoothstep(0., 0.28, p) : 1. - smoothstep(0.28, 1., p); return ${SHORE.toFixed(1)} - 0.5 + r * (2.1 + 0.55 * sin(x * 0.31) + 0.25 * sin(x * 0.83 + 1.)); }`;

export interface Blot { x: number; z: number; r: number; k: number; }
/** The beach: one grid, fine in the play area. Blots are soft contact shadows baked into it. */
export function sandGeometry(pal: Pal, blots: Blot[]) {
  const xs: number[] = [], zs: number[] = []; for (let x = -150; x < -26; x += 5) xs.push(x); for (let x = -26; x <= 26; x += 0.65) xs.push(x); for (let x = 27; x <= 152; x += 5) xs.push(x);
  for (let z = -34; z < SHORE - 6; z += 4) zs.push(z); for (let z = SHORE - 6; z <= 14; z += 0.65) zs.push(z); for (let z = 15; z < 60; z += 4) zs.push(z);
  let near = 0; for (let j = 1; j < zs.length; j++) if (Math.abs(zs[j] - SHORE) < Math.abs(zs[near] - SHORE)) near = j; zs[near] = SHORE; // the slope changes exactly here
  const n = xs.length, m = zs.length, p = new Float32Array(n * m * 3), c = new Float32Array(n * m * 3), idx: number[] = [], A = new THREE.Color(pal.sand), B = new THREE.Color(pal.sand2), G = new THREE.Color(pal.grass), q = new THREE.Color();
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const x = xs[i], z = zs[j], k = (j * n + i) * 3; p[k] = x; p[k + 1] = ground(x, z, pal.rise); p[k + 2] = z;
    q.copy(A).lerp(B, clamp((vn(x * 0.22, z * 0.3 + 5) - 0.35) * 1.1)); const g = Math.max(sstep(23, 33, Math.abs(x) + (vn(x * 0.4, z * 0.4) - 0.5) * 9) * sstep(3, 9, z - SHORE), sstep(11.5, 15, z + (vn(x * 0.5, 3) - 0.5) * 3)); q.lerp(G, g * 0.72);
    let d = 1; for (const b of blots) { const r = Math.hypot(x - b.x, z - b.z) / b.r; if (r < 1) d *= 1 - b.k * (1 - r * r) * (1 - r * r); } c[k] = q.r * d; c[k + 1] = q.g * d; c[k + 2] = q.b * d;
    if (i < n - 1 && j < m - 1) { const a = j * n + i; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export interface SandU { uTime: { value: number }; uSpots: { value: THREE.Vector3[] }; uNear: { value: number }; }
export function sandMaterial(pal: Pal, look: Look, u: SandU) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u, { uWet: { value: new THREE.Color(pal.wet) }, uSunXZ: { value: new THREE.Vector2(look.sunDir[0], look.sunDir[2]).normalize() }, uSheen: { value: new THREE.Color(look.skyMid).lerp(new THREE.Color(look.horizon), 0.5) } });
    s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vW = position;');
    s.fragmentShader = `varying vec3 vW; uniform vec3 uWet, uSheen; uniform vec2 uSunXZ; uniform float uTime, uNear; uniform vec3 uSpots[7]; float gWet;\n${NOISE}${SWASH}
      float relief(vec2 p){ // wind ripples, scuffed by footprints
        float a = vnoise(p * vec2(1.1, 2.6) + vnoise(p * 0.7) * 2.); vec2 c = p * 2.9 + vnoise(p * 0.4) * 4., f = fract(c) - 0.5; float h = hash(floor(c)); float d = length((f + (h - 0.5) * 0.4) * vec2(1., 0.7));
        return a * 0.5 - (h > 0.62 ? smoothstep(0.34, 0.12, d) * 0.75 : 0.); }\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { vec2 p = vW.xz; float dist = length(cameraPosition - vW), fade = exp(-dist * 0.035);
        float dry = smoothstep(${(SHORE + 2.4).toFixed(1)}, ${(SHORE + 4.6).toFixed(1)}, p.y + (vnoise(p * vec2(0.35, 0.8)) - 0.5) * 1.6);
        float k = relief(p + uSunXZ * 0.09) - relief(p - uSunXZ * 0.09);
        diffuseColor.rgb *= 1. - k * 0.46 * fade * dry; diffuseColor.rgb *= 0.95 + 0.1 * vnoise(p * 38.) * fade + 0.05 * (vnoise(p * 1.3) - 0.5);
        diffuseColor.rgb = mix(uWet * (0.92 + 0.16 * vnoise(p * vec2(0.8, 5.))), diffuseColor.rgb, dry);
        // drift line: weed and shell grit left by the last tide
        float dl = abs(p.y - ${(SHORE + 4.3).toFixed(1)} - sin(p.x * 0.37) * 0.5 - (vnoise(p * vec2(1.2, 0.)) - 0.5) * 1.1); diffuseColor.rgb *= 1. - 0.4 * smoothstep(0.22, 0., dl) * step(0.52, vnoise(p * 7.));
        gWet = (1. - dry) * smoothstep(3.4, 0.2, p.y - swash(p.x, uTime));
        diffuseColor.rgb *= 1. - 0.22 * gWet;
      }`).replace('#include <opaque_fragment>', `{ // wet sand mirrors the sky at a low angle
        vec3 V = normalize(cameraPosition - vW); outgoingLight = mix(outgoingLight, uSheen, gWet * (0.12 + 0.6 * pow(1. - max(V.y, 0.), 3.)));
        // walk-up spots: a dashed ring drawn in the sand, bright when you can use it
        for (int i = 0; i < 7; i++) { vec2 d = vW.xz - uSpots[i].xy; float r = length(d); if (r < 1.7) { float on = float(i) == uNear ? 1. : 0., R = 1.02 + on * 0.06 * sin(uTime * 5.), w = 0.045 + 0.03 * on, a = atan(d.y, d.x) + uTime * 0.35;
          float ring = smoothstep(w + 0.03, w, abs(r - R)) * smoothstep(0.1, 0.2, abs(fract(a * 1.5915) - 0.5) + on * 0.2); outgoingLight = mix(outgoingLight, vec3(1., 0.97, 0.86), ring * mix(0.5, 0.95, on)); outgoingLight += vec3(1., 0.85, 0.45) * on * 0.12 * smoothstep(R, 0., r); } }
      }\n#include <opaque_fragment>`);
  };
  return m;
}

/** Sea from the swash to the horizon in one grid, with sets that stand up, peel and run in. */
export class Sea {
  readonly mesh: THREE.Mesh; readonly mat: THREE.ShaderMaterial;
  constructor(look: Look, dir: number, size: number, uTime: { value: number }) {
    const nx = 110, zs: number[] = []; for (let z = SHORE + 3.4; z > -60; z -= 0.62) zs.push(z); for (let z = -60, d = 0.8; z > -2600; z -= d, d *= 1.09) zs.push(z);
    const m = zs.length, p = new Float32Array(nx * m * 3), idx: number[] = [];
    for (let j = 0; j < m; j++) for (let i = 0; i < nx; i++) { const k = (j * nx + i) * 3, u = (i / (nx - 1)) * 2 - 1; p[k] = u * (75 + Math.max(0, -zs[j] - 10) * 1.7); p[k + 1] = 0; p[k + 2] = zs[j]; if (i < nx - 1 && j < m - 1) { const a = j * nx + i; idx.push(a, a + 1, a + nx, a + 1, a + nx + 1, a + nx); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(idx); const C = (h: number) => { const c = new THREE.Color(); c.setHex(h, THREE.LinearSRGBColorSpace); return c; };
    this.mat = new THREE.ShaderMaterial({ transparent: true, uniforms: { uTime, uDeep: { value: C(look.deep) }, uMid: { value: C(look.mid) }, uLit: { value: C(look.lit) }, uSky: { value: C(look.skyTop) }, uHorizon: { value: C(look.horizon) }, uSun: { value: C(look.sun) }, uFoam: { value: C(look.foam) }, uFoamShade: { value: C(look.foamShade) }, uSunDir: { value: new THREE.Vector3(...look.sunDir).normalize() }, uHaze: { value: look.haze }, uDir: { value: dir }, uSize: { value: size }, uWader: { value: new THREE.Vector3() } },
      vertexShader: /* glsl */`
uniform float uTime, uDir, uSize; varying vec3 vW, vN; varying vec4 vF;
// one set wave: returns height, foam, thinness
vec3 roll(float x, float z, float i){ float u = fract(uTime / ${(BEAT * 4).toFixed(1)} + i * 0.25), X = x * uDir;
  float zw = mix(-118., ${(SHORE - 0.5).toFixed(1)}, pow(u, 0.8)) + 4.2 * sin(x * 0.027 + i * 1.7) + 1.3 * sin(x * 0.085 + i * 2.), d = z - zw;
  float ub = 0.4 + 0.4 * smoothstep(-0.9, 0.9, sin(X * 0.085 + i * 2.4 + 0.9 * sin(X * 0.031))); float b = smoothstep(ub, ub + 0.035, u), grow = smoothstep(0.02, ub, u);
  float h = uSize * mix(0.15, 1., grow * grow) * (0.62 + 0.38 * sin(X * 0.085 + i * 2.4 + 2.6)) * mix(1., 0.5 * (1. - smoothstep(0.8, 1., u) * 0.8), b);
  float w1 = mix(5., 1.15, grow) + b * 0.4, w2 = mix(7., 3.2, grow); float s = d > 0. ? exp(-d * d / (w1 * w1)) : exp(-d * d / (w2 * w2));
  float trail = d < 0. ? exp(d * 0.16) : exp(-d * d * 0.35); return vec3(h * s, b * (trail * 0.85 + s * 0.45) * (1. - 0.45 * smoothstep(0.88, 1., u)) + (1. - b) * smoothstep(ub - 0.05, ub, u) * exp(-d * d * 4.) * 0.75, (1. - b) * s * grow * smoothstep(-1., 1.2, d)); }
vec3 sea(vec2 p){ vec3 a = roll(p.x, p.y, 0.) + roll(p.x, p.y, 1.) + roll(p.x, p.y, 2.) + roll(p.x, p.y, 3.); a.x += 0.05 * sin(p.x * 0.5 + uTime * 1.1 + p.y * 0.8) * smoothstep(-13., -20., p.y); return a; }
void main(){ vec3 p = position; float s = p.z - ${SHORE.toFixed(1)}; vec3 a = vec3(0.);
  if (p.z > -170.) { a = sea(p.xz); float hx = sea(p.xz + vec2(0.5, 0.)).x, hz = sea(p.xz + vec2(0., 0.4)).x; vN = normalize(vec3((a.x - hx) / 0.5, 1., (a.x - hz) / 0.4)); } else vN = vec3(0., 1., 0.);
  float bed = s > 0. ? 0.05 * s : 0.09 * s; p.y = max(a.x * smoothstep(0.5, -2., s), bed + 0.022); vF = vec4(a.y, a.z, p.y - bed, s); vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
      fragmentShader: /* glsl */`
precision highp float; varying vec3 vW, vN; varying vec4 vF; uniform vec3 uDeep, uMid, uLit, uSky, uHorizon, uSun, uSunDir, uFoam, uFoamShade, uWader; uniform float uTime, uHaze;
${NOISE}${SWASH}
void main(){ vec2 p = vW.xz; float edge = swash(p.x, uTime) + (vnoise(vec2(p.x * 1.7, uTime * 0.25)) - 0.5) * 0.45, inl = edge - p.y; if (inl < 0.) discard;
  float d = length(cameraPosition - vW), calm = exp(-d * 0.012);
  vec2 uv = p * vec2(0.8, 1.25) + vec2(0., -uTime * 0.7); float e = 0.3, n0 = fbm(uv * 0.8), nx = fbm((uv + vec2(e, 0.)) * 0.8) - n0, ny = fbm((uv + vec2(0., e)) * 0.8) - n0;
  vec3 N = normalize(vN + vec3(nx, 0., ny) * (0.35 + 0.9 * calm) * smoothstep(0., 5., inl)); vec3 V = normalize(cameraPosition - vW); float ndv = max(dot(N, V), 0.), fres = 0.03 + 0.8 * pow(1. - ndv, 4.); fres *= mix(0.62, 1., calm);
  vec3 R = reflect(-V, N); R.y = abs(R.y); vec3 sky = mix(uHorizon, uSky, pow(R.y, 0.55));
  float dep = clamp(vF.z / 2.2, 0., 1.), out1 = smoothstep(8., 75., inl);
  vec3 body = mix(mix(uLit, uMid, smoothstep(0.05, 0.5, dep)), mix(uMid, uDeep, 0.72), clamp(out1 + (n0 - 0.5) * 0.5, 0., 1.)); body = mix(body, mix(uMid, uLit, 0.75), clamp(vF.y * 1.1, 0., 0.9)); body *= 0.82 + 0.26 * clamp(dot(N, uSunDir), 0., 1.) + 0.1 * (n0 - 0.5);
  vec3 col = mix(body, sky, fres); vec3 Hh = normalize(uSunDir + V); float nh = max(dot(N, Hh), 0.); col += uSun * (pow(nh, 220.) * 1.7 + pow(nh, 30.) * 0.1);
  // tiny moving glints, kept to a scale the pixels can hold
  float gl = vnoise(p * vec2(2.2, 5.) + uTime * vec2(0.9, 0.5)) * vnoise(p * vec2(3.1, 6.3) - uTime * vec2(0.7, 0.8)); col += uSun * smoothstep(0.55, 0.75, gl) * 0.65 * calm * smoothstep(2., 8., inl);
  // foam: whitewater, lace left behind it, and the bright lip of the swash
  float lace = 1. - abs(vnoise(p * vec2(0.9, 1.3) + vec2(0., -uTime * 0.25) + n0) * 2. - 1.), cell = fbm(p * 1.6 + vec2(0., -uTime * 0.6));
  float f = smoothstep(0.5, 0.8, vF.x * 1.15 + (cell - 0.5) * 1.5 + (lace - 0.6) * 0.25) + smoothstep(0.8, 0.95, lace) * smoothstep(16., 3., inl) * 0.55 * smoothstep(0.3, 1.2, inl);
  float ln = smoothstep(0.34 + 0.25 * cell, 0.04, inl); f = max(f, ln); f = max(f, smoothstep(0.09, 0.03, abs(inl - 1.1 - cell * 0.9)) * 0.5);
  float wr = length(p - uWader.xy); f = max(f, uWader.z * smoothstep(0.12, 0.03, abs(wr - 0.38 - 0.5 * fract(uTime * 1.4))) * (1. - fract(uTime * 1.4)) * 0.8);
  vec3 fc = mix(uFoamShade, uFoam, clamp(0.45 + 0.9 * (cell - 0.35) + 0.4 * N.y, 0., 1.)); f = clamp(f, 0., 1.); col = mix(col, fc, f);
  float fog = 1. - exp(-pow(d * uHaze * 0.42, 1.5)); col = mix(col, uHorizon, clamp(fog, 0., 1.));
  gl_FragColor = vec4(col, max(f * 0.95, mix(0.3, 1., smoothstep(0.05, 0.85, vF.z)) * smoothstep(0., 0.3, inl))); }` });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 3;
  }
  dispose() { this.mesh.geometry.dispose(); this.mat.dispose(); }
}
