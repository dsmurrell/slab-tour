import type { DataConnection, Peer as PeerT } from 'peerjs';
/** One other player. `say` always arrives, in order. `fast` may be lost, and never holds anything up. */
export interface Wire { id: string; say(m: unknown): void; fast(b: ArrayBuffer): void; close(): void; onSay: (m: any) => void; onFast: (b: ArrayBuffer) => void; onGone: () => void }
export interface Door { code: string; close(): void }
export type Trouble = 'no-room' | 'blocked' | 'offline' | 'taken' | 'other';
const PRE = 'slab-tour-', ABC = 'abcdefghjkmnpqrstuvwxyz23456789';
export const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), x => ABC[x % ABC.length]).join('');
export const cleanCode = (s: string) => { const t = s.trim(), m = /[#&]join=([a-z0-9]+)/i.exec(t); const c = (m ? m[1] : t).toLowerCase().replace(/[^a-z0-9]/g, ''); return c.length === 8 ? c : null; };
const trouble = (t: string): Trouble => t === 'peer-unavailable' ? 'no-room' : t === 'unavailable-id' ? 'taken' : t === 'network' || t === 'server-error' || t === 'socket-error' || t === 'socket-closed' ? 'offline' : t === 'webrtc' || t === 'browser-incompatible' ? 'blocked' : 'other';

/** ?net=local joins tabs of one browser without any network, for tests. */
const local = () => new URLSearchParams(location.search).get('net') === 'local';
class LocalWire implements Wire {
  onSay = (_: any) => {}; onFast = (_: ArrayBuffer) => {}; onGone = () => {}; private open = true;
  constructor(public id: string, private ch: BroadcastChannel, private to: string, private from: string) { ch.addEventListener('message', this.hear); addEventListener('pagehide', () => this.close()); }
  private hear = (e: MessageEvent) => { const m = e.data; if (!this.open || m.to !== this.from || m.from !== this.to) return; if (m.k === 'say') this.onSay(m.m); else if (m.k === 'fast') this.onFast(m.m); else if (m.k === 'bye') { this.open = false; this.onGone(); } };
  private put(k: string, m?: unknown) { if (this.open) this.ch.postMessage({ k, m, to: this.to, from: this.from }); }
  say(m: unknown) { this.put('say', JSON.parse(JSON.stringify(m))); } fast(b: ArrayBuffer) { this.put('fast', b); } close() { this.put('bye'); this.open = false; this.ch.removeEventListener('message', this.hear); }
}
class PeerWire implements Wire {
  onSay = (_: any) => {}; onFast = (_: ArrayBuffer) => {}; onGone = () => {}; private quick: RTCDataChannel | null = null; private gone = false; private early: any[] | null = [];
  constructor(public id: string, private c: DataConnection) {
    // PeerJS only offers channels that resend. Positions want the opposite, so open our own beside it.
    try { const q = this.quick = c.peerConnection.createDataChannel('fast', { negotiated: true, id: 100, ordered: false, maxRetransmits: 0 }); q.binaryType = 'arraybuffer'; q.onmessage = e => { if (e.data instanceof ArrayBuffer) this.onFast(e.data); }; } catch { this.quick = null; }
    c.on('data', m => { if (this.early) this.early.push(m); else this.onSay(m); }); const end = () => { if (this.gone) return; this.gone = true; this.onGone(); }; c.on('close', end); c.on('error', end); c.peerConnection.addEventListener('connectionstatechange', () => { if (['failed', 'closed'].includes(c.peerConnection.connectionState)) end(); }); queueMicrotask(() => { const q = this.early!; this.early = null; q.forEach(m => this.onSay(m)); });
  }
  say(m: unknown) { if (!this.gone && this.c.open) void this.c.send(m); } fast(b: ArrayBuffer) { const q = this.quick; if (q?.readyState === 'open' && q.bufferedAmount < 65536) q.send(b); }
  close() { this.gone = true; setTimeout(() => this.c.close(), 150); }
}
const peer = async (id?: string): Promise<PeerT> => { const { Peer } = await import('peerjs'); return id ? new Peer(id, { debug: 0 }) : new Peer({ debug: 0 }); };

export async function openRoom(code: string, onWire: (w: Wire) => void, onTrouble: (t: Trouble) => void): Promise<Door> {
  if (local()) { const ch = new BroadcastChannel(PRE + code); ch.addEventListener('message', e => { const m = e.data; if (m.k === 'knock') { onWire(new LocalWire(m.from, ch, m.from, 'host')); ch.postMessage({ k: 'in', to: m.from, from: 'host' }); } }); return { code, close: () => setTimeout(() => ch.close(), 100) }; }
  const p = await peer(PRE + code); let shut = false;
  return new Promise((ok, no) => {
    let up = false; const slow = setTimeout(() => { if (!up) { p.destroy(); no('offline'); } }, 15000); p.on('open', () => { clearTimeout(slow); if (up) return; up = true; ok({ code, close: () => { shut = true; setTimeout(() => p.destroy(), 300); } }); }); p.on('connection', c => c.on('open', () => onWire(new PeerWire(c.peer, c))));
    p.on('disconnected', () => { if (!shut && up) setTimeout(() => { if (!shut && !p.destroyed && p.disconnected) p.reconnect(); }, 2000); }); p.on('error', e => { const t = trouble(e.type); if (!up) { clearTimeout(slow); p.destroy(); no(t); } else if (t !== 'offline' && t !== 'no-room') onTrouble(t); });
  });
}
/** Joins a room. The meeting point is a free public service that drops the odd connection, so an unreachable one is tried three times before giving up. */
export async function joinRoom(code: string): Promise<Wire> { for (let n = 0; ; n++) { try { return await joinOnce(code); } catch (t) { if (t !== 'offline' || n >= 2) throw t; await new Promise(r => setTimeout(r, 1200)); } } }
async function joinOnce(code: string): Promise<Wire> {
  if (local()) { const ch = new BroadcastChannel(PRE + code), me = newCode(); return new Promise((ok, no) => { const t = setTimeout(() => { ch.close(); no('no-room'); }, 3000); ch.addEventListener('message', function f(e) { if (e.data.k === 'in' && e.data.to === me) { clearTimeout(t); ch.removeEventListener('message', f); ok(new LocalWire('host', ch, 'host', me)); } }); ch.postMessage({ k: 'knock', from: me }); }); }
  const p = await peer(), met0 = 12000; return new Promise((ok, no) => {
    let done = false, met = false; const fail = (t: Trouble) => { if (done) return; done = true; clearTimeout(limit); p.destroy(); no(t); }; const limit = setTimeout(() => fail(met ? 'blocked' : 'offline'), met0); p.on('error', e => fail(trouble(e.type)));
    p.on('open', () => { if (met) return; met = true; const c = p.connect(PRE + code, { reliable: true, serialization: 'json' }); c.on('open', () => { if (done) return; done = true; clearTimeout(limit); const w = new PeerWire('host', c), shut = w.close.bind(w); w.close = () => { shut(); setTimeout(() => p.destroy(), 400); }; ok(w); }); });
  });
}
