// Lighting presets, ported from PEEL (CC0), peel.js lines 1706-1713. Procedural sky only.

export interface Look {
  label: string;
  /** Direction TO the sun (not normalised in PEEL's table). */
  sun: [number, number, number];
  /** Linear HDR radiance scale of the sun. */
  sunColor: [number, number, number];
  horizon: [number, number, number];
  zenith: [number, number, number];
  /** In-water scattering colour. */
  water: [number, number, number];
  /** Cloud cover parameter of the procedural sky. */
  cloud: number;
  bloom: number;
  exposure: number;
}

export const LOOKS = {
  sunrise: { label: 'First light · rose horizon / jade water', sun: [.47, .13, -.87], sunColor: [1.75, 1.12, .76], horizon: [.82, .46, .32], zenith: [.035, .095, .24], water: [.004, .074, .092], cloud: .77, bloom: .12, exposure: 1.10 },
  morning: { label: 'Morning glass · cool sky / warm sun', sun: [-.45, .29, -.84], sunColor: [1.45, 1.24, 1.00], horizon: [.63, .71, .80], zenith: [.033, .14, .34], water: [.004, .090, .120], cloud: .77, bloom: .08, exposure: 1.02 },
  sunset: { label: 'Last light · amber sun / indigo horizon', sun: [-.76, .085, .64], sunColor: [2.05, .94, .39], horizon: [.91, .40, .19], zenith: [.039, .055, .145], water: [.003, .054, .069], cloud: .73, bloom: .14, exposure: 1.15 },
  coastal: { label: 'Open ocean · daylight', sun: [-.56, .44, -.47], sunColor: [1.22, 1.15, 1.02], horizon: [.55, .68, .84], zenith: [.030, .13, .37], water: [.004, .090, .140], cloud: .78, bloom: .10, exposure: 1.03 },
  golden: { label: 'Late sun', sun: [-.64, .17, -.59], sunColor: [1.70, 1.10, .58], horizon: [.70, .52, .37], zenith: [.022, .072, .16], water: [.004, .060, .077], cloud: .70, bloom: .15, exposure: 1.08 },
  silver: { label: 'Silver swell', sun: [-.52, .36, -.47], sunColor: [1.1, 1.18, 1.3], horizon: [.54, .60, .69], zenith: [.065, .14, .25], water: [.004, .069, .098], cloud: 1.35, bloom: .07, exposure: 1.1 },
  // Not in PEEL: three more for the game's spots.
  tropic: { label: 'Tropical noon · high sun / turquoise', sun: [-.38, .74, -.42], sunColor: [1.30, 1.22, 1.08], horizon: [.58, .74, .88], zenith: [.022, .12, .40], water: [.004, .105, .135], cloud: .62, bloom: .10, exposure: 1.0 },
  atlantic: { label: 'Atlantic clear · hard light / navy water', sun: [.50, .52, -.55], sunColor: [1.28, 1.20, 1.10], horizon: [.50, .64, .82], zenith: [.020, .095, .33], water: [.003, .062, .125], cloud: .55, bloom: .09, exposure: 1.04 },
  hawaii: { label: 'North Shore · afternoon trade-wind sky', sun: [-.60, .50, -.30], sunColor: [1.36, 1.22, 1.00], horizon: [.60, .73, .86], zenith: [.026, .125, .39], water: [.004, .098, .150], cloud: .84, bloom: .11, exposure: 1.03 },
  lagoon: { label: 'Early lagoon · low sun behind the wave / turquoise', sun: [-.46, .25, -.85], sunColor: [1.72, 1.36, .96], horizon: [.70, .77, .82], zenith: [.024, .145, .40], water: [.003, .108, .118], cloud: .66, bloom: .15, exposure: 1.02 },
} as const satisfies Record<string, Look>;

export type LookName = keyof typeof LOOKS;
export const LOOK_NAMES = Object.keys(LOOKS) as LookName[];

/** PEEL's `cfg.exposure` default; multiplies the look's exposure in the display pass. */
export const BASE_EXPOSURE = .94;

/**
 * What the game needs to light its own meshes so they sit in the same picture.
 * All colours are linear, scene-referred (the display pass applies exposure, ACES
 * and sRGB to water and solids alike).
 */
export interface Lighting {
  look: LookName;
  /** Unit vector toward the sun. */
  sunDir: [number, number, number];
  sunColor: [number, number, number];
  /**
   * Intensity for a THREE.DirectionalLight of colour `sunColor` that reproduces
   * PEEL's board shading (albedo * sunColor * .62 * N.L): .62 * PI.
   */
  sunIntensity: number;
  /** THREE.HemisphereLight sky / ground colours and intensity matching PEEL's ambient term. */
  ambientSky: [number, number, number];
  ambientGround: [number, number, number];
  ambientIntensity: number;
  horizon: [number, number, number];
  zenith: [number, number, number];
  water: [number, number, number];
  /** Colour distant objects fade to: the procedural sky just above the horizon (no sun glow). */
  fogColor: [number, number, number];
  /** Fog is mix(colour, fogColor, 1 - exp(-distance * fogDensity)). */
  fogDensity: number;
  /** Total exposure the display pass applies before ACES. */
  exposure: number;
}

export function lightingOf(name: LookName, haze = 1): Lighting {
  const l: Look = LOOKS[name], n = Math.hypot(...l.sun), h = Math.pow(.015, .34);
  return {
    look: name,
    sunDir: [l.sun[0] / n, l.sun[1] / n, l.sun[2] / n],
    sunColor: [...l.sunColor],
    sunIntensity: .62 * Math.PI,
    ambientSky: [.43, .49, .56],
    ambientGround: [.16, .22, .29],
    ambientIntensity: Math.PI,
    horizon: [...l.horizon],
    zenith: [...l.zenith],
    water: [...l.water],
    fogColor: [0, 1, 2].map(i => Math.min(1.5, l.horizon[i] + (l.zenith[i] - l.horizon[i]) * h)) as [number, number, number],
    fogDensity: .00065 * haze,
    exposure: BASE_EXPOSURE * l.exposure,
  };
}
