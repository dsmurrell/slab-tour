// Vector and quaternion helpers, ported from PEEL (CC0), peel.js lines 16-26.
// Pure functions on tuples. Quaternions are [x, y, z, w].

export type Vec3 = [number, number, number];
export type Quat = [number, number, number, number];
/** Anything indexable as a 3-vector (a Quat's first three entries count). */
export type V3Like = readonly [number, number, number, ...number[]];

export const PI = Math.PI;
export const TAU = 2 * PI;

export const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
/** Quintic smootherstep from a to b. */
export const smooth = (a: number, b: number, x: number): number => {
  x = clamp((x - a) / (b - a), 0, 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
};

export const add = (a: V3Like, b: V3Like): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3Like, b: V3Like): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3Like, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: V3Like, b: V3Like): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3Like, b: V3Like): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const length = (a: V3Like): number => Math.hypot(a[0], a[1], a[2]);
export const unit = (a: V3Like): Vec3 => mul(a, 1 / (length(a) || 1));
/** Component of a perpendicular to the unit vector n. */
export const project = (a: V3Like, n: V3Like): Vec3 => sub(a, mul(n, dot(a, n)));

export const qmul = (a: Quat, b: Quat): Quat => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
export const qrot = (q: Quat, v: V3Like): Vec3 => {
  const t = mul(cross(q, v), 2);
  return add(v, add(mul(t, q[3]), cross(q, t)));
};
export const qinv = (q: Quat): Quat => [-q[0], -q[1], -q[2], q[3]];
export function qaxis(a: V3Like, angle: number): Quat {
  const s = Math.sin(angle / 2);
  return [a[0] * s, a[1] * s, a[2] * s, Math.cos(angle / 2)];
}
/** Quaternion of the rotation whose columns are f (forward), n (normal), r (right). */
export function qbasis(f: V3Like, n: V3Like, r: V3Like): Quat {
  const m00 = f[0], m01 = n[0], m02 = r[0], m10 = f[1], m11 = n[1], m12 = r[1], m20 = f[2], m21 = n[2], m22 = r[2];
  const trace = m00 + m11 + m22;
  let q: Quat, s: number;
  if (trace > 0) {
    s = Math.sqrt(trace + 1) * 2;
    q = [(m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s, s / 4];
  } else if (m00 > m11 && m00 > m22) {
    s = Math.sqrt(1 + m00 - m11 - m22) * 2;
    q = [s / 4, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s];
  } else if (m11 > m22) {
    s = Math.sqrt(1 + m11 - m00 - m22) * 2;
    q = [(m01 + m10) / s, s / 4, (m12 + m21) / s, (m02 - m20) / s];
  } else {
    s = Math.sqrt(1 + m22 - m00 - m11) * 2;
    q = [(m02 + m20) / s, (m12 + m21) / s, s / 4, (m10 - m01) / s];
  }
  return q;
}
