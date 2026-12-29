import { describe, it, expect } from 'vitest';
import { packStates, readStates, STATE_BYTES } from '../src/net/surfCodec';
import { cleanReport, cleanWord, HostNet, GuestHeat } from '../src/net/surfNet';
import { LiveHeat, VESTS } from '../src/sim/liveHeat';
import { FORMATS } from '../src/sim/heatRules';
import { WaveField } from '../src/peel/wave';
import { noIntent } from '../src/peel/pilot';
import type { Wire } from '../src/net/link';
import type { NetState } from '../src/peel/session';

const st = (o: Partial<NetState> = {}): NetState => ({ tick: 1234, p: [12.5, 0.4, -3.25], q: [0, 0.6, 0, 0.8], v: [3.21, -0.5, 7], phase: 'riding', active: true, inBarrel: true, airborne: false, inFoam: false, diving: false, kick: 0.5, wave: 17, committed: -1, ...o });
/** Two wire ends joined in memory; messages are delivered when `flush` is called, as a network would. */
function pair(): { a: Wire; b: Wire; flush(): void } {
  const q: (() => void)[] = [], mk = (id: string): Wire => ({ id, say() {}, fast() {}, close() {}, onSay: () => {}, onFast: () => {}, onGone: () => {} }), a = mk('guest'), b = mk('host');
  a.say = m => { const c = JSON.parse(JSON.stringify(m)); q.push(() => b.onSay(c)); }; b.say = m => { const c = JSON.parse(JSON.stringify(m)); q.push(() => a.onSay(c)); }; a.fast = x => q.push(() => b.onFast(x)); b.fast = x => q.push(() => a.onFast(x));
  return { a, b, flush: () => { while (q.length) q.shift()!(); } };
}
describe('surf net', () => {
  it('rider states survive the wire', () => { const b = packStates([{ slot: 2, state: st() }, { slot: 0, state: st({ phase: 'ski', wave: -1, committed: 9, active: false }) }]); expect(b.byteLength).toBe(2 + 2 * STATE_BYTES); const r = readStates(b)!; expect(r).toHaveLength(2); expect(r[0].slot).toBe(2); expect(r[0].state.p[0]).toBeCloseTo(12.5); expect(r[0].state.q[3]).toBeCloseTo(0.8, 3); expect(r[0].state.v[0]).toBeCloseTo(3.21, 2); expect(r[0].state).toMatchObject({ phase: 'riding', inBarrel: true, wave: 17, committed: -1, tick: 1234 }); expect(r[1].state).toMatchObject({ phase: 'ski', wave: -1, committed: 9, active: false }); });
  it('rejects malformed packets and wild values', () => { expect(readStates(new ArrayBuffer(3))).toBeNull(); const b = packStates([{ slot: 1, state: st({ p: [1e9, 0, 0] }) }]); expect(readStates(b)).toBeNull(); expect(readStates(packStates([{ slot: 7, state: st() }]))).toBeNull(); const z = packStates([{ slot: 1, state: st({ q: [0, 0, 0, 0] }) }]); expect(readStates(z)).toBeNull(); });
  it('cleans reports and heat words', () => { expect(cleanReport({ kind: 'end', ride: { time: 1e9, wave: 'x', why: 'a'.repeat(99) }, facts: { moves: [{ id: 'rollo', quality: 5 }, { id: 'nope' }], barrel: NaN } }, 'g')).toMatchObject({ kind: 'end', ride: { rider: 'g', time: 120, wave: 0 }, facts: { barrel: 0, moves: [{ id: 'rollo', quality: 1 }] } }); expect(cleanReport({ kind: 'explode' }, 'g')).toBeNull(); expect(cleanWord({ rows: [{ id: 'a' }] }, ['a', 'b'])).toBeNull(); expect(cleanWord({ rows: [{ id: 'a', total: 99 }, { id: 'b' }], order: [['a', 'zz']], needs: { a: null } }, ['a', 'b'])).toMatchObject({ rows: [{ id: 'a', total: 20 }, { id: 'b' }], order: [['a']], needs: { a: null, b: 0 } }); });
  it('a guest rides, the host judges, and both agree on the result', () => {
    const riders = [{ id: 'h', name: 'Host', vest: VESTS[0], human: true }, { id: 'g', name: 'Guest', vest: VESTS[1], human: true }], L = 0.45, c = Math.sqrt(L), fmt = { ...FORMATS.quick, length: 60, warning: 20 };
    const heat = new LiveHeat({ field: new WaveField({ scale: L }), riders, format: fmt, seed: 5 }), w = pair(), host = new HostNet(heat, new Map([['g', w.b]])), guest = new GuestHeat(new WaveField({ scale: L }), riders, 'g', fmt, w.a, {}, heat.zeroTick), it = noIntent(), feed: string[] = [];
    const me = guest.session.surfer('g'); let caught = false;
    for (let i = 0; i < 100 * 180 && !heat.over; i++) { heat.step(); heat.drain(); it.go = me.phase === 'lineup' && me.eta < 4 * c && me.eta > -1 && guest.clock > 0; if (me.phase === 'inside' && me.phaseTime > 2) guest.session.callSki(me); guest.step({ g: it }); if (i % 3 === 0) w.flush(); for (const f of guest.drain()) feed.push(f.kind); if (me.phase === 'riding') caught = true; }
    w.flush(); expect(caught).toBe(true); expect(feed).toContain('score'); expect(feed).toContain('horn'); expect(guest.over).toBe(true);
    expect(guest.standings().map(r => [r.id, r.total])).toEqual(heat.standings().map(r => [r.id, r.total])); expect(heat.total('g')).toBeGreaterThan(0); expect(guest.sheet('g').length).toBe(heat.sheet('g').length);
    // the host saw the guest's rider move, and the guest saw the host's rider sit there
    const seen = heat.session.surfer('g').board.p, real = me.board.p; expect(Math.hypot(seen[0] - real[0], seen[2] - real[2])).toBeLessThan(6); host.close(); guest.close();
  }, 120000);
});
