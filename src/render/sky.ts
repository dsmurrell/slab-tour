import * as THREE from 'three';
import type { Look } from './looks';
import { NOISE } from './glsl';
const lin = (h: number) => { const c = new THREE.Color(); c.setHex(h, THREE.LinearSRGBColorSpace); return c; };
/** Sky dome with sun and drifting cloud, plus a far strip of coast on the horizon. */
export class Sky {
  readonly group = new THREE.Group(); private mat: THREE.ShaderMaterial; private land: THREE.Mesh;
  constructor(look: Look, seed: number) {
    this.mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { uTop: { value: lin(look.skyTop) }, uMid: { value: lin(look.skyMid) }, uHor: { value: lin(look.horizon) }, uSun: { value: lin(look.sun) }, uSunDir: { value: new THREE.Vector3(...look.sunDir).normalize() }, uSunSize: { value: look.sunSize }, uCloud: { value: lin(look.cloud) }, uCloudShade: { value: lin(look.cloudShade) }, uClouds: { value: look.clouds }, uTime: { value: 0 }, uSeed: { value: seed % 97 } },
      vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }`,
      fragmentShader: `precision highp float; varying vec3 vD; uniform vec3 uTop,uMid,uHor,uSun,uSunDir,uCloud,uCloudShade; uniform float uSunSize,uClouds,uTime,uSeed; ${NOISE}
      void main(){ vec3 d = normalize(vD); float h = max(d.y, 0.);
        vec3 col = mix(uHor, uMid, smoothstep(0., 0.22, h)); col = mix(col, uTop, smoothstep(0.12, 0.75, h));
        float sd = max(dot(d, uSunDir), 0.);
        col += uSun * (pow(sd, 900. / uSunSize) * 3. + pow(sd, 40.) * 0.28 * uSunSize + pow(sd, 6.) * 0.12);
        vec2 cp = d.xz / (d.y + 0.18) * 1.4 + vec2(uTime * 0.006 + uSeed, uSeed * 0.37);
        float c = fbm(cp * 1.1) * 0.65 + fbm(cp * 3.2 + 4.) * 0.35; float cov = smoothstep(1. - uClouds * 0.72, 1.05 - uClouds * 0.35, c + 0.22) * smoothstep(0.0, 0.12, d.y);
        float lit = clamp(0.5 + 0.9 * (fbm(cp * 1.1 + uSunDir.xz * 0.25) - c) * 3. + 0.4 * sd, 0., 1.);
        col = mix(col, mix(uCloudShade, uCloud, lit) + uSun * pow(sd, 12.) * 0.25, cov * 0.92);
        if (d.y < 0.) col = uHor;
        gl_FragColor = vec4(col, 1.); }` });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), this.mat); dome.frustumCulled = false; dome.renderOrder = -10; this.group.add(dome);
    // distant coast: a noisy silhouette ring segment
    const n = 160, g = new THREE.BufferGeometry(), p: number[] = [], cols: number[] = [], idx: number[] = []; const a = lin(look.land), b = lin(look.landLit), hz = lin(look.horizon);
    let s = seed * 9301 + 49297; const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    const hs: number[] = []; let hgt = 0; const kind = look.landKind, amp = kind === 'peaks' ? 70 : kind === 'cliff' ? 34 : kind === 'desert' ? 26 : kind === 'palms' ? 22 : 12;
    for (let i = 0; i <= n; i++) { hgt += (rnd() - 0.5) * amp * 0.35; hgt *= 0.93; const u = i / n, env = Math.sin(u * Math.PI); hs.push(Math.max(1, (Math.abs(hgt) + amp * 0.35 + (kind === 'peaks' ? Math.pow(Math.abs(Math.sin(u * 9 + seed)), 3) * amp : 0)) * (0.25 + 0.75 * env))); }
    for (let i = 0; i <= n; i++) { const ang = -2.2 + (i / n) * 1.5, R = 760, x = Math.sin(ang) * R, z = -Math.cos(ang) * R; p.push(x, -2, z, x, hs[i], z); const m = 0.45 + 0.25 * rnd(); const c0 = a.clone().lerp(hz, 0.55), c1 = a.clone().lerp(b, m).lerp(hz, 0.42); cols.push(c0.r, c0.g, c0.b, c1.r, c1.g, c1.b); if (i < n) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 2, k + 3, k + 1); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.setIndex(idx);
    this.land = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false, toneMapped: false })); this.land.frustumCulled = false; this.land.renderOrder = -9; this.group.add(this.land);
  }
  update(cam: THREE.Camera, time: number, dir: number) { this.mat.uniforms.uTime.value = time; this.land.position.set(cam.position.x, 0, cam.position.z); this.land.scale.x = dir; }
  dispose() { this.group.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material)?.dispose?.(); }); }
}
