// Cost of one Board step (1/180 s) on the PEEL wave, by situation.
//   sh tools/ts.sh tools/peel-bench.ts [repeats]
// Replays scripted rides from the default lineup and sorts every step into:
//   flat    - no wave strip at the board (flat ocean)
//   strip   - inside a wave strip, board active (prone: paddling, riding)
//   wiped   - status wipeout or recovering
// Prints mean and p95 microseconds per step, heap allocated per step, and a
// checksum of the final state so result drift between versions is visible.
import { Board, LINEUP, type BoardInput, type Placement } from '../src/peel/board';
import { WaveField } from '../src/peel/wave';
import { H } from '../src/peel/config';

interface Script { name: string; launch: Placement; tick0: number; steps: number; inputs: [number, number, number, number][] }
// Same launches and inputs as the scenarios of tests/fixtures/peel-board.json.
const SCRIPTS: Script[] = [
  { name: 'idle', launch: { ...LINEUP }, tick0: 1800, steps: 6480, inputs: [[0, 0, 0, 0]] },
  { name: 'paddle-lean', launch: { ...LINEUP }, tick0: 2160, steps: 5400, inputs: [[0, -1, 0, 1], [1080, 1, 0, 1], [2160, 0, .6, 1], [3240, -.5, -.6, 1], [4320, .5, 0, .5]] },
  { name: 'wipeout-recover', launch: { ...LINEUP, z: 12 }, tick0: 2520, steps: 4320, inputs: [[0, 0, 0, 0], [2384, 0, 0, 1], [2627, 0, 0, 0], [3237, 0, 0, 1], [3422, 0, 0, 0]] },
  { name: 'angled', launch: { x: 40, z: -8, angle: 35, speed: 2.5 }, tick0: 3060, steps: 3600, inputs: [[0, .3, .4, 1], [900, -.8, -.2, 1], [1800, 0, 0, 0], [2700, 1, 1, 1]] },
];
const KINDS = ['flat', 'strip', 'wiped'] as const;
type Kind = typeof KINDS[number];

function inputAt(s: Script, i: number): BoardInput {
  let seg = 0; while (seg + 1 < s.inputs.length && s.inputs[seg + 1][0] <= i) seg++;
  const [, lean, trim, paddle] = s.inputs[seg]; return { lean, trim, paddle };
}

const times: Record<Kind, number[]> = { flat: [], strip: [], wiped: [] };
const heap: Record<Kind, number> = { flat: 0, strip: 0, wiped: 0 };
const heapN: Record<Kind, number> = { flat: 0, strip: 0, wiped: 0 };
const checks: string[] = [];

function run(s: Script, record: boolean): void {
  const field = new WaveField(), b = new Board();
  b.reset(s.launch, field, s.tick0);
  for (let i = 0; i < s.steps; i++) {
    const tick = s.tick0 + i + 1, input = inputAt(s, i);
    const wiped = b.status === 'wipeout' || b.status === 'recovering';
    const kind: Kind = wiped ? 'wiped' : field.waveAt(b.p, tick / 180) ? 'strip' : 'flat';
    const h0 = process.memoryUsage().heapUsed, t0 = performance.now();
    b.step(H, input, field, tick);
    const dt = performance.now() - t0, dh = process.memoryUsage().heapUsed - h0;
    if (record) {
      times[kind].push(dt * 1000);
      if (dh > 0) { heap[kind] += dh; heapN[kind]++; } // steps interrupted by a GC are skipped
    }
  }
  if (record) checks.push(`${s.name.padEnd(16)} status ${b.status.padEnd(10)} p = [${b.p.map(v => v.toPrecision(17)).join(', ')}]`);
}

const repeats = Math.max(1, Number(process.argv[2]) || 3);
for (const s of SCRIPTS) run(s, false); // warm up the JIT
for (let r = 0; r < repeats; r++) for (const s of SCRIPTS) { if (r === 0) run(s, true); else { const keep = checks.length; run(s, true); checks.length = keep; } }

console.log(`PEEL board step cost, node ${process.version}, ${repeats} repeat(s)`);
console.log('case    steps     mean us    median us  p95 us     heap KB/step');
for (const k of KINDS) {
  const a = times[k].slice().sort((x, y) => x - y), n = a.length;
  if (!n) { console.log(k.padEnd(8) + '0'); continue; }
  const mean = a.reduce((x, y) => x + y, 0) / n;
  const row = [String(n).padEnd(9), mean.toFixed(1).padEnd(10), a[n >> 1].toFixed(1).padEnd(10), a[Math.floor(n * .95)].toFixed(1).padEnd(10), heapN[k] ? (heap[k] / heapN[k] / 1024).toFixed(1) : '-'];
  console.log(k.padEnd(8) + row.join(' '));
}
console.log('final states (first repeat):');
for (const c of checks) console.log('  ' + c);
