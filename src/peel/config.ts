// Wave configuration, ported from PEEL (CC0). Defaults are the `default` fields of
// every `effect:'wave'` entry in PEEL's PARAMETERS registry (peel.js lines 27-47).
// No slider schema, no UI.

/** Gravity, m/s^2 (peel.js line 16). */
export const G = 9.81;
/** Fixed simulation step, seconds (peel.js line 1072). */
export const H = 1 / 180;
/** Seconds of bore run-out per unit of `foamLife` (peel.js line 78). */
export const POST_BREAK_RUNOUT = 1.2;
/** Half-length of the playable strip along x, in native (scale 1) metres. */
export const STRIP_HALF = 250;

/**
 * One cubic Hermite piece of an authored break contour, in native (scale 1) metres:
 * [x0, x1, value0, value1, slope0, slope1]. The value is the break line (approach
 * distance along Z at which the column starts to break). Pieces must be sorted in
 * x and must not overlap; touching pieces should join smoothly.
 */
export type BreakPiece = [number, number, number, number, number, number];

/** b_new(x) = scale * b_authored(x) + offset. Identity is {scale: 1, offset: 0}. */
export interface BreakStretch {
  scale: number;
  offset: number;
}

export interface WaveConfig {
  // --- wave shape ---
  /** Reference face height, m (PEEL slider 3.4-6.8). */
  height: number;
  /** Barrel width factor while pitching. */
  hollow: number;
  /** Blend BR -> ROUND_BR for the inner crown, 0..1. */
  roundness: number;
  /** Thickness of the rounded outer crest envelope. */
  outerFullness: number;
  lipThickness: number;
  faceWidth: number;
  /** Width (m) of the Gaussian height envelope along x. */
  shoulderLength: number;
  /** Practice mode only in PEEL; unused by the Sets model. Kept for config parity. */
  breakLength: number;
  /** Shifts the break line along x, m. */
  breakShift: number;
  /** Plan slope of the crest line, dz/dx. */
  crestSkew: number;
  crestCurve: number;
  /** Practice mode only in PEEL; unused by the Sets model. */
  peel: number;
  /** Multiplier on the phase speed. */
  phaseScale: number;
  // --- reef (seeded alongshore variation) ---
  reefStrength: number;
  reefScale: number;
  /** Practice mode only in PEEL; unused by the Sets model. */
  reefDrift: number;
  reefHeight: number;
  reefFocus: number;
  reefBend: number;
  reefPinch: number;
  reefLag: number;
  reefRough: number;
  reefSeed: number;
  reefOffset: number;
  // --- surface detail and flow ---
  chop: number;
  /** Scales the tangential (material) water current only. */
  flowScale: number;
  lipJet: number;
  // --- sets and approach ---
  setCount: number;
  /** Seconds between waves in a set. */
  wavePeriod: number;
  /** Extra quiet seconds after each set. */
  setLull: number;
  /** Arrival time of the first wave at the reef centre, s. */
  firstArrival: number;
  setVariation: number;
  /** Unshoaled swell height as a fraction of full height. */
  swellRatio: number;
  /** Crest speed as a fraction of the phase speed. */
  setSpeedScale: number;
  /** Distance over which the swell shoals before breaking, m. */
  shoalLength: number;
  /** Along-reef peel speed, m/s. */
  setPeel: number;
  /** Lip flight time at reference height, s. */
  pitchTime: number;
  foamLife: number;
  reefSlope: number;
  breakIndex: number;
  tide: number;
  // --- extensions (not PEEL sliders) ---
  /**
   * Froude dilation L of the whole wave: P_L(x, q, t) = L * P_1(x/L, q, t/sqrt(L)).
   * Distances scale by L, times by sqrt(L), velocities by sqrt(L). PEEL allows only
   * L in {1,2,3,4,5,6,10}; here any positive L is accepted. Default 1.
   */
  scale: number;
  /** Authored break contour (PEEL's `breakPlans.sets`). Empty = native break line. */
  breakPlan: BreakPiece[];
  /** PEEL's `breakStretch.sets`. */
  breakStretch: BreakStretch;
  // --- spot extensions. Every default is the identity: the wave is PEEL's. ---
  /** The wave is reflected in x: it peels toward -x (a right, seen by a rider facing shore). */
  mirror: boolean;
  /**
   * How far the lip goes over, 0..1. 1 = PEEL's full tube. About .1 = a spilling
   * breaker: the crest only feathers, then foam runs down the face and the bore
   * forms from the top. In between the lip throws but does not close a tube.
   */
  curlMax: number;
  /** Adds to curlMax per unit of local relative height above 1 (gain * envelope - 1): big waves and peaks pitch harder. */
  curlByHeight: number;
  /** Seconds after the lip has landed by which the column is a bore. PEEL: 1.65. Longer = foam runs down slowly. */
  collapseEnd: number;
  /** How far the shoaled wave goes from a round swell (0) to PEEL's steep pre-pitch peak (1). Below 1 = a fuller, gentler face. */
  steepness: number;
  /** Extra depth of the trough in front of the face, profile metres at reference height (slabs). */
  troughDepth: number;
  /** Take-off peak: the height envelope is multiplied by 1 + peakGain * exp(-((x - peakX) / peakWidth)^2). Native m. */
  peakX: number;
  peakWidth: number;
  peakGain: number;
  /** Height lost far from the peak, 0..1: envelope *= 1 - shoulderFade * (1 - exp(-((x - peakX) / fadeWidth)^2)). */
  shoulderFade: number;
  fadeWidth: number;
  /** Seed of the wave-to-wave variation below. Same seed and config = same waves at the same time. */
  seed: number;
  /** Fewest waves in a set; each set has setCountMin..setCount waves. 0 = always setCount. */
  setCountMin: number;
  /** Each set starts late by up to this fraction of setLull. */
  setJitter: number;
  /** Extra random gain per wave, +- this fraction. */
  gainJitter: number;
  /** Each wave's peak and break line are shifted along x by up to +- this many native metres. */
  peakWander: number;
}

export function defaultWaveConfig(): WaveConfig {
  return {
    height: 5.3,
    hollow: 1,
    roundness: 0.85,
    outerFullness: 1,
    lipThickness: 1,
    faceWidth: 1,
    shoulderLength: 142,
    breakLength: 1,
    breakShift: 0,
    crestSkew: -0.145,
    crestCurve: 1,
    peel: 4.5,
    phaseScale: 1,
    reefStrength: 0.48,
    reefScale: 78,
    reefDrift: 1,
    reefHeight: 0.2,
    reefFocus: 1,
    reefBend: 3.2,
    reefPinch: 0.09,
    reefLag: 0.75,
    reefRough: 0.4,
    reefSeed: 12,
    reefOffset: 0,
    chop: 1,
    flowScale: 1,
    lipJet: 1.08,
    setCount: 3,
    wavePeriod: 11,
    setLull: 32,
    firstArrival: 22,
    setVariation: 0.18,
    swellRatio: 0.3,
    setSpeedScale: 0.82,
    shoalLength: 68,
    setPeel: 12.5,
    pitchTime: 1.12,
    foamLife: 9,
    reefSlope: 0.1,
    breakIndex: 0.8,
    tide: 0,
    scale: 1,
    breakPlan: [],
    breakStretch: { scale: 1, offset: 0 },
    mirror: false,
    curlMax: 1,
    curlByHeight: 0,
    collapseEnd: 1.65,
    steepness: 1,
    troughDepth: 0,
    peakX: 0,
    peakWidth: 40,
    peakGain: 0,
    shoulderFade: 0,
    fadeWidth: 120,
    seed: 0,
    setCountMin: 0,
    setJitter: 0,
    gainJitter: 0,
    peakWander: 0,
  };
}

/** The numeric PEEL parameter keys (everything except the extensions). */
export const PEEL_WAVE_KEYS = [
  'height', 'hollow', 'roundness', 'outerFullness', 'lipThickness', 'faceWidth', 'shoulderLength',
  'breakLength', 'breakShift', 'crestSkew', 'crestCurve', 'peel', 'phaseScale', 'reefStrength',
  'reefScale', 'reefDrift', 'reefHeight', 'reefFocus', 'reefBend', 'reefPinch', 'reefLag', 'reefRough',
  'reefSeed', 'reefOffset', 'chop', 'flowScale', 'lipJet', 'setCount', 'wavePeriod', 'setLull',
  'firstArrival', 'setVariation', 'swellRatio', 'setSpeedScale', 'shoalLength', 'setPeel', 'pitchTime',
  'foamLife', 'reefSlope', 'breakIndex', 'tide',
] as const satisfies readonly (keyof WaveConfig)[];
