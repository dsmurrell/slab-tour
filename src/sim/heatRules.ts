// Contest rules for a shared lineup, after the IBC and ISA rule books: priority, interference, wave quota, horns, best two waves.
// Pure bookkeeping: the session tells it what the riders did, it says who has right of way and what each wave is worth.
export interface HeatFormat { /** Seconds from the start horn to the end horn. */ length: number; /** Yellow flag: seconds before the end. */ warning: number; /** Waves a rider may ride. */ quota: number; /** Best N waves count. */ counting: number; /** Restart once if nobody has ridden by this many seconds. 0 = never. */ restartAfter: number; /** A second interference ends that rider's heat. */ sendOff: boolean }
export const FORMATS = {
  /** Full realism: paddle out, 20 minutes, ten waves. */ pro: { length: 1200, warning: 300, quota: 10, counting: 2, restartAfter: 600, sendOff: true },
  /** A shorter heat that keeps every rule. */ club: { length: 600, warning: 120, quota: 8, counting: 2, restartAfter: 300, sendOff: false },
  /** Jet-ski assist: no paddle out, short heat. */ quick: { length: 360, warning: 60, quota: 6, counting: 2, restartAfter: 0, sendOff: false },
} satisfies Record<string, HeatFormat>;
export type Signal = 'before' | 'green' | 'yellow' | 'red';
export interface RuledWave { t: number; wave: number; score: number; /** Why it scored zero, if a rule did that. */ void?: 'early' | 'late' | 'interference' | 'quota' }
export interface RiderSheet { id: string; waves: RuledWave[]; interferences: number; /** Penalty on the second counting wave: 1 none, 0.5 halved, 0 lost. */ secondFactor: number; out: boolean; extra: number }
export interface Call { kind: 'interference'; by: string; on: string; priority: boolean; out: boolean }
interface Riding { id: string; wave: number; since: number; dir: -1 | 0 | 1; inside: number; /** Who this rider outranked, and was outranked by, at take-off. */ beat: Set<string>; lost: Set<string> }

export class HeatRules {
  readonly sheets = new Map<string, RiderSheet>(); /** Riders who have not used a wave yet: nobody outranks them. */ private fresh = new Set<string>(); /** Priority order of everyone else who is back in the take-off zone. */ private queue: string[] = [];
  /** Seconds a rider who dropped in has to get off the wave before it is called. */ static readonly GRACE = 2; private pending: { by: string; on: string; priority: boolean; t: number }[] = [];
  private riding = new Map<string, Riding>(); private blocked = new Set<string>(); restarted = false; calls: Call[] = [];
  constructor(readonly ids: string[], readonly fmt: HeatFormat) { for (const id of ids) { this.sheets.set(id, { id, waves: [], interferences: 0, secondFactor: 1, out: false, extra: 0 }); this.fresh.add(id); } }
  signal(t: number): Signal { return t < 0 ? 'before' : t >= this.fmt.length ? 'red' : t >= this.fmt.length - this.fmt.warning ? 'yellow' : 'green'; }
  /** True once, when a dead-flat first half means the heat starts again. The caller resets its clock. */
  shouldRestart(t: number) { if (this.restarted || !this.fmt.restartAfter || t < this.fmt.restartAfter) return false; for (const s of this.sheets.values()) if (s.waves.length) return false; return (this.restarted = true); }
  // ----- priority -----
  /** Priority order, best first. Riders who have not gone yet share the top; riders paddling back are not listed. */
  order(): string[][] { const out: string[][] = []; const f = [...this.fresh].filter(id => !this.sheets.get(id)!.out); if (f.length) out.push(f); for (const id of this.queue) out.push([id]); return out; }
  /** The rider with outright first priority, or null while nobody has it. */
  first(): string | null { const o = this.order(); return o.length && o[0].length === 1 && (this.fresh.size ? this.usedCount() > 0 : true) ? o[0][0] : null; }
  private usedCount() { return this.ids.length - this.fresh.size; }
  /** 1 = first priority. 0 = none (the heat has not sorted itself yet, or the rider is paddling back). */
  rank(id: string): number { if (this.fresh.has(id)) return this.fresh.size === 1 && this.usedCount() > 0 ? 1 : 0; const i = this.queue.indexOf(id); return i < 0 ? 0 : i + 1 + (this.fresh.size ? 1 : 0); }
  /** Does a have right of way over b by priority alone? */
  outranks(a: string, b: string) { if (a === b) return false; const fa = this.fresh.has(a), fb = this.fresh.has(b); if (fa || fb) return fa && !fb && this.usedCount() > 0; const ia = this.queue.indexOf(a), ib = this.queue.indexOf(b); return ia >= 0 && (ib < 0 || ia < ib); }
  private use(id: string) { this.fresh.delete(id); const i = this.queue.indexOf(id); if (i >= 0) this.queue.splice(i, 1); }
  /** The rider is back in the take-off zone and joins the end of the line. */
  returned(id: string) { if (this.fresh.has(id) || this.queue.includes(id) || this.riding.has(id) || this.sheets.get(id)!.out) return; this.queue.push(id); }
  /** A committed paddle that did not catch the wave. Costs priority, except for the rider already last in line, or one blocked by a higher-priority rider taking the same wave. */
  missed(id: string, wave: number) {
    if (this.blocked.has(id + ':' + wave)) return false; for (const r of this.riding.values()) if (r.wave === wave && r.beat.has(id)) return false;
    if (!this.fresh.has(id)) { const i = this.queue.indexOf(id); if (i < 0 || (i === this.queue.length - 1 && !this.fresh.size)) return false; }
    else if (this.fresh.size === this.ids.length) { /* nobody has gone: the first to commit drops to the back */ }
    this.use(id); this.queue.push(id); return true;
  }
  // ----- riding -----
  /** The rider is up and riding. `inside` is how close to the breaking curl they took off (larger = deeper); `dir` is the way they are going. Dropping in on someone starts the clock on a call: see review(). */
  takeoff(id: string, wave: number, t: number, dir: -1 | 0 | 1, inside: number): void {
    const me = this.sheets.get(id)!; if (me.out || this.riding.has(id)) return;
    for (const r of this.riding.values()) {
      if (r.wave !== wave || (r.dir && dir && r.dir !== dir)) continue; // a split peak: opposite directions are both fine
      const byPriority = r.beat.has(id), mine = r.lost.has(id);
      // without priority: first up owns the wave; if they went together (within half a second) the inside rider does
      const theirs = byPriority || (!mine && (t - r.since > 0.5 || r.inside >= inside));
      if (theirs) this.pending.push({ by: id, on: r.id, priority: byPriority, t }); else if (mine) { /* the rider with priority may take the wave; the other must pull out */ this.blocked.add(r.id + ':' + wave); }
    }
    const beat = new Set(this.ids.filter(o => this.outranks(id, o))), lost = new Set(this.ids.filter(o => this.outranks(o, id)));
    this.riding.set(id, { id, wave, since: t, dir, inside, beat, lost }); this.use(id);
  }
  /** Who is up on which wave, and whom each had right of way over (or gave it to) when they took off. */
  rides(): { id: string; wave: number; beat: string[]; lost: string[] }[] { return [...this.riding.values()].map(r => ({ id: r.id, wave: r.wave, beat: [...r.beat], lost: [...r.lost] })); }
  /** True while `id` has dropped in on someone and can still avoid the call by getting off the wave. */
  warned(id: string) { return this.pending.some(p => p.by === id); }
  /** Call every tick. A rider who dropped in and is still on the wave after the grace time gets the call; one who pulled straight off does not. */
  review(t: number): Call[] { if (!this.pending.length) return []; const out: Call[] = []; this.pending = this.pending.filter(p => { if (!this.riding.has(p.by) || !this.riding.has(p.on)) return false; if (t - p.t < HeatRules.GRACE) return true; out.push(this.interfere(p.by, p.on, p.priority)); return false; }); return out; }
  private interfere(by: string, on: string, priority: boolean): Call {
    const s = this.sheets.get(by)!; s.interferences++; s.secondFactor = Math.min(s.secondFactor, priority ? 0 : 0.5); if (s.interferences >= 2 && this.fmt.sendOff) s.out = true; this.sheets.get(on)!.extra++;
    const c: Call = { kind: 'interference', by, on, priority, out: s.out }; this.calls.push(c); this.fouled.add(by); return c;
  }
  private fouled = new Set<string>();
  /** The ride is over. `momentumAt` is when the rider first had the wave: a wave caught before the start or after the end horn scores nothing. Returns the wave as booked. */
  finish(id: string, t: number, score: number): RuledWave | null {
    const r = this.riding.get(id), s = this.sheets.get(id)!; if (!r) return null; this.riding.delete(id); this.pending = this.pending.filter(p => p.by !== id && p.on !== id);
    const w: RuledWave = { t: r.since, wave: r.wave, score: Math.round(score * 100) / 100 }; const counted = s.waves.filter(x => x.void !== 'early' && x.void !== 'late').length;
    if (r.since < 0) w.void = 'early'; else if (r.since >= this.fmt.length) w.void = 'late'; else if (this.fouled.has(id)) w.void = 'interference'; else if (counted >= this.fmt.quota + s.extra) w.void = 'quota';
    this.fouled.delete(id); if (w.void) w.score = 0; if (w.void !== 'late') s.waves.push(w); void t; return w;
  }
  /** The rider pulled straight off: no wave is booked, though the turn in the line is spent. */
  abandon(id: string) { this.riding.delete(id); this.fouled.delete(id); this.pending = this.pending.filter(p => p.by !== id && p.on !== id); }
  isRiding(id: string) { return this.riding.has(id); }
  wavesLeft(id: string) { const s = this.sheets.get(id)!; return Math.max(0, this.fmt.quota + s.extra - s.waves.filter(x => x.void !== 'early').length); }
  // ----- results -----
  /** Counting total: best wave plus the penalised second best (and so on for formats counting more). */
  total(id: string) { const s = this.sheets.get(id)!, best = s.waves.map(w => w.score).sort((a, b) => b - a).slice(0, this.fmt.counting); return Math.round(best.reduce((a, v, i) => a + v * (i === 0 ? 1 : s.secondFactor), 0) * 100) / 100; }
  best(id: string) { return this.sheets.get(id)!.waves.map(w => w.score).sort((a, b) => b - a).slice(0, this.fmt.counting); }
  standings() { const rows = this.ids.map(id => ({ id, total: this.total(id), best: this.best(id), place: 0, sheet: this.sheets.get(id)! })); rows.sort((a, b) => b.total - a.total || (b.best[0] ?? 0) - (a.best[0] ?? 0)); rows.forEach((r, i) => { r.place = i && rows[i - 1].total === r.total && (rows[i - 1].best[0] ?? 0) === (r.best[0] ?? 0) ? rows[i - 1].place : i + 1; }); return rows; }
  /** What `id` needs on one wave to reach `place` (1 = win). 0 if already there; null if one wave cannot do it. */
  needs(id: string, place = 1): number | null {
    const rows = this.standings(), me = rows.find(r => r.id === id)!; if (me.place <= place) return 0; const target = rows[place - 1].total, s = me.sheet, b = me.best;
    // a new score x replaces the lower counting wave; it may become the best or the second best
    for (let x = 0.01; x <= 10.001; x += 0.01) { const two = [...b, x].sort((p, q) => q - p).slice(0, this.fmt.counting), tot = two.reduce((a, v, i) => a + v * (i === 0 ? 1 : s.secondFactor), 0); if (tot > target + 1e-9) return Math.round(x * 100) / 100; }
    return null;
  }
}
