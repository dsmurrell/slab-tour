// Fixed-frame harness for the PEEL water renderer, used by tools/peelshot.mjs. Never part of the shipped game.
// ?peeldev&t=<seconds>&cam=<x,y,z>&look=<x,y,z>&lookname=<preset>&q=<0|1|2>&scale=<L>[&fov=57][&focus=x,y,z][&solids[&rq=<q>]][&live]
//   &solids adds stand-in opaque objects (a prone rider on a board at the focus, on the face at spline parameter rq, and a pole)
//   frozen frame at wave time t; sets window.ready. With &live it animates: drag to orbit, wheel to dolly,
//   space pauses, left / right step 1 s, L cycles looks, Q cycles quality.
//   &spot=<id>[&seed=1] uses that spot's wave and look (src/peel/spots.ts). With &view=side|line|aerial|peak the time and
//   camera are derived from the wave itself: wave number &n (by arrival, default 1) with its curl &along (0..1, default .35)
//   of the way down the ride; t, cam and look are then ignored. PD.spotInfo holds what was chosen.
// window.PD = { water, field, eng, camera, shot(o), bench(frames, o), state, render, solids, THREE }
import * as THREE from 'three';
import { Engine } from './render/engine';
import { WaveField } from './peel/wave';
import { LOOK_NAMES, PeelWater } from './peel/render/water';
import type { LookName, Quality } from './peel/render/water';
import { PEEL_SPOTS, spotField } from './peel/spots';
import type { SpotId } from './peel/spots';

type V3 = [number, number, number];
interface Shot { t?: number; cam?: V3; look?: V3; lookname?: LookName; fov?: number; q?: Quality; scale?: number; focus?: V3; solids?: boolean; underwater?: boolean }

export async function peeldev() {
  const Q = new URLSearchParams(location.search), v3 = (k: string, d: V3): V3 => { const s = Q.get(k)?.split(',').map(Number); return s && s.length === 3 && s.every(Number.isFinite) ? s as V3 : d; };
  const cv = document.querySelector('#gl') as HTMLCanvasElement; cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;display:block';
  document.getElementById('ui')?.remove();
  const spotId = Q.get('spot') as SpotId | null, spot = spotId ? PEEL_SPOTS[spotId] : null;
  if (spotId && !spot) throw new Error('Unknown spot: ' + spotId);
  const eng = new Engine(cv), field = spotId ? spotField(spotId, +(Q.get('seed') ?? 1)) : new WaveField({ scale: +(Q.get('scale') ?? 1) });
  const state: Required<Omit<Shot, 'focus' | 'underwater'>> & { focus?: V3; underwater?: boolean } = {
    t: +(Q.get('t') ?? 24), cam: v3('cam', [22, 4.9, 12]), look: v3('look', [-6, 2.2, 3]), lookname: (Q.get('lookname') ?? spot?.look ?? 'coastal') as LookName,
    fov: +(Q.get('fov') ?? 57), q: +(Q.get('q') ?? 2) as Quality, scale: field.scale, solids: Q.has('solids'),
  };
  if (Q.has('focus')) state.focus = v3('focus', [0, 0, 0]);
  let spotInfo: Record<string, unknown> | null = null;
  if (spot && Q.has('view')) {
    // The n-th wave to arrive, with its curl `along` of the way from the peak down the ride.
    const m = field.peelSign, H = spot.face, S = field.speed(), view = Q.get('view')!, along = +(Q.get('along') ?? .35);
    const seen = new Map<number, ReturnType<typeof field.waves>[number]>();
    for (let t = 0; t < 400; t += 4) for (const w of field.waves(t)) if (!seen.has(w.id)) seen.set(w.id, w);
    const list = [...seen.values()].sort((a, b) => a.arrival - b.arrival), w = list[Math.min(list.length - 1, +(Q.get('n') ?? 1))];
    const px = m > 0 ? spot.ride.x0 : spot.ride.x1, end = m > 0 ? spot.ride.x1 : spot.ride.x0, xc = px + (end - px) * along;
    const pitch = field.details(xc, field.breakTime(xc, w) + .01, w).pitch ?? 1, t = field.breakTime(xc, w) + pitch * +(Q.get('stage') ?? .9);
    const zc = field.crest(xc) + S * (t - w.arrival);
    state.t = t;
    const stage = +(Q.get('stage') ?? .9), ahead = .55 + .8 * Math.max(0, stage - .9);
    if (view === 'side') { state.cam = [xc + m * 2.6 * H, .62 * H, zc + ahead * H]; state.look = [xc - m * 3 * H, .5 * H, zc + .1 * H]; state.fov = 50; }
    else if (view === 'line') { state.cam = [xc + m * 6.5 * H, 1.25 * H, zc + 3.2 * H]; state.look = [xc - m * 1.5 * H, .45 * H, zc - .2 * H]; state.fov = 52; }
    else if (view === 'peak') { state.cam = [px + m * 2 * H, 1.0 * H + .3, zc + 6.5 * H]; state.look = [px + m * H, .45 * H, zc]; state.fov = 55; }
    else { const mid = (px + end) / 2, far = S * (field.config.wavePeriod * field.timeScale); state.cam = [mid - m * 3 * H, 7 * H + 14, zc + 12 * H + 26]; state.look = [mid, 0, zc - far * .75]; state.fov = 58; }
    // Never under the water: lift the camera above whatever surface is below it.
    state.cam[1] = Math.max(state.cam[1], field.heightAt(state.cam[0], state.cam[2], t) + .32 * H);
    state.focus = [xc, 0, zc];
    spotInfo = { spot: spotId, wave: w, t, xc, zc, peak: px, end, speed: S };
  }
  eng.setQuality(state.q);
  const water = new PeelWater(eng, field, { look: state.lookname, quality: state.q });
  const camera = new THREE.PerspectiveCamera(state.fov, eng.w / eng.h, .045, 3800);

  // Stand-in solids lit from the look: a board with a prone rider on the surface at the focus, and a marker pole.
  const solids = new THREE.Scene(), sun = new THREE.DirectionalLight(), hemi = new THREE.HemisphereLight(), rig = new THREE.Group(), pole = new THREE.Group();
  solids.add(sun, sun.target, hemi, rig, pole);
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.05, .055, .55), new THREE.MeshStandardMaterial({ color: 0xf2c230, roughness: .55 })); board.position.y = .03;
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.17, 1.1, 6, 12), new THREE.MeshStandardMaterial({ color: 0x1b1f26, roughness: .8 })); body.rotation.z = Math.PI / 2; body.position.set(-.35, .22, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.12, 16, 12), new THREE.MeshStandardMaterial({ color: 0xc98d6a, roughness: .7 })); head.position.set(.42, .36, 0);
  rig.add(board, body, head);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 5, 16), new THREE.MeshStandardMaterial({ color: 0xd8432e, roughness: .6 })); post.position.y = .5;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.3, 20, 14), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .4 })); ball.position.y = 3;
  pole.add(post, ball);
  const placeSolids = (t: number, focus: V3) => {
    const L = water.lighting; sun.color.setRGB(...L.sunColor); sun.intensity = L.sunIntensity; sun.position.set(...L.sunDir).multiplyScalar(50); sun.target.position.set(0, 0, 0);
    hemi.color.setRGB(...L.ambientSky); hemi.groundColor.setRGB(...L.ambientGround); hemi.intensity = L.ambientIntensity;
    const wv = field.waveAt([focus[0], 0, focus[2]], t), s = Q.has('rq') && wv ? field.surface(focus[0], +Q.get('rq')!, t, wv) : field.surfaceAbove(focus[0], focus[2], t), n = new THREE.Vector3(...s.n), dq = new THREE.Vector3(...s.dq).normalize().multiplyScalar(-1), r = new THREE.Vector3().crossVectors(dq, n).normalize();
    rig.position.set(...s.p); rig.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(dq, n, r));
    pole.position.set(s.p[0] + 2.5, 0, s.p[2] + 6 * field.scale); pole.position.y = field.heightAt(pole.position.x, pole.position.z, t);
  };

  const render = () => {
    if (field.scale !== state.scale) field.setConfig({ scale: state.scale });
    if (water.look !== state.lookname) water.setLook(state.lookname);
    if (water.qualityLevel !== state.q) { eng.setQuality(state.q); water.setQuality(state.q); }
    camera.fov = state.fov; camera.aspect = eng.w / eng.h; camera.updateProjectionMatrix();
    camera.position.set(...state.cam); camera.up.set(0, 1, 0); camera.lookAt(...state.look);
    const focus = state.focus ?? state.look;
    if (state.solids) placeSolids(state.t, focus);
    water.render(state.t, camera, { focus, solids: state.solids ? solids : undefined, underwater: state.underwater });
  };
  const shot = (o: Shot = {}) => { Object.assign(state, o); if (!('focus' in o)) delete state.focus; render(); return { ...water.stats, look: water.look, scale: field.scale }; };
  /** Mean ms per frame over `frames` frames of advancing time, each forced to complete on the GPU. */
  const bench = (frames = 60, o: Shot = {}) => {
    Object.assign(state, o); const gl = eng.r.getContext(), px = new Uint8Array(4), t0 = state.t;
    render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const start = performance.now(); let cpu = 0, bake = 0;
    for (let i = 0; i < frames; i++) { state.t = t0 + i / 60; render(); cpu += water.stats.cpuMs; bake += water.stats.bakeMs; gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }
    const ms = (performance.now() - start) / frames; state.t = t0;
    return { ...water.stats, ms: +ms.toFixed(2), cpuMs: +(cpu / frames).toFixed(2), bakeMs: +(bake / frames).toFixed(2) };
  };
  addEventListener('resize', () => { eng.resize(); render(); });
  render();

  if (Q.has('live')) {
    const hud = document.createElement('div'); hud.style.cssText = 'position:fixed;left:10px;top:10px;font:12px ui-monospace,monospace;color:#fff;text-shadow:0 1px 2px #000;pointer-events:none;white-space:pre'; document.body.append(hud);
    let paused = false, last = performance.now(), frames = 0, acc = 0, fps = 0, drag: { x: number; y: number } | null = null;
    const orbit = (dx: number, dy: number, zoom = 1) => {
      const o = new THREE.Vector3(...state.cam).sub(new THREE.Vector3(...state.look)), sph = new THREE.Spherical().setFromVector3(o);
      sph.theta -= dx * .005; sph.phi = Math.max(.05, Math.min(Math.PI - .05, sph.phi - dy * .005)); sph.radius = Math.max(.5, sph.radius * zoom);
      o.setFromSpherical(sph).add(new THREE.Vector3(...state.look)); state.cam = [o.x, o.y, o.z];
    };
    cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (!drag) return; orbit(e.clientX - drag.x, e.clientY - drag.y); drag = { x: e.clientX, y: e.clientY }; });
    cv.addEventListener('pointerup', () => { drag = null; });
    cv.addEventListener('wheel', e => { e.preventDefault(); orbit(0, 0, Math.exp(e.deltaY * .001)); }, { passive: false });
    addEventListener('keydown', e => {
      if (e.key === ' ') paused = !paused; else if (e.key === 'ArrowRight') state.t += 1; else if (e.key === 'ArrowLeft') state.t = Math.max(0, state.t - 1);
      else if (e.key === 'l') state.lookname = LOOK_NAMES[(LOOK_NAMES.indexOf(state.lookname) + 1) % LOOK_NAMES.length];
      else if (e.key === 'q') state.q = ((state.q + 1) % 3) as Quality;
    });
    const loop = (now: number) => {
      const dt = Math.min(.1, (now - last) / 1000); last = now; if (!paused) state.t += dt; render();
      frames++; acc += dt; if (acc > .5) { fps = frames / acc; frames = 0; acc = 0; }
      const s = water.stats; hud.textContent = `t ${state.t.toFixed(2)} s   ${fps.toFixed(0)} fps   ${state.lookname}   q${state.q}   L ${field.scale}\n${s.width}x${s.height} msaa ${s.msaa}   ${s.calls} calls   ${(s.triangles / 1e6).toFixed(2)} M tris   ${s.waves} waves (${s.nearWaves} near)   cpu ${s.cpuMs.toFixed(1)} ms (bake ${s.bakeMs.toFixed(1)})\ndrag orbit · wheel dolly · space pause · ←/→ ±1 s · L look · Q quality`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  (window as any).PD = { water, field, eng, camera, shot, bench, state, render, solids, THREE, spotInfo };
  requestAnimationFrame(() => requestAnimationFrame(() => { (window as any).ready = true; }));
}
