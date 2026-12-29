// Board and rider configuration for the rigid-body port of PEEL (CC0).
// Defaults are PEEL's stock shortboard thruster: the `default` fields of the
// PARAMETERS registry (peel.js lines 27-47), EQUIPMENT.shortboard (line 50) and
// the literals inside rebuildEquipment / stepBoard (lines 1067-1084, 1429-1683).
// Every literal that describes the board's shape, the rider's body or the
// rider's authority is a field here so a different craft (a finless bodyboard
// with a prone rider) is a config, not a code change.

import type { Vec3 } from './vec';

/** One fin. `local` is relative to the centre of mass, board axes (x nose, y deck normal, z right). */
export interface FinSpec {
  local: Vec3;
  /** Planform area, m^2. */
  area: number;
  /** Toe-in, radians (rotation about the deck normal). */
  toe: number;
  /** Cant, radians. */
  cant: number;
  /** Span, m (not used by the force law; kept for rendering). */
  span: number;
}

/**
 * Optional replacement for PEEL's outline and rocker. All take x in metres along
 * the board from the reference point under the rider (nose positive) and are
 * called at equipment-build time and for rail panels and rider points.
 */
export interface BoardShape {
  /** Half-width of the outline at x, m. Must be > 0 at every hull station. */
  halfWidth(x: number): number;
  /** Height of the bottom centreline above its lowest point at x, m. */
  rocker(x: number): number;
  /** d rocker / dx. */
  rockerSlope(x: number): number;
}

export interface BoardConfig {
  // --- EQUIPMENT / "Board shape" ---
  /** Length, m. PEEL's shape functions are normalised to 2.18 m. */
  boardLength: number;
  /** Maximum width, m. */
  boardWidth: number;
  /** Thickness, m. */
  boardThickness: number;
  /** kg. */
  boardMass: number;
  /** Rocker multiplier. */
  rocker: number;
  /** 0 = pointed shortboard outline, 1 = full nose and tail. */
  noseRound: number;
  /** Multiplies displaced hull volume. */
  displacement: number;
  /** Custom outline/rocker. null = PEEL's formulas driven by the numbers above. */
  shape: BoardShape | null;

  // --- hull pressure patches (rebuildEquipment, line 1078) ---
  /** Stations along the board; each gets a left, centre and right patch. */
  hullStations: number;
  /** x of the first and last station at the 2.18 m reference length; scaled by boardLength / 2.18. */
  hullStationRange: [number, number];
  /** Lateral position of the outer patches as a fraction of the half-width. */
  hullPatchSpread: number;
  /** Planing area per station = 2 * halfWidth * this * lengthScale / 3 per patch. */
  hullPatchLength: number;
  /** Displaced volume per unit patch area at the 0.082 m reference thickness, m. */
  hullVolumeDepth: number;
  /** Immersion at which a patch displaces its full volume, m. */
  hullFullImmersion: number;
  /** Cap on planing + slam + damping pressure force per patch, N. */
  hullPressureLimit: number;
  /** Planing lift slope: cl = this * sin(alpha) * cos(alpha). */
  hullLiftSlope: number;

  // --- rails (lines 1507-1522) ---
  /** Rail panel stations at the reference length (scaled by boardLength / 2.18), per side. */
  railStations: number[];
  /** Reference area per rail panel at the 2.18 m length, m^2. Scales with length. */
  railArea: number;
  /** Lateral position of the rail panels as a fraction of the half-width. */
  railInset: number;

  // --- "Rails & fins" ---
  /** Multiplies both rail and fin force. */
  grip: number;
  /** Multiplies rail force only. */
  railLift: number;
  /** Bank-dependent rail camber multiplier. */
  railCamber: number;
  /** 'none' builds no fins. Ignored when `fins` is given. */
  finSetup: 'thruster' | 'twin' | 'single' | 'none';
  /** Explicit fin list (may be empty). null = build from finSetup. */
  fins: FinSpec[] | null;
  finArea: number;
  /** Fore/aft shift of the fin cluster, m. */
  finPosition: number;
  /** Side-fin toe, degrees. */
  finToe: number;
  /** Side-fin cant, degrees. */
  finCant: number;

  // --- "Water & contact" ---
  /** 0 = firm contact, 1 = soft. 0.5 keeps PEEL's reference law. */
  sponginess: number;
  planing: number;
  slam: number;
  waterDamping: number;
  hullDrag: number;
  /** Water density, kg/m^3. */
  density: number;

  // --- air (line 1606) ---
  /** Linear air drag: F = -airDrag * |v| * v, N. */
  airDrag: number;
  /** Angular drag: T = -angularDrag * omega, N m (applies in water and air). */
  angularDrag: number;
}

/** One buoyant, draggy sphere of the rider's body, in rider-size units from the deck reference. */
export interface BodySphere {
  x: number;
  /** Height above the deck when prone. */
  yProne: number;
  /** Height above the deck when standing (kept for the `upright` blend; stand is fixed at 0). */
  yStanding: number;
  z: number;
  /** Radius, m at riderSize 1. */
  r: number;
  /** Displaced volume, m^3 at riderSize 1. */
  V: number;
}

/** Balance and weight-shift authority in one stance. */
export interface StanceAuthority {
  /** Requested bank at full lean, rad. (Standing: scaled by maxBank / 34 and tail pressure.) */
  rollTarget: number;
  /** Lateral travel of the load point at full lean, m. */
  loadLateral: number;
  /** Fore/aft travel of the load point at full trim, m. */
  loadFore: number;
  /** Neutral nose-up trim angle relative to the water surface, rad. */
  trimNeutral: number;
  /** Change of trim target at full trim input, rad. */
  trimRange: number;
  /** Roll PD stiffness, N m / rad. */
  rollGain: number;
  /** Roll PD damping, N m s / rad. */
  rollDamping: number;
  pitchGain: number;
  pitchDamping: number;
}

export interface RiderConfig {
  // --- "Rider & balance" ---
  /** Scales reach, body displacement, drag area and rider inertia. */
  riderSize: number;
  /** kg. */
  riderMass: number;
  weightTravel: number;
  railTravel: number;
  /** Degrees. Only affects the standing bank target. */
  maxBank: number;
  rollBalance: number;
  pitchBalance: number;
  balanceDamping: number;
  /** Lean/trim input smoothing rate, 1/s. */
  inputResponse: number;
  /** Paddle input smoothing rate, 1/s (literal 11 in PEEL). */
  paddleResponse: number;
  /** Paddle effort smoothing rate, 1/s (literal 6 in PEEL). */
  effortResponse: number;
  /** Pop-up duration, s. Unused while stand is fixed at 0. */
  popTime: number;

  // --- "Paddling" ---
  /** Peak paddle power, W. */
  paddlePower: number;
  /** Maximum thrust per immersed hand, N. */
  paddleForce: number;
  strokeRate: number;
  /** Asymmetric thrust from lean while paddling, 0..1. */
  paddleSteer: number;
  /** 0 = unlimited endurance. */
  fatigue: number;
  /** Water-relative speed below which the power limit does not bite, m/s. */
  paddleMinSpeed: number;
  /** Hand path (paddleHandLocal, line 1361), rider-size units. */
  hand: {
    /** Resting hand: [x, y, |z|]. */
    rest: Vec3;
    /** Stroke x = reach[0] + reach[1] * cos(phase). */
    reach: [number, number];
    /** Stroke y = lift[0] - lift[1] * sin(phase). */
    lift: [number, number];
    /** Stroke |z| = width[0] + width[1] * (1 - sin(phase)). */
    width: [number, number];
  };

  // --- body ---
  bodyDrag: number;
  /** Drag coefficient of a body sphere (on r^2). */
  bodyDragCoefficient: number;
  bodySpheres: BodySphere[];
  /** Head point [x, y] prone and standing, rider-size units from the deck reference. */
  headProne: [number, number];
  headStanding: [number, number];
  /** Height of the combined centre of mass above the deck, m at riderSize 1. */
  comHeight: number;
  /**
   * Principal inertia [roll, yaw, pitch] of the reference assembly (78 kg rider
   * on the 2.18 m, 4 kg board), kg m^2. The rider's share is rescaled by
   * riderMass and riderSize^2, the board's by its own mass and dimensions.
   */
  inertia: Vec3;
  /** Multiplies inertia when prone, per axis [roll, yaw, pitch]. */
  proneInertiaFactor: Vec3;

  // --- authority ---
  prone: StanceAuthority;
  standing: StanceAuthority;
  /** Resting fore/aft offset of the load point, m at riderSize 1. */
  loadRest: number;
  /** Clamp on the roll balance torque, N m. */
  rollTorqueLimit: number;
  /** Clamp on the pitch balance torque, N m. */
  pitchTorqueLimit: number;

  // --- wipeout and recovery (lines 1645-1681) ---
  /** Head counts as under water when its signed distance is below -this, m. */
  headSubmergeDepth: number;
  /** Seconds of continuous head submersion that end the ride. */
  headSubmergeTime: number;
  /** Seconds of standing loss of balance that end the ride (cannot trigger prone). */
  balanceLossTime: number;
  /** Seconds an inverted, wet board must tumble before held paddle starts a recovery. */
  tumbleTime: number;
  /** Seconds the remount conditions must hold. */
  recoveryStableTime: number;
  /** Seconds after a recovery during which no wipeout is declared. */
  recoveryGrace: number;
  /** Cap on the righting torque, N m. */
  rightingTorque: number;
  /** Righting torque per radian, N m. */
  rightingGain: number;
  /** Righting damping, N m s. */
  rightingDamping: number;
  /** Swim lift while submerged and recovering, as a fraction of weight. */
  swimLift: number;
}

export function defaultBoardConfig(): BoardConfig {
  return {
    boardLength: 2.18,
    boardWidth: 0.56,
    boardThickness: 0.082,
    boardMass: 4,
    rocker: 1,
    noseRound: 0,
    displacement: 1,
    shape: null,
    hullStations: 7,
    hullStationRange: [-0.86, 0.94],
    hullPatchSpread: 0.72,
    hullPatchLength: 0.292,
    hullVolumeDepth: 0.047,
    hullFullImmersion: 0.065,
    hullPressureLimit: 1900,
    hullLiftSlope: 1.52,
    railStations: [-0.66, -0.29, 0.12, 0.48, 0.78],
    railArea: 0.009,
    railInset: 0.94,
    grip: 1,
    railLift: 1,
    railCamber: 1,
    finSetup: 'thruster',
    fins: null,
    finArea: 1,
    finPosition: 0,
    finToe: 1.7,
    finCant: 5.7,
    sponginess: 0.5,
    planing: 1,
    slam: 1,
    waterDamping: 1,
    hullDrag: 1,
    density: 1025,
    airDrag: 0.022,
    angularDrag: 1.7,
  };
}

export function defaultRiderConfig(): RiderConfig {
  return {
    riderSize: 1,
    riderMass: 78,
    weightTravel: 1,
    railTravel: 1,
    maxBank: 34,
    rollBalance: 1,
    pitchBalance: 1,
    balanceDamping: 1,
    inputResponse: 8,
    paddleResponse: 11,
    effortResponse: 6,
    popTime: 0.62,
    paddlePower: 900,
    paddleForce: 420,
    strokeRate: 1.12,
    paddleSteer: 0.72,
    fatigue: 0,
    paddleMinSpeed: 1.4,
    hand: { rest: [-0.06, 0.06, 0.31], reach: [0.29, 0.57], lift: [0.10, 0.29], width: [0.36, 0.07] },
    bodyDrag: 1,
    bodyDragCoefficient: 0.82,
    bodySpheres: [
      { x: 0.21, yProne: 0.115, yStanding: 0.85, z: 0, r: 0.18, V: 0.033 },
      { x: -0.28, yProne: 0.105, yStanding: 0.62, z: 0, r: 0.17, V: 0.023 },
      { x: -0.66, yProne: 0.055, yStanding: 0.33, z: -0.11, r: 0.105, V: 0.010 },
      { x: -0.66, yProne: 0.055, yStanding: 0.33, z: 0.11, r: 0.105, V: 0.010 },
    ],
    headProne: [0.72, 0.34],
    headStanding: [0.04, 1.36],
    comHeight: 0.20,
    inertia: [10, 23, 29],
    proneInertiaFactor: [0.65, 1.12, 1.12],
    prone: {
      rollTarget: 0.14, loadLateral: 0.085, loadFore: 0.10, trimNeutral: 0.085, trimRange: 0.075,
      rollGain: 260, rollDamping: 50, pitchGain: 390, pitchDamping: 65,
    },
    standing: {
      rollTarget: 0.55, loadLateral: 0.18, loadFore: 0.30, trimNeutral: 0.060, trimRange: 0.12,
      rollGain: 1450, rollDamping: 175, pitchGain: 970, pitchDamping: 112,
    },
    loadRest: -0.035,
    rollTorqueLimit: 650,
    pitchTorqueLimit: 430,
    headSubmergeDepth: 0.14,
    headSubmergeTime: 0.42,
    balanceLossTime: 0.55,
    tumbleTime: 0.075,
    recoveryStableTime: 0.20,
    recoveryGrace: 0.75,
    rightingTorque: 520,
    rightingGain: 180,
    rightingDamping: 64,
    swimLift: 0.62,
  };
}

/** The numeric PEEL parameter keys read by the board solver, for checking defaults against the live page. */
export const PEEL_BOARD_KEYS = [
  'boardLength', 'boardWidth', 'boardThickness', 'boardMass', 'rocker', 'noseRound', 'displacement',
  'grip', 'railLift', 'railCamber', 'finArea', 'finPosition', 'finToe', 'finCant',
  'sponginess', 'planing', 'slam', 'waterDamping', 'hullDrag', 'density',
] as const satisfies readonly (keyof BoardConfig)[];
export const PEEL_RIDER_KEYS = [
  'riderSize', 'riderMass', 'weightTravel', 'railTravel', 'maxBank', 'rollBalance', 'pitchBalance',
  'balanceDamping', 'inputResponse', 'popTime', 'paddlePower', 'paddleForce', 'strokeRate', 'paddleSteer',
  'fatigue', 'bodyDrag',
] as const satisfies readonly (keyof RiderConfig)[];
