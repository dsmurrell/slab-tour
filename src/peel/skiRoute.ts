// The way the jet ski takes a rider back to the line-up. It is faster than the waves, so it never has to go through one:
// it runs clear of the white water, goes out through the channel, and comes in behind the take-off. A wave is only ever
// crossed where it is a low, unbroken swell. Found by stepping a grid of places forward in time; the waves are known in advance.
import type { Wave, WaveField } from './wave';

export interface SkiRoute { /** Places [x, z] the ski passes, `dt` seconds apart. */ points: [number, number][]; dt: number; /** 0: only low swells crossed. Higher: there was no clean way out and the rule was eased that many times. */ eased: number; /** It goes through no white water and no high wave. */ clean: boolean }
/** How high a crossed wave may be against the biggest part of it, and in metres per unit of wave scale: strict first, then eased. */
const RULES = [0.3, 0.42, 0.55];
const MOVES: [number, number][] = [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [1, -1], [-1, 1], [-1, -1], [2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]];

/** Height of `w` as its crest goes over (x, z), and whether it is white water there. */
export function crestAt(f: WaveField, w: Wave, x: number, z: number): { high: number; broken: boolean } {
  const at = f.passage(w, x, z), c = Math.sqrt(f.scale), d = f.details(x, at, w); let high = 0; for (const k of [-0.45, 0, 0.45]) high = Math.max(high, f.heightAt(x, z, at + k * c)); return { high, broken: d.age > 0 && high > 0.3 * f.scale };
}
export const skiSpeed = (L: number) => 13 + 8 * L;

export function skiRoute(f: WaveField, from: [number, number], to: [number, number], side: number, t0: number): SkiRoute {
  const L = f.scale, c = Math.sqrt(L), cell = 9 * L, dt = 2 * cell / skiSpeed(L), x0 = to[0] - side * 14 * cell, nx = 46, z0 = to[1] - 5 * cell, nz = 30, N = nx * nz;
  const X = (i: number) => x0 + side * i * cell, Z = (j: number) => z0 + j * cell, steps = Math.ceil(40 * c / dt);
  const waves = new Map<number, Wave>(); for (let t = t0 - 6 * c; t < t0 + 60 * c; t += 2) for (const w of f.waves(t)) waves.set(w.id, w); const ws = [...waves.values()];
  // what each wave is like over each place, worked out when first asked for
  const high = ws.map(() => new Float32Array(N).fill(-1)), white = ws.map(() => new Uint8Array(N)), pass = ws.map(w => { const a = new Float64Array(N); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) a[i * nz + j] = f.passage(w, X(i), Z(j)); return a; });
  const look = (k: number, n: number) => { if (high[k][n] < 0) { const r = crestAt(f, ws[k], X((n / nz) | 0), Z(n % nz)); high[k][n] = r.high; white[k][n] = +r.broken; } return high[k][n]; };
  const peak = ws.length ? Math.max(...[-20, 0, 20].map(d => crestAt(f, ws[0], to[0] + d * L, to[1] + 25 * L).high)) : 1;
  const clampI = (v: number, n: number) => Math.max(0, Math.min(n - 1, Math.round(v))), si = clampI((from[0] - x0) * side / cell, nx), sj = clampI((from[1] - z0) / cell, nz), gi = clampI((to[0] - x0) * side / cell, nx), gj = clampI((to[1] - z0) / cell, nz), start = si * nz + sj, goal = gi * nz + gj;
  for (let k = 0; k < ws.length; k++) pass[k][start] = f.passage(ws[k], from[0], from[1]); // the rider is where they are, not at the middle of a square
  let spare: SkiRoute | null = null, least = Infinity;
  for (let rule = 0; rule < RULES.length; rule++) {
    const lim = RULES[rule] * peak, low = (k: number, n: number) => look(k, n) <= lim && !white[k][n];
    const came: Int32Array[] = []; let now = [start]; let found = -1;
    for (let s = 1; s <= steps && now.length; s++) {
      const a = t0 + (s - 1) * dt, b = a + dt, back = new Int32Array(N).fill(-1), next: number[] = [];
      for (const n of now) { const i = (n / nz) | 0, j = n % nz; for (const [di, dj] of MOVES) {
        const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= nx || jj >= nz) continue; const m = ii * nz + jj; if (back[m] >= 0) continue; let ok = true;
        for (let k = 0; k < ws.length && ok; k++) { const p = pass[k][n], q = pass[k][m]; if ((a < p) !== (b < q)) ok = low(k, n) && low(k, m); /* and keep off a big one that is close, in front or just gone */ else if (s * dt > 1.4 * c && b > q - 0.9 * c && b < q + 0.7 * c) ok = low(k, m); }
        if (ok) { back[m] = n; next.push(m); } } }
      came.push(back); now = next;
      if (back[goal] >= 0 && !ws.some((w, k) => pass[k][goal] > b - 0.7 * c && pass[k][goal] < b + 3 * c)) { found = s; break; }
    }
    if (found < 0) continue;
    const pts: [number, number][] = []; for (let s = found, n = goal; s >= 0; s--) { pts.unshift([X((n / nz) | 0), Z(n % nz)]); if (s > 0) n = came[s - 1][n]; }
    // As round as it can be without the rounding taking it into a wave.
    for (let soft = 4; soft >= 0; soft--) { const route = { points: smooth(pts, from, to, soft), dt, eased: rule, clean: false }, bad = throughWaves(f, route, t0, lim); if (bad === 0) { route.clean = true; return route; } if (bad < least) { least = bad; spare = route; } }
  }
  if (spare) return { ...spare, eased: RULES.length };
  // No way at all within the time looked at: straight there.
  const n = Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / (2 * cell)) + 2; return { points: smooth(Array.from({ length: n + 1 }, (_, i) => [from[0] + (to[0] - from[0]) * i / n, from[1] + (to[1] - from[1]) * i / n] as [number, number]), from, to, 3), dt, eased: RULES.length, clean: false };
}
/** How many waves the trip goes through: crossed where they are white water, or higher than `lim`. */
export function throughWaves(f: WaveField, r: SkiRoute, t0: number, lim: number, seen?: (high: number, broken: boolean) => void): number {
  const was = new Map<number, boolean>(), T = (r.points.length - 1) * r.dt; let bad = 0; for (let t = 0; t <= T + 1e-6; t += 0.08) { const p = skiAt(r, t); for (const w of f.waves(t0 + t)) { const before = t0 + t < f.passage(w, p.x, p.z), b = was.get(w.id); was.set(w.id, before); if (b !== undefined && b !== before) { const h = crestAt(f, w, p.x, p.z); seen?.(h.high, h.broken); if (h.broken || h.high > lim * 1.08) bad++; } } } return bad;
}
/** Round off the grid's corners. The ends stay where they are, which also eases the ski away and in. */
function smooth(p: [number, number][], from: [number, number], to: [number, number], rounds: number): [number, number][] {
  let a = p.map(q => [...q] as [number, number]); a[0] = [...from]; a[a.length - 1] = [...to]; for (let r = 0; r < rounds; r++) a = a.map((q, i) => i === 0 || i === a.length - 1 ? q : [(a[i - 1][0] + 2 * q[0] + a[i + 1][0]) / 4, (a[i - 1][1] + 2 * q[1] + a[i + 1][1]) / 4]); return a;
}
/** Where the ski is `t` seconds into the trip, and which way it is going: a smooth curve through the points. */
export function skiAt(r: SkiRoute, t: number): { x: number; z: number; dx: number; dz: number } {
  const P = r.points, n = P.length - 1, u = Math.max(0, Math.min(n - 1e-6, t / r.dt)), i = Math.floor(u), k = u - i, at = (j: number) => P[Math.max(0, Math.min(n, j))], [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  const f = (m: 0 | 1) => { const p0 = a[m], p1 = b[m], p2 = c[m], p3 = d[m], c1 = (p2 - p0) / 2, c2 = p0 - 2.5 * p1 + 2 * p2 - 0.5 * p3, c3 = 1.5 * (p1 - p2) + 0.5 * (p3 - p0); return [p1 + k * (c1 + k * (c2 + k * c3)), (c1 + k * (2 * c2 + k * 3 * c3)) / r.dt]; };
  const [x, dx] = f(0), [z, dz] = f(1); return { x, z, dx, dz };
}
