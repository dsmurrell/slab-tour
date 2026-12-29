// A heat (or a free surf) played live in one shared lineup: the surf session, the contest rules and the judges, on one clock.
// Everything a multiplayer host needs to run is in here; a guest only needs the feed.
import { Session, DT, type RideSummary, type SessionOptions, type Surfer } from '../peel/session';
import type { Intent } from '../peel/pilot';
import type { WaveField } from '../peel/wave';
import { HeatRules, type HeatFormat, type Signal, type Call } from './heatRules';
import { judge, emptyFacts, liveScore, moveWorth, type RideFacts, type Scorecard, type JudgedMove } from './judging';
import type { TrickEvent } from '../peel/tricks';
import type { MoveId } from './moves';

export interface HeatRider { id: string; name: string; /** Vest colour. */ vest: number; human: boolean }
export const VESTS = [0xe5352b, 0xf4f4f0, 0xf2c230, 0x2f6fde] as const, VEST_NAMES = ['Red', 'White', 'Yellow', 'Blue'] as const;
export interface LiveOpts { field: WaveField; riders: HeatRider[]; /** null = free surf: no clock, no rules, every wave is judged for fun. */ format: HeatFormat | null; session?: Partial<SessionOptions>; seed: number; /** Session tick to begin at (the waves are a function of time, so this chooses the sea the heat opens on). */ startTick?: number; /** Seconds before the start horn that the riders get to settle (or paddle out). */ lead?: number }
export type Feed =
  | { kind: 'horn'; signal: Signal; t: number }
  | { kind: 'score'; rider: string; card: Scorecard; ride: RideSummary; facts: RideFacts; void?: string; total: number; place: number; t: number }
  | { kind: 'call'; call: Call; t: number }
  | { kind: 'priority'; order: string[][]; t: number }
  | { kind: 'catch'; rider: string; t: number } | { kind: 'move'; rider: string; move: MoveId; points: number; landed: boolean; quality: number; t: number } | { kind: 'wipeout'; rider: string; why: string; t: number } | { kind: 'miss'; rider: string; lost: boolean; t: number } | { kind: 'over'; t: number };
/** Supplies what the trick watcher saw on a ride. Until one is plugged in, rides are judged on speed, flow and barrel time alone. */
export type FactSource = (s: Surfer, ride: RideSummary, heat: HeatLike) => Partial<RideFacts>;

/** What a rider's own machine reports about them to whoever runs the heat. */
export type Report = { kind: 'catch'; wave: number; inside: number } | { kind: 'end'; ride: RideSummary; facts: RideFacts } | { kind: 'miss'; wave: number } | { kind: 'lineup' } | { kind: 'wipeout'; why: string };
/** The facts of a ride as far as this machine can tell them; `best` is the biggest wave seen so far. */
export function rideFacts(field: WaveField, s: Surfer, ride: RideSummary, best: number, source: FactSource | null, heat: HeatLike): RideFacts {
  const w = field.waves(ride.start).find(x => x.id === ride.wave), gain = w?.gain ?? 1;
  const base: RideFacts = { ...emptyFacts(), time: ride.time, pace: ride.time > 0.5 ? ride.distance / ride.time / Math.max(0.5, field.waveSpeed()) + 0.6 : 0, barrel: ride.barrel, depth: Math.min(1, ride.barrel / 3), exit: ride.barrel > 0.3 && !ride.wiped, pocket: 0.4, wiped: ride.wiped, size: gain, best: Math.max(best, gain) };
  const L = field.scale, moves = s.tricks.map(e => judged(e, L)), tube = s.watch.facts, near = s.tricks.filter(e => e.move !== 'tube'); if (moves.length || tube.rideTime > 0) { base.moves = moves; if (tube.barrelTime > 0) base.depth = Math.min(1, tube.barrelDepth / (5 * L)); if (near.length) base.pocket = Math.min(1, 0.3 + 0.7 * near.reduce((a, e) => a + critical(e, L), 0) / near.length); }
  return { ...base, ...(source?.(s, ride, heat) ?? {}) };
}
/** How steep and close to the curl a move was done, 0..1. */
const critical = (e: TrickEvent, L: number) => { const d = e.section.distance; return Math.max(0, Math.min(1, 0.55 * e.section.curl * 2 + 0.45 * (Number.isFinite(d) ? 1 - Math.max(0, d) / (14 * L) : 0))); };
export const judged = (e: TrickEvent, L: number): JudgedMove => ({ id: e.move, quality: e.quality, landed: e.landed, critical: critical(e, L), t: e.t });
/** What a move would be worth on its own, for the call-out as it lands. */
export const moveValue = (e: TrickEvent, L: number, nth = 0) => moveWorth(judged(e, L), nth);
/** May `id` take `wave` without risking a call? `outranks(a, b)`: a has right of way over b now. `rides`: who is already up, as the rules recorded it. */
export function waveClear(session: Session, outranks: (a: string, b: string) => boolean, rides: { id: string; wave: number; beat: string[]; lost: string[] }[], id: string, wave: number) {
  const me = session.surfer(id), side = session.opt.side, deep = (s: Surfer) => -side * s.board.p[0];
  for (const r of rides) if (r.id !== id && r.wave === wave && !r.lost.includes(id)) return false; // someone is up on it, and did not take off under this rider's priority
  for (const s of session.surfers) { if (s.id === id || s.ride?.wave === wave) continue; if (!(s.committed === wave || (s.phase === 'lineup' && s.intent.go && s.next?.id === wave))) continue;
    if (outranks(s.id, id)) return false; if (outranks(id, s.id)) continue; // no priority between them: whoever sits deeper
    if (deep(s) > deep(me) + 0.5 || (Math.abs(deep(s) - deep(me)) <= 0.5 && s.slot < me.slot)) return false; }
  return true;
}
export function moveFeed(S: Session, rider: string, e: TrickEvent, t: number): Feed { const nth = S.surfer(rider).tricks.filter(x => x.move === e.move).length - 1; return { kind: 'move', rider, move: e.move, points: moveValue(e, S.L, Math.max(0, nth)), landed: e.landed, quality: e.quality, t }; }
/** What the HUD and the bots need from a heat, whether this machine is running it or following a host. */
export interface HeatLike {
  readonly session: Session; readonly riders: HeatRider[]; /** null in a free surf. */ readonly format: HeatFormat | null; readonly clock: number; readonly left: number; readonly signal: Signal; readonly over: boolean;
  rider(id: string): HeatRider; live(id: string): number; standings(): { id: string; total: number; best: number[]; place: number }[];
  /** 1 = first priority, 0 = none. */ rank(id: string): number; wavesLeft(id: string): number; /** Sent in after a second interference. */ isOut(id: string): boolean; /** Score needed on one wave to win; 0 leading, null if one wave cannot do it. */ needs(id: string): number | null; clear(id: string, wave: number): boolean; /** Has dropped in and must get off the wave now to avoid the call. */ warned(id: string): boolean; /** Every wave the rider has had scored, in order. */ sheet(id: string): { score: number; void?: string }[];
}
/** A heat the game shell can run: advance it, read its feed. A guest's copy also says which tick the host has reached. */
export interface RunHeat extends HeatLike { step(mine?: Record<string, Intent>): void; drain(): Feed[]; /** The session tick to be at now, when following a host. */ pace?(nowMs: number): number | null; /** Why the heat ended early, if it did. */ broken?: string }
export class LiveHeat implements RunHeat {
  /** Called with every batch of feed items as the shell reads them, and after every tick: a host sends them on. */ tap: ((f: Feed[]) => void) | null = null; afterStep: (() => void) | null = null;
  readonly session: Session; readonly rules: HeatRules | null; readonly riders: HeatRider[]; readonly cards = new Map<string, { card: Scorecard; ride: RideSummary; void?: string }[]>(); feed: Feed[] = [];
  private drivers = new Map<string, (s: Surfer, heat: LiveHeat) => Intent>(); private intents: Record<string, Intent> = {}; private startTick: number; private last: Signal = 'before'; over = false; private overAt = Infinity; private orderKey = ''; facts: FactSource | null = null; private bestGain = 1;
  constructor(readonly opt: LiveOpts) {
    const ski = (opt.session?.returnMode ?? 'ski') === 'ski', lead = opt.lead ?? (opt.format ? (ski ? 8 : 45) : 0);
    this.session = new Session(opt.field, opt.riders.map(r => r.id), { ...opt.session, startOut: opt.session?.startOut ?? !ski }, opt.startTick ?? 0); this.riders = opt.riders; this.rules = opt.format ? new HeatRules(opt.riders.map(r => r.id), opt.format) : null;
    this.startTick = this.session.tick + Math.round(lead / DT); for (const r of opt.riders) this.cards.set(r.id, []);
  }
  /** Heat clock, seconds: negative before the start horn. In a free surf, seconds in the water. */
  get clock() { return (this.session.tick - this.startTick) * DT; }
  get left() { return this.rules ? Math.max(0, this.rules.fmt.length - this.clock) : Infinity; }
  get signal(): Signal { return this.rules ? this.rules.signal(this.clock) : 'green'; }
  get format() { return this.rules?.fmt ?? null; }
  sheet(id: string) { return this.cards.get(id)!.map(c => ({ score: c.card.score, void: c.void })); }
  /** Priority order, best first, as groups of equals. */ order() { return this.rules?.order() ?? []; }
  rider(id: string) { return this.riders.find(r => r.id === id)!; }
  warned(id: string) { return this.rules?.warned(id) ?? false; }
  rank(id: string) { return this.rules?.rank(id) ?? 0; } wavesLeft(id: string) { return this.rules?.wavesLeft(id) ?? 99; } isOut(id: string) { return this.rules?.sheets.get(id)!.out ?? false; } needs(id: string) { return this.rules ? this.rules.needs(id, 1) : 0; }
  /** A bot (or a remote player) supplies this rider's controls. */
  drive(id: string, fn: (s: Surfer, heat: LiveHeat) => Intent) { this.drivers.set(id, fn); }
  /** True when `id` may take the wave now without risking a call: nobody with right of way is on it or paddling for it. */
  clear(id: string, wave: number) { const R = this.rules; return !R || waveClear(this.session, (a, b) => R.outranks(a, b), R.rides(), id, wave); }
  private factsOf(s: Surfer, ride: RideSummary): RideFacts { const f = rideFacts(this.opt.field, s, ride, this.bestGain, this.facts, this); this.bestGain = f.best; return f; }
  /** Running estimate of the wave being ridden, for the HUD. */
  live(id: string) { const s = this.session.surfer(id); return s.ride ? liveScore(this.factsOf(s, s.ride)) : 0; }
  total(id: string) { return this.rules ? this.rules.total(id) : Math.max(0, ...this.cards.get(id)!.map(c => c.card.score)); }
  standings() { if (this.rules) return this.rules.standings().map(r => ({ id: r.id, total: r.total, best: r.best, place: r.place })); return this.riders.map(r => ({ id: r.id, total: this.total(r.id), best: [this.total(r.id)], place: 1 })); }
  /** Advance one tick. `mine` holds the controls of the riders driven from outside (the local player, remote players). */
  step(mine: Record<string, Intent> = {}) {
    if (this.over) return; const S = this.session, R = this.rules; for (const s of S.surfers) { const d = this.drivers.get(s.id); this.intents[s.id] = mine[s.id] ?? (d ? d(s, this) : s.intent); }
    S.step(this.intents); const t = this.clock;
    if (R) { const sig = R.signal(t); if (sig !== this.last) { this.last = sig; this.feed.push({ kind: 'horn', signal: sig, t }); if (sig === 'red') this.overAt = t + 45; } if (R.shouldRestart(t)) { this.startTick = S.tick; this.feed.push({ kind: 'horn', signal: 'green', t: 0 }); } }
    for (const e of S.drain()) {
      if (e.kind === 'catch') this.report(e.rider, { kind: 'catch', wave: e.wave, inside: -(S.surfer(e.rider).board.ride.sectionDistance || 0) });
      else if (e.kind === 'end') this.report(e.ride.rider, { kind: 'end', ride: e.ride, facts: this.factsOf(S.surfer(e.ride.rider), e.ride) });
      else if (e.kind === 'trick') this.feed.push(moveFeed(S, e.rider, e.e, t)); else if (e.kind === 'miss') this.report(e.rider, { kind: 'miss', wave: e.wave }); else if (e.kind === 'lineup') this.report(e.rider, { kind: 'lineup' }); else if (e.kind === 'wipeout') this.report(e.rider, { kind: 'wipeout', why: e.why });
    }
    if (R) { for (const call of R.review(t)) this.feed.push({ kind: 'call', call, t }); const o = JSON.stringify(R.order()); if (o !== this.orderKey) { this.orderKey = o; this.feed.push({ kind: 'priority', order: R.order(), t }); }
      // after the horn: anyone already on a wave may finish it; then the heat is over
      if (this.last === 'red' && (t > this.overAt || !S.surfers.some(s => s.phase === 'riding'))) { this.over = true; this.feed.push({ kind: 'over', t }); } }
    this.afterStep?.();
  }
  /** Something a rider did, from the local session or from that rider's own machine. The rules and the judges take it from here. */
  report(id: string, e: Report) {
    const S = this.session, R = this.rules, t = this.clock, s = S.surfer(id); if (!s || this.over) return;
    if (e.kind === 'catch') { R?.takeoff(id, e.wave, t, S.opt.side, e.inside); this.feed.push({ kind: 'catch', rider: id, t }); }
    else if (e.kind === 'end') {
      if (e.ride.why === 'Pulled off' && e.ride.time < 3) { R?.abandon(id); return; }
      const w = this.opt.field.waves(e.ride.start).find(x => x.id === e.ride.wave), gain = w?.gain ?? 1; this.bestGain = Math.max(this.bestGain, gain); const facts = { ...e.facts, size: gain, best: this.bestGain };
      const card = judge(facts, (this.opt.seed ^ Math.imul(e.ride.wave + 1, 2654435761) ^ (s.slot * 7919)) >>> 0); let why: string | undefined;
      if (R) { const b = R.finish(id, t, card.score); if (!b) return; if (b.void) { why = b.void; card.score = 0; } }
      this.cards.get(id)!.push({ card, ride: e.ride, void: why }); const st = this.standings().find(r => r.id === id)!; this.feed.push({ kind: 'score', rider: id, card, ride: e.ride, facts, void: why, total: st.total, place: st.place, t });
    } else if (e.kind === 'miss') this.feed.push({ kind: 'miss', rider: id, lost: R?.missed(id, e.wave) ?? false, t });
    else if (e.kind === 'lineup') R?.returned(id); else this.feed.push({ kind: 'wipeout', rider: id, why: e.why, t });
  }
  /** The heat clock's zero, as a session tick: guests follow it. */
  get zeroTick() { return this.startTick; }
  drain() { const f = this.feed; this.feed = []; if (f.length) this.tap?.(f); return f; }
}
