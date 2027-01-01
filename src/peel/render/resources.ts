// Static GPU resources for the PEEL water renderer, ported from PEEL (CC0):
// makeNoise (line 1843), makeWave (2652), grid (2654), spray seeds (2657-2658).

import * as THREE from 'three';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function hash(x: number, y: number): number {
  let h = Math.imul(x ^ 0x93262, y ^ 0x68bc21); h ^= h >>> 13; h = Math.imul(h, 1274126177);
  return (h >>> 0) / 4294967295;
}
function tileNoise(x: number, y: number, n: number): number {
  const ix = Math.floor(x), iy = Math.floor(y);
  let fx = x - ix, fy = y - iy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const at = (a: number, b: number) => hash((a % n + n) % n, (b % n + n) % n);
  return mix(mix(at(ix, iy), at(ix + 1, iy), fx), mix(at(ix, iy + 1), at(ix + 1, iy + 1), fx), fy);
}

/**
 * 512^2 tileable noise: R = 5-octave value noise, G = cellular F1, B = F2 - F1
 * (cell rims), A = fine value noise. Generated locally, once.
 */
export function makeNoise(maxAnisotropy: number): THREE.DataTexture {
  const N = 512, data = new Uint8Array(N * N * 4);
  // Feature points of the 32 x 32 cellular grid, computed once instead of per pixel.
  const px = new Float32Array(32 * 32), py = new Float32Array(32 * 32);
  for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { px[j * 32 + i] = .18 + .64 * hash(i, j); py[j * 32 + i] = .18 + .64 * hash(i + 108, j + 309); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4, u = x / N, v = y / N;
    let f = 0, a = .53;
    for (let k = 0; k < 5; k++) { const n = 8 << k; f += a * tileNoise(u * n, v * n, n); a *= .5; }
    const gx = u * 32, gy = v * 32, ix = Math.floor(gx), iy = Math.floor(gy);
    let d1 = 9, d2 = 9;
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
      const nx = ix + k, ny = iy + j, c = ((ny + 32) % 32) * 32 + (nx + 32) % 32;
      const dx = nx + px[c] - gx, dy = ny + py[c] - gy, d = dx * dx + dy * dy;
      if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
    }
    data[i] = clamp(f * 255, 0, 255);
    data[i + 1] = clamp(Math.sqrt(d1) * 255, 0, 255);
    data[i + 2] = clamp((Math.sqrt(d2) - Math.sqrt(d1)) * 480, 0, 255);
    data[i + 3] = clamp(tileNoise(u * 128, v * 128, 128) * 255, 0, 255);
  }
  const tx = new THREE.DataTexture(data, N, N, THREE.RGBAFormat, THREE.UnsignedByteType);
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  tx.minFilter = THREE.LinearMipmapLinearFilter; tx.magFilter = THREE.LinearFilter;
  tx.generateMipmaps = true; tx.anisotropy = Math.min(8, maxAnisotropy);
  tx.colorSpace = THREE.NoColorSpace; tx.needsUpdate = true;
  return tx;
}

function paramGeometry(name: string, itemSize: number, vertices: number[] | Float32Array, indices: number[] | null): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute(name, new THREE.BufferAttribute(vertices instanceof Float32Array ? vertices : new Float32Array(vertices), itemSize));
  if (indices) g.setIndex(new THREE.BufferAttribute(new Uint32Array(indices), 1));
  // three sizes a non-indexed draw from an attribute called `position`; there is none here.
  else g.setDrawRange(0, vertices.length / itemSize);
  // Parametric attributes are not Euclidean positions.
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
  return g;
}

export type WaveMeshLevel = 'near' | 'medium' | 'far';

/**
 * A static (x, q) grid for one wave strip; x in native metres over +-250.
 *  near:   501 x 309 (PEEL's near mesh; 20 samples per unit q across the lip)
 *  medium: 251 x 177 (not in PEEL; near mesh for the Light quality level)
 *  far:     93 x 89  (PEEL's far mesh)
 */
export function makeWave(level: WaveMeshLevel): THREE.BufferGeometry {
  const nx = level === 'near' ? 500 : level === 'medium' ? 250 : 92;
  const xs: number[] = [], qs: number[] = [];
  for (let i = 0; i <= nx; i++) xs.push(250 * (i / nx * 2 - 1));
  for (let i = 0; i < 22; i++) {
    const outer = i < 2 || i > 19, lip = i >= 9 && i <= 17;
    const n = level === 'far' ? 4 : level === 'near' ? (outer ? 5 : lip ? 20 : 12) : (outer ? 4 : lip ? 12 : 6);
    for (let j = 0; j < n; j++) qs.push(i + j / n);
  }
  qs.push(22);
  const v: number[] = [], idx: number[] = [], stride = qs.length;
  for (const x of xs) for (const q of qs) v.push(x, q);
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < stride - 1; j++) { const a = i * stride + j, b = a + stride; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  return paramGeometry('aParam', 2, v, idx);
}

/** A flat (x, z) grid. */
export function grid(x0: number, x1: number, z0: number, z1: number, nx: number, nz: number): THREE.BufferGeometry {
  const v: number[] = [], idx: number[] = [];
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) v.push(mix(x0, x1, i / nx), mix(z0, z1, j / nz));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = i * (nz + 1) + j, b = a + nz + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  return paramGeometry('aParam', 2, v, idx);
}

/** Full-screen quad, clip-space positions. */
export function makeQuad(): THREE.BufferGeometry {
  return paramGeometry('aPosition', 2, [-1, -1, 1, -1, 1, 1, -1, 1], [0, 1, 2, 0, 2, 3]);
}

/**
 * Spray seeds: (a, b, c, kind) per point. PEEL's LCG and seed, so the particles
 * are the same ones: 2000 crest spindrift, 1800 lip droplets, 3400 impact splash.
 * `fraction` keeps the first share of each kind (for the lower quality levels).
 */
export function makeSpraySeeds(fraction = 1): THREE.BufferGeometry {
  let seed = 337219;
  const rand = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const all: number[] = [];
  for (let i = 0; i < 7200; i++) all.push(rand(), rand(), rand(), i < 2000 ? 0 : i < 3800 ? 1 : 2);
  for (let i = 0; i < 620; i++) all.push(rand(), rand(), rand(), 3); // not in PEEL: 620 puffs of mist
  if (fraction >= 1) return paramGeometry('aSeed', 4, all, null);
  const v: number[] = [];
  for (const [from, to] of [[0, 2000], [2000, 3800], [3800, 7200], [7200, 7820]]) {
    const keep = Math.round((to - from) * fraction);
    for (let i = from; i < from + keep; i++) v.push(all[i * 4], all[i * 4 + 1], all[i * 4 + 2], all[i * 4 + 3]);
  }
  return paramGeometry('aSeed', 4, v, null);
}
