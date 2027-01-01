// PEEL's water / sky renderer as a three.js component, ported from PEEL (CC0),
// build "12.10-start-map": pass structure of `presentFrame` (peel.js 3875-3900),
// `renderShadows` (3828), `surfaceDepthPrepass` (3858), `use` / `setUniforms`
// (3688-3697, 3903) and the draw list of `render` (5482-5505).
//
// The game owns the camera, the clock and its own opaque objects; this class owns
// the frame: it renders sky, seabed, the game's solids, water, spray and the
// display transform into the canvas.
//
//   const water = new PeelWater(eng, field, { look: 'coastal', quality: 2 });
//   water.render(t, camera, { focus: [x, y, z], solids: scene });
//
// Passes per frame:
//   1 shadow    depth from the sun around `focus`: waves + solids      (quality >= 1)
//   2 behind    sky + seabed + solids  -> refraction / reflection source
//   3 depth     water + solids, depth only -> soft spray, wake
//   4 main      sky, ocean, waves (with optics), solids, spray         (MSAA at quality >= 1)
//   5 bloom     6 separable blurs at 1/4 and 1/8 resolution            (quality >= 1)
//   6 display   exposure, ACES, sRGB, dither (FXAA when no MSAA) -> canvas
//
// Solids are drawn with their own three.js materials into linear half-float
// targets (three applies neither tone mapping nor an output transform there), so
// pass 6 gives water and solids the same exposure, tone curve and colour space.

import * as THREE from 'three';
import type { Engine } from '../../render/engine';
import type { WaveConfig } from '../config';
import type { Wave, WaveField } from '../wave';
import { CREST_HALF, CREST_SAMPLES, CurveBaker } from './bake';
import { BASE_EXPOSURE, LOOKS, lightingOf } from './looks';
import type { Lighting, LookName } from './looks';
import { grid, makeNoise, makeQuad, makeSpraySeeds, makeWave } from './resources';
import * as S from './shaders';

export type Quality = 0 | 1 | 2;

export interface PeelWaterOptions {
  look?: LookName;
  quality?: Quality;
  /** PEEL's optical sliders. Defaults are PEEL's. */
  detail?: number;
  clarity?: number;
  sss?: number;
  waterTexture?: number;
  foam?: number;
  spray?: number;
  haze?: number;
  wind?: number;
  /** Multiplies the look's exposure. PEEL's default .94. */
  exposure?: number;
  /** Multiplies the look's bloom strength. */
  bloom?: number;
}

export interface RenderOptions {
  /** Where the player is, world metres: centre of the shadow map. */
  focus: readonly [number, number, number];
  /**
   * Opaque objects (rider, boards, scenery) with ordinary three.js materials and
   * lights. Drawn with the same camera in the opaque, depth and main passes, and
   * into the shadow map. `background` and `fog` of this scene are ignored.
   */
  solids?: THREE.Scene; /** Marks drawn over the water and solids in the main picture only: no shadow, no reflection, no depth. */ overlay?: THREE.Scene;
  /** Board wake: up to 40 points [x, y, z, time], newest first, for the foam trail. */
  wake?: readonly (readonly [number, number, number, number])[];
  /** Soft contact shade under a board. */
  board?: { position: readonly [number, number, number]; forward: readonly [number, number, number]; right: readonly [number, number, number]; length: number; width: number };
  /** Game-owned spray particles: (x, y, z, alpha, radius) per particle. */
  droplets?: Float32Array;
  /** Camera is under water. Default: tested against the wave. */
  underwater?: boolean;
}

export interface FrameStats {
  /** Internal render size. */
  width: number; height: number; msaa: number;
  calls: number; triangles: number; points: number;
  waves: number; nearWaves: number;
  /** CPU time spent baking wave textures and total CPU time inside render(), ms. */
  bakeMs: number; cpuMs: number;
}

interface Tier { msaa: number; shadow: number; ssr: boolean; bloom: boolean; maxPixels: number; near: 'near' | 'medium'; spray: number }
const TIERS: Record<Quality, Tier> = {
  0: { msaa: 0, shadow: 0, ssr: false, bloom: false, maxPixels: 1.2e6, near: 'medium', spray: .5 },
  1: { msaa: 2, shadow: 1024, ssr: false, bloom: true, maxPixels: 2.4e6, near: 'near', spray: 1 },
  2: { msaa: 4, shadow: 1536, ssr: true, bloom: true, maxPixels: Infinity, near: 'near', spray: 1 },
};
const MAX_WAVES = 16, MAX_DROPLETS = 1024;

type U = Record<string, THREE.IUniform>;
const u = <T>(value: T): THREE.IUniform<T> => ({ value });

interface Slot {
  uniforms: U;
  mesh: THREE.Mesh;
  color: THREE.RawShaderMaterial;
  depth: THREE.RawShaderMaterial;
  spray: THREE.Points;
}

export class PeelWater {
  readonly eng: Engine;
  readonly field: WaveField;
  /** Statistics of the last frame. */
  readonly stats: FrameStats = { width: 0, height: 0, msaa: 0, calls: 0, triangles: 0, points: 0, waves: 0, nearWaves: 0, bakeMs: 0, cpuMs: 0 };

  private r: THREE.WebGLRenderer;
  private opt: Required<Omit<PeelWaterOptions, 'look' | 'quality'>>;
  private lookName: LookName;
  private light: Lighting;
  private quality: Quality;
  private tier: Tier;
  private baker: CurveBaker;
  private hdr: boolean;

  private G: U; // uniforms shared by every program
  private slots: Slot[] = [];
  private materials: THREE.Material[] = [];
  private geometries: THREE.BufferGeometry[] = [];
  private textures: THREE.Texture[] = [];
  private waveGeo!: { near: THREE.BufferGeometry; medium: THREE.BufferGeometry; far: THREE.BufferGeometry };
  private sprayGeo!: THREE.BufferGeometry;

  private behindScene = new THREE.Scene();
  private waterScene = new THREE.Scene();
  private effectsScene = new THREE.Scene();
  private screenScene = new THREE.Scene();
  private skyMeshes: THREE.Mesh[] = [];
  private ocean!: THREE.Mesh;
  private oceanColor!: THREE.RawShaderMaterial;
  private oceanDepth!: THREE.RawShaderMaterial;
  private screen!: THREE.Mesh;
  private bloomMat!: THREE.RawShaderMaterial;
  private postMat!: THREE.RawShaderMaterial;
  private droplets!: THREE.Points;
  private dropletData = new Float32Array(MAX_DROPLETS * 5);
  private solidDepth = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });

  private rt: { w: number; h: number; key: string; water: THREE.WebGLRenderTarget; main: THREE.WebGLRenderTarget; behind: THREE.WebGLRenderTarget; shadow: THREE.WebGLRenderTarget | null; bloomA: THREE.WebGLRenderTarget; bloomB: THREE.WebGLRenderTarget; wideA: THREE.WebGLRenderTarget; wideB: THREE.WebGLRenderTarget } | null = null;
  private empty: THREE.DataTexture;
  private wakeData = new Float32Array(40 * 4);
  private wakeTex: THREE.DataTexture;
  private vp = new THREE.Matrix4();
  private shadowVP = new THREE.Matrix4();
  private shadowCam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 320.1);
  private centers = new Float32Array(MAX_WAVES * 2);
  private size = new THREE.Vector2();
  private clearColor = new THREE.Color();

  constructor(eng: Engine, field: WaveField, options: PeelWaterOptions = {}) {
    this.eng = eng; this.field = field; this.r = eng.r;
    const gl = this.r.getContext();
    if (!(gl instanceof WebGL2RenderingContext)) throw new Error('PeelWater needs WebGL 2.');
    this.hdr = this.r.extensions.has('EXT_color_buffer_float') || this.r.extensions.has('EXT_color_buffer_half_float');
    this.opt = { detail: 1.25, clarity: 1, sss: 1, waterTexture: 1, foam: 1, spray: 1, haze: 1, wind: .7, exposure: BASE_EXPOSURE, bloom: 1, ...stripUndefined(options) };
    this.lookName = options.look ?? 'coastal';
    this.light = lightingOf(this.lookName, this.opt.haze);
    this.quality = options.quality ?? 2;
    this.tier = TIERS[this.quality];
    this.baker = new CurveBaker(field);

    this.empty = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat, THREE.UnsignedByteType);
    this.empty.needsUpdate = true;
    this.wakeTex = new THREE.DataTexture(this.wakeData, 40, 1, THREE.RGBAFormat, THREE.FloatType);
    this.wakeTex.minFilter = this.wakeTex.magFilter = THREE.NearestFilter; this.wakeTex.needsUpdate = true;
    const noise = makeNoise(this.r.capabilities.getMaxAnisotropy());
    this.textures.push(this.empty, this.wakeTex, noise);

    const v3 = () => u(new THREE.Vector3());
    this.G = {
      uTime: u(0), uTimeN: u(0), uL: u(1), uClock: u(1), uHeight: u(5.3), uWind: u(.7), uMirror: u(1),
      uBreakShift: u(0), uChop: u(1), uWaterTexture: u(1), uFoam: u(1), uSpray: u(1), uHaze: u(1), uBoardLength: u(1), uBoardWidth: u(.5),
      uVP: u(this.vp), uEye: v3(), uBoard: u(new THREE.Vector3(9999, 9999, 9999)), uBoardF: u(new THREE.Vector3(1, 0, 0)), uBoardR: u(new THREE.Vector3(0, 0, 1)),
      uNoise: u(noise),
      uSetSpeed: u(1), uSetSpan: u(1), uSetPeel: u(1), uTide: u(0), uReefSlope: u(.1),
      uWaveCount: u(0), uWaveCenters: u(this.centers),
      uCrestTex: u<THREE.Texture>(this.empty), uCrestRange: u(new THREE.Vector3(-CREST_HALF, (CREST_SAMPLES - 1) / (2 * CREST_HALF), CREST_SAMPLES)),
      uSun: v3(), uSunColor: v3(), uHorizon: v3(), uZenith: v3(), uWaterHue: v3(), uCloudCover: u(1),
      uOpaqueColor: u<THREE.Texture>(this.empty), uOpaqueDepth: u<THREE.Texture>(this.empty), uReflectColor: u<THREE.Texture>(this.empty), uReflectDepth: u<THREE.Texture>(this.empty),
      uShadowMap: u<THREE.Texture>(this.empty), uWakeMap: u(this.wakeTex),
      uOpticsPass: u(0), uSSR: u(0), uSurfaceDetail: u(1.25), uClarity: u(1), uSSSStrength: u(1), uShadowReady: u(0), uWakeCount: u(0), uUnderEye: u(0),
      uResolution: u(new THREE.Vector2(1, 1)), uShadowTexel: u(new THREE.Vector2(1 / 1536, 1 / 1536)), uNearFar: u(new THREE.Vector2(.045, 3800)),
      uShadowVP: u(this.shadowVP), uInverseVP: u(new THREE.Matrix4()),
      uViewForward: v3(), uViewRight: v3(), uViewUp: v3(), uWakeCentre: v3(),
      uForward: v3(), uRight: v3(), uUp: v3(), uAspect: u(1), uTanFov: u(1), uPixelScale: u(1),
    };
    this.build();
    this.applyLook();
  }

  // ---------------------------------------------------------------- set-up

  private material(vs: string, fs: string, uniforms: U, extra: THREE.ShaderMaterialParameters = {}): THREE.RawShaderMaterial {
    const m = new THREE.RawShaderMaterial({
      vertexShader: vs, fragmentShader: fs, uniforms, glslVersion: THREE.GLSL3, side: THREE.DoubleSide,
      depthFunc: THREE.LessEqualDepth, blending: THREE.NoBlending, toneMapped: false, ...extra,
    });
    m.forceSinglePass = true;
    this.materials.push(m);
    return m;
  }

  private build(): void {
    const G = this.G, quad = makeQuad();
    this.waveGeo = { near: makeWave('near'), medium: makeWave('medium'), far: makeWave('far') };
    this.sprayGeo = makeSpraySeeds(this.tier.spray);
    const oceanGeo = grid(-2000, 2000, -2000, 2000, 140, 140);
    this.geometries.push(quad, this.waveGeo.near, this.waveGeo.medium, this.waveGeo.far, oceanGeo);
    const add = <T extends THREE.Object3D>(scene: THREE.Scene, o: T, order: number): T => { o.frustumCulled = false; o.matrixAutoUpdate = false; o.renderOrder = order; scene.add(o); return o; };

    // Sky: once behind the water (refraction source), once in the main pass.
    const sky = this.material(S.quadVS, S.skyFS, G, { depthTest: false, depthWrite: false });
    this.skyMeshes = [add(this.behindScene, new THREE.Mesh(quad, sky), 0), add(this.waterScene, new THREE.Mesh(quad, sky), 0)];
    add(this.behindScene, new THREE.Mesh(quad, this.material(S.quadVS, S.floorFS, G)), 1);

    this.oceanColor = this.material(S.oceanVS, S.waterFS, G);
    this.oceanDepth = this.material(S.oceanVS, S.depthFS, G, { colorWrite: false });
    this.ocean = add(this.waterScene, new THREE.Mesh(oceanGeo, this.oceanColor), 1);

    for (let i = 0; i < MAX_WAVES; i++) {
      const uniforms: U = { ...G, uCurveTex: u<THREE.Texture>(this.empty), uWaveArrival: u(0), uSprayX: u(0), uSprayRange: u(new THREE.Vector2(-46, 20)) };
      const color = this.material(S.waveVS, S.waterFS, uniforms), depth = this.material(S.waveVS, S.depthFS, uniforms, { colorWrite: false });
      const mesh = add(this.waterScene, new THREE.Mesh(this.waveGeo.far, color), 2 + i);
      const spray = add(this.effectsScene, new THREE.Points(this.sprayGeo, this.material(S.sprayVS, S.sprayFS, uniforms, { transparent: true, depthWrite: false, blending: THREE.NormalBlending })), i);
      mesh.visible = spray.visible = false;
      this.slots.push({ uniforms, mesh, color, depth, spray });
    }

    const dropGeo = new THREE.BufferGeometry(), buffer = new THREE.InterleavedBuffer(this.dropletData, 5);
    buffer.setUsage(THREE.DynamicDrawUsage);
    dropGeo.setAttribute('aPosition', new THREE.InterleavedBufferAttribute(buffer, 3, 0));
    dropGeo.setAttribute('aData', new THREE.InterleavedBufferAttribute(buffer, 2, 3));
    dropGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    this.geometries.push(dropGeo);
    this.droplets = add(this.effectsScene, new THREE.Points(dropGeo, this.material(S.dropletVS, S.sprayFS, G, { transparent: true, depthWrite: false, blending: THREE.NormalBlending })), MAX_WAVES);
    this.droplets.visible = false;

    this.bloomMat = this.material(S.quadVS, S.bloomFS, { uImage: u<THREE.Texture | null>(null), uDirection: u(new THREE.Vector2()), uThreshold: u(0) }, { depthTest: false, depthWrite: false });
    this.postMat = this.material(S.quadVS, S.postFS, { uScene: u<THREE.Texture | null>(null), uBloom: u<THREE.Texture>(this.empty), uBloomWide: u<THREE.Texture>(this.empty), uResolution: u(new THREE.Vector2(1, 1)), uExposure: u(1), uBloomStrength: u(0), uFXAA: u(0) }, { depthTest: false, depthWrite: false });
    this.screen = add(this.screenScene, new THREE.Mesh(quad, this.postMat), 0);
  }

  private applyLook(): void {
    const l = LOOKS[this.lookName], G = this.G;
    this.light = lightingOf(this.lookName, this.opt.haze);
    (G.uSun.value as THREE.Vector3).fromArray(this.light.sunDir);
    (G.uSunColor.value as THREE.Vector3).fromArray(l.sunColor);
    (G.uHorizon.value as THREE.Vector3).fromArray(l.horizon);
    (G.uZenith.value as THREE.Vector3).fromArray(l.zenith);
    (G.uWaterHue.value as THREE.Vector3).fromArray(l.water);
    G.uCloudCover.value = l.cloud;
  }

  // ---------------------------------------------------------------- public API

  /** Sun, ambient, fog and exposure of the current look, for lighting the game's own meshes. */
  get lighting(): Lighting { return this.light; }
  get look(): LookName { return this.lookName; }
  get qualityLevel(): Quality { return this.quality; }

  setLook(name: LookName): void {
    if (!Object.prototype.hasOwnProperty.call(LOOKS, name)) throw new RangeError('Unknown look: ' + name);
    this.lookName = name; this.applyLook();
  }

  /** 2 = PEEL "High"; 1 = no SSR, 2x MSAA, smaller shadow map; 0 = PEEL "Light" with a coarser near mesh. */
  setQuality(q: Quality): void {
    if (q === this.quality) return;
    const spray = this.tier.spray;
    this.quality = q; this.tier = TIERS[q];
    if (this.tier.spray !== spray) {
      this.sprayGeo.dispose(); this.sprayGeo = makeSpraySeeds(this.tier.spray);
      for (const s of this.slots) s.spray.geometry = this.sprayGeo;
    }
    this.resize();
  }

  /** Change optical settings (detail, clarity, sss, foam, spray, haze, wind, exposure, bloom, waterTexture). */
  setOptions(o: Omit<PeelWaterOptions, 'look' | 'quality'>): void {
    Object.assign(this.opt, stripUndefined(o));
    this.light = lightingOf(this.lookName, this.opt.haze);
  }

  /** Re-create the render targets for the current canvas size. Also called by render() when the size changed. */
  resize(): void {
    const tier = this.tier, r = this.r;
    r.getDrawingBufferSize(this.size);
    let w = Math.max(1, Math.round(this.size.x)), h = Math.max(1, Math.round(this.size.y));
    if (w * h > tier.maxPixels) { const s = Math.sqrt(tier.maxPixels / (w * h)); w = Math.round(w * s); h = Math.round(h * s); }
    const limit = r.capabilities.maxTextureSize || 8192;
    if (Math.max(w, h) > limit) { const s = limit / Math.max(w, h); w = Math.floor(w * s); h = Math.floor(h * s); }
    const key = w + 'x' + h + 'q' + this.quality;
    if (this.rt && this.rt.key === key) return;
    this.disposeTargets();
    const type = this.hdr ? THREE.HalfFloatType : THREE.UnsignedByteType;
    const target = (tw: number, th: number, depth = false, samples = 0): THREE.WebGLRenderTarget => {
      const t = new THREE.WebGLRenderTarget(tw, th, { type, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: depth, stencilBuffer: false, samples });
      t.texture.colorSpace = THREE.NoColorSpace; t.texture.generateMipmaps = false;
      if (depth) { t.depthTexture = new THREE.DepthTexture(tw, th, THREE.UnsignedIntType); t.depthTexture.format = THREE.DepthFormat; t.depthTexture.minFilter = t.depthTexture.magFilter = THREE.NearestFilter; }
      return t;
    };
    const bw = Math.max(1, Math.floor(w / 4)), bh = Math.max(1, Math.floor(h / 4)), b = tier.bloom;
    const samples = tier.msaa ? Math.min(w * h > 4.5e6 ? 2 : tier.msaa, r.capabilities.maxSamples || 4) : 0;
    this.rt = {
      w, h, key, water: target(w, h, true), main: target(w, h, true, samples), behind: target(w, h, true),
      shadow: tier.shadow ? target(tier.shadow, tier.shadow, true) : null,
      bloomA: target(b ? bw : 1, b ? bh : 1), bloomB: target(b ? bw : 1, b ? bh : 1),
      wideA: target(b ? Math.max(1, bw >> 1) : 1, b ? Math.max(1, bh >> 1) : 1), wideB: target(b ? Math.max(1, bw >> 1) : 1, b ? Math.max(1, bh >> 1) : 1),
    };
  }

  /**
   * Draw one frame into the canvas.
   * @param t      world time in seconds, the same clock the simulation passes to WaveField.
   * @param camera the game's camera (any perspective; near / far are honoured).
   */
  render(t: number, camera: THREE.PerspectiveCamera, opts: RenderOptions): void {
    const start = performance.now(), r = this.r, f = this.field, G = this.G, tier = this.tier;
    this.resize();
    const rt = this.rt!, cfg = f.config, L = f.scale, clock = f.timeScale, tN = t / clock;
    this.baker.sync(cfg);

    // --- camera
    camera.updateMatrixWorld();
    const e = camera.matrixWorld.elements, pe = camera.projectionMatrix.elements, eye = G.uEye.value as THREE.Vector3;
    this.vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    (G.uInverseVP.value as THREE.Matrix4).copy(this.vp).invert();
    eye.set(e[12], e[13], e[14]);
    const right = (G.uViewRight.value as THREE.Vector3).set(e[0], e[1], e[2]).normalize(), up = (G.uViewUp.value as THREE.Vector3).set(e[4], e[5], e[6]).normalize();
    const forward = (G.uViewForward.value as THREE.Vector3).set(-e[8], -e[9], -e[10]).normalize();
    (G.uForward.value as THREE.Vector3).copy(forward); (G.uRight.value as THREE.Vector3).copy(right); (G.uUp.value as THREE.Vector3).copy(up);
    const tanFov = 1 / pe[5];
    G.uTanFov.value = tanFov; G.uAspect.value = pe[5] / pe[0]; G.uPixelScale.value = rt.h / tanFov;
    (G.uNearFar.value as THREE.Vector2).set(camera.near, camera.far);
    (G.uResolution.value as THREE.Vector2).set(rt.w, rt.h);

    // --- wave and optical parameters
    const speed = f.setSpeed(), span = f.setSpan(), o = this.opt;
    G.uMirror.value = f.mirrored ? -1 : 1;
    G.uTime.value = t; G.uTimeN.value = tN; G.uL.value = L; G.uClock.value = clock;
    G.uHeight.value = cfg.height; G.uWind.value = o.wind; G.uBreakShift.value = cfg.breakShift; G.uChop.value = cfg.chop;
    G.uWaterTexture.value = o.waterTexture; G.uFoam.value = o.foam; G.uSpray.value = o.spray; G.uHaze.value = o.haze;
    G.uSetSpeed.value = speed; G.uSetSpan.value = span; G.uSetPeel.value = cfg.setPeel; G.uTide.value = cfg.tide; G.uReefSlope.value = cfg.reefSlope;
    G.uCrestTex.value = this.baker.crestTexture();
    G.uSurfaceDetail.value = o.detail; G.uClarity.value = o.clarity; G.uSSSStrength.value = o.sss;
    G.uSSR.value = tier.ssr ? 1 : 0;
    G.uOpaqueColor.value = rt.behind.texture; G.uOpaqueDepth.value = rt.behind.depthTexture!;
    G.uUnderEye.value = (opts.underwater ?? this.cameraUnderwater(eye, t, cfg, L)) ? 1 : 0;

    const b = opts.board;
    if (b) {
      (G.uBoard.value as THREE.Vector3).fromArray(b.position); (G.uBoardF.value as THREE.Vector3).fromArray(b.forward); (G.uBoardR.value as THREE.Vector3).fromArray(b.right);
      G.uBoardLength.value = b.length; G.uBoardWidth.value = b.width;
    } else (G.uBoard.value as THREE.Vector3).set(9999, 9999, 9999);
    const wake = opts.wake, wn = Math.min(40, wake?.length ?? 0);
    if (wn || G.uWakeCount.value) {
      this.wakeData.fill(0);
      for (let i = 0; i < wn; i++) this.wakeData.set(wake![i], i * 4);
      this.wakeTex.needsUpdate = true;
      if (wn) (G.uWakeCentre.value as THREE.Vector3).set(wake![0][0], wake![0][1], wake![0][2]);
    }
    G.uWakeCount.value = wn;

    // --- waves: bake, pick meshes
    const bakeStart = performance.now(), waves = f.eventList(tN).slice(0, MAX_WAVES);
    let near = 0;
    G.uWaveCount.value = waves.length;
    this.centers.fill(0);
    for (let i = 0; i < MAX_WAVES; i++) {
      const s = this.slots[i], w: Wave | undefined = waves[i];
      if (!w) { s.mesh.visible = s.spray.visible = false; continue; }
      const age = tN - w.arrival, centre = speed * age;
      this.centers[i * 2] = centre * L; this.centers[i * 2 + 1] = w.gain;
      s.uniforms.uCurveTex.value = this.baker.texture(w, tN, cfg, waves);
      s.uniforms.uWaveArrival.value = w.arrival;
      // PEEL's nearWave: full mesh within 65 m of the crest line, camera below 60 m.
      const z = (centre + f.setCrest(Math.max(-200, Math.min(200, eye.x / L)))) * L;
      const isNear = Math.abs(eye.z - z) < 65 * L && eye.y < 60 * L;
      if (isNear) near++;
      s.mesh.geometry = isNear ? this.waveGeo[tier.near] : this.waveGeo.far;
      s.mesh.material = s.color; s.mesh.visible = true;
      s.spray.visible = o.spray > 0 && age >= -24 && age <= (f.extended ? Math.max(35, f.nativeTail()) : 35);
      if (s.spray.visible) { const sec = this.baker.spraySection(w, tN); s.uniforms.uSprayX.value = sec[0] * L; (s.uniforms.uSprayRange.value as THREE.Vector2).set(sec[1], sec[2]); }
    }
    const bakeMs = performance.now() - bakeStart;

    const drops = opts.droplets, dn = Math.min(MAX_DROPLETS, drops ? Math.floor(drops.length / 5) : 0);
    this.droplets.visible = dn > 0;
    if (dn) {
      this.dropletData.set(drops!.subarray(0, dn * 5));
      const g = this.droplets.geometry, ib = (g.getAttribute('aPosition') as THREE.InterleavedBufferAttribute).data;
      ib.needsUpdate = true; g.setDrawRange(0, dn);
    }

    // --- passes
    const solids = opts.solids, savedAuto = r.autoClear, savedTarget = r.getRenderTarget(), savedAlpha = r.getClearAlpha(), info = r.info, savedInfo = info.autoReset;
    r.getClearColor(this.clearColor);
    const savedBackground = solids?.background ?? null, savedFog = solids?.fog ?? null, savedOverride = solids?.overrideMaterial ?? null;
    if (solids) { solids.background = null; solids.fog = null; }
    r.autoClear = false; info.autoReset = false; info.reset();
    try {
      G.uShadowReady.value = 0; G.uShadowMap.value = this.empty; G.uOpticsPass.value = 0;
      G.uReflectColor.value = this.empty; G.uReflectDepth.value = this.empty;
      if (rt.shadow) this.renderShadows(rt.shadow, opts, camera, L, clock);

      // Opaque scene behind the water: refraction and reflection source.
      r.setRenderTarget(rt.behind); r.setClearColor(0x06202b, 1); r.clear(true, true, false);
      r.render(this.behindScene, camera);
      if (solids) r.render(solids, camera);

      // Depth of water + solids.
      this.setDepthMaterials(true);
      r.setRenderTarget(rt.water); r.clear(false, true, false);
      r.render(this.waterScene, camera);
      if (solids) { solids.overrideMaterial = this.solidDepth; r.render(solids, camera); solids.overrideMaterial = savedOverride; }
      this.setDepthMaterials(false);

      // Water with optics, solids, spray.
      G.uOpticsPass.value = 1; G.uReflectColor.value = rt.behind.texture; G.uReflectDepth.value = rt.behind.depthTexture!;
      r.setRenderTarget(rt.main); r.clear(true, true, false);
      r.render(this.waterScene, camera);
      if (solids) r.render(solids, camera); if (opts.overlay?.visible) r.render(opts.overlay, camera);
      // Spray is softly depth-faded against the resolved water / solids pre-pass.
      G.uReflectDepth.value = rt.water.depthTexture!;
      r.render(this.effectsScene, camera);

      const look = LOOKS[this.lookName], bloom = tier.bloom ? look.bloom * o.bloom : 0;
      if (bloom > 0) {
        this.blur(rt.main.texture, rt.bloomA, 1 / rt.w, 0, 1); this.blur(rt.bloomA.texture, rt.bloomB, 0, 1 / rt.bloomA.height);
        this.blur(rt.bloomB.texture, rt.bloomA, 1 / rt.bloomA.width, 0); this.blur(rt.bloomA.texture, rt.bloomB, 0, 1 / rt.bloomA.height);
        this.blur(rt.bloomB.texture, rt.wideA, 2 / rt.wideA.width, 0); this.blur(rt.wideA.texture, rt.wideB, 0, 2 / rt.wideA.height);
      }
      const p = this.postMat.uniforms;
      p.uScene.value = rt.main.texture; p.uBloom.value = rt.bloomB.texture; p.uBloomWide.value = rt.wideB.texture;
      p.uBloomStrength.value = bloom; (p.uResolution.value as THREE.Vector2).set(rt.w, rt.h);
      p.uExposure.value = o.exposure * look.exposure; p.uFXAA.value = rt.main.samples ? 0 : 1;
      this.screen.material = this.postMat;
      r.setRenderTarget(savedTarget);
      r.render(this.screenScene, camera);
    } finally {
      this.setDepthMaterials(false);
      if (solids) { solids.background = savedBackground; solids.fog = savedFog; solids.overrideMaterial = savedOverride; }
      r.setRenderTarget(savedTarget); r.setClearColor(this.clearColor, savedAlpha); r.autoClear = savedAuto;
      const st = this.stats;
      st.width = rt.w; st.height = rt.h; st.msaa = rt.main.samples; st.calls = info.render.calls; st.triangles = info.render.triangles; st.points = info.render.points;
      st.waves = waves.length; st.nearWaves = near; st.bakeMs = bakeMs; st.cpuMs = performance.now() - start;
      info.autoReset = savedInfo;
    }
  }

  dispose(): void {
    this.disposeTargets();
    this.baker.dispose();
    for (const m of this.materials) m.dispose();
    for (const g of this.geometries) g.dispose();
    for (const t of this.textures) t.dispose();
    this.sprayGeo.dispose(); this.solidDepth.dispose();
    this.materials.length = this.geometries.length = this.textures.length = 0;
  }

  // ---------------------------------------------------------------- internals

  private disposeTargets(): void {
    const rt = this.rt;
    if (!rt) return;
    for (const t of [rt.water, rt.main, rt.behind, rt.shadow, rt.bloomA, rt.bloomB, rt.wideA, rt.wideB]) { t?.depthTexture?.dispose(); t?.dispose(); }
    this.rt = null;
  }

  private setDepthMaterials(on: boolean): void {
    this.skyMeshes[1].visible = !on;
    this.ocean.material = on ? this.oceanDepth : this.oceanColor;
    for (const s of this.slots) s.mesh.material = on ? s.depth : s.color;
  }

  private blur(source: THREE.Texture, target: THREE.WebGLRenderTarget, dx: number, dy: number, threshold = 0): void {
    const b = this.bloomMat.uniforms;
    b.uImage.value = source; (b.uDirection.value as THREE.Vector2).set(dx, dy); b.uThreshold.value = threshold;
    this.screen.material = this.bloomMat;
    this.r.setRenderTarget(target); this.r.render(this.screenScene, this.shadowCam);
  }

  /** Depth from the sun: 76 m (x sqrt(L)) around the focus. Waves and solids cast; the flat ocean does not. */
  private renderShadows(target: THREE.WebGLRenderTarget, opts: RenderOptions, camera: THREE.Camera, L: number, clock: number): void {
    const r = this.r, G = this.G, sun = this.light.sunDir, cam = this.shadowCam, fo = opts.focus, radius = 76 * clock;
    const cx = Math.round(fo[0] * 8) / 8, cy = L === 1 ? 1 : Math.max(L, fo[1]), cz = Math.round(fo[2] * 8) / 8, d = 150 * clock;
    cam.left = cam.bottom = -radius; cam.right = cam.top = radius; cam.near = .1; cam.far = .1 + 320 * clock;
    cam.position.set(cx + sun[0] * d, cy + sun[1] * d, cz + sun[2] * d); cam.up.set(0, 1, 0); cam.lookAt(cx, cy, cz);
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    this.shadowVP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    (G.uShadowTexel.value as THREE.Vector2).set(1 / target.width, 1 / target.height);
    this.setDepthMaterials(true);
    this.ocean.visible = false;
    G.uVP.value = this.shadowVP;
    r.setRenderTarget(target); r.setClearColor(0xffffff, 1); r.clear(true, true, false);
    try {
      r.render(this.waterScene, cam);
      const solids = opts.solids;
      if (solids) { const saved = solids.overrideMaterial; solids.overrideMaterial = this.solidDepth; r.render(solids, cam); solids.overrideMaterial = saved; }
    } finally {
      G.uVP.value = this.vp; this.ocean.visible = true; this.setDepthMaterials(false);
    }
    G.uShadowMap.value = target.depthTexture!; G.uShadowReady.value = 1;
    void camera;
  }

  private cameraUnderwater(eye: THREE.Vector3, t: number, cfg: WaveConfig, L: number): boolean {
    if (eye.y > cfg.height * 1.6 * L) return false;
    if (eye.y < -cfg.height * .3 * L) return true;
    return this.field.waterProbe([eye.x, eye.y, eye.z], t).distance < -.025;
  }
}

function stripUndefined<T extends object>(o: T): Partial<T> {
  const r: Partial<T> = {};
  for (const k of Object.keys(o) as (keyof T)[]) if (o[k] !== undefined && k !== 'look' && k !== 'quality') r[k] = o[k];
  return r;
}

export { LOOKS, LOOK_NAMES, lightingOf } from './looks';
export type { Lighting, Look, LookName } from './looks';
