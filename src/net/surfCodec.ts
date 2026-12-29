// Rider states on the fast channel: 38 bytes each, 20 a second.
import { phaseIndex, phaseAt, type NetState } from '../peel/session';
export const SURF_PROTOCOL = 1, STATE = 3, STATE_BYTES = 38;
const q15 = (v: number) => Math.max(-32767, Math.min(32767, Math.round(v * 32767))), cm = (v: number) => Math.max(-32767, Math.min(32767, Math.round(v * 100)));
/** One or more riders in one packet: [type, count, then per rider: slot, state]. */
export function packStates(list: { slot: number; state: NetState }[]): ArrayBuffer {
  const buf = new ArrayBuffer(2 + list.length * STATE_BYTES), d = new DataView(buf); d.setUint8(0, STATE); d.setUint8(1, list.length); let o = 2;
  for (const { slot, state: s } of list) {
    d.setUint8(o, slot); d.setUint32(o + 1, s.tick >>> 0); for (let i = 0; i < 3; i++) d.setFloat32(o + 5 + i * 4, s.p[i]); for (let i = 0; i < 4; i++) d.setInt16(o + 17 + i * 2, q15(s.q[i])); for (let i = 0; i < 3; i++) d.setInt16(o + 25 + i * 2, cm(s.v[i]));
    d.setUint8(o + 31, phaseIndex(s.phase) | (s.active ? 8 : 0) | (s.inBarrel ? 16 : 0) | (s.airborne ? 32 : 0) | (s.inFoam ? 64 : 0) | (s.diving ? 128 : 0)); d.setUint8(o + 32, Math.round(Math.max(0, Math.min(1, s.kick)) * 255));
    d.setUint16(o + 33, s.wave < 0 ? 0xffff : s.wave & 0xffff); d.setUint16(o + 35, s.committed < 0 ? 0xffff : s.committed & 0xffff); d.setUint8(o + 37, 0); o += STATE_BYTES;
  }
  return buf;
}
/** Null for anything that is not a well-formed state packet. Numbers are checked: a bad peer cannot plant NaN or fling a rider across the map. */
export function readStates(buf: ArrayBuffer, maxSlot = 3): { slot: number; state: NetState }[] | null {
  if (buf.byteLength < 2) return null; const d = new DataView(buf); if (d.getUint8(0) !== STATE) return null; const n = d.getUint8(1); if (n > 8 || buf.byteLength !== 2 + n * STATE_BYTES) return null; const out: { slot: number; state: NetState }[] = []; let o = 2;
  for (let k = 0; k < n; k++, o += STATE_BYTES) {
    const slot = d.getUint8(o), p: [number, number, number] = [d.getFloat32(o + 5), d.getFloat32(o + 9), d.getFloat32(o + 13)], q: [number, number, number, number] = [0, 0, 0, 1], v: [number, number, number] = [0, 0, 0]; if (slot > maxSlot) return null;
    if (!p.every(Number.isFinite) || Math.abs(p[0]) > 2000 || Math.abs(p[2]) > 2000 || Math.abs(p[1]) > 60) return null; let len = 0; for (let i = 0; i < 4; i++) { q[i] = d.getInt16(o + 17 + i * 2) / 32767; len += q[i] * q[i]; } if (len < 0.5) return null; len = Math.sqrt(len); for (let i = 0; i < 4; i++) q[i] /= len; for (let i = 0; i < 3; i++) v[i] = d.getInt16(o + 25 + i * 2) / 100;
    const f = d.getUint8(o + 31), w = d.getUint16(o + 33), c = d.getUint16(o + 35);
    out.push({ slot, state: { tick: d.getUint32(o + 1), p, q, v, phase: phaseAt(f & 7), active: !!(f & 8), inBarrel: !!(f & 16), airborne: !!(f & 32), inFoam: !!(f & 64), diving: !!(f & 128), kick: d.getUint8(o + 32) / 255, wave: w === 0xffff ? -1 : w, committed: c === 0xffff ? -1 : c } });
  }
  return out;
}
