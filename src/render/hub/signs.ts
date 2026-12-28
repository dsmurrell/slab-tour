// All lettering on the beach shares one canvas texture and one mesh.
import * as THREE from 'three';
const S = 1024, F = (px: number, w = 800) => `${w} ${px}px "Bricolage Grotesque", "Arial Rounded MT Bold", "Helvetica Neue", Arial, sans-serif`;
type Rect = [number, number, number, number];
export const SIGN: Record<'shop' | 'shaper' | 'coach' | 'tour' | 'ranks' | 'lesson' | 'paddle' | 'start' | 'cold', Rect> = { shop: [0, 0, 1024, 190], shaper: [0, 200, 640, 170], coach: [650, 200, 374, 170], tour: [0, 380, 1024, 130], ranks: [0, 520, 600, 420], lesson: [610, 520, 260, 330], paddle: [880, 520, 140, 420], start: [610, 860, 260, 80], cold: [0, 950, 400, 74] };
function draw(g: CanvasRenderingContext2D) {
  const box = (r: Rect, bg: string, edge?: string) => { g.fillStyle = bg; g.fillRect(...r); if (edge) { g.strokeStyle = edge; g.lineWidth = 10; g.strokeRect(r[0] + 12, r[1] + 12, r[2] - 24, r[3] - 24); } };
  const text = (s: string, x: number, y: number, px: number, c: string, al: CanvasTextAlign = 'center', max?: number) => { g.font = F(px); g.fillStyle = c; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y, max); };
  const wave = (x: number, y: number, s: number, c: string) => { g.strokeStyle = c; g.lineWidth = s * 0.16; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - s, y + s * 0.45); g.bezierCurveTo(x - s * 0.3, y + s * 0.45, x - s * 0.5, y - s * 0.7, x + s * 0.25, y - s * 0.6); g.bezierCurveTo(x + s * 0.8, y - s * 0.5, x + s * 0.75, y + s * 0.15, x + s * 0.3, y + s * 0.1); g.stroke(); g.beginPath(); g.moveTo(x - s, y + s * 0.8); g.lineTo(x + s, y + s * 0.8); g.stroke(); };
  g.clearRect(0, 0, S, S);
  box(SIGN.shop, '#fff4d9', '#ef5b3a'); text('SURF SHOP', 560, 102, 142, '#ef5b3a', 'center', 780); wave(112, 88, 54, '#12908f');
  box(SIGN.shaper, '#2b3440', '#f4c04a'); text('SHAPER', 320, 290, 126, '#ffe9b8', 'center', 560);
  box(SIGN.coach, '#ffffff', '#d8372f'); text('COACH', 837, 290, 98, '#d8372f', 'center', 320);
  box(SIGN.tour, '#14284a'); text('SLAB TOUR', 512, 450, 108, '#ffffff', 'center', 700); wave(90, 436, 34, '#ffb02e'); wave(934, 436, 34, '#ffb02e');
  // rankings: a heading and pinned rows
  box(SIGN.ranks, '#f7efdc'); g.fillStyle = '#14284a'; g.fillRect(0, 520, 600, 92); text('RANKINGS', 300, 569, 68, '#ffd45e');
  const cs = ['#ef5b3a', '#ffb02e', '#12908f', '#3f6fb5', '#8a5aa8']; for (let i = 0; i < 5; i++) { const y = 650 + i * 60; text(String(i + 1), 50, y, 48, '#14284a'); g.fillStyle = cs[i]; g.fillRect(90, y - 20, 40, 40); g.fillStyle = '#6b6457'; g.fillRect(150, y - 9, 240 - ((i * 53) % 90), 18); g.fillStyle = '#14284a'; g.fillRect(560 - (190 - i * 28), y - 12, 190 - i * 28, 24); }
  // lesson board: a wave and the line to take across it
  box(SIGN.lesson, '#f9fbfa', '#8c9aa0'); g.strokeStyle = '#2a7fb8'; g.lineWidth = 9; g.beginPath(); g.moveTo(640, 760); g.bezierCurveTo(700, 760, 700, 610, 780, 610); g.bezierCurveTo(830, 612, 820, 680, 790, 672); g.stroke(); g.strokeStyle = '#d8372f'; g.setLineDash([18, 14]); g.beginPath(); g.moveTo(650, 800); g.bezierCurveTo(740, 830, 800, 760, 840, 700); g.stroke(); g.setLineDash([]); text('LESSON', 740, 566, 42, '#2b3440');
  // paddle-out flag, bottom to top
  box(SIGN.paddle, '#12a5a0'); wave(950, 585, 44, '#ffffff'); g.save(); g.translate(950, 780); g.rotate(-Math.PI / 2); text('PADDLE OUT', 0, 0, 52, '#ffffff', 'center', 270); g.restore();
  box(SIGN.start, '#d8372f'); text('HEATS TODAY', 740, 902, 34, '#ffffff');
  box(SIGN.cold, '#ffffff'); text('BOARDS  FINS  WAX', 200, 988, 36, '#12908f');
}
export class Signs {
  private pos: number[] = []; private uv: number[] = []; private nor: number[] = []; private tex: THREE.CanvasTexture; readonly mat: THREE.MeshLambertMaterial; mesh!: THREE.Mesh; private dead = false;
  constructor() {
    const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d')!; draw(g); this.tex = new THREE.CanvasTexture(c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8; this.mat = new THREE.MeshLambertMaterial({ map: this.tex });
    document.fonts?.load(F(60)).then(() => { if (!this.dead) { draw(g); this.tex.needsUpdate = true; } }).catch(() => { /* the fallback face is fine */ });
  }
  /** A quad facing local +Z. */
  quad(m: THREE.Matrix4, w: number, h: number, r: Rect) {
    const n = new THREE.Vector3(0, 0, 1).transformDirection(m), v = new THREE.Vector3(), u0 = r[0] / S, u1 = (r[0] + r[2]) / S, v1 = 1 - r[1] / S, v0 = 1 - (r[1] + r[3]) / S;
    for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { v.set((a - 0.5) * w, (b - 0.5) * h, 0).applyMatrix4(m); this.pos.push(v.x, v.y, v.z); this.nor.push(n.x, n.y, n.z); this.uv.push(a ? u1 : u0, b ? v1 : v0); }
  }
  build() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); this.mesh = new THREE.Mesh(g, this.mat); return this.mesh; }
  dispose() { this.dead = true; this.mesh.geometry.dispose(); this.mat.dispose(); this.tex.dispose(); }
}
