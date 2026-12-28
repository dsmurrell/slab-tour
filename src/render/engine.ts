import * as THREE from 'three';
/** Owns the WebGL renderer and the canvas size. */
export class Engine {
  readonly r: THREE.WebGLRenderer; w = 1; h = 1; quality = 2;
  constructor(readonly canvas: HTMLCanvasElement) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: false });
    this.r.outputColorSpace = THREE.SRGBColorSpace; this.r.setClearColor(0x0b2a3a);
    this.resize();
  }
  setQuality(q: number) { this.quality = q; this.resize(); }
  resize() {
    const w = this.canvas.clientWidth || window.innerWidth, h = this.canvas.clientHeight || window.innerHeight;
    const pr = Math.min(window.devicePixelRatio || 1, this.quality >= 2 ? 2 : this.quality === 1 ? 1.5 : 1);
    this.w = w; this.h = h; this.r.setPixelRatio(pr); this.r.setSize(w, h, false);
  }
}
