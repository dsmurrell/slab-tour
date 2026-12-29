// Heats between browsers. Every machine simulates its own rider, so the controls never wait on the network; everyone shares
// the host's clock, because the waves are a pure function of time; and the host alone applies the rules and seats the judges.
import type { Wire } from './link';
import { packStates, readStates, SURF_PROTOCOL } from './surfCodec';
import { Session, DT, type RideSummary, type SessionOptions } from '../peel/session';
import type { Intent } from '../peel/pilot';
import type { WaveField } from '../peel/wave';
import { LiveHeat, rideFacts, waveClear, type Feed, type HeatRider, type Report, type RunHeat, type FactSource , moveFeed } from '../sim/liveHeat';
import type { HeatFormat, Signal } from '../sim/heatRules';
import { liveScore, emptyFacts, type RideFacts, type JudgedMove } from '../sim/judging';
import { MOVES, type MoveId } from '../sim/moves';

const SEND_EVERY = 9; // ticks: 20 states a second
/** The host's word on the heat, four times a second and whenever something changes. */
export interface HeatWord { zero: number; over: boolean; rows: { id: string; total: number; best: number[]; place: number; rank: number; left: number; out: boolean; warn: boolean; waves: { score: number; void?: string }[] }[]; order: string[][]; needs: Record<string, number | null>; rides: { id: string; wave: number; beat: string[]; lost: string[] }[] }
// ----- cleaning what arrives -----
const num = (v: unknown, lo: number, hi: number, d = lo) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d), str = (v: unknown, n = 40) => (typeof v === 'string' ? v : '').slice(0, n), arr = (v: unknown, n: number): any[] => (Array.isArray(v) ? v.slice(0, n) : []);
const cleanRide = (r: any, id: string): RideSummary => ({ rider: id, wave: num(r?.wave, 0, 65535) | 0, start: num(r?.start, 0, 1e6), time: num(r?.time, 0, 120), distance: num(r?.distance, 0, 2000), topSpeed: num(r?.topSpeed, 0, 30), barrel: num(r?.barrel, 0, 60), airs: num(r?.airs, 0, 50) | 0, bestAir: num(r?.bestAir, 0, 10), wiped: !!r?.wiped, why: str(r?.why) });
const cleanMove = (m: any): JudgedMove | null => (typeof m?.id === 'string' && m.id in MOVES ? { id: m.id as MoveId, quality: num(m.quality, 0, 1), landed: !!m.landed, critical: num(m.critical, 0, 1), t: num(m.t, 0, 1e6) } : null);
const cleanFacts = (f: any): RideFacts => ({ ...emptyFacts(), moves: arr(f?.moves, 12).map(cleanMove).filter((m): m is JudgedMove => !!m), time: num(f?.time, 0, 120), pace: num(f?.pace, 0, 3), barrel: num(f?.barrel, 0, 60), depth: num(f?.depth, 0, 1), exit: !!f?.exit, pocket: num(f?.pocket, 0, 1), wiped: !!f?.wiped });
export function cleanReport(e: any, id: string): Report | null {
  switch (e?.kind) { case 'catch': return { kind: 'catch', wave: num(e.wave, 0, 65535) | 0, inside: num(e.inside, -500, 500, 0) }; case 'end': return { kind: 'end', ride: cleanRide(e.ride, id), facts: cleanFacts(e.facts) }; case 'miss': return { kind: 'miss', wave: num(e.wave, 0, 65535) | 0 }; case 'lineup': return { kind: 'lineup' }; case 'wipeout': return { kind: 'wipeout', why: str(e.why) }; default: return null; }
}
export function cleanWord(w: any, ids: string[]): HeatWord | null {
  const rows = arr(w?.rows, 4).map(r => ({ id: str(r?.id, 24), total: num(r?.total, 0, 20), best: arr(r?.best, 3).map(b => num(b, 0, 10)), place: num(r?.place, 1, 4) | 0, rank: num(r?.rank, 0, 5) | 0, left: num(r?.left, 0, 99) | 0, out: !!r?.out, warn: !!r?.warn, waves: arr(r?.waves, 30).map(x => ({ score: num(x?.score, 0, 10), void: x?.void ? str(x.void, 16) : undefined })) })).filter(r => ids.includes(r.id)); if (rows.length !== ids.length) return null;
  const needs: Record<string, number | null> = {}; for (const id of ids) { const n = w?.needs?.[id]; needs[id] = n === null ? null : num(n, 0, 10.01, 0); }
  const idl = (v: unknown) => arr(v, 4).map(x => str(x, 24)).filter(x => ids.includes(x)), rides = arr(w?.rides, 4).map(r => ({ id: str(r?.id, 24), wave: num(r?.wave, 0, 65535) | 0, beat: idl(r?.beat), lost: idl(r?.lost) })).filter(r => ids.includes(r.id));
  return { zero: num(w?.zero, -1e7, 1e9, 0) | 0, over: !!w?.over, rows, rides, order: arr(w?.order, 4).map(g => arr(g, 4).map(x => str(x, 24)).filter(x => ids.includes(x))).filter(g => g.length), needs };
}
const cleanFeed = (f: any, ids: string[]): Feed | null => {
  const t = num(f?.t, -600, 1e5, 0), who = (v: unknown) => (ids.includes(v as string) ? (v as string) : null), sig = (['before', 'green', 'yellow', 'red'] as Signal[]).find(s => s === f?.signal);
  switch (f?.kind) {
    case 'horn': return sig ? { kind: 'horn', signal: sig, t } : null; case 'over': return { kind: 'over', t };
    case 'score': { const r = who(f.rider); if (!r) return null; const c = f.card ?? {}; return { kind: 'score', rider: r, t, total: num(f.total, 0, 20), place: num(f.place, 1, 4) | 0, void: f.void ? str(f.void, 16) : undefined, ride: cleanRide(f.ride, r), facts: cleanFacts(f.facts), card: { score: num(c.score, 0, 10), judges: arr(c.judges, 5).map((j: unknown) => num(j, 0, 10)), raw: num(c.raw, 0, 99), band: (['Poor', 'Average', 'Good', 'Excellent'] as const).find(b => b === c.band) ?? 'Poor', best: cleanMove(c.best), lines: arr(c.lines, 10).map((l: any) => ({ label: str(l?.label, 30), points: num(l?.points, -20, 20, 0), note: l?.note ? str(l.note, 40) : undefined })) } }; }
    case 'call': { const by = who(f.call?.by), on = who(f.call?.on); return by && on ? { kind: 'call', t, call: { kind: 'interference', by, on, priority: !!f.call.priority, out: !!f.call.out } } : null; }
    case 'catch': { const r = who(f.rider); return r ? { kind: 'catch', rider: r, t } : null; } case 'wipeout': { const r = who(f.rider); return r ? { kind: 'wipeout', rider: r, why: str(f.why), t } : null; } case 'miss': { const r = who(f.rider); return r ? { kind: 'miss', rider: r, lost: !!f.lost, t } : null; }
    default: return null; // priority changes travel in the heat word
  }
};

/** Runs beside the host's LiveHeat: takes the guests' riders and reports in, sends everyone's riders, the feed and the heat word out. */
export class HostNet {
  private gone = new Set<string>(); private wordKey = ''; private lastWord = 0; private was = new Map<string, { say: Wire['onSay']; fast: Wire['onFast']; gone: Wire['onGone'] }>();
  constructor(readonly heat: LiveHeat, private wires: Map<string, Wire>) {
    const S = heat.session; for (const [id, w] of wires) {
      const s = S.surfer(id), was = { say: w.onSay, fast: w.onFast, gone: w.onGone }; s.remote = true; this.was.set(id, was);
      w.onFast = b => { const list = readStates(b, S.surfers.length - 1); if (!list || list.length !== 1 || list[0].slot !== s.slot) return; s.netPush(list[0].state); for (const [o, ow] of wires) if (o !== id && !this.gone.has(o)) ow.fast(b); };
      w.onSay = m => { if (m?.t === 'ping') w.say({ t: 'pong', c: num(m.c, 0, 1e15), tick: S.tick }); else if (m?.t === 'ev') { const e = cleanReport(m.e, id); if (e) heat.report(id, e); } else was.say(m); };
      w.onGone = () => { this.gone.add(id); this.onLeft(id); was.gone(); };
    }
    heat.afterStep = () => this.tick(); heat.tap = f => this.send({ t: 'feed', f: f.filter(x => x.kind !== 'priority') });
  }
  /** A guest's connection dropped. Their rider stays where it was; their scores stand. */
  onLeft: (id: string) => void = () => {};
  private send(m: unknown) { for (const [id, w] of this.wires) if (!this.gone.has(id)) w.say(m); }
  word(): HeatWord { const H = this.heat, needs: Record<string, number | null> = {}; for (const r of H.riders) needs[r.id] = H.needs(r.id); return { zero: H.zeroTick, over: H.over, order: H.order(), needs, rides: H.rules?.rides() ?? [], rows: H.standings().map(r => ({ ...r, rank: H.rank(r.id), left: H.wavesLeft(r.id), out: H.isOut(r.id), warn: H.warned(r.id), waves: H.sheet(r.id) })) }; }
  private tick() {
    const S = this.heat.session; if (S.tick % SEND_EVERY === 0) { const list = S.surfers.filter(s => !s.remote).map(s => ({ slot: s.slot, state: s.netState(S.tick) })), b = packStates(list); for (const [id, w] of this.wires) if (!this.gone.has(id)) w.fast(b); }
    if (S.tick % 15 === 0 || (this.heat.over && !this.wordKey.includes('"over":true'))) { const w = this.word(), key = JSON.stringify(w); if (key !== this.wordKey || S.tick - this.lastWord > 360) { this.wordKey = key; this.lastWord = S.tick; this.send({ t: 'word', w }); } }
  }
  close() { this.heat.afterStep = null; this.heat.tap = null; for (const [id, w] of this.wires) { const o = this.was.get(id)!; w.onFast = o.fast; w.onSay = o.say; w.onGone = o.gone; } }
}

/** A guest's copy of the heat: its own rider is real, the others are shown as the host relays them, and the scores are the host's. */
export class GuestHeat implements RunHeat {
  readonly session: Session; private word: HeatWord; private queue: Feed[] = []; private offset: number | null = null; private bestRtt = Infinity; private pings = 0; private lastPing = -1e9; broken?: string; facts: FactSource | null = null; private best = 1; private ids: string[]; private was: { say: Wire['onSay']; fast: Wire['onFast']; gone: Wire['onGone'] };
  constructor(readonly field: WaveField, readonly riders: HeatRider[], readonly me: string, readonly format: HeatFormat | null, private wire: Wire, session: Partial<SessionOptions>, zero: number) {
    this.was = { say: wire.onSay, fast: wire.onFast, gone: wire.onGone }; const was = this.was;
    this.ids = riders.map(r => r.id); this.session = new Session(field, this.ids, session); for (const s of this.session.surfers) if (s.id !== me) s.remote = true;
    this.word = { zero, over: false, order: [], needs: {}, rides: [], rows: riders.map(r => ({ id: r.id, total: 0, best: [], place: 1, rank: 0, left: format?.quota ?? 99, out: false, warn: false, waves: [] })) };
    wire.onFast = b => { const list = readStates(b, this.ids.length - 1); if (!list) return; for (const { slot, state } of list) { const s = this.session.surfers[slot]; if (s && s.remote) s.netPush(state); } };
    wire.onSay = m => {
      if (m?.t === 'pong') { const now = performance.now(), rtt = now - num(m.c, 0, 1e15); if (rtt >= 0 && rtt < 2000 && rtt <= this.bestRtt * 1.5 + 5) { this.bestRtt = Math.min(this.bestRtt, rtt); this.offset = num(m.tick, 0, 1e9) + (rtt / 2 - now) * 0.18; } }
      else if (m?.t === 'word') { const w = cleanWord(m.w, this.ids); if (w) this.word = w; } else if (m?.t === 'feed') for (const f of arr(m.f, 40)) { const c = cleanFeed(f, this.ids); if (c) this.queue.push(c); } else was.say(m);
    };
    wire.onGone = () => { this.broken = 'The host left the heat.'; this.word.over = true; was.gone(); };
  }
  /** Where the host's clock is now. Null until the first answer comes back. */
  pace(nowMs: number) { if (nowMs - this.lastPing > (this.pings < 6 ? 250 : 2500)) { this.lastPing = nowMs; this.pings++; this.wire.say({ t: 'ping', c: nowMs }); } return this.offset === null ? null : Math.floor(nowMs * 0.18 + this.offset); }
  get clock() { return (this.session.tick - this.word.zero) * DT; } get left() { return this.format ? Math.max(0, this.format.length - this.clock) : Infinity; } get over() { return this.word.over; }
  get signal(): Signal { const f = this.format, t = this.clock; return !f ? 'green' : t < 0 ? 'before' : t >= f.length ? 'red' : t >= f.length - f.warning ? 'yellow' : 'green'; }
  private row(id: string) { return this.word.rows.find(r => r.id === id)!; }
  rider(id: string) { return this.riders.find(r => r.id === id)!; } standings() { return [...this.word.rows].sort((a, b) => a.place - b.place); } rank(id: string) { return this.row(id).rank; } wavesLeft(id: string) { return this.row(id).left; } isOut(id: string) { return this.row(id).out; } warned(id: string) { return this.row(id).warn; } needs(id: string) { return this.word.needs[id] ?? 0; } sheet(id: string) { return this.row(id).waves; }
  private group(id: string) { const i = this.word.order.findIndex(g => g.includes(id)); return i < 0 ? 99 : i; }
  clear(id: string, wave: number) { return !this.format || waveClear(this.session, (a, b) => this.group(a) < this.group(b), this.word.rides, id, wave); }
  private factsOf(ride: RideSummary) { const f = rideFacts(this.field, this.session.surfer(this.me), ride, this.best, this.facts, this); this.best = f.best; return f; }
  live(id: string) { const s = this.session.surfer(id); return id === this.me && s.ride ? liveScore(this.factsOf(s.ride)) : 0; }
  step(mine: Record<string, Intent> = {}) {
    const S = this.session; S.step(mine); if (S.tick % SEND_EVERY === 0) { const s = S.surfer(this.me); this.wire.fast(packStates([{ slot: s.slot, state: s.netState(S.tick) }])); }
    for (const e of S.drain()) { let r: Report | null = null; const id = 'ride' in e ? e.ride.rider : e.rider; if (id !== this.me) continue; if (e.kind === 'trick') { this.queue.push(moveFeed(S, id, e.e, this.clock)); continue; }
      if (e.kind === 'catch') r = { kind: 'catch', wave: e.wave, inside: -(S.surfer(id).board.ride.sectionDistance || 0) }; else if (e.kind === 'end') r = { kind: 'end', ride: e.ride, facts: this.factsOf(e.ride) }; else if (e.kind === 'miss') r = { kind: 'miss', wave: e.wave }; else if (e.kind === 'lineup') r = { kind: 'lineup' }; else if (e.kind === 'wipeout') r = { kind: 'wipeout', why: e.why };
      if (r) this.wire.say({ t: 'ev', e: r }); }
  }
  drain() { const q = this.queue; this.queue = []; return q; }
  close() { this.wire.onFast = this.was.fast; this.wire.onSay = this.was.say; this.wire.onGone = this.was.gone; }
}
export { SURF_PROTOCOL };
