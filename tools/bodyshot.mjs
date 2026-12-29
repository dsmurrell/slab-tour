// node tools/bodyshot.mjs <out.png> [outfit 0..2]   the three rider builds, each seen from the side, from above and from behind at three quarters.
import { chromium } from 'playwright';
import { still } from './still.mjs';
const srv = await still(), b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal', '--mute-audio'] }), p = await (await b.newContext({ viewport: { width: 1500, height: 1000 } })).newPage();
p.on('pageerror', e => console.log('page:', String(e.stack).slice(0, 400)));
await p.goto(`${srv.url}/#test`); await p.waitForFunction('window.ready', null, { timeout: 40000 });
await p.evaluate(async ([fit, pose]) => { const THREE = await import('/@id/three'), { RiderModel, lookFor } = await import('/src/render/riderModel.ts');
  const c = document.createElement('canvas'); c.style.cssText = 'position:fixed;inset:0;z-index:99999;width:100vw;height:100vh'; document.body.append(c);
  const r = new THREE.WebGLRenderer({ canvas: c, antialias: true }); r.setSize(innerWidth, innerHeight, false); r.setScissorTest(true); const sc = new THREE.Scene(); sc.background = new THREE.Color(0x7fb6d6); sc.add(new THREE.HemisphereLight(0xffffff, 0x406080, 1.5)); const d = new THREE.DirectionalLight(0xffffff, 2.2); d.position.set(2, 5, 3); sc.add(d);
  const skins = [0xc98d62, 0xe6b58f, 0x8a5a3c], ms = [0, 1, 2].map(i => { const m = new RiderModel({ ...lookFor('b' + i), build: i, outfit: fit, hat: 0, cut: [0, 6, 2][i], skin: skins[i] }); if (pose) m.pose([0.05, 0.26, 0.47][i], 1, 0.25, 0, { stroke: 1, float: 1 }); else m.pose(0, 0, 0.6, 0, {}); m.root.visible = false; sc.add(m.root); return m; });
  const views = [[[0, 0.5, 2.6], [0, 0.1, 0]], [[0, 3, 0.01], [0, 0, 0]], [[-2, 1.1, 1.5], [0, 0.1, 0]]], w = innerWidth / 3, h = innerHeight / 3;
  for (let i = 0; i < 3; i++) for (let v = 0; v < 3; v++) { ms.forEach((m, k) => m.root.visible = k === i); const cam = new THREE.PerspectiveCamera(30, w / h, 0.1, 50); cam.position.set(...views[v][0]); cam.lookAt(...views[v][1]); r.setViewport(v * w, (2 - i) * h, w, h); r.setScissor(v * w, (2 - i) * h, w, h); r.render(sc, cam); }
  window.shotDone = true; }, [+(process.argv[3] ?? 2), !!process.argv[4]]);
await p.waitForFunction('window.shotDone'); await p.waitForTimeout(300); await p.screenshot({ path: process.argv[2] }); await b.close(); await srv.close();
