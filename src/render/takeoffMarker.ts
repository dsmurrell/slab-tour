// Shows a beginner where to wait and when to go: a ring of light on the water at the take-off for the wave that is coming, arrows the way the wave
// will run, and a second ring that closes on the first as the wave arrives. It turns gold when it is time to paddle.
import * as THREE from 'three';
import type { Session, Surfer } from '../peel/session';
const N = 60, SAMPLES = 15;

export class TakeoffMarker {
  /** Drawn over the finished water, in the main picture only. */ readonly scene = new THREE.Scene(); on = false;
  private ring = strip(N + 1); private closing = strip(N + 1); private arrows: THREE.Mesh[] = []; private beam: THREE.Mesh; private x = NaN; private z = 0; private show = 0; private gold = 0; private h = new Float32Array(SAMPLES);
  constructor() {
    const beam = new THREE.CylinderGeometry(1, 1, 1, 40, 1, true); beam.translate(0, 0.5, 0);
    this.beam = new THREE.Mesh(beam, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color() }, a: { value: 0 } }, vertexShader: 'varying float y,e;void main(){y=position.y;vec3 w=(modelMatrix*vec4(position,1.)).xyz;vec2 v=normalize(cameraPosition.xz-w.xz);e=abs(dot(v,normalize(normal.xz)));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float y,e;uniform vec3 c;uniform float a;void main(){float k=1.-y;gl_FragColor=vec4(c*a*k*k*smoothstep(0.,.75,e),1.);}' /* softer toward its edges, so it reads as light and not as a tube */ }));
    for (let i = 0; i < 3; i++) this.arrows.push(strip(3)); this.scene.add(this.ring, this.closing, this.beam, ...this.arrows);
  }
  /** Where to wait for the wave that is coming. */
  static spot(S: Session, s: Surfer): [number, number] { const [x, z] = S.spot(s.slot); return [x + S.peakOffset(s.next), z]; }
  update(S: Session, s: Surfer, dt: number) {
    const c = Math.sqrt(S.L), eta = s.eta, want = this.on && s.phase === 'lineup' && s.board.status === 'active' && !s.board.ride.riding && s.next !== null && eta < 15 * c && eta > 0.15;
    this.show += ((want ? 1 : 0) - this.show) * (1 - Math.exp(-dt * (want ? 4 : 9))); this.scene.visible = this.show > 0.02; if (!this.scene.visible) { this.x = NaN; return; }
    if (want) { const [x, z] = TakeoffMarker.spot(S, s), k = Number.isNaN(this.x) ? 1 : 1 - Math.exp(-dt * 3); if (k === 1) { this.x = x; this.z = z; } this.x += (x - this.x) * k; this.z += (z - this.z) * k; }
    const go = eta < 5.4 * c; this.gold += ((go ? 1 : 0) - this.gold) * (1 - Math.exp(-dt * 8));
    const t = S.t, f = S.field, size = 1.45 + 0.35 * S.L, pulse = 0.85 + 0.15 * Math.sin(performance.now() / (go ? 90 : 320)), a = this.show * pulse, col = new THREE.Color(0x5ff5dc).lerp(new THREE.Color(0xffb21a), this.gold), far = Math.max(0, Math.min(1, (eta - 5.4 * c) / (9.6 * c)));
    for (let i = 0; i < SAMPLES; i++) { const q = i / SAMPLES * 2 * Math.PI; this.h[i] = f.heightAt(this.x + Math.cos(q) * size, this.z + Math.sin(q) * size, t); }
    const mid = this.h.reduce((p, q) => p + q) / SAMPLES, H = (q: number, r: number) => { const u = ((q / (2 * Math.PI)) % 1 + 1) % 1 * SAMPLES, i = Math.floor(u), k = u - i, e = this.h[i % SAMPLES] * (1 - k) + this.h[(i + 1) % SAMPLES] * k; return mid + (e - mid) * Math.min(1.6, r / size) + 0.07; };
    const circle = (m: THREE.Mesh, r: number, w: number, alpha: number) => { const p = m.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i <= N; i++) { const q = i / N * 2 * Math.PI, C = Math.cos(q), D = Math.sin(q); p.setXYZ(i * 2, this.x + C * (r - w), H(q, r - w), this.z + D * (r - w)); p.setXYZ(i * 2 + 1, this.x + C * (r + w), H(q, r + w), this.z + D * (r + w)); } p.needsUpdate = true; paint(m, col, alpha); };
    circle(this.ring, size, 0.085, 0.95 * a); circle(this.closing, size * (1 + 1.5 * far), 0.035, go ? 0 : 0.75 * this.show);
    const A = S.waitAngle * Math.PI / 180, dx = Math.sin(A), dz = Math.cos(A); this.arrows.forEach((m, i) => { const run = (performance.now() / 900 + i / 3) % 1, d = size * (1.2 + run * 1.1), w = 0.34, b = 0.3, k = 0.15, p = m.geometry.attributes.position as THREE.BufferAttribute, put = (n: number, al: number, ac: number) => { const X = this.x + dx * al - dz * ac, Z = this.z + dz * al + dx * ac; p.setXYZ(n, X, H(Math.atan2(Z - this.z, X - this.x), Math.hypot(X - this.x, Z - this.z)) + 0.02, Z); }; put(0, d - b, -w); put(1, d - b + k, -w); put(2, d, 0); put(3, d + k, 0); put(4, d - b, w); put(5, d - b + k, w); p.needsUpdate = true; paint(m, col, this.show * 0.9 * Math.sin(Math.PI * run)); });
    this.beam.position.set(this.x, mid - 0.05, this.z); this.beam.scale.set(size, 1.5 + 0.9 * this.gold, size); const u = (this.beam.material as THREE.ShaderMaterial).uniforms; u.c.value.copy(col); u.a.value = a * (0.22 + 0.16 * this.gold);
  }
  dispose() { for (const m of [this.ring, this.closing, this.beam, ...this.arrows]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } }
}
const paint = (m: THREE.Mesh, c: THREE.Color, a: number) => { const q = m.material as THREE.MeshBasicMaterial; q.color.copy(c); q.opacity = a; m.visible = a > 0.01; };
/** A ribbon of `n` pairs of points, filled in each frame. */
function strip(n: number): THREE.Mesh { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); const ix: number[] = []; for (let i = 0; i < n - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); m.frustumCulled = false; return m; }
