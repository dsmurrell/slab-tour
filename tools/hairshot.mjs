// node tools/hairshot.mjs <out.png>   every haircut and hat on the rider model, side by side.
import { chromium } from 'playwright';
import { still } from './still.mjs';
const srv = await still(), b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal', '--mute-audio'] }), p = await (await b.newContext({ viewport: { width: 1400, height: 760 } })).newPage();
p.on('pageerror', e => console.log('page:', String(e.stack).slice(0, 400)));
await p.goto(`${srv.url}/#test${process.argv[3] ?? ''}`); await p.waitForFunction('window.ready', null, { timeout: 40000 });
console.log('title fps', await p.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else r(Math.round(n / 3)); }; requestAnimationFrame(f); })));
await p.evaluate(async () => { const THREE = await import('/@id/three'), { RiderModel, CUTS, lookFor, DEFAULT_LOOK } = await import('/src/render/riderModel.ts');
  const c = document.createElement('canvas'); c.style.cssText = 'position:fixed;inset:0;z-index:99999;width:100vw;height:100vh'; document.body.append(c);
  const r = new THREE.WebGLRenderer({ canvas: c, antialias: true }); r.setSize(innerWidth, innerHeight, false); const sc = new THREE.Scene(); sc.background = new THREE.Color(0x7fb6d6); sc.add(new THREE.HemisphereLight(0xffffff, 0x406080, 1.6)); const d = new THREE.DirectionalLight(0xffffff, 2); d.position.set(2, 4, 3); sc.add(d);
  const cam = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.1, 50); cam.position.set(6.5, 2.6, 2.6); cam.lookAt(1.6, 0.15, 2.6);
  const poses = location.hash.includes('pose') ? [['rest', {}], ['stroke a', { stroke: 1 }, 0.2], ['stroke b', { stroke: 1 }, 0.62], ['stall', { stall: 1 }], ['drag', { drag: 1, stall: 0.5 }], ['dive', { dive: 1 }], ['lean R', { lean: 1 }], ['lean L', { lean: -1 }], ['tuck', {}, 0, 1], ['drag side+1', { drag: 1 }, 0, 0, 1], ['stroke side+1', { stroke: 1 }, 0.2, 0, 1], ['stall+drag +1', { drag: 1, stall: 1 }, 0, 0, 1]] : null;
  for (let i = 0; i < 12; i++) { const look = location.hash.includes('body') ? { ...lookFor('b' + i), build: i % 3, outfit: Math.floor(i / 3) % 3, hat: 0 } : i < 8 ? { ...lookFor('r' + i), cut: i, hat: 0 } : i < 11 ? { ...lookFor('h' + i), cut: i - 7, hat: i - 7 } : lookFor('Pip Dunne'); const m = new RiderModel(look); m.root.position.set(i < 6 ? 2.6 : 0.9, 0, (i % 6) * 0.95 + 0.2); m.root.rotation.y = 0.35; if (poses) { const [, more, time = 0, tuck = 0, side = -1] = poses[i]; m.setSide(side); m.pose(time, 0, 0.6, tuck, more); } sc.add(m.root); }
  r.render(sc, cam); window.shotDone = true; });
await p.waitForFunction('window.shotDone'); await p.waitForTimeout(300); await p.screenshot({ path: process.argv[2] }); await b.close(); await srv.close();
