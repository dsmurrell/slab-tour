// The game's eight surf spots as configurations of the PEEL wave (src/peel/wave.ts).
//
// Each spot is authored in world metres in the "left" frame (the wave peels toward +x,
// PEEL's own direction) and converted to a WaveConfig: a Froude scale L, PEEL's shape
// parameters, a break contour (the plan of where each column starts to break), a
// take-off peak in the height envelope and a set rhythm. A right is the same thing
// with `mirror`. Everything a client needs is in the config plus the seed.
//
// World x of a mirrored spot is the negative of the authored x; `lineup` and `takeoff`
// below are already in the spot's real frame.

import { STRIP_HALF } from './config';
import type { BreakPiece, WaveConfig } from './config';
import { WaveField } from './wave';
import type { Wave } from './wave';
import type { LookName } from './render/looks';

export type SpotId = 'home' | 'sintra' | 'itacoa' | 'wedge' | 'arica' | 'fronton' | 'chopes' | 'pipe';
export const SPOT_IDS: readonly SpotId[] = ['home', 'sintra', 'itacoa', 'wedge', 'arica', 'fronton', 'chopes', 'pipe'];

export interface PeelSpot {
  name: string;
  kind: string;
  /** Face height the spot is tuned to at the peak of an average set wave, m. */
  face: number;
  /** 'left' = the ride goes toward +x (rider's left facing shore); 'right' = toward -x. */
  direction: 'left' | 'right';
  wave: Partial<WaveConfig>;
  look: LookName;
  /**
   * Where a rider waits. `x`: world m. `z`: m from the break line of an average wave at
   * that x (negative = seaward of it). `angle`: degrees off straight-to-shore, positive
   * = turned toward +x (always toward the open face).
   */
  lineup: { x: number; z: number; angle: number };
  /** Where waves can be caught: world x range, and z range relative to the break line. */
  takeoff: { x0: number; x1: number; z0: number; z1: number };
  /** World x range of the makeable ride, from the peak to where it closes out or fades. */
  ride: { x0: number; x1: number };
  notes: string;
}

/** A stretch of break line: `len` world metres along x at `ratio` = peel speed / wave speed. Infinity = breaks all at once. */
type Seg = readonly [len: number, ratio: number];

interface Plan {
  /** World x of the take-off peak, left frame. */
  peak: number;
  /** Outward from the peak toward +x: the ride. */
  ride: readonly Seg[];
  /** Outward from the peak toward -x: the other side of the peak. */
  back: readonly Seg[];
}

/**
 * Break contour over the whole strip from a plan: straight stretches in world metres,
 * each corner replaced by a short cubic fillet (`round` m either side, more at the
 * peak) so the peel speed changes smoothly. The value at the peak corner is 0: the
 * peak breaks about where the crest line is at the wave's arrival time.
 */
export function breakContour(L: number, plan: Plan, round = 4, peakRound = 7): BreakPiece[] {
  const half = STRIP_HALF * L;
  // Corners of the polyline outward from the peak: [x, value].
  const side = (segs: readonly Seg[], dir: 1 | -1): [number, number][] => {
    const out: [number, number][] = [];
    let x = plan.peak, b = 0, s = 0;
    for (const [len, ratio] of segs) {
      const end = Math.max(-half, Math.min(half, x + dir * len)), reach = Math.abs(end - x);
      if (reach < 1e-6) break;
      s = Number.isFinite(ratio) ? 1 / ratio : 0;
      b += s * reach; x = end;
      out.push([x, b]);
    }
    // Carry the last slope to the end of the strip.
    if (Math.abs(x - dir * half) > 1e-6) out.push([dir * half, b + s * Math.abs(dir * half - x)]);
    return out;
  };
  const pts: [number, number][] = [...side(plan.back, -1).reverse(), [plan.peak, 0], ...side(plan.ride, 1)];
  const peakIndex = pts.findIndex(p => p[0] === plan.peak && p[1] === 0);
  // Knots [x, value, slope]: the two ends of the strip, and the two ends of each fillet.
  const knots: [number, number, number][] = [], slope = (i: number) => (pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]);
  knots.push([pts[0][0], pts[0][1], slope(0)]);
  for (let i = 1; i < pts.length - 1; i++) {
    const before = pts[i][0] - pts[i - 1][0], after = pts[i + 1][0] - pts[i][0], want = i === peakIndex ? peakRound : round;
    const r0 = Math.min(want, before / 2.2), r1 = Math.min(want, after / 2.2), s0 = slope(i - 1), s1 = slope(i);
    knots.push([pts[i][0] - r0, pts[i][1] - s0 * r0, s0], [pts[i][0] + r1, pts[i][1] + s1 * r1, s1]);
  }
  const n = pts.length - 1;
  knots.push([pts[n][0], pts[n][1], slope(n - 1)]);
  const pieces: BreakPiece[] = [];
  // Slopes are dimensionless; x and value are lengths.
  for (let i = 0; i + 1 < knots.length; i++) pieces.push([knots[i][0] / L, knots[i + 1][0] / L, knots[i][1] / L, knots[i + 1][1] / L, knots[i][2], knots[i + 1][2]]);
  pieces[0][0] = -STRIP_HALF; pieces[pieces.length - 1][1] = STRIP_HALF;
  return pieces;
}

interface Def {
  name: string; kind: string; face: number; right?: boolean; look: LookName; notes: string;
  /** Froude scale. */
  L: number;
  plan: Plan;
  /** Width of the peak in the height envelope and of the fade of the shoulders, world m. */
  peakWidth?: number; fadeWidth?: number;
  /** Set rhythm, world seconds. */
  period: number; lull: number; first: number;
  /** How far each wave's peak may wander along x, world m. */
  wander?: number;
  /** Everything else, native PEEL parameters. */
  wave: Partial<WaveConfig>;
  /** Lineup offset from the peak toward the ride, m; distance seaward of the break line, m; heading toward the ride, degrees. */
  wait: readonly [dx: number, out: number, angle: number];
  /** Length of the makeable ride from the peak, world m. */
  rideLength: number;
}

function spot(d: Def): PeelSpot {
  const L = d.L, clock = Math.sqrt(L), m = d.right ? -1 : 1;
  const wave: Partial<WaveConfig> = {
    scale: L, mirror: !!d.right, breakPlan: breakContour(L, d.plan),
    peakX: d.plan.peak / L, peakWidth: (d.peakWidth ?? 20) / L, fadeWidth: (d.fadeWidth ?? 60) / L,
    wavePeriod: d.period / clock, setLull: d.lull / clock, firstArrival: d.first / clock, /* each wave peaks somewhere within this far either side of the usual take-off: riders have to move for it */ peakWander: 2.2 * (d.wander ?? 0) / L,
    // The contour is authored: no reef-driven wobble of the break line, only of height and crest.
    seed: 1, ...d.wave,
  };
  /* the wait is a little down the line from the peak itself, so the take-off is ahead of the curl and not under it */ const px = d.plan.peak, x0 = px + d.wait[0] + 8 * L, face = d.face;
  const xs = (a: number, b: number) => m > 0 ? { x0: a, x1: b } : { x0: -b, x1: -a };
  return {
    name: d.name, kind: d.kind, face, direction: d.right ? 'right' : 'left', wave, look: d.look,
    lineup: { x: m * x0, z: -d.wait[1], angle: m * d.wait[2] },
    takeoff: { ...xs(px - .8 * face - 2 + 4 * L, px + 2.2 * face + 4 + 10 * L), z0: -2.2 * face - 2, z1: -.3 * face },
    ride: xs(px, px + d.rideLength),
    notes: d.notes,
  };
}

const INF = Infinity;

export const PEEL_SPOTS: Record<SpotId, PeelSpot> = {
  home: spot({
    name: 'Sandy Lane', kind: 'beach break', face: 1.5, right: true, look: 'morning', L: .33,
    notes: 'Soft spilling wall. The crest feathers and foam runs down the face; no tube. Slow peel, long shoulder.',
    plan: { peak: -32, ride: [[80, .92], [20, 1.4]], back: [[18, 1.5], [20, INF]] },
    peakWidth: 26, fadeWidth: 85, period: 8, lull: 20, first: 10, wander: 6,
    wave: {
      height: 4.3, curlMax: .05, curlByHeight: .25, collapseEnd: 3.6, faceWidth: 1.15, steepness: .92, hollow: 1, pitchTime: 1.35, shoalLength: 88, swellRatio: .34,
      peakGain: .08, shoulderFade: .22, reefStrength: .3, reefScale: 96, reefSeed: 5, crestSkew: -.07, chop: 1.25, foamLife: 8,
      setCount: 4, setCountMin: 2, setVariation: .2, gainJitter: .05, setJitter: .5, lipJet: .9,
    },
    wait: [5, 5, 14], rideLength: 78,
  }),
  sintra: spot({
    name: 'Praia Grande', kind: 'beach break', face: 1.9, look: 'silver', L: .36,
    notes: 'Punchy. Short hollow stretches between sections that break all at once; the set waves throw, the small ones mush.',
    plan: { peak: -34, ride: [[22, 1.25], [9, INF], [20, 1.15], [12, INF], [18, 1.35], [60, INF]], back: [[10, 1.6], [40, INF]] },
    peakWidth: 22, fadeWidth: 70, period: 9, lull: 18, first: 10, wander: 5,
    wave: {
      height: 4.9, curlMax: .74, curlByHeight: 1.2, collapseEnd: 1.85, faceWidth: .96, hollow: .95, roundness: .7, pitchTime: .98, shoalLength: 58, swellRatio: .3,
      peakGain: .12, shoulderFade: .15, reefStrength: .6, reefScale: 61, reefHeight: .28, reefSeed: 21, crestSkew: -.05, chop: 1.15, foamLife: 7,
      setCount: 3, setCountMin: 2, setVariation: .22, gainJitter: .07, setJitter: .6,
    },
    wait: [4, 6, 16], rideLength: 81,
  }),
  itacoa: spot({
    name: 'Itacoatiara', kind: 'wedging beach peak', face: 2.2, right: true, look: 'tropic', L: .355,
    notes: 'A-frame peak a third taller than the swell around it. Steep ramp at the peak, a short right and a shorter left, then it shuts down.',
    plan: { peak: -8, ride: [[46, 1.2], [60, INF]], back: [[24, 1.45], [60, INF]] },
    peakWidth: 13, fadeWidth: 42, period: 10, lull: 24, first: 11, wander: 4,
    wave: {
      height: 3.9, curlMax: .82, curlByHeight: 1.0, collapseEnd: 1.75, faceWidth: .88, hollow: 1.02, roundness: .8, lipThickness: 1.25, pitchTime: 1.0, shoalLength: 50, swellRatio: .26,
      peakGain: .34, shoulderFade: .3, reefStrength: .35, reefScale: 70, reefSeed: 8, crestSkew: -.04, crestCurve: 2.2, foamLife: 6.5,
      setCount: 4, setCountMin: 2, setVariation: .2, gainJitter: .06, setJitter: .5,
    },
    wait: [3, 6, 18], rideLength: 46,
  }),
  wedge: spot({
    name: 'The Wedge', kind: 'jetty wedge / shorebreak', face: 2.9, look: 'sunset', L: .27,
    notes: 'One huge peak beside the jetty, half as tall again as the swell. Very steep, very short: about 30 m of wall and then it closes onto the sand.',
    plan: { peak: -30, ride: [[30, 1.08], [80, INF]], back: [[6, 2.4], [40, INF]] },
    peakWidth: 12, fadeWidth: 36, period: 11, lull: 20, first: 12, wander: 3,
    wave: {
      height: 5.9, faceWidth: .8, hollow: 1.1, roundness: .7, lipThickness: 1.45, outerFullness: 1.15, pitchTime: 1.0, shoalLength: 44, swellRatio: .22,
      peakGain: .5, shoulderFade: .45, reefStrength: .25, reefSeed: 3, crestSkew: -.2, crestCurve: 1.5, foamLife: 7, troughDepth: .4,
      setCount: 3, setCountMin: 2, setVariation: .24, gainJitter: .06, setJitter: .5, lipJet: 1.12,
    },
    wait: [2, 7, 20], rideLength: 30,
  }),
  arica: spot({
    name: 'El Gringo', kind: 'shallow reef peak', face: 2.5, right: true, look: 'sunrise', L: .4,
    notes: 'Hollow and fast over shallow reef. A racing section two thirds of the way down the line.',
    plan: { peak: -42, ride: [[55, 1.5], [16, 2.3], [40, 1.55], [40, INF]], back: [[20, 2.2], [40, INF]] },
    peakWidth: 24, fadeWidth: 95, period: 12, lull: 30, first: 12, wander: 4,
    wave: {
      height: 5.0, hollow: 1.12, roundness: .75, lipThickness: 1.25, pitchTime: 1.0, shoalLength: 55, swellRatio: .27,
      peakGain: .15, shoulderFade: .2, reefStrength: .4, reefScale: 82, reefSeed: 17, crestSkew: -.1, troughDepth: .3,
      setCount: 4, setCountMin: 3, setVariation: .18, gainJitter: .05, setJitter: .5,
    },
    wait: [4, 8, 16], rideLength: 111,
  }),
  fronton: spot({
    name: 'El Frontón', kind: 'lava slab', face: 3.0, look: 'atlantic', L: .42,
    notes: 'Square and very fast with a thick lip. The whole other side of the peak shuts at once.',
    plan: { peak: -52, ride: [[120, 1.85], [40, INF]], back: [[40, INF]] },
    peakWidth: 22, fadeWidth: 110, period: 12, lull: 24, first: 12, wander: 4,
    wave: {
      height: 5.4, hollow: 1.18, roundness: .25, lipThickness: 1.9, outerFullness: 1.3, pitchTime: .9, shoalLength: 46, swellRatio: .24,
      peakGain: .1, shoulderFade: .18, reefStrength: .42, reefScale: 74, reefSeed: 29, crestSkew: -.12, troughDepth: .55, foamLife: 8,
      setCount: 3, setCountMin: 2, setVariation: .2, gainJitter: .05, setJitter: .6, lipJet: 1.12,
    },
    wait: [11, 9, 14], rideLength: 120,
  }),
  chopes: spot({
    name: "Teahupo'o", kind: 'slab', face: 3.4, look: 'coastal', L: .43,
    notes: 'The heaviest barrel: very thick lip, the trough drops below sea level, and the swell appears out of deep water in a few seconds. Slow peel, so the rider can sit deep; it ends in the channel.',
    plan: { peak: -44, ride: [[72, 1.18], [30, 1.6], [40, INF]], back: [[40, INF]] },
    peakWidth: 26, fadeWidth: 78, period: 12, lull: 18, first: 12, wander: 3,
    wave: {
      height: 4.9, hollow: 1.3, roundness: .9, lipThickness: 2.3, outerFullness: 1.4, pitchTime: 1.15, shoalLength: 38, swellRatio: .18, faceWidth: .96,
      peakGain: .12, shoulderFade: .32, reefStrength: .3, reefScale: 90, reefSeed: 11, crestSkew: -.16, crestCurve: 1.8, troughDepth: 1.2, foamLife: 8,
      setCount: 4, setCountMin: 2, setVariation: .22, gainJitter: .05, setJitter: .5, lipJet: 1.15,
    },
    wait: [6, 10, 12], rideLength: 102,
  }),
  pipe: spot({
    name: 'Pipeline', kind: 'reef', face: 3.7, look: 'hawaii', L: .57,
    notes: "PEEL's own wave at 0.6 scale with a defined peak: a long, round, makeable left. Backdoor, the right off the same peak, is fast and usually closes.",
    plan: { peak: -62, ride: [[150, 1.45], [40, INF]], back: [[30, 1.95], [40, INF]] },
    peakWidth: 30, fadeWidth: 150, period: 13, lull: 26, first: 13, wander: 5,
    wave: {
      height: 5.3, hollow: 1.05, roundness: .85, lipThickness: 1.1, shoalLength: 62, swellRatio: .28,
      peakGain: .08, shoulderFade: .15, reefStrength: .42, reefSeed: 12,
      setCount: 5, setCountMin: 3, setVariation: .18, gainJitter: .05, setJitter: .5,
    },
    wait: [6, 11, 12], rideLength: 150,
  }),
};

/**
 * The wave of a spot. `seed` drives the wave-to-wave variation (set start, waves per
 * set, each wave's size and where along the line its peak is): two clients that use
 * the same spot, seed and clock see the same waves. The reef itself is fixed per spot.
 */
/** `size` scales the whole wave (height, length, speed by Froude) against the rider: 1 is the usual day, 1.5 a big one. */
export function spotField(id: SpotId, seed = 1, size = 1): WaveField {
  const w = PEEL_SPOTS[id].wave; return new WaveField({ ...w, scale: (w.scale ?? 1) * size, seed: (seed | 0) || 1 });
}

/** World position and heading (radians off +z, positive toward +x) of the lineup, for wave `w` or an average wave. */
export function spotLineup(id: SpotId, field: WaveField, w?: Wave): { x: number; z: number; heading: number } {
  const l = PEEL_SPOTS[id].lineup, line = w ? field.breakLineOf(l.x, w) : field.breakLine(l.x, 1);
  return { x: l.x, z: field.crest(l.x) + line + l.z, heading: l.angle * Math.PI / 180 };
}
