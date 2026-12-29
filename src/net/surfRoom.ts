// A room for heats between friends: who is in, what they will surf, and the hand-over to and from each heat.
// The host's browser owns the room. Guests ask; the host decides and tells everyone.
import { openRoom, joinRoom, type Wire, type Door, type Trouble } from './link';
import { HostNet, GuestHeat, SURF_PROTOCOL } from './surfNet';
import { LiveHeat, VESTS, type HeatRider, type RunHeat } from '../sim/liveHeat';
import { FORMATS } from '../sim/heatRules';
import { SPOTS } from '../sim/spots';
import { spotSurf } from '../sim/surfSetup';
import { DEFAULT_LOOK, type RiderLook } from '../render/riderModel';

export type FormatId = keyof typeof FORMATS;
export type Swell = 1 | 1.5 | 2;
export interface RoomOpts { spot: string; format: FormatId; ret: 'ski' | 'paddle'; /** Wave size against the usual day. */ size: Swell }
export interface Seat { id: string; name: string; look: RiderLook; ready: boolean; host: boolean }
export interface ResultRow { id: string; name: string; vest: number; total: number; best: number[]; place: number; waves: { score: number; void?: string }[] }
export interface RoomState { phase: 'lobby' | 'heat' | 'results'; opts: RoomOpts; seats: Seat[]; heatNo: number; last: ResultRow[] | null }
export interface HeatCard { n: number; opts: RoomOpts; seed: number; riders: (HeatRider & { look: RiderLook })[]; zero: number }
export interface RoomHooks { /** The room changed: redraw. */ change(): void; /** A heat starts: run `make()` in the game shell. */ start(card: HeatCard, me: string, make: () => RunHeat): void; /** The room is gone. */ closed(why: string): void }
export interface Room { readonly code: string; readonly hosting: boolean; readonly me: string; readonly state: RoomState; ready(on: boolean): void; setOpts(o: Partial<RoomOpts>): void; start(): string | null; finish(heat: RunHeat): void; toLobby(): void; leave(): void }
export const MAX_SEATS = 4, ROOM_OPTS: RoomOpts = { spot: SPOTS[0].id, format: 'quick', ret: 'ski', size: 1 };

// ----- cleaning -----
const str = (v: unknown, n: number) => (typeof v === 'string' ? v : '').slice(0, n), num = (v: unknown, lo: number, hi: number, d = lo) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d), arr = (v: unknown, n: number): any[] => (Array.isArray(v) ? v.slice(0, n) : []), col = (v: unknown, d: number) => num(v, 0, 0xffffff, d) | 0;
export const cleanName = (s: unknown) => str(s, 40).replace(/[^\p{L}\p{N} _.'-]/gu, '').trim().slice(0, 14) || 'Rider';
export const cleanLook = (l: any): RiderLook => { const d = DEFAULT_LOOK; return { deck: col(l?.deck, d.deck), slick: col(l?.slick, d.slick), rail: col(l?.rail, d.rail), suit: col(l?.suit, d.suit), suit2: col(l?.suit2, d.suit2), skin: col(l?.skin, d.skin), hair: col(l?.hair, d.hair), fins: col(l?.fins, d.fins), tail: l?.tail === 'bat' ? 'bat' : 'crescent', cut: idx(l?.cut, 7), hat: idx(l?.hat, 3), hatColor: col(l?.hatColor, 0xf2efe6), build: idx(l?.build, 2), outfit: idx(l?.outfit, 2) }; };
function idx(v: any, max: number) { return Number.isInteger(v) && v >= 0 && v <= max ? v : 0; }
export const cleanOpts = (o: any, d: RoomOpts = ROOM_OPTS): RoomOpts => ({ spot: SPOTS.some(s => s.id === o?.spot) ? o.spot : d.spot, format: o?.format in FORMATS ? o.format : d.format, ret: o?.ret === 'paddle' ? 'paddle' : o?.ret === 'ski' ? 'ski' : d.ret, size: o?.size === 1 || o?.size === 1.5 || o?.size === 2 ? o.size : d.size });
const cleanSeat = (s: any): Seat => ({ id: str(s?.id, 12).replace(/[^a-z0-9]/g, '') || 'x', name: cleanName(s?.name), look: cleanLook(s?.look), ready: !!s?.ready, host: !!s?.host });
const cleanRow = (r: any): ResultRow => ({ id: str(r?.id, 12), name: cleanName(r?.name), vest: col(r?.vest, 0xffffff), total: num(r?.total, 0, 20), best: arr(r?.best, 3).map(b => num(b, 0, 10)), place: num(r?.place, 1, 4) | 0, waves: arr(r?.waves, 30).map(w => ({ score: num(w?.score, 0, 10), void: w?.void ? str(w.void, 16) : undefined })) });
export const cleanState = (s: any): RoomState => ({ phase: (['lobby', 'heat', 'results'] as const).find(p => p === s?.phase) ?? 'lobby', opts: cleanOpts(s?.opts), seats: arr(s?.seats, MAX_SEATS).map(cleanSeat), heatNo: num(s?.heatNo, 0, 999) | 0, last: s?.last ? arr(s.last, MAX_SEATS).map(cleanRow) : null });
export function cleanCard(c: any): HeatCard | null { const riders = arr(c?.riders, MAX_SEATS).map((r, i) => ({ id: str(r?.id, 12).replace(/[^a-z0-9]/g, ''), name: cleanName(r?.name), vest: VESTS[i], human: true, look: cleanLook(r?.look) })); if (!riders.length || riders.some(r => !r.id) || new Set(riders.map(r => r.id)).size !== riders.length) return null; return { n: num(c?.n, 0, 999) | 0, opts: cleanOpts(c?.opts), seed: num(c?.seed, 0, 0xffffffff) >>> 0, riders, zero: num(c?.zero, 0, 1e7) | 0 }; }
export const troubleText = (t: Trouble | string) => ({ 'no-room': 'There is no room with that code. The host may have closed it.', blocked: 'Found the room, but could not connect to the host. One of the two networks is blocking direct connections.', offline: 'Could not reach the meeting point (0.peerjs.com) after three tries. An ad blocker, VPN or a work or school network may be blocking it: try turning those off, or another network such as a phone hotspot.', taken: 'That room code is in use. Try again.', full: 'That room is full.', busy: 'A heat is running in that room. Join when it ends.', old: 'The host is running a different version of the game. Both reload the page and try again.', other: 'Something went wrong with the connection.' } as Record<string, string>)[t] ?? 'Something went wrong with the connection.';
const rowsOf = (heat: RunHeat): ResultRow[] => heat.standings().map(r => ({ id: r.id, name: heat.rider(r.id).name, vest: heat.rider(r.id).vest, total: r.total, best: r.best, place: r.place, waves: heat.sheet(r.id) }));
const sessionOf = (c: HeatCard) => { const s = spotSurf(c.opts.spot, c.seed, c.opts.size); return { surf: s, session: { returnMode: c.opts.ret, side: s.side, ...(s.lineup ? { lineup: s.lineup } : {}) } }; };

export class HostRoom implements Room {
  readonly hosting = true; readonly me = 'host'; state: RoomState; private wires = new Map<string, Wire>(); private door: Door | null = null; private net: HostNet | null = null; private n = 0;
  private constructor(readonly code: string, name: string, look: RiderLook, private hooks: RoomHooks, opts: RoomOpts) { this.state = { phase: 'lobby', opts, seats: [{ id: 'host', name: cleanName(name), look, ready: true, host: true }], heatNo: 0, last: null }; }
  static async open(code: string, name: string, look: RiderLook, hooks: RoomHooks, opts: RoomOpts = ROOM_OPTS): Promise<HostRoom> { const r = new HostRoom(code, name, look, hooks, opts); r.door = await openRoom(code, w => r.knock(w), t => hooks.closed(troubleText(t))); return r; }
  private tell() { for (const w of this.wires.values()) w.say({ t: 'room', s: this.state }); this.hooks.change(); }
  private knock(w: Wire) {
    let id = ''; const no = (why: string) => { w.say({ t: 'no', why }); setTimeout(() => w.close(), 300); };
    w.onSay = m => {
      if (!id) { if (m?.t !== 'hello') return; if (m.v !== SURF_PROTOCOL) return no('old'); if (this.state.phase !== 'lobby') return no('busy'); if (this.state.seats.length >= MAX_SEATS) return no('full');
        id = 'g' + ++this.n; this.wires.set(id, w); this.state.seats.push({ id, name: cleanName(m.name), look: cleanLook(m.look), ready: false, host: false }); w.say({ t: 'in', you: id }); this.tell(); return; }
      const seat = this.state.seats.find(s => s.id === id); if (!seat) return; if (m?.t === 'ready' && this.state.phase !== 'heat') { seat.ready = !!m.on; this.tell(); } else if (m?.t === 'bye') w.onGone();
    };
    w.onGone = () => { if (!id || !this.wires.has(id)) return; this.wires.delete(id); if (this.state.phase !== 'heat') this.state.seats = this.state.seats.filter(s => s.id !== id); this.tell(); };
  }
  ready() {} setOpts(o: Partial<RoomOpts>) { if (this.state.phase === 'heat') return; this.state.opts = cleanOpts({ ...this.state.opts, ...o }, this.state.opts); this.tell(); }
  /** Start the heat. Returns why not, if it cannot start. */
  start(): string | null {
    const st = this.state; if (st.phase === 'heat') return 'A heat is already running.'; if (st.seats.some(s => !s.ready)) return 'Not everyone is ready.';
    st.seats = st.seats.filter(s => s.host || this.wires.has(s.id)); const seed = (Math.random() * 0xffffffff) >>> 0, riders = st.seats.map((s, i) => ({ id: s.id, name: s.name, vest: VESTS[i], human: true, look: s.look })), { surf, session } = sessionOf({ opts: st.opts, seed } as HeatCard);
    const heat = new LiveHeat({ field: surf.field, riders, format: FORMATS[st.opts.format], seed, session }), card: HeatCard = { n: ++st.heatNo, opts: st.opts, seed, riders, zero: heat.zeroTick };
    const wires = new Map([...this.wires].filter(([id]) => riders.some(r => r.id === id))); this.net = new HostNet(heat, wires); st.phase = 'heat'; for (const s of st.seats) if (!s.host) s.ready = false;
    for (const [, w] of wires) w.say({ t: 'start', card }); this.tell(); this.hooks.start(card, 'host', () => heat); return null;
  }
  finish(heat: RunHeat) { if (this.state.phase !== 'heat') return; this.net?.close(); this.net = null; this.state.seats = this.state.seats.filter(s => s.host || this.wires.has(s.id)); this.state.last = rowsOf(heat); this.state.phase = 'results'; this.tell(); }
  toLobby() { if (this.state.phase === 'results') { this.state.phase = 'lobby'; this.tell(); } }
  leave() { this.net?.close(); for (const w of this.wires.values()) { w.say({ t: 'no', why: 'closed' }); w.close(); } this.wires.clear(); this.door?.close(); }
}

export class GuestRoom implements Room {
  readonly hosting = false; me = ''; state: RoomState = { phase: 'lobby', opts: ROOM_OPTS, seats: [], heatNo: 0, last: null }; private heat: GuestHeat | null = null; private left = false;
  private constructor(readonly code: string, private wire: Wire, private hooks: RoomHooks) {}
  static async join(code: string, name: string, look: RiderLook, hooks: RoomHooks): Promise<GuestRoom> {
    const wire = await joinRoom(code), r = new GuestRoom(code, wire, hooks);
    return new Promise((ok, no) => {
      const slow = setTimeout(() => { wire.close(); no('other'); }, 8000);
      wire.onSay = m => {
        if (m?.t === 'in' && !r.me) { r.me = str(m.you, 12); }
        else if (m?.t === 'room') { r.state = cleanState(m.s); if (r.me && r.state.seats.some(s => s.id === r.me)) { clearTimeout(slow); ok(r); } if (r.state.phase !== 'heat' && r.heat) { r.heat.close(); r.heat = null; } hooks.change(); }
        else if (m?.t === 'start') { const card = cleanCard(m.card); if (!card || !card.riders.some(x => x.id === r.me)) return; const { surf, session } = sessionOf(card); hooks.start(card, r.me, () => (r.heat = new GuestHeat(surf.field, card.riders, r.me, FORMATS[card.opts.format], wire, session, card.zero))); }
        else if (m?.t === 'no') { clearTimeout(slow); r.left = true; const why = str(m.why, 12); if (r.me) hooks.closed(why === 'closed' ? 'The host closed the room.' : troubleText(why)); else no(why); wire.close(); }
      };
      wire.onGone = () => { clearTimeout(slow); if (!r.left) { r.left = true; if (r.me) hooks.closed('Lost the connection to the host.'); else no('other'); } };
      wire.say({ t: 'hello', v: SURF_PROTOCOL, name: cleanName(name), look });
    });
  }
  ready(on: boolean) { this.wire.say({ t: 'ready', on }); } setOpts() {} start() { return 'Only the host can start the heat.'; } finish() {} toLobby() {}
  leave() { this.left = true; this.heat?.close(); this.wire.say({ t: 'bye' }); this.wire.close(); }
}
