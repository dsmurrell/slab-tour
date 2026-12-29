// Board + rider rigid body, ported from PEEL (CC0), build "12.10-start-map".
// Source line references are to peel.js: geometry 1067-1084, resetBoard 1334-1360,
// helpers 1361-1428, stepBoard 1429-1683, stance probes 1290-1328. Formulas,
// constants and the order of floating-point operations are kept as in the source
// so a trajectory can be compared number for number with PEEL in a browser.
//
// One rigid body at the combined centre of mass. Body axes: x = nose (F),
// y = deck normal (N), z = right (R). World: X down the line, Y up, Z shoreward.
// Semi-implicit Euler at a fixed step. Every water force is applied at a point
// and its torque is taken about the rider's LOAD POINT, not the centre of mass.
//
// Differences from PEEL, all deliberate:
//  - No module state: a Board owns its config, geometry and state. The wave is a
//    WaveField passed to each call; time comes from an integer tick.
//  - Not ported: popUp, RIDER ACTIONS / AIR RESPONSE (pump, carve, air joint,
//    heave coordinate), the articulated rider, wildlife, shark. `stand` stays 0
//    (prone); the `upright` blends remain in every formula. With stand = 0 and
//    no maneuver PEEL runs exactly the branches ported here.
//  - Literals that describe the craft or the rider live in BoardConfig /
//    RiderConfig (defaults = PEEL's numbers). Fins may be absent.
//
// Tick convention. PEEL's advance() does `time += H; stepBoard(); steps++`, so
// the step that moves the board from tick n-1 to tick n samples the water at
// t = n / 180 and sees steps = n - 1. Here: `step(dt, input, field, n)`.
// The global surface re-searches PEEL gates on steps % 12 and steps % 9 use n - 1.

import { G } from './config';
import { defaultBoardConfig, defaultRiderConfig } from './boardConfig';
import type { BoardConfig, FinSpec, RiderConfig } from './boardConfig';
import { PI, TAU, add, clamp, cross, dot, length, mix, mul, project, qaxis, qbasis, qinv, qmul, qrot, smooth, sub, unit } from './vec';
import type { Quat, Vec3 } from './vec';
import type { ClosestSample, Sample, WaveField } from './wave';

export type BoardStatus = 'ready' | 'active' | 'wipeout' | 'recovering' | 'numerical safety';
export type BoardMode = 'prone' | 'standing' | 'swimming' | 'righting board';

export interface BoardInput {
  /** -1..1. Positive loads the right rail (body +z). */
  lean: number;
  /** -1..1. Positive moves weight to the nose. */
  trim: number;
  /** 0..1. Paddle effort; also requests recovery after a capsize. */
  paddle: number;
}

/** Where to put the board. All fields optional except x. */
export interface Placement {
  /** World x, m. */
  x: number;
  /** z offset from the local break line (negative = offshore). PEEL's lineup: -26. Ignored when worldZ is given. */
  z?: number;
  /** Absolute world z, m. */
  worldZ?: number;
  /** Heading from shoreward toward down-the-line, degrees. PEEL's lineup: 8. */
  angle?: number;
  /** Initial speed relative to the water, m/s. */
  speed?: number;
}
/** PEEL's LINEUP_DEFAULTS (line 1095). */
export const LINEUP: Readonly<Required<Omit<Placement, 'worldZ'>>> = Object.freeze({ x: 18, z: -26, angle: 8, speed: 0 });

export interface HullPatch {
  local: Vec3;
  normal: Vec3;
  area: number;
  /** x normalised to the 2.18 m reference length. */
  x: number;
  side: -1 | 0 | 1;
}
export interface RailPanel {
  local: Vec3;
  /** Unit chord direction in board axes. */
  chord: Vec3;
  /** Station at the reference length (PEEL's `nx`). */
  nx: number;
  side: -1 | 1;
}
export interface Loads { lift: number; buoyancy: number; drag: number; fin: number; rail: number; paddle: number }
/** In-water evidence at the integrated pose (stanceWaterEvidence, line 1316). */
export interface WaterEvidence {
  waterContact: boolean;
  bodyContact: boolean;
  bodyImmersion: number;
  deckDistance: number;
  alignment: number;
  up: number;
}
export interface AppliedForce { p: Vec3; f: Vec3; kind: string }

/** Everything needed to resume a Board bit-identically (config and geometry excluded). */
export interface BoardSnapshot {
  active: boolean;
  p: Vec3; v: Vec3; q: Quat; omega: Vec3;
  surfaceQ: number;
  patchQ: number[];
  status: BoardStatus; mode: BoardMode; failure: string;
  stand: number; standTarget: number;
  controls: { lean: number; trim: number; paddle: number };
  stroke: number; effort: number; stamina: number;
  age: number; wet: number; air: number; bad: number; headWet: number;
  loadPoint: Vec3; footLoad: [number, number];
  recoveryStable: number; recoveryTime: number; recoveryGrace: number; recoveryAxis: Vec3;
  contact: boolean; dryTime: number; wetTime: number; tumbleWet: number;
  safety: WaterEvidence | null;
  surfaceNormal: Vec3;
  rideTime: number; caught: number; headingTotal: number; lastHeading: number;
  roll: number; trim: number; slip: number;
  waterSpeed: number; groundSpeed: number; paddleSpeed: number;
  contactDistance: number; hullImmersion: number; maxLoad: number;
  loads: Loads; acceleration: Vec3;
}

const RANGE: readonly [number, number] = [.03, 21.97];
// Reference assembly the inertia tensor was calibrated on (lines 1607-1609).
const REF_LENGTH = 2.18, REF_WIDTH = .56, REF_THICKNESS = .082, REF_BOARD_MASS = 4, REF_RIDER_MASS = 78;

/** Bounded lift and separated-flow drag of a foil at incidence beta (line 1401). */
export function foilCoefficients(beta: number): [number, number] {
  const cl = 1.22 * Math.sin(2 * beta) * (1 - .36 * smooth(.28, .82, Math.abs(beta)));
  const cd = .016 + .10 * cl * cl + 1.05 * Math.sin(beta) ** 2;
  return [cl, cd];
}
/** Buoyancy direction: along the surface normal when shallow, straight up when deep (line 1419). */
export function displacementForce(s: { n: Vec3; distance: number }, buoy: number): Vec3 {
  const normalPressure = mul(s.n, Math.max(0, s.n[1]) * buoy);
  const deep = smooth(.20, .65, Math.max(0, -s.distance));
  return add(mul(normalPressure, 1 - deep), [0, buoy * deep, 0]);
}
/** Exact submerged fraction of a sphere cut by a plane at signed distance `distance` from its centre (line 1424). */
export function volumeFraction(distance: number, radius: number): number {
  const h = clamp(radius - distance, 0, 2 * radius);
  return h * h * (3 * radius - h) / (4 * radius ** 3);
}

/** Per-step working values shared by the force groups. */
export interface StepContext {
  dt: number;
  t: number;
  field: WaveField;
  input: BoardInput;
  isActive: boolean;
  recovering: boolean;
  /** Nose, deck normal, right at the start of the step. */
  F: Vec3; N: Vec3; R: Vec3;
  upright: number;
  rear: number;
  M: number;
  /** Load point rotated to world axes. */
  lever: Vec3;
  /** Deck surface sample and board velocity relative to the water there. */
  s: ClosestSample;
  relative: Vec3;
  force: Vec3;
  torque: Vec3;
  wetTotal: number; normalLoad: number; dragTotal: number; finTotal: number; railTotal: number; buoyTotal: number;
  bodyWet: number; finWet: number; paddleForce: number;
  forces: AppliedForce[] | null;
}

export class Board {
  readonly boardConfig: BoardConfig;
  readonly riderConfig: RiderConfig;

  // --- geometry (rebuilt by rebuildEquipment) ---
  /** Height of the centre of mass above the deck, m. */
  com = .20;
  hull: HullPatch[] = [];
  rails: RailPanel[] = [];
  fins: FinSpec[] = [];
  /** Principal inertia [roll, yaw, pitch] before the prone/standing factor, kg m^2. */
  inertiaBase: Vec3 = [1, 1, 1];

  // --- state ---
  /** False until the first reset(); step() does nothing while false. */
  active = false;
  /** Centre of mass, world. */
  p: Vec3 = [0, 0, 0];
  v: Vec3 = [0, 0, 0];
  /** Orientation [x, y, z, w]. */
  q: Quat = [0, 0, 0, 1];
  /** Angular velocity, world axes. */
  omega: Vec3 = [0, 0, 0];
  /** Warm start for the deck's closest-point query. */
  surfaceQ = 5;
  /** Warm start per hull patch. */
  patchQ: number[] = [];
  status: BoardStatus = 'ready';
  mode: BoardMode = 'prone';
  failure = '';
  /** 0 prone .. 1 standing. Fixed at 0 in this port. */
  stand = 0;
  standTarget = 0;
  /** Smoothed inputs. */
  controls = { lean: 0, trim: 0, paddle: 0 };
  stroke = 0;
  effort = 0;
  stamina = 1;
  age = 0;
  /** Mean wetness of the hull patches, 0..1. */
  wet = 0;
  /** Seconds with wet < 0.02. */
  air = 0;
  bad = 0;
  /** Seconds of head submersion (decays at 2x). */
  headWet = 0;
  /** Rider's load point in board axes, relative to the centre of mass. */
  loadPoint: Vec3 = [0, 0, 0];
  footLoad: [number, number] = [.5, .5];
  recoveryStable = 0;
  recoveryTime = 0;
  recoveryGrace = 0;
  recoveryAxis: Vec3 = [1, 0, 0];
  /** Force-contact signal of the last step (hull, fin or body wet). */
  contact = false;
  dryTime = 0;
  wetTime = 0;
  /** Seconds inverted with confirmed water contact. */
  tumbleWet = 0;
  safety: WaterEvidence | null = null;
  /** Normal of the water under the deck at the last step. */
  surfaceNormal: Vec3 = [0, 1, 0];
  // --- diagnostics (never feed a force) ---
  rideTime = 0;
  caught = 0;
  headingTotal = 0;
  lastHeading = 0;
  /** Bank relative to the water surface, rad. */
  roll = 0;
  /** Nose-up angle relative to the water surface, rad. */
  trim = 0;
  /** Side-slip angle of the water-relative velocity, rad. */
  slip = 0;
  waterSpeed = 0;
  groundSpeed = 0;
  /** Water-relative speed along the nose, m/s. */
  paddleSpeed = 0;
  /** Signed distance of the deck reference from the water, m (negative = under). */
  contactDistance = 0;
  hullImmersion = 0;
  maxLoad = 0;
  loads: Loads = { lift: 0, buoyancy: 0, drag: 0, fin: 0, rail: 0, paddle: 0 };
  acceleration: Vec3 = [0, 0, 0];

  // --- not part of the simulation state ---
  /** Set true to fill `forces` each step (for debug drawing). */
  recordForces = false;
  forces: AppliedForce[] = [];
  /** Deck surface sample of the last step or reset. Not snapshotted. */
  lastSurface: Sample | null = null;

  constructor(board: Partial<BoardConfig> = {}, rider: Partial<RiderConfig> = {}) {
    this.boardConfig = { ...defaultBoardConfig(), ...board };
    this.riderConfig = { ...defaultRiderConfig(), ...rider };
    this.rebuildEquipment();
  }

  /** Change config values and rebuild geometry. State is kept; patch warm starts are resized. */
  configure(board: Partial<BoardConfig> = {}, rider: Partial<RiderConfig> = {}): void {
    Object.assign(this.boardConfig, board);
    Object.assign(this.riderConfig, rider);
    this.rebuildEquipment();
  }

  /** Rider + board, kg. */
  get mass(): number { return this.riderConfig.riderMass + this.boardConfig.boardMass; }
  /** Deck reference point under the rider, world. */
  get deck(): Vec3 { return add(this.p, mul(qrot(this.q, [0, 1, 0]), -this.com)); }
  /** Length scale of the board against the 2.18 m reference (equipmentScale, line 1073). */
  get equipmentScale(): number { return this.boardConfig.boardLength / REF_LENGTH; }

  // ---------------------------------------------------------------------
  // Shape (lines 1067-1070)
  // ---------------------------------------------------------------------
  protected normalizedX(x: number): number { return x * REF_LENGTH / this.boardConfig.boardLength; }
  /** Height of the bottom centreline at x, m. */
  rocker(x: number): number {
    const c = this.boardConfig;
    if (c.shape) return c.shape.rocker(x);
    const u = this.normalizedX(x);
    return c.rocker * (.020 + .055 * u * u + .11 * Math.pow(Math.max(0, u), 4));
  }
  rockerSlope(x: number): number {
    const c = this.boardConfig;
    if (c.shape) return c.shape.rockerSlope(x);
    const u = this.normalizedX(x);
    return c.rocker * (.11 * u + .44 * Math.pow(Math.max(0, u), 3)) * REF_LENGTH / c.boardLength;
  }
  /** Half-width of the outline at x, m. */
  halfWidth(x: number): number {
    const c = this.boardConfig;
    if (c.shape) return c.shape.halfWidth(x);
    const u = clamp((this.normalizedX(x) + 1.02) / 2.18, 0, 1), shape = Math.pow(Math.max(.00001, Math.sin(PI * u)), mix(.59, .30, c.noseRound));
    return .294 * (c.boardWidth / .56) * shape * (1 - mix(.08, .018, c.noseRound) * u);
  }
  /** A point given in rider-size units above the flat deck, moved onto the rockered deck (line 1074). */
  riderPoint(p: Vec3): Vec3 {
    const s = this.riderConfig.riderSize, x = p[0] * s;
    return [x, p[1] * s + this.rocker(x) - s * this.rocker(p[0]), p[2] * s];
  }

  /** Hull patches, rail panels, fins, inertia and centre-of-mass height from the config (line 1075). */
  rebuildEquipment(): void {
    const c = this.boardConfig, rc = this.riderConfig;
    const COM = this.com = rc.comHeight * rc.riderSize;
    const hull: HullPatch[] = [], fins: FinSpec[] = [], rails: RailPanel[] = [];
    const ls = this.equipmentScale, ts = c.boardThickness / REF_THICKNESS;
    const stations = Math.max(1, Math.round(c.hullStations));
    for (let i = 0; i < stations; i++) {
      const x = mix(c.hullStationRange[0], c.hullStationRange[1], stations > 1 ? i / (stations - 1) : .5) * ls, w = this.halfWidth(x);
      for (const side of [-1, 0, 1] as const) {
        const z = side * w * c.hullPatchSpread;
        hull.push({
          local: [x, this.rocker(x) - .031 * ts + .012 * ts * (z / w) ** 2 - COM, z],
          normal: unit([-this.rockerSlope(x), 1, -.024 * ts * z / (w * w)]),
          area: 2 * w * c.hullPatchLength * ls / 3, x: this.normalizedX(x), side,
        });
      }
    }
    for (const side of [-1, 1] as const) for (const nx of c.railStations) {
      const lx = nx * ls, w = this.halfWidth(lx);
      const dw = (this.halfWidth(lx + .015) - this.halfWidth(lx - .015)) / .03;
      rails.push({
        local: [lx, this.rocker(lx) - .014 * (c.boardThickness / REF_THICKNESS) - COM, side * w * c.railInset],
        chord: unit([1, this.rockerSlope(lx) * .45, side * dw * .45]), nx, side,
      });
    }
    if (c.fins) for (const f of c.fins) fins.push({ ...f, local: [...f.local] });
    else if (c.finSetup !== 'none') {
      const fx = (x: number) => x * ls + c.finPosition, ws = c.boardWidth / REF_WIDTH;
      if (c.finSetup === 'single') fins.push({ local: [fx(-.76), this.rocker(fx(-.76)) - .035 * ts - .12 - COM, 0], area: .034 * c.finArea, toe: 0, cant: 0, span: .235 });
      else if (c.finSetup === 'twin') for (const side of [-1, 1]) fins.push({ local: [fx(-.60), this.rocker(fx(-.60)) - .035 * ts - .085 - COM, side * .18 * ws], area: .021 * c.finArea, toe: side * c.finToe * PI / 180, cant: side * c.finCant * PI / 180, span: .185 });
      else {
        fins.push({ local: [fx(-.79), -.106 * ts - COM, 0], area: .014 * c.finArea, toe: 0, cant: 0, span: .17 });
        for (const side of [-1, 1]) fins.push({ local: [fx(-.49), -.092 * ts - COM, side * .18 * ws], area: .0105 * c.finArea, toe: side * c.finToe * PI / 180, cant: side * c.finCant * PI / 180, span: .15 });
      }
    }
    const shapeI = [c.boardWidth ** 2 + c.boardThickness ** 2, c.boardLength ** 2 + c.boardWidth ** 2, c.boardLength ** 2 + c.boardThickness ** 2];
    const baseI = [REF_WIDTH ** 2 + REF_THICKNESS ** 2, REF_LENGTH ** 2 + REF_WIDTH ** 2, REF_LENGTH ** 2 + REF_THICKNESS ** 2];
    this.inertiaBase = rc.inertia.map((v, i) => Math.max(1, (v - REF_BOARD_MASS * baseI[i] / 12) * (rc.riderMass / REF_RIDER_MASS) * rc.riderSize ** 2 + c.boardMass * shapeI[i] / 12)) as Vec3;
    this.hull = hull; this.rails = rails; this.fins = fins;
    if (this.patchQ.length !== hull.length) this.patchQ = hull.map(() => this.surfaceQ);
  }

  /** Principal inertia [roll, yaw, pitch] for a stance blend (line 1609). */
  inertia(upright: number): Vec3 {
    const k = this.riderConfig.proneInertiaFactor;
    return this.inertiaBase.map((v, i) => v * mix(k[i], 1, upright)) as Vec3;
  }

  // ---------------------------------------------------------------------
  // Placement (resetBoard, line 1334). Never changes time.
  // ---------------------------------------------------------------------
  /**
   * Put the board prone on the water at the placement, at rest relative to the
   * water (plus `speed` along its heading), and clear all ride state.
   * `tick` is the current tick (water is sampled at tick / 180 unless `time` is given).
   */
  reset(placement: Placement, field: WaveField, tick: number, time: number = tick / 180): void {
    const initial = { ...LINEUP, ...placement };
    const x = initial.x, COM = this.com;
    const z = initial.worldZ ?? field.breakLine(x, 1) + field.crest(x) + initial.z;
    const s = field.surfaceAbove(x, z, time), q = s.q;
    const U = unit(s.dq), T = unit(project(s.dx, U));
    // Heading is an angle from shoreward toward downline, in the local tangent plane.
    const a = initial.angle * PI / 180, forward = unit(add(mul(T, Math.sin(a)), mul(U, -Math.cos(a))));
    const right = unit(cross(forward, s.n)), normal = unit(cross(right, forward));
    this.q = qmul(qbasis(forward, normal, right), qaxis([0, 0, 1], .055));
    this.p = add(s.p, mul(normal, COM + -.085));
    // Paddling speed is relative to the moving WATER, not the stationary wave.
    this.v = add(field.fluid(s, time).velocity, mul(forward, initial.speed));
    this.omega = [0, 0, 0]; this.surfaceQ = q; this.status = 'active'; this.mode = 'prone';
    this.stand = this.standTarget = 0; this.age = 0; this.wet = 1; this.air = 0; this.bad = 0;
    this.controls = { lean: 0, trim: 0, paddle: 0 }; this.lastSurface = s; this.surfaceNormal = [...s.n];
    this.stroke = 0; this.effort = 0; this.stamina = 1;
    this.rideTime = 0; this.caught = 0; this.headingTotal = 0; this.lastHeading = Math.atan2(forward[2], forward[0]);
    this.recoveryStable = this.recoveryTime = this.recoveryGrace = 0; this.recoveryAxis = [1, 0, 0];
    this.headWet = 0; this.forces = []; this.maxLoad = 0; this.failure = '';
    this.waterSpeed = initial.speed; this.paddleSpeed = initial.speed;
    this.groundSpeed = length(this.v);
    this.roll = 0; this.trim = .055; this.slip = 0;
    this.loadPoint = [-.035, 0, 0]; this.contactDistance = -.085; this.hullImmersion = .116;
    this.loads = { lift: 0, buoyancy: 0, drag: 0, fin: 0, rail: 0, paddle: 0 }; this.acceleration = [0, 0, 0]; this.footLoad = [.5, .5];
    this.patchQ = this.hull.map(() => q);
    this.contact = false; this.dryTime = 0; this.wetTime = 0; this.tumbleWet = 0; this.safety = null;
    this.active = true;
  }

  // ---------------------------------------------------------------------
  // Recovery requests (lines 1374-1399)
  // ---------------------------------------------------------------------
  /** True when held paddle would start (or continue) a remount. */
  needsRecovery(): boolean {
    if (!this.active) return false;
    if (this.status === 'wipeout' || this.status === 'recovering') return true;
    if (this.standTarget > .5 || this.stand > .55) return false;
    if (!this.safety?.waterContact || this.tumbleWet < this.riderConfig.tumbleTime) return false;
    const N = qrot(this.q, [0, 1, 0]);
    return N[1] < -.15 || (this.surfaceNormal[1] > .25 && dot(N, this.surfaceNormal) < -.40);
  }
  protected beginRecovery(): boolean {
    if (!this.active || this.status === 'numerical safety' || !this.p.every(Number.isFinite)) return false;
    if (!this.safety || !this.safety.waterContact) return false;
    if (this.status === 'active' && (this.standTarget > .5 || this.stand > .55)) return false;
    if (this.status !== 'recovering') {
      this.status = 'recovering'; this.mode = 'righting board'; this.standTarget = 0;
      this.recoveryStable = 0; this.recoveryTime = 0; this.bad = 0; this.headWet = 0; this.caught = 0;
      // Deterministic roll direction also resolves the exactly-antiparallel case.
      this.recoveryAxis = unit(project(qrot(this.q, [1, 0, 0]), [0, 1, 0]));
      if (length(this.recoveryAxis) < .5) this.recoveryAxis = [1, 0, 0];
    }
    return true;
  }

  // ---------------------------------------------------------------------
  // The step (stepBoard, line 1429)
  // ---------------------------------------------------------------------
  /**
   * Advance one fixed step to tick `tick`. Water is sampled at `tick / 180`
   * (pass `time` only to reproduce a clock that was accumulated differently).
   */
  step(dt: number, input: BoardInput, field: WaveField, tick: number, time: number = tick / 180): void {
    if (!this.active) return;
    const steps = tick - 1; // PEEL's sim.steps during this step
    const M = this.mass;
    const F = qrot(this.q, [1, 0, 0]), N = qrot(this.q, [0, 1, 0]), R = qrot(this.q, [0, 0, 1]);
    // Recovery is dispatched AFTER this step's fresh water evidence, not here.
    const isActive = this.status === 'active', recovering = this.status === 'recovering';
    this.recoveryGrace = Math.max(0, (this.recoveryGrace || 0) - dt);
    if (recovering) { this.standTarget = 0; this.mode = 'righting board'; this.recoveryTime += dt; }
    this.smoothControls(dt, input, isActive);
    const upright = this.updateStance(dt, isActive), rear = Math.max(0, -this.controls.trim);
    this.updateLoadPoint(upright);

    const c: StepContext = {
      dt, t: time, field, input, isActive, recovering, F, N, R, upright, rear, M,
      lever: qrot(this.q, this.loadPoint),
      s: null as unknown as ClosestSample, relative: [0, 0, 0],
      force: [0, -M * G, 0], torque: [0, 0, 0],
      wetTotal: 0, normalLoad: 0, dragTotal: 0, finTotal: 0, railTotal: 0, buoyTotal: 0,
      bodyWet: 0, finWet: 0, paddleForce: 0,
      forces: this.recordForces ? [] : null,
    };
    this.querySurface(c, steps % 12 === 0);
    this.hullForces(c);
    this.railForces(c);
    this.finForces(c);
    this.bodyForces(c);
    this.paddleForces(c);
    this.extraForces(c);
    this.contact = c.wetTotal > .008 || c.finWet > .02 || c.bodyWet > .003;
    const airborne = !this.contact && isActive && this.stand > .55;
    this.dryTime = this.contact ? 0 : this.dryTime + dt; this.wetTime = this.contact ? this.wetTime + dt : 0;
    this.balanceTorques(c, airborne);
    this.recoveryAssist(c);
    this.airDrag(c);
    this.integrate(c);

    this.wet = c.wetTotal;
    this.loads = { lift: c.normalLoad, buoyancy: c.buoyTotal, drag: c.dragTotal, fin: c.finTotal, rail: c.railTotal, paddle: c.paddleForce };
    if (c.forces) this.forces = c.forces;
    this.age += dt; this.air = c.wetTotal < .02 ? this.air + dt : 0;
    this.maxLoad = Math.max(this.maxLoad, c.normalLoad / (M * G));
    this.rideDiagnostics(c);
    this.wipeoutAndRecovery(c, steps % 9 === 0);
    if (!this.p.every(Number.isFinite) || length(this.v) > 65) { this.status = 'numerical safety'; this.v = [0, 0, 0]; this.omega = [0, 0, 0]; }
  }

  /** Water velocity felt at a surface sample. A subclass may attenuate it (e.g. with depth). */
  protected waterVelocity(c: StepContext, sp: ClosestSample): Vec3 { return c.field.fluid(sp, c.t).velocity; }
  /** Hook for craft-specific forces, called after the paddle forces. Stock board: none. */
  protected extraForces(_c: StepContext): void { /* none */ }

  /** Accumulate a force acting at world offset r from the centre of mass. Torque is about the load point. */
  protected addForce(c: StepContext, f: Vec3, r: Vec3, kind?: string): void {
    c.force = add(c.force, f); c.torque = add(c.torque, cross(sub(r, c.lever), f));
    if (kind && c.forces) c.forces.push({ p: add(this.p, r), f, kind });
  }

  /** Input smoothing (lines 1437-1440). Inputs only pass while the rider is active. */
  protected smoothControls(dt: number, input: BoardInput, isActive: boolean): void {
    const rc = this.riderConfig, k = this.controls;
    const response = 1 - Math.exp(-dt * rc.inputResponse);
    k.lean = mix(k.lean, isActive ? clamp(input.lean || 0, -1, 1) : 0, response);
    k.trim = mix(k.trim, isActive ? clamp(input.trim || 0, -1, 1) : 0, response);
    k.paddle = mix(k.paddle, isActive ? clamp(input.paddle || 0, 0, 1) : 0, 1 - Math.exp(-dt * rc.paddleResponse));
  }

  /** Stance blend (lines 1442-1444). Returns `upright`, 0 prone .. 1 standing. */
  protected updateStance(dt: number, isActive: boolean): number {
    const rc = this.riderConfig;
    const ds = clamp(this.standTarget - this.stand, -dt / rc.popTime, dt / (rc.popTime + .10)); this.stand += ds;
    if (isActive && Math.abs(this.stand - this.standTarget) < 1e-5) this.mode = this.stand > .5 ? 'standing' : 'prone';
    return smooth(0, 1, this.stand);
  }

  /** Weight shift moves the load point, which changes every lever arm (lines 1445-1446). */
  protected updateLoadPoint(upright: number): void {
    const rc = this.riderConfig, k = this.controls;
    this.loadPoint = [
      (k.trim * mix(rc.prone.loadFore, rc.standing.loadFore, upright) * rc.weightTravel + rc.loadRest) * rc.riderSize, 0,
      k.lean * mix(rc.prone.loadLateral, rc.standing.loadLateral, upright) * rc.railTravel * rc.riderSize,
    ];
    this.footLoad = [clamp(.5 + k.trim * .41, 0, 1), clamp(.5 - k.trim * .41, 0, 1)];
  }

  /** Water under the deck reference and board velocity relative to it (lines 1455-1460). */
  protected querySurface(c: StepContext, global: boolean): void {
    const deck = add(this.p, mul(c.N, -this.com));
    const s = c.s = c.field.nearest(deck, this.surfaceQ, c.t, global);
    this.surfaceQ = s.q; this.lastSurface = s; this.surfaceNormal = [...s.n]; this.contactDistance = s.distance;
    this.hullImmersion = 0;
    c.relative = sub(this.v, this.waterVelocity(c, s));
    this.waterSpeed = length(c.relative); this.groundSpeed = length(this.v);
    this.paddleSpeed = dot(c.relative, c.F);
  }

  /**
   * Pressure integration over the rockered hull: buoyancy, planing lift, slam,
   * normal damping, skin friction and nose-entry form drag (lines 1463-1504).
   * Planing disappears when the hull is dry or deeply submerged; no suction.
   */
  protected hullForces(c: StepContext): void {
    const cfg = this.boardConfig, rho = cfg.density, hull = this.hull, s = c.s;
    for (let i = 0; i < hull.length; i++) {
      const patch = hull[i];
      const r = qrot(this.q, patch.local), p = add(this.p, r), n = qrot(this.q, patch.normal);
      const sp = c.field.closest(p, Math.abs(this.patchQ[i] - s.q) > 2 ? s.q : this.patchQ[i], c.t, RANGE, 2); this.patchQ[i] = sp.q;
      const softness = Math.pow(2, (cfg.sponginess - .5) * 3.2);
      const d = sp.distance / softness, align = dot(n, sp.n);
      // Soft contact shifts the pressure onset INTO the water, never out into air.
      const contactBias = Math.max(0, cfg.sponginess - .5) * .12;
      const wet = 1 - smooth(-.025, .026, sp.distance + contactBias);
      this.hullImmersion = Math.max(this.hullImmersion, Math.max(0, -sp.distance));
      const volume = patch.area * cfg.hullVolumeDepth * (cfg.boardThickness / REF_THICKNESS) * cfg.displacement * clamp(-d / cfg.hullFullImmersion, 0, 1);
      const buoy = rho * G * volume;
      this.addForce(c, displacementForce(sp, buoy), r); c.buoyTotal += buoy;
      if (wet < .0001) continue;
      c.wetTotal += wet / hull.length;
      const rel = sub(add(this.v, cross(this.omega, r)), this.waterVelocity(c, sp));
      const vn = dot(rel, n), vt = project(rel, n), speed = length(vt), fore = dot(rel, c.F);
      const near = 1 - smooth(.11, .36, -d), face = Math.max(0, align);
      const alpha = clamp(Math.atan2(-vn, Math.max(.35, Math.abs(fore))), -.65, .85);
      const cl = Math.max(0, cfg.hullLiftSlope * Math.sin(alpha) * Math.cos(alpha));
      const lift = .5 * rho * patch.area * speed * speed * cl * near * cfg.planing;
      const slam = rho * patch.area * .58 * cfg.slam * Math.max(0, -vn) ** 2;
      const damping = -105 * patch.area * vn * cfg.waterDamping / Math.sqrt(softness);
      // Optional unilateral, speed-dependent shallow-contact pressure. Exactly zero
      // at the 0.50 default and on a dry hull.
      const firm = Math.max(0, .5 - cfg.sponginess) * 2;
      const compliance = firm * 14000 * patch.area * Math.max(0, -sp.distance) * speed * speed / (speed * speed + 16) * near;
      const pressure = clamp((lift + slam + damping + compliance) * wet * face, 0, cfg.hullPressureLimit);
      const liftF = mul(n, pressure); this.addForce(c, liftF, r, 'hull'); c.normalLoad += Math.max(0, dot(liftF, sp.n));
      // Skin friction, with additional immersed cross-flow resistance.
      const dragMag = .5 * rho * patch.area * (.0045 + .026 * (1 - near)) * (1 - .20 * c.upright) * speed * speed * wet * cfg.hullDrag;
      if (speed > .001) this.addForce(c, mul(vt, -dragMag / speed), r, 'skin'); c.dragTotal += dragMag;
      // If the deck/nose penetrates the water, dynamic pressure resists entry.
      if (d < -.075) {
        const immersed = smooth(.07, .24, -d);
        // A banked aft hull is not a bluff nose impact; extra form drag grows forward.
        const entryCd = (.024 + .11 * smooth(.30, .86, patch.x)) * cfg.hullDrag;
        const bulk = mul(rel, -.5 * rho * patch.area * entryCd * immersed * length(rel));
        this.addForce(c, bulk, r, 'impact'); c.dragTotal += length(bulk);
      }
    }
  }

  /**
   * Curved rail panels (lines 1507-1522): a foil law on the in-plane flow, with
   * bank-dependent camber. This is the only lateral hold a finless board has.
   */
  protected railForces(c: StepContext): void {
    const cfg = this.boardConfig, rho = cfg.density, s = c.s, ls = this.equipmentScale;
    for (const rail of this.rails) {
      const r = qrot(this.q, rail.local), p = add(this.p, r);
      const sp = c.field.closest(p, s.q, c.t, RANGE, 2), wet = (1 - smooth(-.056, .015, sp.distance)) * (1 - smooth(.21, .42, -sp.distance));
      if (wet < .001) continue;
      const railF = qrot(this.q, rail.chord), railR = unit(cross(railF, c.N));
      const rel = project(sub(add(this.v, cross(this.omega, r)), this.waterVelocity(c, sp)), c.N), speed = length(rel);
      if (speed < .15) continue;
      const edgeBank = Math.abs(Math.asin(clamp(dot(c.R, sp.n), -1, 1)));
      const camber = rail.side * (.19 + .16 * rail.nx) * smooth(.10, .60, edgeBank) * cfg.railCamber;
      const beta = Math.atan2(dot(rel, railR), dot(rel, railF)) - camber;
      const [cl, cd] = foilCoefficients(beta), pressure = .5 * rho * speed * speed * cfg.railArea * ls * wet * cfg.grip * cfg.railLift;
      const liftDir = unit(project(railR, unit(rel))), lf = mul(liftDir, -pressure * cl), df = mul(rel, -pressure * (cd + .012) / speed);
      this.addForce(c, add(lf, df), r, 'rail'); c.railTotal += length(lf); c.dragTotal += length(df);
    }
  }

  /** Fins (lines 1523-1532): the same foil law on each fin's area. No fins, no force. */
  protected finForces(c: StepContext): void {
    const cfg = this.boardConfig, rho = cfg.density, s = c.s;
    for (const fin of this.fins) {
      const r = qrot(this.q, fin.local), p = add(this.p, r), sp = c.field.closest(p, s.q, c.t, RANGE, 2);
      const wet = 1 - smooth(-.12, .015, sp.distance); c.finWet = Math.max(c.finWet, wet); if (wet < .001) continue;
      const ff = qrot(this.q, [Math.cos(fin.toe), 0, Math.sin(fin.toe)]), span = qrot(this.q, [0, Math.cos(fin.cant), Math.sin(fin.cant)]), side = unit(cross(ff, span));
      const rel = project(sub(add(this.v, cross(this.omega, r)), this.waterVelocity(c, sp)), span), speed = length(rel); if (speed < .15) continue;
      const beta = Math.atan2(dot(rel, side), dot(rel, ff)), [cl, cd] = foilCoefficients(beta);
      const pressure = .5 * rho * speed * speed * fin.area * wet * cfg.grip;
      const lf = mul(unit(project(side, unit(rel))), -pressure * cl), df = mul(rel, -pressure * cd / speed);
      this.addForce(c, add(lf, df), r, 'fin'); c.finTotal += length(lf); c.dragTotal += length(df);
    }
  }

  /** The rider's body: buoyant spheres with quadratic drag (lines 1535-1548). */
  protected bodyForces(c: StepContext): void {
    const rc = this.riderConfig, rho = this.boardConfig.density, s = c.s, COM = this.com;
    for (const sphere of rc.bodySpheres) {
      const y = mix(sphere.yProne, sphere.yStanding, c.upright) - COM;
      const vp = this.riderPoint([sphere.x, y + COM, sphere.z]); vp[1] -= COM;
      const r = qrot(this.q, vp), p = add(this.p, r), sp = c.field.closest(p, s.q, c.t, RANGE, 2);
      const fraction = volumeFraction(sp.distance, sphere.r * rc.riderSize); c.bodyWet = Math.max(c.bodyWet, fraction);
      if (fraction < .0001) continue;
      const buoy = sphere.V * rho * G * fraction * rc.riderSize ** 3; this.addForce(c, displacementForce(sp, buoy), r); c.buoyTotal += buoy;
      const rel = sub(add(this.v, cross(this.omega, r)), this.waterVelocity(c, sp));
      const f = mul(rel, -.5 * rho * sphere.r * sphere.r * rc.bodyDragCoefficient * fraction * length(rel) * rc.riderSize ** 2 * rc.bodyDrag);
      this.addForce(c, f, r, 'body'); c.dragTotal += length(f);
    }
  }

  /** Hand position in rider-size units for a stroke phase (paddleHandLocal, line 1361). */
  paddleHandLocal(side: number, phase: number, effort: number): Vec3 {
    const h = this.riderConfig.hand;
    const sn = Math.sin(phase), stroke = [h.reach[0] + h.reach[1] * Math.cos(phase), h.lift[0] - h.lift[1] * sn, side * (h.width[0] + h.width[1] * (1 - sn))];
    const rest = [h.rest[0], h.rest[1], side * h.rest[2]];
    return rest.map((v, i) => mix(v, stroke[i], effort)) as Vec3;
  }

  /**
   * Paddling (lines 1551-1566): each immersed hand pulls with a finite force
   * that falls with water-relative speed (power limit). Never a velocity change.
   */
  protected paddleForces(c: StepContext): void {
    const rc = this.riderConfig, s = c.s, dt = c.dt, upright = c.upright;
    this.effort = mix(this.effort, this.controls.paddle * (1 - upright), 1 - Math.exp(-dt * rc.effortResponse));
    this.stamina = rc.fatigue === 0 ? 1 : clamp(this.stamina + dt * (this.effort > .3 ? -rc.fatigue : .10), .25, 1);
    this.stroke += dt * (.62 + 1.0 * this.effort) * TAU * rc.strokeRate;
    for (const side of [-1, 1]) {
      const ph = this.stroke + (side < 0 ? PI : 0), pull = Math.max(0, Math.sin(ph));
      const handLocal = this.riderPoint(this.paddleHandLocal(side, ph, this.effort)); handLocal[1] -= this.com;
      const r = qrot(this.q, handLocal);
      const hand = add(this.p, r), sp = c.field.closest(hand, s.q, c.t, RANGE, 2), wet = 1 - smooth(-.035, .07, sp.distance);
      const rel = sub(add(this.v, cross(this.omega, r)), this.waterVelocity(c, sp)), speed = Math.max(0, dot(rel, c.F));
      // Configurable peak power + hand-force cap, never a velocity increment.
      const available = Math.min(rc.paddleForce, rc.paddlePower / Math.max(rc.paddleMinSpeed, speed));
      const steer = 1 - side * this.controls.lean * rc.paddleSteer * (1 - upright);
      const mag = (c.recovering ? 0 : 1) * available * pull * this.effort * (1 - upright) * wet * steer * (.65 + .35 * this.stamina);
      if (mag > 0) { this.addForce(c, mul(unit(project(c.F, sp.n)), mag), r, 'paddle'); c.paddleForce += mag; }
    }
  }

  /**
   * Bounded roll and pitch balance while wet (lines 1573-1585). No yaw torque,
   * no translation force, no heading target.
   */
  protected balanceTorques(c: StepContext, airborne: boolean): void {
    const rc = this.riderConfig, s = c.s, F = c.F, N = c.N, R = c.R, upright = c.upright, P = rc.prone, S = rc.standing;
    const groundN = unit(project(s.n, F)); this.roll = Math.atan2(dot(cross(groundN, N), F), dot(groundN, N));
    this.trim = Math.asin(clamp(dot(F, s.n), -1, 1)); this.slip = Math.atan2(dot(c.relative, R), dot(c.relative, F));
    const support = smooth(.025, .20, c.wetTotal) * smooth(-.10, .25, dot(N, s.n));
    const targetRoll = this.controls.lean * mix(P.rollTarget, (S.rollTarget + .05 * c.rear) * (rc.maxBank / 34), upright);
    const targetTrim = mix(P.trimNeutral, S.trimNeutral, upright) - this.controls.trim * mix(P.trimRange, S.trimRange, upright);
    const rollT = clamp(mix(P.rollGain, S.rollGain, upright) * rc.rollBalance * (targetRoll - this.roll) - mix(P.rollDamping, S.rollDamping, upright) * rc.balanceDamping * dot(this.omega, F), -rc.rollTorqueLimit, rc.rollTorqueLimit) * support;
    const pitchT = clamp(mix(P.pitchGain, S.pitchGain, upright) * rc.pitchBalance * (targetTrim - this.trim) - mix(P.pitchDamping, S.pitchDamping, upright) * rc.balanceDamping * dot(this.omega, R), -rc.pitchTorqueLimit, rc.pitchTorqueLimit) * support;
    if (c.isActive) {
      c.torque = add(c.torque, add(mul(F, rollT), mul(R, pitchT)));
      if (!airborne) c.torque = add(c.torque, add(mul(F, -20 * (1 - support) * dot(this.omega, F)), mul(R, -18 * (1 - support) * dot(this.omega, R))));
    }
  }

  /**
   * Swim/remount assist, only while recovering with paddle held (lines 1589-1601):
   * a bounded righting torque and a finite swim lift while submerged. No pose,
   * position or velocity reset.
   */
  protected recoveryAssist(c: StepContext): void {
    const rc = this.riderConfig, s = c.s, N = c.N, M = c.M;
    if (!(c.recovering && (c.input.paddle || 0) > .05)) return;
    const effort = clamp(c.input.paddle, 0, 1), wetSupport = smooth(.04, .42, c.wetTotal + c.buoyTotal / (M * G));
    const targetUp: Vec3 = s.n[1] > .35 ? unit(add([0, .8, 0], mul(s.n, .2))) : [0, 1, 0];
    const alignment = clamp(dot(N, targetUp), -1, 1), angle = Math.acos(alignment);
    let axis = cross(N, targetUp);
    if (length(axis) < .002) axis = alignment < 0 ? this.recoveryAxis : [0, 0, 0]; else axis = unit(axis);
    const angular = project(this.omega, targetUp);
    const rightTorque = sub(mul(axis, Math.min(rc.rightingTorque, rc.rightingGain * angle)), mul(angular, rc.rightingDamping));
    c.torque = add(c.torque, mul(rightTorque, effort * wetSupport));
    // Swimming adds only a finite upward reaction while submerged, never air lift.
    const swim = M * G * rc.swimLift * smooth(.10, .65, -s.distance) * effort * wetSupport;
    if (swim > 0) this.addForce(c, [0, swim, 0], [0, 0, 0], 'recovery');
  }

  /** Air drag on the whole assembly and angular drag (line 1606). */
  protected airDrag(c: StepContext): void {
    const cfg = this.boardConfig;
    const airRelative = add(this.v, [0, 0, 0]);
    c.force = add(c.force, mul(airRelative, -cfg.airDrag * length(airRelative))); c.torque = add(c.torque, mul(this.omega, -cfg.angularDrag));
  }

  /** Euler's equations in body axes with the gyroscopic term, then semi-implicit Euler (lines 1614-1619). */
  protected integrate(c: StepContext): void {
    const dt = c.dt, I = this.inertia(c.upright);
    const wb = qrot(qinv(this.q), this.omega), tb = qrot(qinv(this.q), c.torque), gyro = cross(wb, wb.map((v, i) => v * I[i]) as Vec3);
    const accBody = tb.map((v, i) => (v - gyro[i]) / I[i]) as Vec3;
    this.omega = add(this.omega, mul(qrot(this.q, accBody), dt));
    this.acceleration = mul(c.force, 1 / c.M); this.v = add(this.v, mul(this.acceleration, dt)); this.p = add(this.p, mul(this.v, dt));
    const qdot = qmul([this.omega[0], this.omega[1], this.omega[2], 0], this.q); this.q = this.q.map((v, i) => v + qdot[i] * dt * .5) as Quat;
    const qn = Math.hypot(this.q[0], this.q[1], this.q[2], this.q[3]); this.q = this.q.map(v => v / qn) as Quat;
  }

  /** Heading integral and PEEL's (standing-only) glide timers (lines 1642-1647). Labels only. */
  protected rideDiagnostics(c: StepContext): void {
    const F = c.F, dt = c.dt;
    const heading = Math.atan2(F[2], F[0]); let delta = heading - this.lastHeading;
    while (delta > PI) delta -= TAU; while (delta < -PI) delta += TAU; this.headingTotal += delta; this.lastHeading = heading;
    const gliding = c.upright > .9 && this.paddleSpeed > 4 && c.normalLoad > c.M * G * .22 && this.air < .1;
    this.caught = clamp(this.caught + dt * (gliding ? 1 : -1.8), 0, 2);
    if (gliding) this.rideTime += dt;
  }

  /** World position of the rider's head at the current pose. */
  headPosition(upright = smooth(0, 1, this.stand)): Vec3 {
    const rc = this.riderConfig;
    const hp = this.riderPoint([mix(rc.headProne[0], rc.headStanding[0], upright), mix(rc.headProne[1], rc.headStanding[1], upright), 0]); hp[1] -= this.com;
    return add(this.p, qrot(this.q, hp));
  }

  /**
   * In-water evidence at the current (integrated) pose: the deck reference and
   * the body spheres against the whole folded cross-section, so the air pocket
   * under the lip counts as air (stanceWaterEvidence, line 1316). Read-only.
   */
  waterEvidence(field: WaveField, t: number, upright = smooth(0, 1, this.stand)): WaterEvidence {
    const rc = this.riderConfig, N = qrot(this.q, [0, 1, 0]), deck = field.waterProbe(add(this.p, mul(N, -this.com)), t);
    let bodyContact = false, bodyImmersion = 0;
    for (const sphere of rc.bodySpheres) {
      const p = this.riderPoint([sphere.x, mix(sphere.yProne, sphere.yStanding, upright), sphere.z]); p[1] -= this.com;
      const s = field.waterProbe(add(this.p, qrot(this.q, p)), t), fraction = volumeFraction(s.distance, sphere.r * rc.riderSize);
      bodyImmersion = Math.max(bodyImmersion, fraction); bodyContact = bodyContact || fraction > .003;
    }
    return { waterContact: deck.distance < .026 || bodyContact, bodyContact, bodyImmersion, deckDistance: deck.distance, alignment: dot(N, deck.n), up: N[1] };
  }

  /**
   * Wipeout tests at the integrated pose, recovery completion and the recovery
   * request (lines 1648-1681). Prone, the only way to wipe out is the head
   * staying under water for `headSubmergeTime`.
   */
  protected wipeoutAndRecovery(c: StepContext, globalHead: boolean): void {
    const rc = this.riderConfig, s = c.s, dt = c.dt, upright = c.upright, N = c.N, depth = rc.headSubmergeDepth;
    const head = this.headPosition(upright);
    const headS = c.field.nearest(head, s.q, c.t, globalHead);
    // A suspect local-plane result must agree with the whole folded surface.
    const headCandidate = headS.distance < -depth && (this.contact || headS.euclidean < .65 * rc.riderSize || head[1] < -depth);
    const headUnder = headCandidate && c.field.waterProbe(head, c.t).distance < -depth;
    this.headWet = headUnder ? this.headWet + dt : Math.max(0, this.headWet - dt * 2);
    const unstableCandidate = this.contact && upright > .55 && (dot(N, s.n) < -.35 || s.distance < -.48);
    const nowN = qrot(this.q, [0, 1, 0]), inverted = nowN[1] < -.15 || (s.n[1] > .25 && dot(nowN, s.n) < -.40);
    const needsEvidence = unstableCandidate || headCandidate || inverted || this.status === 'wipeout' || c.recovering;
    const evidence = needsEvidence ? this.waterEvidence(c.field, c.t, upright) : null; this.safety = evidence;
    const waterNow = !!evidence?.waterContact;
    const unstable = unstableCandidate && waterNow && (evidence!.alignment < -.35 || evidence!.deckDistance < -.48);
    this.tumbleWet = waterNow && inverted ? this.tumbleWet + dt : 0;
    this.bad = unstable ? this.bad + dt : Math.max(0, this.bad - dt);
    if (c.isActive && this.recoveryGrace === 0 && ((headUnder && this.headWet > rc.headSubmergeTime) || (unstable && this.bad > rc.balanceLossTime))) {
      this.status = 'wipeout'; this.mode = 'swimming'; this.standTarget = 0;
      this.failure = headUnder && this.headWet > rc.headSubmergeTime ? 'Submerged in moving water' : 'Lost support / balance';
    }
    if (c.recovering) {
      const nowUp = qrot(this.q, [0, 1, 0]);
      const remounted = nowUp[1] > .63 && this.stand < .08 && headS.distance > -.10 && s.distance > -.35 && length(this.omega) < 2.6;
      this.recoveryStable = remounted ? this.recoveryStable + dt : 0;
      if (this.recoveryStable > rc.recoveryStableTime) {
        this.status = 'active'; this.mode = 'prone'; this.bad = 0; this.headWet = 0; this.failure = '';
        this.recoveryGrace = rc.recoveryGrace; this.recoveryStable = 0; this.effort = 0;
      }
    }
    // Only a genuine in-water wipeout (or an already-prone capsize) starts a recovery.
    if ((c.input.paddle || 0) > .1 && waterNow && this.needsRecovery()) this.beginRecovery();
  }

  // ---------------------------------------------------------------------
  // Snapshot / restore
  // ---------------------------------------------------------------------
  /** A deep, JSON-safe copy of the full simulation state. */
  snapshot(): BoardSnapshot {
    return {
      active: this.active,
      p: [...this.p], v: [...this.v], q: [...this.q], omega: [...this.omega],
      surfaceQ: this.surfaceQ, patchQ: [...this.patchQ],
      status: this.status, mode: this.mode, failure: this.failure,
      stand: this.stand, standTarget: this.standTarget,
      controls: { ...this.controls },
      stroke: this.stroke, effort: this.effort, stamina: this.stamina,
      age: this.age, wet: this.wet, air: this.air, bad: this.bad, headWet: this.headWet,
      loadPoint: [...this.loadPoint], footLoad: [...this.footLoad],
      recoveryStable: this.recoveryStable, recoveryTime: this.recoveryTime, recoveryGrace: this.recoveryGrace, recoveryAxis: [...this.recoveryAxis],
      contact: this.contact, dryTime: this.dryTime, wetTime: this.wetTime, tumbleWet: this.tumbleWet,
      safety: this.safety ? { ...this.safety } : null,
      surfaceNormal: [...this.surfaceNormal],
      rideTime: this.rideTime, caught: this.caught, headingTotal: this.headingTotal, lastHeading: this.lastHeading,
      roll: this.roll, trim: this.trim, slip: this.slip,
      waterSpeed: this.waterSpeed, groundSpeed: this.groundSpeed, paddleSpeed: this.paddleSpeed,
      contactDistance: this.contactDistance, hullImmersion: this.hullImmersion, maxLoad: this.maxLoad,
      loads: { ...this.loads }, acceleration: [...this.acceleration],
    };
  }

  /** Load a snapshot taken from a Board with the same config. */
  restore(s: BoardSnapshot): void {
    if (s.patchQ.length !== this.hull.length) throw new RangeError('Snapshot was taken with a different hull patch layout.');
    this.active = s.active;
    this.p = [...s.p]; this.v = [...s.v]; this.q = [...s.q]; this.omega = [...s.omega];
    this.surfaceQ = s.surfaceQ; this.patchQ = [...s.patchQ];
    this.status = s.status; this.mode = s.mode; this.failure = s.failure;
    this.stand = s.stand; this.standTarget = s.standTarget;
    this.controls = { ...s.controls };
    this.stroke = s.stroke; this.effort = s.effort; this.stamina = s.stamina;
    this.age = s.age; this.wet = s.wet; this.air = s.air; this.bad = s.bad; this.headWet = s.headWet;
    this.loadPoint = [...s.loadPoint]; this.footLoad = [...s.footLoad];
    this.recoveryStable = s.recoveryStable; this.recoveryTime = s.recoveryTime; this.recoveryGrace = s.recoveryGrace; this.recoveryAxis = [...s.recoveryAxis];
    this.contact = s.contact; this.dryTime = s.dryTime; this.wetTime = s.wetTime; this.tumbleWet = s.tumbleWet;
    this.safety = s.safety ? { ...s.safety } : null;
    this.surfaceNormal = [...s.surfaceNormal];
    this.rideTime = s.rideTime; this.caught = s.caught; this.headingTotal = s.headingTotal; this.lastHeading = s.lastHeading;
    this.roll = s.roll; this.trim = s.trim; this.slip = s.slip;
    this.waterSpeed = s.waterSpeed; this.groundSpeed = s.groundSpeed; this.paddleSpeed = s.paddleSpeed;
    this.contactDistance = s.contactDistance; this.hullImmersion = s.hullImmersion; this.maxLoad = s.maxLoad;
    this.loads = { ...s.loads }; this.acceleration = [...s.acceleration];
    this.lastSurface = null; this.forces = [];
  }
}
