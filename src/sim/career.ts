// The career: money, gear, training, contests and saves. Pure logic, no storage and no DOM.
// Everything random comes from seeds in the save, so the same save and the same rides give the same season.
import { Rng, clamp, hashStr } from './math';
import { Wave } from './wave';
import { LEARNABLE, MOVES, START_MOVES, type MoveDef, type MoveId } from './moves';
import { SPOTS, type Spot } from './spots';
import type { Card, Ride, RiderStats } from './ride';
import { BOARDS, FINS, START_BOARD, STAT_KEYS, UPGRADES, boardById, clampStats, gearStats, noUpgrades, upgradeById, type BoardDef, type BoardId, type BoardUpgrades, type FinDef, type StatKey, type UpgradeDef, type UpgradeId } from './gear';
import { LOCALS, TOUR_RIVALS, byTally, ratingIn, rivalById, rivalHeat, round2, shortName, tally, type Rival, type Tally } from './rivals';

// ---------------------------------------------------------------- tuning tables
export const HEAT = {
  sets: 7, maxWaves: 4, /** Heat length on the scoreboard, seconds. */ seconds: 1200,
  /** Wave height varies by this much either side of the spot's usual size. */ sizeVar: 0.2,
  /** Heat clock used by one ridden wave. */ rideSeconds: 45,
};
export const MONEY = {
  start: 300,
  /** Paid for every heat, win or lose. */ appearance: 60,
  /** Prize money by finishing place (ties share a place). */ prize: { 1: 4000, 2: 2500, 3: 1600, 5: 1050, 7: 800, 9: 550, 13: 400 } as Record<number, number>,
  /** Later events pay a little more. */ prizePerEvent: 0.06,
  /** Qualifier, by place in the heat. */ qualifier: [400, 300, 150, 120],
  /** Sponsor pay after an event, by season rank. */ sponsor: [{ rank: 1, pay: 700 }, { rank: 4, pay: 450 }, { rank: 8, pay: 250 }, { rank: 12, pay: 100 }],
  /** Sponsor bonus for each contest wave at or above this score. */ photoScore: 8, photoPay: 50,
  /** End-of-season bonus for rank 1, 2, 3. */ season: [5000, 2500, 1200],
  /** Bill for the worst possible reef wipeout, and the most one heat or one session can cost. */ medical: 150, medicalCap: 200, medicalCapFree: 80,
};
/** Tour points by finishing place. */
export const POINTS: Record<number, number> = { 1: 1000, 2: 780, 3: 610, 5: 470, 7: 390, 9: 250, 13: 150 };
export const TRAIN = {
  max: 5, prices: [120, 220, 360, 550, 800], /** Added to the multiplier per level. */ step: 0.025,
  names: { speed: 'Fitness', turn: 'Edge control', pop: 'Leg drive', hold: 'Line holding', balance: 'Balance' } as Record<StatKey, string>,
  blurbs: { speed: 'Kick harder and trim faster.', turn: 'Turn quicker on the face.', pop: 'Launch higher off the lip.', hold: 'Stay in steep and hollow spots longer.', balance: 'Rotate faster and land rough airs more often.' } as Record<StatKey, string>,
};
/** Lesson price and clean landings needed, by move tier. */
export const LESSON: Record<number, { price: number; reps: number }> = { 2: { price: 200, reps: 2 }, 3: { price: 450, reps: 2 }, 4: { price: 900, reps: 3 }, 5: { price: 1500, reps: 3 } };
/** Moves to learn first. Every group needs one learned move from it. */
export const PREREQ: Partial<Record<MoveId, MoveId[][]>> = {
  invert: [['rollo', 'rspin']], airfwd: [['rollo', 'rspin']], airrev: [['airfwd']], ars: [['rollo'], ['airfwd']], backflip: [['invert', 'rollo']], drollo: [['rollo']], air720: [['airfwd']],
};
export const ROUND_NAMES = ['Round 1', 'Quarter-final', 'Semi-final', 'Final'] as const;
/** Riders who go through from each heat, by round. */
const ADVANCE = [2, 2, 1, 1];
/** Finishing place for riders knocked out in a round: [advancing count] onward. */
const OUT_PLACE = [[0, 0, 9, 13], [0, 0, 5, 7], [0, 3], [1, 2]];
export const TOUR_EVENTS = SPOTS.length - 1, FIELD = 16, FIXED_SEEDS = 11, YOU = 'you', SAVE_VERSION = 1;

/** Look presets. Board colour null means the board's own colours. */
export const SUITS = [
  { id: 'night', name: 'Night', suit: 0x16202c, suit2: 0x1fb6a6 }, { id: 'ember', name: 'Ember', suit: 0x2a1a1a, suit2: 0xff6a3c },
  { id: 'sand', name: 'Sand', suit: 0x4a4238, suit2: 0xf1d9a0 }, { id: 'reef', name: 'Reef', suit: 0x0f4a5a, suit2: 0xff8fa3 },
  { id: 'plain', name: 'Plain black', suit: 0x14151a, suit2: 0x2c2f38 }, { id: 'signal', name: 'Signal', suit: 0x1e2f6b, suit2: 0xffd23f },
] as const;
export const BOARD_PAINTS = [
  { id: 'stock', name: 'Stock colours', paint: null }, { id: 'sunrise', name: 'Sunrise', paint: { deck: 0xff7a45, slick: 0xffd9a0, rail: 0x7a2036 } },
  { id: 'lagoon', name: 'Lagoon', paint: { deck: 0x23b5c4, slick: 0xf4fbfa, rail: 0x0d3f5c } }, { id: 'lime', name: 'Lime', paint: { deck: 0xb6e34a, slick: 0x1a1a22, rail: 0x2b5a2a } },
  { id: 'mono', name: 'Mono', paint: { deck: 0xf2f2ee, slick: 0x17181d, rail: 0x17181d } },
] as const;
export const SKINS = [0xf2c9a5, 0xd9a27a, 0xb0774f, 0x7d4e31, 0x55331f] as const;
export const HAIRS = [0x1b1512, 0x3a2a1c, 0x8a5a2b, 0xd9b36a, 0xa83f24] as const;

// ---------------------------------------------------------------- save
export interface HeatSlot { riders: string[]; /** Set once the heat is over: totals in finishing order, matching `riders`. */ totals: number[] | null }
export interface EventState { /** -1 for the qualifier, else 0..6. */ index: number; round: number; rounds: HeatSlot[][] }
export interface EventLog { index: number; winner: string; place: number; points: number }
export interface SeasonLog { season: number; champion: string; rank: number; points: number }
export interface LifeStats { bestWave: number; bestHeat: number; waves: number; contestWaves: number; barrels: number; /** Metres above the lip. */ biggestAir: number; wipeouts: number; heats: number; heatsWon: number; events: number; eventsWon: number; titles: number; earned: number }
export interface Save {
  v: number; seed: number; name: string; look: { suit: string; paint: string; skin: number; hair: number; cut: number; hat: number; build: number; outfit: number };
  cash: number; boards: Partial<Record<BoardId, BoardUpgrades>>; board: BoardId; fins: number;
  train: Record<StatKey, number>; learned: MoveId[]; /** Lessons bought, with clean landings so far. */ training: Partial<Record<MoveId, number>>;
  qualified: boolean; /** Qualifier tries so far. */ tries: number; season: number; /** Next tour event, 0..7; 7 means the season is over. */ eventIndex: number;
  event: EventState | null; points: Record<string, number>; log: EventLog[]; lastRank: number;
  /** Highest spot index open for free surfing. */ reached: number; /** Free-surf sessions started. */ sessions: number;
  life: LifeStats; history: SeasonLog[];
}
const freshLife = (): LifeStats => ({ bestWave: 0, bestHeat: 0, waves: 0, contestWaves: 0, barrels: 0, biggestAir: 0, wipeouts: 0, heats: 0, heatsWon: 0, events: 0, eventsWon: 0, titles: 0, earned: 0 });
const freshSave = (name: string, seed: number): Save => ({
  v: SAVE_VERSION, seed, name, look: { suit: 'night', paint: 'stock', skin: 1, hair: 1, cut: 1, hat: 0, build: 0, outfit: 2 }, cash: MONEY.start, boards: { [START_BOARD]: noUpgrades() }, board: START_BOARD, fins: 0,
  train: { speed: 0, turn: 0, pop: 0, hold: 0, balance: 0 }, learned: [...START_MOVES], training: {}, qualified: false, tries: 0, season: 1, eventIndex: 0, event: null, points: {}, log: [], lastRank: FIELD,
  reached: 0, sessions: 0, life: freshLife(), history: [],
});
const cleanName = (n: unknown) => (typeof n === 'string' ? n.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 18) : '') || 'Rookie';

// ---------------------------------------------------------------- waves on offer
export interface WaveOffer {
  /** 1-based set number, and how many sets there are (0 = no limit, free surf). */ set: number; sets: number;
  /** Face height, metres. */ size: number; /** 1..5. */ quality: number; hint: string; tags: string[];
  /** Heat clock now, seconds. */ clock: number; wavesLeft: number; last: boolean;
}
const HINTS = ['Poor', 'Fair', 'Good', 'Very good', 'Excellent'];
/** Plain-word features of a wave, read from the wave itself so they are always true. */
export function waveTags(w: Wave): string[] {
  const sp = w.spec, sec = w.sections, n = (k: string) => sec.filter(s => s.kind === k).length, tags: string[] = [];
  let wall = 0, run = 0; for (const s of sec) { run = s.kind === 'wall' ? run + s.len : 0; wall = Math.max(wall, run); }
  const closes = n('close'), bowls = n('bowl'), hol = clamp(sp.hollow + 0.28);
  if (bowls) tags.push(hol > 0.34 && (0.35 + 1.15 * hol) * sp.peel * 0.74 > 2.4 && sp.H * hol > 0.5 ? (bowls > 1 ? 'barrel sections' : 'barrel section') : 'steep bowl');
  if (w.peaks.some(p => p.amp > 0.25)) tags.push('wedge peak');
  if (wall >= 46) tags.push('long wall');
  if (closes) tags.push(closes > 1 ? 'closeout sections' : 'one closeout'); if (n('racy') >= 2) tags.push('fast sections');
  if (!tags.length) tags.push('soft shoulder'); return tags;
}
function makeWave(spot: Spot, r: Rng, swell = 1) {
  const H = spot.wave.H * clamp(swell + r.range(-1, 1) * HEAT.sizeVar, 1 - HEAT.sizeVar, 1 + HEAT.sizeVar), seed = r.int(1, 999983);
  return { wave: new Wave({ ...spot.wave, H }, seed), seed };
}
function describe(wave: Wave, spot: Spot) {
  const q = wave.quality + (wave.spec.H / spot.wave.H - 1) * 0.5, base = 0.45 + spot.wave.hollow * 0.15, quality = clamp(Math.round(3 + (q - base) * 9), 1, 5);
  return { size: Math.round(wave.spec.H * 10) / 10, quality, hint: HINTS[quality - 1], tags: waveTags(wave) };
}

/** What a finished ride adds to the record book. */
export interface RideNote { score: number; barrels: number; air: number; hurt: number; wiped: boolean }
function noteRide(card: Card, ride?: Ride): RideNote {
  // `bestAir` is optional: without it only the last air of the ride is known.
  const r = ride as (Ride & { bestAir?: number }) | undefined, num = (x: unknown) => (typeof x === 'number' && isFinite(x) ? Math.max(0, x) : 0);
  return { score: clamp(num(card.score), 0, 10), barrels: card.moves.filter(m => m.id === 'tube' && !m.note?.startsWith('no exit')).length, air: num(r?.bestAir ?? r?.airMax), hurt: clamp(num(r?.hurt)), wiped: card.why === 'wipeout' };
}

// ---------------------------------------------------------------- heat
export interface TickerEvent { /** Heat clock, seconds. */ t: number; id: string; /** "K. Moana" */ short: string; score: number; /** Rider's total and place straight after this wave. */ total: number; place: number; you: boolean }
export interface HeatRow extends Tally { id: string; name: string; short: string; country: string; you: boolean; place: number; /** In a position that goes through. */ through: boolean }
export interface Need { /** 'holding' = already there; 'one' = one wave of `score` does it; 'two' = needs two new waves. */ state: 'holding' | 'one' | 'two'; score: number; text: string }
export interface HeatSetup { key: string; seed: number; spot: Spot; season: number; round: number; title: string; riders: string[]; advance: number; playerName: string }
type Riding = { wave: Wave; seed: number };

/** One heat seen from the player's side. Loop: offer() -> take() or pass(); after take(), run the ride and submit(card, ride). */
export class Heat {
  readonly ticker: TickerEvent[] = []; readonly notes: RideNote[] = []; /** Heat clock, seconds. */ clock = 0; done = false;
  private set = 0; private cur: Riding | null = null; private riding: Riding | null = null; private readonly r: Rng; private readonly swell: number; private readonly times: number[] = [];
  private readonly feed: { t: number; id: string; score: number }[] = []; private next = 0; private readonly scores = new Map<string, number[]>();
  constructor(readonly setup: HeatSetup) {
    this.r = new Rng(setup.seed); this.swell = this.r.range(0.94, 1.06);
    for (let i = 0; i < HEAT.sets; i++) this.times.push(Math.round((i + this.r.range(0.2, 0.6)) / HEAT.sets * HEAT.seconds));
    for (const id of setup.riders) { this.scores.set(id, []); const rv = rivalById(id); if (rv) for (const w of rivalHeat(rv, setup.spot, setup.season, setup.round, HEAT.seconds, setup.seed)) this.feed.push({ id, ...w }); }
    this.feed.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1)); this.runTo(this.times[0]);
  }
  get key() { return this.setup.key; }
  get wavesRidden() { return this.notes.length; }
  get wavesLeft() { return HEAT.maxWaves - this.notes.length; }
  get secondsLeft() { return Math.max(0, HEAT.seconds - this.clock); }
  /** True between take() and submit(). */
  get isRiding() { return this.riding !== null; }
  /** The wave in front of the player now. Null while riding or once the heat is over. */
  offer(): WaveOffer | null {
    if (this.done || this.riding) return null;
    this.cur ??= makeWave(this.setup.spot, this.r, this.swell);
    return { set: this.set + 1, sets: HEAT.sets, ...describe(this.cur.wave, this.setup.spot), clock: this.clock, wavesLeft: this.wavesLeft, last: this.set === HEAT.sets - 1 };
  }
  /** Paddle for the wave on offer. */
  take(): { wave: Wave; seed: number } {
    if (this.riding) return this.riding; if (!this.offer()) throw new Error('No wave on offer'); this.riding = this.cur; this.cur = null; return this.riding!;
  }
  /** Let this one go. */
  pass() { if (!this.offer()) return; this.cur = null; this.nextSet(); }
  /** Hand in the judged ride. */
  submit(card: Card, ride?: Ride) {
    if (!this.riding) return; this.riding = null; const n = noteRide(card, ride); this.notes.push(n);
    this.runTo(Math.min(HEAT.seconds, this.clock + HEAT.rideSeconds)); this.post(this.clock, YOU, round2(n.score)); this.nextSet();
  }
  /** Books a heat that was surfed live in one line-up: every rider's scored waves on the heat clock, and the player's ride notes. */
  live(waves: { t: number; id: string; score: number }[], notes: RideNote[]) {
    if (this.done) return; this.ticker.length = 0; for (const sc of this.scores.values()) sc.length = 0; this.next = this.feed.length;
    for (const w of [...waves].sort((a, b) => a.t - b.t)) if (this.scores.has(w.id)) this.post(w.t, w.id, round2(clamp(w.score, 0, 10))); this.notes.push(...notes); this.riding = this.cur = null; this.clock = HEAT.seconds; this.done = true;
  }
  /** Leave early. The other riders finish the heat; waves already scored still count. */
  end() { if (this.done) return; this.riding = this.cur = null; this.runTo(HEAT.seconds); this.done = true; }
  private nextSet() { this.set++; if (this.set >= HEAT.sets || this.wavesLeft <= 0) this.end(); else this.runTo(Math.max(this.clock, this.times[this.set])); }
  private runTo(t: number) { while (this.next < this.feed.length && this.feed[this.next].t <= t) { const f = this.feed[this.next++]; this.post(f.t, f.id, f.score); } this.clock = t; }
  private post(t: number, id: string, score: number) {
    this.scores.get(id)?.push(score); const row = this.standings().find(s => s.id === id); if (!row) return;
    this.ticker.push({ t, id, short: row.short, score, total: row.total, place: row.place, you: row.you });
  }
  /** Live table, best first. */
  standings(): HeatRow[] {
    const rows = this.setup.riders.map(id => ({ id, ...riderInfo(id, this.setup.playerName), you: id === YOU, ...tally(this.scores.get(id) ?? []) }));
    return rows.sort(byTally).map((r, i) => ({ ...r, place: i + 1, through: i < this.setup.advance }));
  }
  /** What the player needs right now, from scores posted so far. */
  needs(): { advance: Need; win: Need } {
    const rows = this.standings(), me = rows.find(r => r.you)!, goal = (n: number, verb: string): Need => {
      if (me.place <= n) return { state: 'holding', score: 0, text: n === 1 ? 'Leading the heat' : 'In a qualifying place' };
      // With the best wave kept, one new wave must beat the gap. Matching the total is not enough.
      const s = Math.max(0.1, round2(rows[n - 1].total - me.best[0] + 0.01));
      return s <= 10 ? { state: 'one', score: s, text: `Needs ${s.toFixed(2)} to ${verb}` } : { state: 'two', score: round2(rows[n - 1].total + 0.01), text: `Needs two waves to ${verb}` };
    };
    return { advance: goal(this.setup.advance, this.setup.round === 3 ? 'win' : 'advance'), win: goal(1, 'win') };
  }
}
export function riderInfo(id: string, playerName: string) { const r = rivalById(id), name = r?.name ?? playerName; return { name, short: r ? shortName(name) : name, country: r?.country ?? '' }; }

/** Free surf: endless waves, no judges, used to practise moves. */
export class Session {
  private cur: Riding | null = null; private riding: Riding | null = null; private n = 0; /** Medical bill so far. */ bill = 0; readonly cards: number[] = [];
  private readonly r: Rng;
  constructor(readonly career: Career, readonly spot: Spot, seed: number) { this.r = new Rng(seed); }
  offer(): WaveOffer | null { if (this.riding) return null; this.cur ??= makeWave(this.spot, this.r); return { set: this.n + 1, sets: 0, ...describe(this.cur.wave, this.spot), clock: 0, wavesLeft: 99, last: false }; }
  take(): { wave: Wave; seed: number } { if (!this.riding) { this.offer(); this.riding = this.cur; this.cur = null; } return this.riding!; }
  pass() { if (!this.offer()) return; this.cur = null; this.n++; }
  /** Records the ride and returns training progress for every practised move that was landed. */
  submit(card: Card, ride?: Ride): TrainingStep[] {
    if (!this.riding) return []; this.riding = null; this.n++; const n = noteRide(card, ride); this.cards.push(n.score);
    const c = this.career, cost = Math.min(medicalCost(n.hurt), MONEY.medicalCapFree - this.bill, c.save.cash); if (cost > 0) { this.bill += cost; c.save.cash -= cost; }
    c.record(n, false); return c.practise(card);
  }
}
export interface TrainingStep { id: MoveId; name: string; landed: number; need: number; learned: boolean }
const medicalCost = (hurt: number) => Math.round(hurt * MONEY.medical / 5) * 5;

// ---------------------------------------------------------------- career
export interface Buy { ok: boolean; why?: string }
const OK: Buy = { ok: true }, no = (why: string): Buy => ({ ok: false, why });
export interface LessonRow { move: MoveDef; price: number; reps: number; landed: number; state: 'learned' | 'training' | 'open' | 'locked'; /** Why it is locked. */ why?: string; affordable: boolean }
export interface ShopBoard { def: BoardDef; owned: boolean; equipped: boolean; affordable: boolean; upgrades: { def: UpgradeDef; level: number; max: number; /** Next level, null when maxed. */ price: number | null }[] }
export interface EventView { kind: 'qualifier' | 'tour'; index: number; title: string; spot: Spot; season: number; round: number; roundName: string; /** The player's next heat. */ heat: { id: string; name: string; short: string; country: string; you: boolean; style: string }[]; advance: number; rounds: HeatSlot[][]; firstPrize: number; points: number }
export interface StandingRow { rank: number; id: string; name: string; short: string; country: string; points: number; you: boolean }
export interface HeatResult {
  kind: 'qualifier' | 'tour'; spot: Spot; round: number; roundName: string; rows: HeatRow[]; place: number; advanced: boolean;
  /** Event finished for the player (won, knocked out or qualifier decided). */ eventOver: boolean; /** 1, 2, 3, 5, 7, 9 or 13; 0 while still in. */ eventPlace: number; eventWinner: string | null; qualified: boolean;
  points: number; pay: { appearance: number; prize: number; sponsor: number; season: number; medical: number; /** What was added to cash. */ net: number };
  season: { champion: string; rank: number; table: StandingRow[] } | null; /** Short lines for the results screen. */ lines: string[];
}

export class Career {
  private lastResult: { key: string; result: HeatResult } | null = null;
  private constructor(public save: Save) {}
  /** New career. Pass a seed (for example Date.now()) so two riders with the same name get different seasons. */
  static fresh(name?: string, seed?: number): Career { const n = cleanName(name); return new Career(freshSave(n, (seed === undefined ? hashStr(n) : Math.floor(Math.abs(seed)) >>> 0) || 1)); }
  /** Accepts a parsed object or a JSON string. Anything unusable falls back to a fresh career; single bad fields are repaired. */
  static fromJSON(j: unknown): Career {
    try { const o = typeof j === 'string' ? JSON.parse(j) as unknown : j; if (isObj(o) && o.v === SAVE_VERSION) return new Career(cleanSave(o)); } catch { /* unreadable: start again */ }
    return Career.fresh();
  }
  /** A deep copy, safe to stringify. */
  toJSON(): Save { return JSON.parse(JSON.stringify(this.save)) as Save; }

  // ---- rider
  get cash() { return this.save.cash; }
  setName(n: string) { this.save.name = cleanName(n); }
  setLook(l: Partial<Save['look']>) { this.save.look = cleanLook({ ...this.save.look, ...l }); }
  /** Colours in the shape the rider model wants. */
  riderLook() {
    const l = this.save.look, b = boardById(this.save.board), s = SUITS.find(x => x.id === l.suit) ?? SUITS[0], p = BOARD_PAINTS.find(x => x.id === l.paint)?.paint ?? b;
    return { deck: p.deck, slick: p.slick, rail: p.rail, suit: s.suit, suit2: s.suit2, skin: SKINS[l.skin], hair: HAIRS[l.hair], fins: p.rail, tail: b.tail, cut: l.cut, hat: l.hat, hatColor: s.suit2, build: l.build, outfit: l.outfit };
  }
  /** Multipliers and usable moves for a ride. Moves in training only work in 'training'. */
  stats(spot: Spot, mode: 'contest' | 'training'): RiderStats {
    const s = this.save, g = gearStats(s.board, s.boards[s.board] ?? noUpgrades(), s.fins, spot); for (const k of STAT_KEYS) g[k] *= 1 + TRAIN.step * s.train[k];
    return clampStats(g, new Set<MoveId>(mode === 'training' ? [...s.learned, ...this.inTraining()] : s.learned));
  }
  inTraining(): MoveId[] { return LEARNABLE.filter(m => this.save.training[m.id] !== undefined).map(m => m.id); }

  // ---- shop
  private spend(price: number): Buy { if (this.save.cash < price) return no(`You need $${price - this.save.cash} more.`); this.save.cash -= price; return OK; }
  shopBoards(): ShopBoard[] {
    const s = this.save;
    return BOARDS.map(def => { const own = s.boards[def.id]; return { def, owned: !!own, equipped: s.board === def.id, affordable: s.cash >= def.price, upgrades: UPGRADES.map(u => { const level = own?.[u.id] ?? 0; return { def: u, level, max: u.prices.length, price: u.prices[level] ?? null }; }) }; });
  }
  /** Buys and equips. */
  buyBoard(id: BoardId): Buy { const b = BOARDS.find(x => x.id === id); if (!b) return no('No such board.'); if (this.save.boards[b.id]) return no('You already own this board.'); const r = this.spend(b.price); if (r.ok) { this.save.boards[b.id] = noUpgrades(); this.save.board = b.id; } return r; }
  equipBoard(id: BoardId): Buy { if (!Object.hasOwn(this.save.boards, id)) return no('You do not own this board.'); this.save.board = id; return OK; }
  /** Next level of an upgrade, on the equipped board unless another is named. */
  buyUpgrade(id: UpgradeId, board: BoardId = this.save.board): Buy { const own = this.save.boards[board], u = UPGRADES.find(x => x.id === id); if (!own) return no('You do not own this board.'); if (!u) return no('No such upgrade.'); const p = u.prices[own[id]]; if (p === undefined) return no('Already at the top level.'); const r = this.spend(p); if (r.ok) own[id]++; return r; }
  nextFins(): (FinDef & { tier: number }) | null { const t = this.save.fins + 1, f = FINS[t]; return f ? { ...f, tier: t } : null; }
  buyFins(): Buy { const f = this.nextFins(); if (!f) return no('You have the best fins.'); const r = this.spend(f.price); if (r.ok) this.save.fins = f.tier; return r; }
  trainPrice(k: StatKey): number | null { return TRAIN.prices[this.save.train[k]] ?? null; }
  trainStat(k: StatKey): Buy { if (!STAT_KEYS.includes(k)) return no('No such skill.'); const p = this.trainPrice(k); if (p === null) return no('Already at the top level.'); const r = this.spend(p); if (r.ok) this.save.train[k]++; return r; }

  // ---- moves
  private missing(id: MoveId): string | null { for (const g of PREREQ[id] ?? []) if (!g.some(m => this.save.learned.includes(m))) return `Learn ${g.map(m => MOVES[m].name).join(' or ')} first.`; return null; }
  lessons(): LessonRow[] {
    const s = this.save;
    return LEARNABLE.map(move => { const L = LESSON[move.tier], landed = s.training[move.id], learned = s.learned.includes(move.id), why = learned || landed !== undefined ? null : this.missing(move.id);
      return { move, price: L.price, reps: L.reps, landed: learned ? L.reps : landed ?? 0, state: learned ? 'learned' : landed !== undefined ? 'training' : why ? 'locked' : 'open', why: why ?? undefined, affordable: s.cash >= L.price }; });
  }
  buyLesson(id: MoveId): Buy {
    const m = LEARNABLE.find(x => x.id === id), s = this.save; if (!m) return no('There is no lesson for this move.'); if (s.learned.includes(id)) return no('You already know this move.'); if (s.training[id] !== undefined) return no('You are already practising this move.');
    const why = this.missing(id); if (why) return no(why); const r = this.spend(LESSON[m.tier].price); if (r.ok) s.training[id] = 0; return r;
  }
  /** Counts clean landings of practised moves. Session.submit calls this; contest rides do not. */
  practise(card: Card): TrainingStep[] {
    const s = this.save, out: TrainingStep[] = [];
    for (const id of this.inTraining()) {
      // A combo such as "Invert to Rollo" also counts for the practised move it names.
      const hits = card.moves.filter(m => (m.id === id || (m.id === 'combo' && m.name.includes(id === 'rollo' ? 'Rollo' : MOVES[id].name))) && m.note !== 'sketchy landing').length; if (!hits) continue;
      const need = LESSON[MOVES[id].tier].reps, landed = Math.min(need, (s.training[id] ?? 0) + hits), learned = landed >= need;
      if (learned) { delete s.training[id]; s.learned.push(id); } else s.training[id] = landed;
      out.push({ id, name: MOVES[id].name, landed, need, learned });
    }
    return out;
  }
  /** A wave ridden in a live free surf: goes in the record book and counts toward the moves being practised. */
  liveRide(n: RideNote, landed: { id: MoveId; clean: boolean }[]): TrainingStep[] {
    this.record(n, false); return this.practise({ moves: landed.map(m => ({ id: m.id, name: MOVES[m.id].name, pts: 0, q: 1, t: 0, note: m.clean ? undefined : 'sketchy landing' })) } as unknown as Card);
  }
  unlockedSpots(): Spot[] { return SPOTS.slice(0, this.save.reached + 1); }
  startSession(spotId: string): Session { const spot = this.unlockedSpots().find(x => x.id === spotId) ?? SPOTS[0]; return new Session(this, spot, this.seedFor('free', this.save.sessions++)); }

  // ---- contests
  private seedFor(...parts: (string | number)[]) { return hashStr(this.save.seed + '|' + parts.join('|')) || 1; }
  /** The contest the player is in, or about to enter. Entry is always free. */
  currentEvent(): EventView {
    const s = this.save, ev = this.ensureEvent(), q = ev.index < 0, spot = SPOTS[ev.index + 1], slot = this.mySlot(ev);
    return { kind: q ? 'qualifier' : 'tour', index: ev.index, title: q ? 'Home Qualifier' : `Tour stop ${ev.index + 1} of ${TOUR_EVENTS}`, spot, season: s.season, round: ev.round, roundName: q ? 'Qualifying heat' : ROUND_NAMES[ev.round],
      heat: slot.riders.map(id => { const i = riderInfo(id, s.name); return { id, ...i, you: id === YOU, style: rivalById(id)?.style ?? '' }; }), advance: ADVANCE[ev.round], rounds: ev.rounds, firstPrize: q ? MONEY.qualifier[0] : prizeFor(1, ev.index), points: q ? 0 : POINTS[1] };
  }
  /** Same event and round give the same heat, so reloading the page changes nothing. */
  startHeat(): Heat {
    const s = this.save, v = this.currentEvent();
    return new Heat({ key: this.heatKey(), seed: this.seedFor('heat', this.heatKey()), spot: v.spot, season: s.season, round: v.round, title: `${v.title}, ${v.roundName}`, riders: v.heat.map(r => r.id), advance: v.advance, playerName: s.name });
  }
  private heatKey() { const s = this.save, e = this.ensureEvent(); return e.index < 0 ? `q${s.tries}` : `s${s.season}e${e.index}r${e.round}`; }
  private mySlot(ev: EventState) { return ev.rounds[ev.round].find(h => h.riders.includes(YOU))!; }
  private ensureEvent(): EventState {
    const s = this.save; if (s.event) return s.event; if (s.eventIndex >= TOUR_EVENTS) this.nextSeason();
    if (!s.qualified) return s.event = { index: -1, round: 0, rounds: [[{ riders: [YOU, ...LOCALS.slice(0, 3).map(r => r.id)], totals: null }]] };
    const i = s.eventIndex; s.reached = Math.max(s.reached, i + 1);
    // Snake seeding: 1 v 8 v 9 v 16 and so on, by standings.
    const seeds = this.field(i), heats: HeatSlot[] = [0, 1, 2, 3].map(h => ({ riders: [seeds[h], seeds[7 - h], seeds[8 + h], seeds[15 - h]], totals: null }));
    return s.event = { index: i, round: 0, rounds: [heats] };
  }
  /** Player plus 15 rivals in seed order. The top riders always enter; the rest take turns. */
  private field(i: number): string[] {
    const s = this.save, byR = [...TOUR_RIVALS].sort((a, b) => b.rating - a.rating), fixed = byR.slice(0, FIXED_SEEDS), rest = byR.slice(FIXED_SEEDS), r = new Rng(this.seedFor('field', s.season, i));
    while (fixed.length < FIELD - 1) fixed.push(rest.splice(r.int(0, rest.length - 1), 1)[0]);
    const pts = (id: string) => s.points[id] ?? 0, rivals = fixed.sort((a, b) => pts(b.id) - pts(a.id) || b.rating - a.rating).map(x => x.id);
    // Before any points are scored the player is seeded by last season's rank (last in the first season).
    const at = i === 0 ? clamp(s.lastRank, 1, FIELD) - 1 : rivals.filter(id => pts(id) >= pts(YOU)).length; rivals.splice(at, 0, YOU); return rivals;
  }
  private simHeat(slot: HeatSlot, ev: EventState, n: number, round: number) {
    const s = this.save, seed = this.seedFor('sim', s.season, ev.index, round, n), rows = slot.riders.map(id => ({ id, ...tally(rivalHeat(rivalById(id)!, SPOTS[ev.index + 1], s.season, round, HEAT.seconds, seed).map(w => w.score)) })).sort(byTally);
    slot.riders = rows.map(r => r.id); slot.totals = rows.map(r => r.total);
  }
  /** Simulates the heats left in this round. If more rounds follow, draws the next one. */
  private closeRound(ev: EventState) {
    const hs = ev.rounds[ev.round]; hs.forEach((h, n) => { if (!h.totals) this.simHeat(h, ev, n, ev.round); });
    if (ev.round >= 3) return; const p = (h: number, k: number) => hs[h].riders[k];
    const next = ev.round === 0 ? [[p(0, 0), p(3, 0), p(1, 1), p(2, 1)], [p(1, 0), p(2, 0), p(0, 1), p(3, 1)]] : ev.round === 1 ? [[p(0, 0), p(1, 1)], [p(1, 0), p(0, 1)]] : [[p(0, 0), p(1, 0)]];
    ev.rounds.push(next.map(riders => ({ riders, totals: null }))); ev.round++;
  }

  /** Books a finished heat: placings, bracket, money, points, season. Safe to call twice with the same heat. */
  finishHeat(heat: Heat): HeatResult {
    if (this.lastResult?.key === heat.key) return this.lastResult.result; if (heat.key !== this.heatKey()) throw new Error('This heat is not the current one'); heat.end();
    const s = this.save, ev = this.ensureEvent(), q = ev.index < 0, spot = SPOTS[ev.index + 1], round = ev.round, rows = heat.standings(), me = rows.find(r => r.you)!, slot = this.mySlot(ev), advanced = me.place <= ADVANCE[round], lines: string[] = [];
    slot.riders = rows.map(r => r.id); slot.totals = rows.map(r => r.total);
    for (const n of heat.notes) this.record(n, true); const L = s.life; L.heats++; if (me.place === 1) L.heatsWon++; L.bestHeat = Math.max(L.bestHeat, me.total);
    const pay = { appearance: MONEY.appearance, prize: 0, sponsor: 0, season: 0, medical: 0, net: 0 }; let eventPlace = 0, points = 0, winner: string | null = null, season: HeatResult['season'] = null, eventOver = true;
    if (q) {
      pay.prize = MONEY.qualifier[me.place - 1] ?? 0; s.tries++; s.event = null; eventPlace = me.place; winner = rows[0].id;
      if (advanced) { s.qualified = true; s.reached = Math.max(s.reached, 1); lines.push('You are on the world tour.', `First stop: ${SPOTS[1].name}.`); } else lines.push('Top two go through. You can enter again.');
    } else {
      pay.sponsor += MONEY.photoPay * heat.notes.filter(n => n.score >= MONEY.photoScore).length;
      const out = !advanced || round === 3; this.closeRound(ev);
      if (!out) { eventOver = false; lines.push(`Through to the ${ROUND_NAMES[ev.round].toLowerCase()}.`); }
      else {
        // Play the event out without the player, then hand out points and money.
        while (ev.rounds.some(r => r.some(h => !h.totals))) this.closeRound(ev);
        winner = ev.rounds[3][0].riders[0]; const places = eventPlaces(ev); for (const [id, pl] of places) s.points[id] = (s.points[id] ?? 0) + (POINTS[pl] ?? 0);
        eventPlace = places.get(YOU)!; points = POINTS[eventPlace]; pay.prize = prizeFor(eventPlace, ev.index); L.events++; if (eventPlace === 1) L.eventsWon++;
        const rank = this.myRank(); pay.sponsor += MONEY.sponsor.find(t => rank <= t.rank)?.pay ?? 0;
        s.log.push({ index: ev.index, winner, place: eventPlace, points }); s.event = null; s.eventIndex++;
        lines.push(eventPlace === 1 ? `You won at ${spot.name}.` : `You finished ${ordinal(eventPlace)}. ${riderInfo(winner, s.name).name} won.`);
        if (s.eventIndex < TOUR_EVENTS) { s.reached = Math.max(s.reached, s.eventIndex + 1); lines.push(`Next stop: ${SPOTS[s.eventIndex + 1].name}.`); }
        else {
          const table = this.standings(), champ = table[0].id; pay.season = MONEY.season[rank - 1] ?? 0; if (rank === 1) L.titles++; season = { champion: champ, rank, table };
          s.history.push({ season: s.season, champion: champ, rank, points: s.points[YOU] ?? 0 }); if (s.history.length > 50) s.history.shift();
          lines.push(rank === 1 ? 'You are the world champion.' : `${table[0].name} is the world champion. You finished ${ordinal(rank)}.`);
        }
      }
    }
    // Reef bills are capped, and never take cash below zero.
    if (!heat.wavesRidden) { pay.appearance = pay.prize = 0; lines.push('No waves ridden, so no pay.'); } // sitting out a heat earns nothing
    const income = pay.appearance + pay.prize + pay.sponsor + pay.season; pay.medical = Math.min(MONEY.medicalCap, heat.notes.reduce((a, n) => a + medicalCost(n.hurt), 0), s.cash + income);
    pay.net = income - pay.medical; s.cash += pay.net; L.earned += income; if (pay.medical > 0) lines.push(`Medical bill: $${pay.medical}.`);
    const result: HeatResult = { kind: q ? 'qualifier' : 'tour', spot, round, roundName: q ? 'Qualifying heat' : ROUND_NAMES[round], rows, place: me.place, advanced, eventOver, eventPlace, eventWinner: winner, qualified: s.qualified, points, pay, season, lines };
    this.lastResult = { key: heat.key, result }; return result;
  }
  /** Adds one ride to the lifetime record. */
  record(n: RideNote, contest: boolean) { const L = this.save.life; L.waves++; if (contest) L.contestWaves++; L.bestWave = Math.max(L.bestWave, n.score); L.barrels += n.barrels; L.biggestAir = Math.max(L.biggestAir, round2(n.air)); if (n.wiped) L.wipeouts++; }

  // ---- season
  /** Season table, all tour riders. */
  standings(): StandingRow[] {
    const s = this.save, ids = [...TOUR_RIVALS.map(r => r.id), ...(s.qualified ? [YOU] : [])], q = (id: string) => rivalById(id)?.rating ?? -1;
    return ids.map(id => ({ id, ...riderInfo(id, s.name), points: s.points[id] ?? 0, you: id === YOU })).sort((a, b) => b.points - a.points || q(b.id) - q(a.id)).map((r, i) => ({ rank: i + 1, ...r }));
  }
  myRank() { return this.standings().find(r => r.you)?.rank ?? TOUR_RIVALS.length + 1; }
  /** True after the last event, until nextSeason() (or the next contest) starts a new one. */
  get seasonOver() { return this.save.eventIndex >= TOUR_EVENTS; }
  /** Starts the next season with stronger rivals. Gear, moves and cash carry over. */
  nextSeason() { const s = this.save; if (!this.seasonOver) return; s.lastRank = clamp(this.myRank(), 1, FIELD); s.season++; s.eventIndex = 0; s.event = null; s.points = {}; s.log = []; }
  /** Rival rating this season, for profile screens. */
  rivalRating(r: Rival) { return clamp(ratingIn(r, this.save.season)); }
}
export const prizeFor = (place: number, index: number) => Math.round((MONEY.prize[place] ?? 0) * (1 + MONEY.prizePerEvent * index) / 10) * 10;
export const ordinal = (n: number) => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
function eventPlaces(ev: EventState) { const m = new Map<string, number>(); ev.rounds.forEach((hs, r) => hs.forEach(h => h.riders.forEach((id, i) => { const p = OUT_PLACE[r][i]; if (p) m.set(id, p); }))); return m; }

// ---------------------------------------------------------------- save checking
const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const num = (x: unknown, lo: number, hi: number, d: number) => (typeof x === 'number' && isFinite(x) ? clamp(x, lo, hi) : d);
const int = (x: unknown, lo: number, hi: number, d: number) => Math.floor(num(x, lo, hi, d));
const obj = (x: unknown) => (isObj(x) ? x : {});
const arr = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
const BIG = 1e9, isRider = (x: unknown): x is string => typeof x === 'string' && (x === YOU || !!rivalById(x));
function cleanLook(x: unknown): Save['look'] {
  const l = obj(x); return { suit: SUITS.find(s => s.id === l.suit)?.id ?? SUITS[0].id, paint: BOARD_PAINTS.find(p => p.id === l.paint)?.id ?? BOARD_PAINTS[0].id, skin: int(l.skin, 0, SKINS.length - 1, 1), hair: int(l.hair, 0, HAIRS.length - 1, 1), cut: int(l.cut, 0, 7, 1), hat: int(l.hat, 0, 3, 0), build: int(l.build, 0, 2, 0), outfit: int(l.outfit, 0, 2, 2) };
}
/** Rebuilds a save field by field from known ids and ranges, so nothing unexpected gets through. */
function cleanSave(o: Record<string, unknown>): Save {
  const s = freshSave(cleanName(o.name), int(o.seed, 1, 0xffffffff, 1)); s.look = cleanLook(o.look); s.cash = int(o.cash, 0, BIG, MONEY.start);
  const bs = obj(o.boards); for (const b of BOARDS) if (isObj(bs[b.id])) { const u = obj(bs[b.id]), up = noUpgrades(); for (const d of UPGRADES) up[d.id] = int(u[d.id], 0, upgradeById(d.id).prices.length, 0); s.boards[b.id] = up; }
  s.board = BOARDS.find(b => b.id === o.board && s.boards[b.id])?.id ?? START_BOARD; s.fins = int(o.fins, 0, FINS.length - 1, 0);
  const tr = obj(o.train); for (const k of STAT_KEYS) s.train[k] = int(tr[k], 0, TRAIN.max, 0);
  const known = arr(o.learned), prac = obj(o.training); for (const m of LEARNABLE) if (known.includes(m.id)) s.learned.push(m.id); else if (typeof prac[m.id] === 'number') s.training[m.id] = int(prac[m.id], 0, LESSON[m.tier].reps - 1, 0);
  s.qualified = o.qualified === true; s.tries = int(o.tries, 0, BIG, 0); s.sessions = int(o.sessions, 0, BIG, 0); s.lastRank = int(o.lastRank, 1, FIELD, FIELD);
  if (s.qualified) { s.season = int(o.season, 1, 9999, 1); s.eventIndex = int(o.eventIndex, 0, TOUR_EVENTS, 0); const p = obj(o.points); for (const id of [YOU, ...TOUR_RIVALS.map(r => r.id)]) if (Object.hasOwn(p, id)) s.points[id] = int(p[id], 0, POINTS[1] * TOUR_EVENTS, 0); }
  s.reached = int(o.reached, 0, SPOTS.length - 1, 0); if (s.qualified) s.reached = Math.max(s.reached, Math.min(s.eventIndex + 1, SPOTS.length - 1));
  for (const e of arr(o.log).slice(0, TOUR_EVENTS)) if (isObj(e) && isRider(e.winner)) s.log.push({ index: int(e.index, 0, TOUR_EVENTS - 1, 0), winner: e.winner, place: int(e.place, 1, FIELD, 13), points: int(e.points, 0, POINTS[1], 0) });
  for (const e of arr(o.history).slice(-50)) if (isObj(e) && isRider(e.champion)) s.history.push({ season: int(e.season, 1, 9999, 1), champion: e.champion, rank: int(e.rank, 1, TOUR_RIVALS.length + 1, FIELD), points: int(e.points, 0, POINTS[1] * TOUR_EVENTS, 0) });
  const lf = obj(o.life); for (const k of Object.keys(s.life) as (keyof LifeStats)[]) s.life[k] = num(lf[k], 0, k === 'bestWave' ? 10 : k === 'bestHeat' ? 20 : BIG, 0);
  s.event = cleanEvent(o.event, s); return s;
}
/** A bracket is kept only if every heat in it makes sense. Otherwise null, and the event restarts from round 1. */
function cleanEvent(x: unknown, s: Save): EventState | null {
  if (!isObj(x)) return null; const rounds = arr(x.rounds), index = s.qualified ? s.eventIndex : -1, round = rounds.length - 1, shape = s.qualified ? [[4, 4], [2, 4], [2, 2], [1, 2]] : [[1, 4]];
  if (x.index !== index || x.round !== round || round < 0 || round >= shape.length || index >= TOUR_EVENTS) return null; const out: HeatSlot[][] = []; let prev = new Set<string>();
  for (let r = 0; r <= round; r++) {
    const hs = arr(rounds[r]), seen = new Set<string>(), through = new Set<string>(), row: HeatSlot[] = []; if (hs.length !== shape[r][0]) return null;
    for (const h of hs) {
      if (!isObj(h)) return null; const ids = arr(h.riders).filter(isRider), t = arr(h.totals); if (ids.length !== shape[r][1] || ids.length !== arr(h.riders).length) return null;
      for (const id of ids) { if (seen.has(id) || (r > 0 && !prev.has(id))) return null; seen.add(id); }
      const past = r < round; if (past ? t.length !== ids.length || !t.every(v => typeof v === 'number' && isFinite(v) && v >= 0 && v <= 20) : h.totals !== null) return null;
      ids.slice(0, ADVANCE[r]).forEach(id => through.add(id)); row.push({ riders: ids, totals: past ? t as number[] : null });
    }
    if (!seen.has(YOU)) return null; prev = through; out.push(row);
  }
  return { index, round, rounds: out };
}
