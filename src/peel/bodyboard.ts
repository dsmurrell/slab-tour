// A finless bodyboard with a prone rider wearing swim fins, built on the PEEL
// rigid body (board.ts). PEEL's own prone state is only a surfer waiting to stand;
// this file adds what a bodyboarder actually uses, all as forces at points:
//
//  - geometry: 1.05 m board (square nose, wide point forward, crescent tail),
//    rider's chest and hips on the deck, legs trailing behind the tail;
//  - legs: two trailing leg/fin points with buoyancy, a lateral foil (the skeg a
//    finless board lacks), cross-flow drag, and a rider-controlled DROP. Lean
//    drops and brakes the inside leg (the pivot); `stall` drops and brakes both;
//  - kick: power-limited swim-fin thrust at the legs, whenever they are wet;
//  - duck dive: a bounded push that takes board and rider under the surface,
//    where the water velocity felt decays with depth below the surface;
//  - prone wipeout rules (held under, rolled, buried) instead of PEEL's 0.42 s
//    head-submersion rule;
//  - ride diagnostics for the game (riding, barrel, foam, air, face position,
//    distance to the breaking section, airborne rotations).
//
// Nothing here sets a position, speed or heading. The assists that are not
// plain hydrodynamics are listed in BodyboardTuning and marked ASSIST.

import { G } from './config';
import { Board } from './board';
import type { BoardInput, BoardSnapshot, StepContext } from './board';
import { defaultBoardConfig, defaultRiderConfig } from './boardConfig';
import type { BoardConfig, BoardShape, RiderConfig } from './boardConfig';
import { add, clamp, cross, dot, length, mix, mul, project, qinv, qrot, smooth, sub, unit } from './vec';
import type { Vec3 } from './vec';
import type { ClosestSample, Wave, WaveField } from './wave';
import { displacementForce, foilCoefficients, volumeFraction } from './board';

export interface BodyboardInput extends BoardInput {
  /** 0..1 swim-fin kick effort. */
  kick?: number;
  /** 0..1 drag both legs and shift weight back. */
  stall?: number;
  /** > 0.5 = duck dive (hold to stay under, up to the breath limit). */
  dive?: number;
  /** > 0.5 = spring off the wave (acts once per press, while the hull is on the water at speed). */
  pop?: number;
  /** -1..1 spin about the deck normal: flat spin on the face, yaw in the air. + swings the nose to the rider's left. */
  spin?: number;
  /** -1..1 (to 1.6 tucked) roll about the nose axis in the air. + = right rail down. */
  roll?: number;
  /** -1..1 pitch in the air. + = nose up and over backward. */
  flip?: number;
  /** 0..1 how much of the ASSIST part of pop and trick torques is switched on. Absent = 0. */
  assist?: number;
  /** 0..1 kick and pump down the line, toward the open face, until the board outruns the section (ASSIST, scaled by `assist`). */
  drive?: number;
  /** 0..1 kick to stay with the wave when it is leaving the rider behind (ASSIST, scaled by `assist`). */
  station?: number;
  /** 0..1 drive up the face for a turn off the top or a launch (ASSIST, scaled by `assist`). */
  climb?: number;
  /** Let the wave catch up when far out on the shoulder, 0..1 (ASSIST, scaled by `assist`). */
  ease?: number;
  /** Upward speed the rider springs for when a rotation is coming, m/s: a small face needs a harder spring for it (ASSIST, scaled by `assist`). 0 = the usual pop. */
  spring?: number;
}

export interface BodyboardTuning {
  // --- legs and swim fins ---
  /** Leg/fin point [x, y, |z|] in board axes from the deck reference, legs held up, m. */
  legPoint: Vec3;
  /** Radius of the immersion sphere of one leg, m. */
  legRadius: number;
  /** Displaced volume of one leg, m^3. */
  legVolume: number;
  /** Lateral foil area of one leg + fin edge, m^2. */
  legFinArea: number;
  /** Rudder angle of the legs and fins at full lean, rad: the rider twists against the trailing legs. */
  legRudder: number;
  /** Extra lateral area of the inside leg at full lean, as a multiple of legFinArea. */
  legLeanDig: number;
  /** Plan area of one leg for flow through the board plane, m^2. */
  legPlanArea: number;
  /** Bluff drag area of one fully dragged leg, m^2. */
  legBrakeArea: number;
  /** How far a leg is lowered at full stall, m. */
  legStallDrop: number;
  /** How far the inside leg is lowered at full lean, m. */
  legLeanDrop: number;
  /** Fraction of the brake area the inside leg uses at full lean. */
  legLeanBrake: number;
  /** How far both legs are lowered at full kick, m. */
  legKickDrop: number;
  // --- kick ---
  /** Peak kick power, W. */
  kickPower: number;
  /** Thrust cap of both fins together, N. */
  kickForce: number;
  /** Water-relative speed below which the power limit does not bite, m/s. */
  kickMinSpeed: number;
  /** Kick effort smoothing rate, 1/s. */
  kickResponse: number;
  // --- stall ---
  /** Trim input added at full stall (negative = weight back). */
  stallTrim: number;
  /** Trim input the rider adds per unit of |lean| (negative = nose up through a turn, for the extra lift a banked turn needs). */
  turnTrim: number;
  /** Stall smoothing rate, 1/s. */
  stallResponse: number;
  // --- rail work on a slope ---
  /** Bank into the hill that the rider holds without being asked, per radian of slope across the board. */
  faceBank: number;
  /** Bank away from a sideslip that the rider holds without being asked, rad at 90 degrees of slip at speed. */
  slipBank: number;
  /** ASSIST (rider skill). Most the downhill rail may be rolled under on a steep face, rad. Stops "catching the outside rail". */
  outsideRail: number;
  /**
   * Rider skill: seconds the rider looks ahead along the track over the wave when
   * setting trim, so the nose is already coming up where the face flattens. 0 = off.
   */
  trimLook: number;
  // --- attitude in the air ---
  /**
   * ASSIST. Fraction of the roll and pitch balance authority kept while the hull
   * is unsupported but water is near: the rider swings the 2 kg board to meet the
   * surface. The model is one rigid body, so this turns rider and board together.
   */
  airControl: number;
  /** Distance from the water at which that authority has faded to zero, m. */
  airControlRange: number;
  // --- duck dive ---
  /** ASSIST. Downward push while diving, as a fraction of weight. */
  diveForce: number;
  /** Where the push acts, m ahead of the centre of mass (pitches the nose under). */
  diveLever: number;
  /** Depth of the deck below the still-water level at which the push fades out, m. */
  diveDepth: number;
  /** Longest dive, s (breath). */
  diveMaxTime: number;
  /** Seconds after a dive in which the rider is still holding breath on the way up (no held-under count). */
  diveSurfaceTime: number;
  /** Seconds after surfacing before the next dive. */
  diveCooldown: number;
  /** ASSIST. Drag multiplier of the rider's body while tucked in a dive. */
  diveStreamline: number;
  /** Forward speed through the water for a full-strength dive, m/s. */
  diveSpeed: number;
  /**
   * Water velocity felt at depth d below the STILL-WATER level is the surface
   * velocity times exp(-(d - flowDecayStart) / (flowDecay * wave height)): the
   * bore's roller rides on top of the sea, the water under it is nearly at rest.
   * Always on, not only in a dive. PEEL itself has no flow below the surface skin.
   */
  flowDecay: number;
  flowDecayStart: number;
  // --- wipeout ---
  /** Seconds (depth-weighted) the head may stay under before the ride ends. */
  heldUnderTime: number;
  /** White water is half air: the held-under clock runs at this fraction of its rate in a collapsed bore. */
  foamHold: number;
  /** Extra weight of deep burial: rate = 1 + depth / this. */
  buryDepth: number;
  /** Seconds inverted in the water before the ride ends. */
  rolledTime: number;
  // --- pivot on the spot ---
  /** Rider force: yaw rate the rider sculls round at with lean held while slow, rad/s, and its angular acceleration cap, rad/s^2. */
  pivotRate: number;
  pivotAccel: number;
  /** Water speeds between which the pivot fades out, m/s. */
  pivotFade: [number, number];
  /** ASSIST. Fraction of that yaw authority kept at speed when the rail is laid hard over (|lean| > 0.6): throwing the legs round in a snap. */
  carveYaw: number;
  // --- working the wave ---
  /** ASSIST. Most the rider's kicking and pumping adds along the line, m/s^2, and the speed it works up to as a multiple of the peel's (with the curl close, and far out on the shoulder), and its bounds as multiples of the wave's speed. */
  driveAccel: number;
  driveClose: number;
  driveFar: number;
  driveMin: number;
  driveMax: number;
  /** ASSIST. Most it holds the rider back once well ahead of the curl, m/s^2. */
  easeAccel: number;
  /** ASSIST. Most it adds shoreward when the rider is falling behind the wave, m/s^2. */
  stationAccel: number;
  /** ASSIST. Most the rider's drive off the bottom adds up the face, m/s^2, and the climbing speed it works up to, m/s at scale 0.45. */
  climbAccel: number;
  climbSpeed: number;
  // --- pop, airs and spins ---
  /** Fraction of pop and trick authority left at assist 0 (plain body english). */
  freeAuthority: number;
  /** ASSIST. Upward speed a full pop adds on a steep face at scale 0.45, m/s (scales with sqrt(scale)); less on a gentle face. */
  popSpeed: number;
  /** ASSIST. Extra upward speed from a pitching lip (curl under way in the rider's column), m/s at scale 0.45. */
  popLip: number;
  /** Upward speed beyond which the pop adds nothing, m/s. */
  popTop: number;
  /** How much of the shoreward run of the water is gone on the back of a wave, 0..1. */
  backLetGo: number;
  /** ASSIST. How much faster than the wave a launch is thrown shoreward, as a fraction of the wave's speed. */
  popFront: number;
  /** ASSIST. Most a spring for a rotation can add, m/s. */
  popSpring: number;
  /** ASSIST. In the air with no rotation left to do, level the board at up to this rate, rad/s. */
  airLevel: number;
  /** ASSIST. The pop also pushes shoreward until the rider moves with the wave at this fraction of crest speed, adding at most popCarryMax m/s. */
  popCarry: number;
  popCarryMax: number;
  /** Seconds the pop force lasts, and seconds before the next. */
  popTime: number;
  popCooldown: number;
  /** Peak rotation rates the rider can ask for in the air [roll, yaw, pitch], rad/s. */
  airRate: Vec3;
  /** ASSIST. Angular acceleration caps of those rotations at full assist [roll, yaw, pitch], rad/s^2. */
  airAccel: Vec3;
  /** In the air with no trick asked for, yaw the nose toward the direction of travel at up to this rate, rad/s (0 = off). */
  airAlign: number;
  /** Flat spin on the face: rate asked for, rad/s, acceleration cap at full assist, rad/s^2, and the fraction of leg and rail grip let go. */
  spinRate: number;
  spinAccel: number;
  spinRelease: number;
  // --- diagnostics ---
  /** Ground speed, as a fraction of crest speed, that counts as riding (more than paddling can reach). */
  rideSpeedFraction: number;
  /** Leg immersion (0..1) below which a dry hull counts as airborne: trailing fins may skim. */
  airLegWet: number;
  /** Ticks between geometry scans (barrel, face position). */
  scanEvery: number;
}

export function defaultBodyboardTuning(): BodyboardTuning {
  return {
    legPoint: [-0.75, 0.03, 0.14], legRadius: 0.11, legVolume: 0.012,
    legFinArea: 0.03, legRudder: 0.15, legLeanDig: 1, legPlanArea: 0.05, legBrakeArea: 0.009,
    legStallDrop: 0.24, legLeanDrop: 0.06, legLeanBrake: 0.1, legKickDrop: 0.10,
    kickPower: 120, kickForce: 80, kickMinSpeed: 1.2, kickResponse: 7,
    stallTrim: -0.8, turnTrim: -1, stallResponse: 7,
    faceBank: 0.25, slipBank: 0.3, outsideRail: 0.04,
    trimLook: 0.3,
    airControl: 0.5, airControlRange: 1.5,
    diveForce: 1.1, diveLever: 0.35, diveDepth: 1.1, diveMaxTime: 2.8, diveSurfaceTime: 1.2, diveCooldown: 1.2, diveStreamline: 0.35, diveSpeed: 1.2,
    flowDecay: 0.12, flowDecayStart: 0.15,
    heldUnderTime: 0.9, foamHold: 0.5, buryDepth: 0.5, rolledTime: 0.45,
    pivotRate: 2.7, pivotAccel: 11, pivotFade: [0.9, 2.2], carveYaw: 0.9,
    driveAccel: 5.5, driveClose: 1.35, driveFar: .95, driveMin: 1.0, driveMax: 2.4, easeAccel: 3.5, stationAccel: 8, climbAccel: 9, climbSpeed: 2.2,
    freeAuthority: 0.3, popSpeed: 3.1, popLip: 1.0, popTop: 6, backLetGo: .92, popFront: .1, popSpring: 4.2, airLevel: 7, popCarry: 0.95, popCarryMax: 5, popTime: 0.12, popCooldown: 0.6,
    airRate: [14, 13, 11], airAccel: [110, 80, 70], airAlign: 5,
    spinRate: 7, spinAccel: 30, spinRelease: 0.9,
    rideSpeedFraction: 0.7, airLegWet: 0.7, scanEvery: 6,
  };
}

// ---------------------------------------------------------------------------
// Shape
// ---------------------------------------------------------------------------
const LENGTH = 1.05;
/** Tail and nose x from the reference point under the rider's centre of mass, m. */
export const BODYBOARD_TAIL = -0.26, BODYBOARD_NOSE = BODYBOARD_TAIL + LENGTH;

/** Outline and rocker of a 41.5 inch bodyboard: 30 cm nose, 55 cm wide point, 46 cm crescent tail. */
export function bodyboardShape(width = 0.55): BoardShape {
  const k = width / 0.55, wide = BODYBOARD_NOSE - 0.40 * LENGTH;
  const halfWidth = (x: number): number => {
    const xx = clamp(x, BODYBOARD_TAIL, BODYBOARD_NOSE);
    if (xx >= wide) { const u = (xx - wide) / (BODYBOARD_NOSE - wide); return k * mix(0.275, 0.15, u * u * (1.4 - 0.4 * u)); }
    const u = (wide - xx) / (wide - BODYBOARD_TAIL); return k * mix(0.275, 0.23, u * u);
  };
  // Nearly flat, with a little nose rocker over the front third.
  const r0 = BODYBOARD_NOSE - 0.36, rise = 0.035;
  const rocker = (x: number): number => { const u = Math.max(0, (x - r0) / 0.36); return 0.004 + rise * u * u; };
  const rockerSlope = (x: number): number => { const u = Math.max(0, (x - r0) / 0.36); return 2 * rise * u / 0.36; };
  return { halfWidth, rocker, rockerSlope };
}

/** Board config of the bodyboard. No fins. */
export function bodyboardConfig(overrides: Partial<BoardConfig> = {}): BoardConfig {
  const ls = LENGTH / 2.18, stations = 5, station = LENGTH / stations;
  return {
    ...defaultBoardConfig(),
    boardLength: LENGTH, boardWidth: 0.55, boardThickness: 0.055, boardMass: 2,
    shape: bodyboardShape(),
    hullStations: stations,
    hullStationRange: [(BODYBOARD_TAIL + station / 2) / ls, (BODYBOARD_NOSE - station / 2) / ls],
    hullPatchSpread: 0.70,
    hullPatchLength: station / ls,
    // A slab of foam: about 24 litres.
    hullVolumeDepth: 0.070,
    hullFullImmersion: 0.055,
    // Biased aft so the centre of lateral resistance is behind the rider.
    railStations: [-0.22, -0.04, 0.16, 0.40].map(x => x / ls),
    // The 5.5 cm rail plus the rider's inside elbow and hip.
    railArea: 0.030,
    finSetup: 'none', fins: [],
    ...overrides,
  };
}

/** Rider config: prone on the short board, legs handled by the Bodyboard class. */
export function bodyboardRiderConfig(overrides: Partial<RiderConfig> = {}): RiderConfig {
  return {
    ...defaultRiderConfig(),
    comHeight: 0.12,
    // Chest and hips on the deck; the legs are separate points (BodyboardTuning).
    bodySpheres: [
      { x: 0.40, yProne: 0.155, yStanding: 0.155, z: 0, r: 0.12, V: 0.033 },
      { x: -0.10, yProne: 0.145, yStanding: 0.145, z: 0, r: 0.11, V: 0.023 },
    ],
    headProne: [0.68, 0.30],
    hand: { rest: [0.55, 0.06, 0.26], reach: [0.42, 0.42], lift: [0.10, 0.29], width: [0.34, 0.07] },
    prone: {
      rollTarget: 0.45, loadLateral: 0.08, loadFore: 0.16, trimNeutral: 0.085, trimRange: 0.14,
      rollGain: 620, rollDamping: 110, pitchGain: 1400, pitchDamping: 200,
    },
    // Arms and fins together sprint at about 2.4 m/s; fins alone 1.9, arms alone 1.1.
    // The body's drag only acts when the deck is under water, i.e. off the plane.
    paddlePower: 75, paddleForce: 60, bodyDrag: 2.5,
    headSubmergeDepth: 0.14,
    // Remounting takes about a second and a half of held paddle.
    recoveryStableTime: 0.9,
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Diagnostics
// ---------------------------------------------------------------------------
export interface RideState {
  /** Planing on a wave under wave power. */
  riding: boolean;
  /** Seconds of the current (or last) ride. */
  rideTime: number;
  /** The pitching lip is overhead and the rider is in the air pocket. */
  inBarrel: boolean;
  barrelTime: number;
  /** In broken water (the bore). */
  inFoam: boolean;
  /** Hull and torso clear of the water (trailing fins may still skim it). */
  airborne: boolean;
  /** Seconds of the current (or last) flight. */
  airTime: number;
  /** Greatest clearance of the deck above the nearest water in the current (or last) flight, m. */
  airHeight: number;
  /** Greatest height gained above the take-off point in the current (or last) flight, m. */
  airRise: number;
  /** Rotation accumulated in the current (or last) flight about the body axes, rad: roll (nose axis), yaw (deck normal), pitch (right axis). */
  airRotation: { roll: number; yaw: number; pitch: number };
  /** 0 trough .. 1 lip, NaN off a wave. */
  facePosition: number;
  /** Metres along x to the nearest edge of the breaking section: > 0 = this column is unbroken and the curl is that far away, < 0 = this column has broken and open face is that far away. NaN off a wave. */
  sectionDistance: number;
  /** Which way along x that edge lies: -1, +1, or 0 if there is none. */
  sectionSide: number;
  /** Speed along x of that edge, m/s (signed; a peel toward +x is positive). NaN off a wave. */
  peelSpeed: number;
  /** Ground speed, m/s. */
  speed: number;
  /** Ground velocity along x, m/s. */
  alongSpeed: number;
  /** Id of the wave under the rider, or null. */
  waveId: number | null;
  /** Break state of the rider's column: 0 unbroken .. 1 lip landed; and 0..1 collapsed to a bore. */
  curl: number;
  collapse: number;
  /** How far the lip throws at this break: 0 spilling, about 1 a full barrel. */
  hollow: number;
  /** Running integral of the yaw rate about the deck normal, rad (never reset in a ride; difference it). + = nose to the rider's left. */
  turn: number;
  /** Which way the open face lies along x here: +1 toward +x, -1 toward -x, 0 unknown. Keeps its last value off the wave. */
  side: number;
  /** Shoreward speed relative to the wave's crest line (which is oblique to x), m/s: > 0 the rider is running out ahead of the wave or dropping down the face, < 0 climbing or falling behind. 0 off a wave. */
  drift: number;
  /** Seconds of pop force left, and the upward speed the last pop added, m/s. */
  popping: number;
  popUp: number;
  /** Diving now. */
  diving: boolean;
  /** 0..1 breath left for the current dive / readiness of the next one. */
  diveReady: number;
}

const emptyRide = (): RideState => ({
  riding: false, rideTime: 0, inBarrel: false, barrelTime: 0, inFoam: false, airborne: false, airTime: 0, airHeight: 0, airRise: 0,
  airRotation: { roll: 0, yaw: 0, pitch: 0 }, facePosition: NaN, sectionDistance: NaN, sectionSide: 0, peelSpeed: NaN, speed: 0, alongSpeed: 0,
  waveId: null, curl: 0, collapse: 0, hollow: 1, turn: 0, side: 0, drift: 0, popping: 0, popUp: 0, diving: false, diveReady: 1,
});

export interface BodyboardSnapshot extends BoardSnapshot {
  bb: { kick: number; stall: number; diveTime: number; diveCool: number; diving: boolean; rolled: number; rideClock: number; takeoffY: number; sinceDive: number; popT: number; popCool: number; popHeld: boolean; popF: Vec3; release: number; ride: RideState };
}

export class Bodyboard extends Board {
  readonly tuning: BodyboardTuning;
  /** Smoothed kick effort and stall, 0..1. */
  kickEffort = 0;
  stallAmount = 0;
  diving = false;
  /** Seconds in the current dive. */
  diveTime = 0;
  /** Seconds until the next dive is allowed. */
  diveCool = 0;
  /** Seconds inverted in the water. */
  rolled = 0;
  ride: RideState = emptyRide();
  /** Kick thrust of the last step, N. */
  kickThrust = 0;
  private rideClock = 0;
  private torsoWet = 0;
  /** Seconds since the last dive ended. */
  sinceDive = 99;
  private legWet = 0;
  private takeoffY = 0;
  private popT = 0;
  private popCool = 0;
  private popHeld = false;
  private popF: Vec3 = [0, 0, 0];
  /** 0..1 how far legs and rails are let go for a flat spin. */
  release = 0;
  private sig = NaN;
  /** Froude scale of the wave field of the last step. */
  scale = 0.45;
  private ext: BodyboardInput = { lean: 0, trim: 0, paddle: 0 };
  private decayLength = 0.3;
  private decayField: WaveField | null = null;
  private tables = new Map<number, Float64Array>();
  private tableStep = 1;

  /** Break line of this wave (its gain and shift) sampled along x (time-independent). */
  private breakTable(field: WaveField, w: Wave): Float64Array {
    let tab = this.tables.get(w.id);
    if (!tab) {
      const half = field.halfLength(), dx = this.tableStep, n = Math.floor(2 * half / dx) + 1;
      tab = new Float64Array(n);
      for (let i = 0; i < n; i++) tab[i] = field.breakLineOf(-half + i * dx, w);
      if (this.tables.size > 12) this.tables.clear();
      this.tables.set(w.id, tab);
    }
    return tab;
  }

  constructor(board: Partial<BoardConfig> = {}, rider: Partial<RiderConfig> = {}, tuning: Partial<BodyboardTuning> = {}) {
    super(bodyboardConfig(board), bodyboardRiderConfig(rider));
    this.tuning = { ...defaultBodyboardTuning(), ...tuning };
  }

  override reset(...args: Parameters<Board['reset']>): void {
    super.reset(...args);
    this.kickEffort = 0; this.stallAmount = 0; this.diving = false; this.diveTime = 0; this.diveCool = 0; this.rolled = 0;
    this.ride = emptyRide(); this.rideClock = 0; this.kickThrust = 0; this.sinceDive = 99;
    this.popT = 0; this.popCool = 0; this.popHeld = false; this.popF = [0, 0, 0]; this.release = 0;
  }

  override step(dt: number, input: BodyboardInput, field: WaveField, tick: number, time: number = tick / 180): void {
    if (!this.active) return;
    const tn = this.tuning, isActive = this.status === 'active';
    // The break-line tables and decay length depend on the wave config: rebuild when the field or its config changes.
    if (tick % 30 === 0 || this.decayField !== field) { const sig = field.speed() * 7 + field.halfLength() + field.scale * 13 + field.peelSign * 5 + field.breakLine(0, 1) + 3 * field.breakLine(field.halfLength() * .37, 1); if (sig !== this.sig) { this.sig = sig; this.decayField = null; } }
    if (this.decayField !== field) { const cfg = field.config; this.decayLength = Math.max(.05, tn.flowDecay * cfg.height * cfg.scale); this.decayField = field; this.tables.clear(); this.tableStep = Math.max(.25, cfg.scale); }
    this.ext = input;
    this.scale = field.scale;
    this.kickEffort = mix(this.kickEffort, isActive ? clamp(input.kick || 0, 0, 1) : 0, 1 - Math.exp(-dt * tn.kickResponse));
    this.stallAmount = mix(this.stallAmount, isActive ? clamp(input.stall || 0, 0, 1) : 0, 1 - Math.exp(-dt * tn.stallResponse));
    // Dive state: starts on request when ready and prone in the water, ends on release or out of breath.
    const want = isActive && (input.dive || 0) > .5;
    if (this.diving) {
      this.diveTime += dt;
      if (!want || this.diveTime > tn.diveMaxTime) { this.diving = false; this.diveCool = tn.diveCooldown; this.sinceDive = 0; }
    } else {
      this.diveCool = Math.max(0, this.diveCool - dt); this.sinceDive += dt;
      if (want && this.diveCool === 0 && this.contact) { this.diving = true; this.diveTime = 0; }
    }
    // Pop: one bounded shove per press, sized when it starts.
    const eff = tn.freeAuthority + (1 - tn.freeAuthority) * clamp(input.assist || 0, 0, 1), popWant = isActive && (input.pop || 0) > .5;
    this.popCool = Math.max(0, this.popCool - dt);
    if (this.popT > 0) this.popT = Math.max(0, this.popT - dt);
    else if (popWant && !this.popHeld && this.popCool === 0 && !this.diving && this.wet > .02 && this.waterSpeed > 2.5 && this.ride.waveId !== null) {
      const n = this.surfaceNormal, k = Math.sqrt(field.scale / .45), C = field.speed();
      const lift = eff * k * (tn.popSpeed * mix(.8, 1, smooth(.2, .65, 1 - n[1])) + tn.popLip * smooth(.15, .6, this.ride.curl) * (1 - smooth(.3, .8, this.ride.collapse)));
      // A steep lip already throws the board up: the rider springs less, so big waves give big airs but not absurd ones.
      const up = Math.max(Math.min(lift, Math.max(0, tn.popTop - this.v[1])), clamp(input.assist || 0, 0, 1) * clamp((input.spring || 0) - Math.max(0, this.v[1]), 0, tn.popSpring));
      // Down the line too: a launch that loses its speed along the wave lands behind the curl.
      const peel = Number.isFinite(this.ride.peelSpeed) ? Math.min(Math.abs(this.ride.peelSpeed), tn.driveMax * C) : C, along = eff * clamp(peel * 1.05 - this.v[0] * this.ride.side, 0, tn.popCarryMax * k) * (this.ride.side ? 1 : 0);
      // Shoreward speed that keeps station with the crest line, which is oblique to x. With help, judged over the whole flight (the line bends) and a little
      // in front of the wave, so the landing is on the face and not over the back.
      const x = this.p[0], as = clamp(input.assist || 0, 0, 1), vx = this.v[0] + this.ride.side * along, T = 2 * Math.max(1, this.v[1] + up) / 9.81;
      const now = C + (field.crest(x + .5) - field.crest(x - .5)) * this.v[0], then = C + (field.crest(x + vx * T) - field.crest(x)) / T;
      const out = eff * clamp(mix(tn.popCarry * now, Math.max(tn.popCarry * now, then + tn.popFront * C), as) - this.v[2], 0, (tn.popCarryMax + 1.5 * as) * k);
      this.popF = [this.ride.side * along / tn.popTime, up / tn.popTime, out / tn.popTime]; this.popT = tn.popTime; this.popCool = tn.popCooldown; this.ride.popUp = up;
    }
    this.popHeld = popWant; this.ride.popping = this.popT;
    const spinning = isActive && !this.ride.airborne && this.wet > .02 ? Math.abs(clamp(input.spin || 0, -1, 1)) : 0;
    this.release = mix(this.release, spinning, 1 - Math.exp(-dt * 10));
    const trim = clamp((input.trim || 0) + tn.stallTrim * this.stallAmount + tn.turnTrim * Math.abs(this.controls.lean) + (this.diving ? 1 : 0), -1, 1);
    super.step(dt, { lean: input.lean, trim, paddle: this.diving ? 0 : input.paddle }, field, tick, time);
  }

  /** Water velocity decays with depth below the still-water level (the roller is a surface layer). */
  protected override waterVelocity(c: StepContext, sp: ClosestSample): Vec3 {
    let v = c.field.fluid(sp, c.t).velocity;
    // Behind the crest the water is let go by the wave: only the lip and the face run shoreward with it. Without this the back of a throwing wave carries the rider along.
    // (In the wave model a throwing lip turns the flow round over the whole sheet behind it, flat water included, so it goes by place on the sheet as well as by slope.)
    const back = this.tuning.backLetGo * Math.max(smooth(.02, .25, -sp.n[2]) * smooth(0, .3, sp.n[1]), smooth(16.5, 18.5, sp.q));
    if (back > 0) { const across = project(v, sp.n); if (across[2] > 0) v = sub(v, mul(across, back)); }
    if (sp.distance >= 0) return v;
    // Height of the queried point itself: the roller rides on top of the still-water level (y = 0).
    const depth = -(sp.p[1] + sp.n[1] * sp.distance) - this.tuning.flowDecayStart;
    return depth > 0 ? mul(v, Math.exp(-depth / this.decayLength)) : v;
  }

  /** Leg point in board axes relative to the centre of mass, and how far it is lowered (0..1 of the stall drop). */
  legLocal(side: number): { local: Vec3; brake: number } {
    const tn = this.tuning, inside = Math.max(0, this.controls.lean * side);
    const drop = Math.max(tn.legStallDrop * this.stallAmount, tn.legLeanDrop * inside, tn.legKickDrop * this.kickEffort);
    return {
      local: [tn.legPoint[0], tn.legPoint[1] - drop - this.com, side * tn.legPoint[2]],
      brake: Math.max(this.stallAmount, tn.legLeanBrake * inside),
    };
  }

  /** Legs and swim fins, kick thrust and the duck-dive push. */
  protected override extraForces(c: StepContext): void {
    const tn = this.tuning, rho = this.boardConfig.density, s = c.s, tuck = this.diving ? tn.diveStreamline : 1;
    this.kickThrust = 0; this.torsoWet = c.bodyWet; this.legWet = 0;
    for (const side of [-1, 1]) {
      const leg = this.legLocal(side), r = qrot(this.q, leg.local), p = add(this.p, r);
      const sp = c.field.closest(p, s.q, c.t, [.03, 21.97], 2);
      const fraction = volumeFraction(sp.distance, tn.legRadius); c.bodyWet = Math.max(c.bodyWet, fraction); this.legWet = Math.max(this.legWet, fraction);
      if (fraction < .0001) continue;
      const buoy = tn.legVolume * rho * G * fraction; this.addForce(c, displacementForce(sp, buoy), r); c.buoyTotal += buoy;
      const rel = sub(add(this.v, cross(this.omega, r)), this.waterVelocity(c, sp)), speed = length(rel);
      // Flow through the board plane (the leg slapping or sinking).
      const un = dot(rel, c.N);
      this.addForce(c, mul(c.N, -.5 * rho * tn.legPlanArea * fraction * Math.abs(un) * un * tuck), r);
      // Lateral foil in the board plane: the skeg, deeper on the inside leg.
      const inPlane = project(rel, c.N), ps = length(inPlane);
      if (ps > .15) {
        const inside = Math.max(0, this.controls.lean * side);
        const beta = Math.atan2(dot(inPlane, c.R), dot(inPlane, c.F)) + tn.legRudder * this.controls.lean, [cl, cd] = foilCoefficients(beta);
        const pressure = .5 * rho * ps * ps * tn.legFinArea * (1 + tn.legLeanDig * inside) * fraction * tuck * (1 - tn.spinRelease * this.release);
        const lf = mul(unit(project(c.R, unit(inPlane))), -pressure * cl), df = mul(inPlane, -pressure * cd / ps);
        this.addForce(c, add(lf, df), r, 'leg'); c.finTotal += length(lf); c.dragTotal += length(df);
      }
      // Dragged leg: a bluff brake.
      if (leg.brake > .001 && speed > .01) {
        const f = mul(rel, -.5 * rho * tn.legBrakeArea * leg.brake * fraction * speed);
        this.addForce(c, f, r, 'brake'); c.dragTotal += length(f);
      }
      // Kick: finite thrust that falls with speed through the water. Never a velocity change.
      if (this.kickEffort > .001 && !c.recovering) {
        const fwd = Math.max(0, dot(rel, c.F));
        const mag = .5 * Math.min(tn.kickForce, tn.kickPower / Math.max(tn.kickMinSpeed, fwd)) * this.kickEffort * smooth(.05, .45, fraction) * (.65 + .35 * this.stamina);
        if (mag > 0) { this.addForce(c, mul(unit(project(c.F, sp.n)), mag), r, 'kick'); this.kickThrust += mag; }
      }
    }
    // ASSIST: kicking and pumping down the line, and to stay with the wave. Only with the hull on the water, on a wave, and never past the speed asked for.
    // (Over the crest and on the back of the wave it stops: that wave is gone.)
    const help = clamp(this.ext.assist || 0, 0, 1) * smooth(.02, .2, c.wetTotal) * smooth(-.16, -.03, s.n[2]), ride = this.ride;
    if (help > 0 && !c.recovering && c.isActive && s.wave && ride.side && ride.collapse < .5) {
      const C = c.field.speed(), x = this.p[0], tilt = c.field.crest(x + .5) - c.field.crest(x - .5), u = 1 / Math.hypot(1, tilt);
      const drive = clamp(this.ext.drive || 0, 0, 1), station = clamp(this.ext.station || 0, 0, 2);
      if (drive > 0) {
        const peel = Number.isFinite(ride.peelSpeed) ? Math.abs(ride.peelSpeed) : tn.driveMax * C, sec = ride.sectionDistance / c.field.scale;
        // Hold the pocket: hard when the curl is close or past, easing off out on the shoulder so as not to run away from it.
        const want = clamp(peel * (sec < 0 || Number.isFinite(sec) ? mix(tn.driveClose, tn.driveFar, smooth(4, 26, sec)) : tn.driveClose), tn.driveMin * C, tn.driveMax * C);
        const f = c.M * tn.driveAccel * drive * help * clamp((want - this.v[0] * ride.side) / (.35 * C), 0, 1);
        if (f > 0) this.addForce(c, [ride.side * u * f, 0, ride.side * u * tilt * f], [0, 0, 0], 'drive');
      }
      // Far out on the flat shoulder there is no wave to ride: drag a hand and let the pocket catch up.
      const ease = clamp(this.ext.ease || 0, 0, 1), ahead = ride.sectionDistance / c.field.scale;
      if (ease > 0 && Number.isFinite(ahead) && ahead > 10 && Number.isFinite(ride.peelSpeed)) {
        const pace = Math.abs(ride.peelSpeed) * mix(1, .7, smooth(10, 30, ahead)), f = c.M * tn.easeAccel * ease * help * smooth(10, 18, ahead) * clamp((this.v[0] * ride.side - pace) / (.5 * C), 0, 1);
        if (f > 0) this.addForce(c, [-ride.side * u * f, 0, -ride.side * u * tilt * f], [0, 0, 0], 'drive');
      }
      if (station > 0) { const f = c.M * tn.stationAccel * station * help * clamp((-ride.drift - .06 * C) / (.25 * C), 0, 1); if (f > 0) this.addForce(c, [0, 0, f], [0, 0, 0], 'drive'); }
      const climb = clamp(this.ext.climb || 0, 0, 1);
      if (climb > 0 && s.n[1] < .999) { const up = unit(project([0, 1, 0], s.n)), f = c.M * tn.climbAccel * climb * help * clamp((tn.climbSpeed * Math.sqrt(c.field.scale / .45) - this.v[1]) / 1.2, 0, 1); if (f > 0) this.addForce(c, mul(up, f), [0, 0, 0], 'drive'); }
    }
    if (this.popT > 0) this.addForce(c, mul(this.popF, c.M), [0, 0, 0], 'pop');
    if (this.diving) {
      // ASSIST: the rider's push-down (unweighting onto the nose, knee on the tail).
      const depth = Math.max(0, -(this.p[1] - this.com)), go = mix(.45, 1, smooth(.2, tn.diveSpeed, this.paddleSpeed));
      const push = c.M * G * tn.diveForce * go * (1 - smooth(tn.diveDepth * .6, tn.diveDepth, depth));
      if (push > 0) this.addForce(c, [0, -push, 0], mul(c.F, tn.diveLever), 'dive');
    }
  }

  /**
   * Bounded roll and pitch balance, as PEEL's prone branch, plus the partial
   * authority kept in the air (`airControl`). No yaw torque, no heading target.
   */
  protected override balanceTorques(c: StepContext, _airborne: boolean): void {
    const rc = this.riderConfig, tn = this.tuning, s = c.s, F = c.F, N = c.N, R = c.R, P = rc.prone;
    const groundN = unit(project(s.n, F)); this.roll = Math.atan2(dot(cross(groundN, N), F), dot(groundN, N));
    this.trim = Math.asin(clamp(dot(F, s.n), -1, 1)); this.slip = Math.atan2(dot(c.relative, R), dot(c.relative, F));
    const support = smooth(.025, .20, c.wetTotal) * smooth(-.10, .25, dot(N, s.n));
    const air = tn.airControl * (1 - support) * (1 - smooth(.3 * tn.airControlRange, tn.airControlRange, Math.abs(s.distance))) * smooth(-.6, .1, dot(N, s.n));
    const ext = this.ext, eff = tn.freeAuthority + (1 - tn.freeAuthority) * clamp(ext.assist || 0, 0, 1);
    const inAir = c.isActive && (this.ride.airborne || this.popT > 0 && support < .5);
    // Up to 1.6: a tucked rider turns faster, for doubles.
    const ask: Vec3 = [clamp(ext.roll || 0, -1.6, 1.6), clamp(ext.spin || 0, -1.6, 1.6), clamp(ext.flip || 0, -1.6, 1.6)];
    const tricking = inAir && (Math.abs(ask[0]) > .03 || Math.abs(ask[2]) > .03);
    const hold = support + (tricking ? 0 : air);
    // The rail that leads into the flow (downhill on a slope, or the side the board is slipping toward)
    // must not be rolled under. `lead` > 0 when that is the right rail.
    const across = unit(project(R, s.n)), slope = Math.asin(clamp(across[1], -1, 1)), fast = smooth(1.2, 3.5, this.waterSpeed);
    const slide = Math.sin(this.slip) * fast, lead = clamp(slide - slope, -1, 1), hazard = smooth(.08, .45, Math.abs(lead));
    let targetRoll = this.controls.lean * P.rollTarget * (1 - this.release) + tn.faceBank * slope - tn.slipBank * slide;
    const allow = mix(P.rollTarget, tn.outsideRail, hazard);
    targetRoll = lead > 0 ? Math.min(targetRoll, allow) : Math.max(targetRoll, -allow);
    const targetTrim = P.trimNeutral - this.controls.trim * P.trimRange;
    // Trim against the water the nose is about to meet, if that is the more nose-down reading.
    let trim = this.trim;
    if (tn.trimLook > 0 && c.isActive && s.wave && this.groundSpeed > 2.5) {
      const ahead = add(add(this.p, mul(N, -this.com)), mul(sub(this.v, [0, 0, c.field.speed()]), tn.trimLook));
      const sa = c.field.closest(ahead, s.q, c.t, [.03, 21.97], 2);
      if (Math.abs(sa.distance) < 1.2) trim = Math.min(trim, Math.asin(clamp(dot(F, sa.n), -1, 1)));
    }
    const rollT = clamp(P.rollGain * rc.rollBalance * (targetRoll - this.roll) - P.rollDamping * rc.balanceDamping * dot(this.omega, F), -rc.rollTorqueLimit, rc.rollTorqueLimit) * hold;
    const pitchT = clamp(P.pitchGain * rc.pitchBalance * (targetTrim - trim) - P.pitchDamping * rc.balanceDamping * dot(this.omega, R), -rc.pitchTorqueLimit, rc.pitchTorqueLimit) * hold;
    if (!c.isActive) return;
    c.torque = add(c.torque, add(mul(F, rollT), mul(R, pitchT)));
    if (!tricking) c.torque = add(c.torque, add(mul(F, -20 * (1 - hold) * dot(this.omega, F)), mul(R, -18 * (1 - hold) * dot(this.omega, R))));
    const I = this.inertia(c.upright), wb = qrot(qinv(this.q), this.omega), tb: Vec3 = [0, 0, 0];
    if (inAir) {
      // Body english: rate control about the body axes, capped. With nothing asked for, the nose is swung toward the direction of travel.
      let yawWant = ask[1] * tn.airRate[1], yawOn = Math.abs(ask[1]) > .03;
      if (!yawOn && !tricking && tn.airAlign > 0) {
        const vh = project(this.v, N), sp = length(vh);
        if (sp > 1.5) { const d = mul(vh, 1 / sp), e = Math.atan2(dot(cross(F, d), N), dot(F, d)); yawWant = clamp(6 * e, -tn.airAlign, tn.airAlign); yawOn = true; }
      }
      const cap = (i: number) => I[i] * tn.airAccel[i] * eff * Math.max(1, Math.abs(ask[i]));
      if (Math.abs(ask[0]) > .03) tb[0] = clamp(I[0] * 14 * (ask[0] * tn.airRate[0] - wb[0]), -cap(0), cap(0));
      if (yawOn) tb[1] = clamp(I[1] * 14 * (yawWant - wb[1]), -cap(1), cap(1));
      if (Math.abs(ask[2]) > .03) tb[2] = clamp(I[2] * 14 * (ask[2] * tn.airRate[2] - wb[2]), -cap(2), cap(2));
      // Nothing left to turn: bring the deck up under the body, ready to land.
      if (!tricking && tn.airLevel > 0 && c.isActive) {
        const u = qrot(qinv(this.q), [0, 1, 0]), tilt = Math.hypot(u[0], u[2]), ang = Math.atan2(tilt, u[1]), rate = tilt > 1e-4 ? Math.min(tn.airLevel, 7 * ang) / tilt : 0, on = clamp(ext.assist || 0, 0, 1);
        tb[0] += clamp(I[0] * 12 * (u[2] * rate - wb[0]), -cap(0), cap(0)) * on; tb[2] += clamp(I[2] * 12 * (-u[0] * rate - wb[2]), -cap(2), cap(2)) * on;
      }
    } else if (c.isActive && support > .2) {
      if (Math.abs(ask[1]) > .03) {
        // Flat spin: legs swung round with the rail let go.
        tb[1] = clamp(I[1] * 10 * (ask[1] * tn.spinRate - wb[1]), -I[1] * tn.spinAccel * eff, I[1] * tn.spinAccel * eff) * support;
      } else if (Math.abs(this.controls.lean) > .05) {
        // Pivot: sculling round on the spot when slow. Right rail down turns right (negative yaw).
        const slow = Math.max(1 - smooth(tn.pivotFade[0], tn.pivotFade[1], this.waterSpeed), tn.carveYaw * clamp(ext.assist || 0, 0, 1) * smooth(.6, .85, Math.abs(this.controls.lean)));
        if (slow > 0) tb[1] = clamp(I[1] * 8 * (-this.controls.lean * tn.pivotRate * (this.waterSpeed > tn.pivotFade[1] ? 1.5 : 1) - wb[1]), -I[1] * tn.pivotAccel, I[1] * tn.pivotAccel) * slow * support;
      }
    }
    if (tb[0] || tb[1] || tb[2]) c.torque = add(c.torque, qrot(this.q, tb));
  }

  /** Rails let go in a flat spin. */
  protected override railForces(c: StepContext): void {
    if (this.release < .01) { super.railForces(c); return; }
    const cfg = this.boardConfig, keep = cfg.railArea;
    cfg.railArea = keep * (1 - this.tuning.spinRelease * this.release);
    try { super.railForces(c); } finally { cfg.railArea = keep; }
  }

  /** The body is tucked behind the board in a dive. */
  protected override bodyForces(c: StepContext): void {
    if (!this.diving) { super.bodyForces(c); return; }
    const rc = this.riderConfig, keep = rc.bodyDrag;
    rc.bodyDrag = keep * this.tuning.diveStreamline;
    try { super.bodyForces(c); } finally { rc.bodyDrag = keep; }
  }

  protected override rideDiagnostics(c: StepContext): void {
    super.rideDiagnostics(c);
    const tn = this.tuning, dt = c.dt, ride = this.ride, s = c.s, field = c.field, w: Wave | null = s.wave;
    ride.speed = length(this.v); ride.alongSpeed = this.v[0];
    ride.waveId = w ? w.id : null; ride.hollow = field.config.curlMax;
    if (this.status === 'active') ride.turn += dot(this.omega, c.N) * dt;
    ride.diving = this.diving;
    ride.diveReady = this.diving ? 1 - this.diveTime / tn.diveMaxTime : 1 - this.diveCool / tn.diveCooldown;
    // Air: nothing touches water.
    const flying = c.wetTotal < .02 && this.torsoWet < .003 && this.legWet < tn.airLegWet && s.distance > .03;
    if (flying) {
      if (!ride.airborne) { ride.airTime = 0; ride.airHeight = 0; ride.airRise = 0; this.takeoffY = this.p[1]; ride.airRotation = { roll: 0, yaw: 0, pitch: 0 }; }
      ride.airRise = Math.max(ride.airRise, this.p[1] - this.takeoffY);
      const wb = qrot(qinv(this.q), this.omega);
      ride.airTime += dt; ride.airHeight = Math.max(ride.airHeight, s.distance);
      ride.airRotation.roll += wb[0] * dt; ride.airRotation.yaw += wb[1] * dt; ride.airRotation.pitch += wb[2] * dt;
    }
    ride.airborne = flying;
    ride.drift = w ? this.v[2] - field.speed() - (field.crest(this.p[0] + .5) - field.crest(this.p[0] - .5)) * this.v[0] : 0;
    if (!w) {
      ride.facePosition = NaN; ride.sectionDistance = NaN; ride.sectionSide = 0; ride.peelSpeed = NaN; ride.curl = 0; ride.collapse = 0;
      ride.inBarrel = false; ride.inFoam = false;
    } else {
      const x = this.p[0], C = field.speed(), d = field.details(x, c.t, w);
      const fade = d.end ?? 1;
      ride.curl = d.curl * fade; ride.collapse = d.collapse * fade;
      // Nearest edge of the broken part of this wave along x, from a table of its break line.
      const T = C * (c.t - w.arrival), tab = this.breakTable(field, w), n = tab.length, dx = this.tableStep;
      const fi = clamp((x + field.halfLength()) / dx, 0, n - 1), i0 = Math.round(fi), broken = tab[i0] < T;
      let found = 0, dist = Infinity;
      for (let k = 1; k < n && !found; k++) {
        const a = i0 - k, b = i0 + k;
        const hitA = a >= 0 && (tab[a] < T) !== broken, hitB = b < n && (tab[b] < T) !== broken;
        if (!hitA && !hitB) continue;
        // Interpolate the crossing inside the cell on the nearer side.
        const side = hitA ? -1 : 1, j = hitA ? a : b, inner = j - side, u = (T - tab[inner]) / (tab[j] - tab[inner] || 1);
        dist = (inner + side * u - fi) * dx; found = side;
        const slope = (tab[Math.max(j, inner)] - tab[Math.min(j, inner)]) / dx;
        ride.peelSpeed = Math.abs(slope) < 1e-3 ? Infinity * Math.sign(slope || 1) : C / slope;
      }
      ride.sectionDistance = found ? (broken ? -1 : 1) * Math.abs(dist) : (broken ? -Infinity : Infinity);
      ride.sectionSide = found;
      if (!found) ride.peelSpeed = NaN; else ride.side = broken ? found : -found;
      ride.inFoam = ride.collapse > .25 && s.q > 2 && s.q < 19 && s.distance < .6 && d.amp > .05;
    }
    // Riding: on a wave, in contact, carried toward shore at near crest speed.
    const C = field.speed();
    const carried = !!w && this.status === 'active' && ride.speed > tn.rideSpeedFraction * C && (this.contact || ride.airTime < 1.5) && s.q > 2.5 && s.q < 13;
    this.rideClock = clamp(this.rideClock + dt * (carried ? 1 : -2.5), 0, .6);
    const riding = carried && this.rideClock > .35 || ride.riding && this.rideClock > 0 && this.status === 'active';
    if (riding && !ride.riding) ride.rideTime = 0;
    if (riding) ride.rideTime += dt;
    ride.riding = riding;
    // Geometry scans, every few ticks.
    if (w && Math.round(c.t * 180) % Math.max(1, tn.scanEvery) === 0) this.scanColumn(c, w);
    if (ride.inBarrel) ride.barrelTime += dt; else if (!riding) ride.barrelTime = 0;
  }

  /** Face position and the roof test from the rider's column of the folded sheet. */
  private scanColumn(c: StepContext, w: Wave): void {
    const ride = this.ride, field = c.field, x = this.p[0], deck = this.deck, head = this.headPosition(c.upright);
    let trough = Infinity, lip = -Infinity, roof = false, prev: Vec3 | null = null;
    for (let q = 2; q <= 17.01; q += .5) {
      const pt = field.point(x, q, c.t, w);
      if (q <= 7 && pt[1] < trough) trough = pt[1];
      if (q >= 6 && q <= 13 && pt[1] > lip) lip = pt[1];
      if (q >= 9.5 && prev && (prev[2] - head[2]) * (pt[2] - head[2]) <= 0) {
        const u = Math.abs(pt[2] - prev[2]) < 1e-9 ? 0 : (head[2] - prev[2]) / (pt[2] - prev[2]);
        if (mix(prev[1], pt[1], u) > head[1] + .05) roof = true;
      }
      prev = q >= 9 ? pt : null;
    }
    ride.facePosition = lip - trough > .05 ? clamp((deck[1] - trough) / (lip - trough), 0, 1) : NaN;
    // A roof overhead only counts while the lip is in flight and the head is in the air pocket.
    ride.inBarrel = roof && ride.curl > .3 && ride.collapse < .6 && this.status === 'active' && c.s.q < 12
      && field.waterProbe(head, c.t).distance > 0;
  }

  /**
   * Prone wipeout rules, recovery completion and the recovery request.
   * Held under: the head stays under water (deep burial counts faster; a dive
   * holds its breath). Rolled: inverted in the water for `rolledTime`.
   */
  protected override wipeoutAndRecovery(c: StepContext, globalHead: boolean): void {
    const rc = this.riderConfig, tn = this.tuning, s = c.s, dt = c.dt, depth = rc.headSubmergeDepth;
    const head = this.headPosition(c.upright);
    const headS = c.field.nearest(head, s.q, c.t, globalHead);
    const headCandidate = headS.distance < -depth && (this.contact || headS.euclidean < .65 * rc.riderSize || head[1] < -depth);
    const probe = headCandidate ? c.field.waterProbe(head, c.t) : null;
    const headUnder = !!probe && probe.distance < -depth;
    if (headUnder && !this.diving && this.sinceDive > tn.diveSurfaceTime) this.headWet += dt * (1 + Math.max(0, -probe!.distance - depth) / tn.buryDepth) * mix(1, tn.foamHold, smooth(.4, .8, this.ride.collapse));
    else if (!headUnder) this.headWet = Math.max(0, this.headWet - dt * 2);
    const nowN = qrot(this.q, [0, 1, 0]), inverted = nowN[1] < -.15 || (s.n[1] > .25 && dot(nowN, s.n) < -.40);
    const needsEvidence = headCandidate || inverted || this.status === 'wipeout' || c.recovering;
    const evidence = needsEvidence ? this.waterEvidence(c.field, c.t, c.upright) : null; this.safety = evidence;
    const waterNow = !!evidence?.waterContact;
    this.tumbleWet = waterNow && inverted ? this.tumbleWet + dt : 0;
    this.rolled = waterNow && inverted ? this.rolled + dt : Math.max(0, this.rolled - dt * 2);
    if (c.isActive && this.recoveryGrace === 0) {
      const held = headUnder && this.headWet > tn.heldUnderTime, rolled = this.rolled > tn.rolledTime;
      if (held || rolled) {
        this.status = 'wipeout'; this.mode = 'swimming'; this.standTarget = 0; this.diving = false;
        const ride = this.ride;
        this.failure = rolled && !held ? 'Rolled over'
          : ride.curl > .3 && ride.collapse < .5 ? 'Buried by the lip'
            : ride.collapse >= .5 ? 'Held under the foam' : 'Held under';
      }
    }
    if (c.recovering) {
      const nowUp = qrot(this.q, [0, 1, 0]);
      const remounted = nowUp[1] > .63 && headS.distance > -.10 && s.distance > -.35 && length(this.omega) < 2.6;
      this.recoveryStable = remounted ? this.recoveryStable + dt : 0;
      if (this.recoveryStable > rc.recoveryStableTime) {
        this.status = 'active'; this.mode = 'prone'; this.bad = 0; this.headWet = 0; this.rolled = 0; this.failure = '';
        this.recoveryGrace = rc.recoveryGrace; this.recoveryStable = 0; this.effort = 0;
      }
    }
    if ((c.input.paddle || 0) > .1 && waterNow && this.needsRecovery()) this.beginRecovery();
  }

  override snapshot(): BodyboardSnapshot {
    const r = this.ride;
    return {
      ...super.snapshot(),
      bb: {
        kick: this.kickEffort, stall: this.stallAmount, diveTime: this.diveTime, diveCool: this.diveCool, diving: this.diving,
        rolled: this.rolled, rideClock: this.rideClock, takeoffY: this.takeoffY, sinceDive: this.sinceDive,
        popT: this.popT, popCool: this.popCool, popHeld: this.popHeld, popF: [...this.popF] as Vec3, release: this.release, ride: { ...r, airRotation: { ...r.airRotation } },
      },
    };
  }
  override restore(s: BoardSnapshot): void {
    super.restore(s);
    const bb = (s as BodyboardSnapshot).bb;
    if (!bb) return;
    this.kickEffort = bb.kick; this.stallAmount = bb.stall; this.diveTime = bb.diveTime; this.diveCool = bb.diveCool; this.diving = bb.diving;
    this.rolled = bb.rolled; this.rideClock = bb.rideClock; this.takeoffY = bb.takeoffY; this.sinceDive = bb.sinceDive;
    this.popT = bb.popT; this.popCool = bb.popCool; this.popHeld = bb.popHeld; this.popF = [...bb.popF] as Vec3; this.release = bb.release; this.ride = { ...bb.ride, airRotation: { ...bb.ride.airRotation } };
  }
}

/** A bodyboard with a prone rider. */
export function createBodyboard(overrides: { board?: Partial<BoardConfig>; rider?: Partial<RiderConfig>; tuning?: Partial<BodyboardTuning> } = {}): Bodyboard {
  return new Bodyboard(overrides.board, overrides.rider, overrides.tuning);
}
