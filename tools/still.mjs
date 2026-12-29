// A private dev server for one scripted test: fresh code at start, no hot reload, so edits made while the test runs cannot reset it. Localhost only.
import { createServer } from 'vite';
export async function still() {
  const s = await createServer({ configFile: false, root: new URL('..', import.meta.url).pathname, base: './', logLevel: 'error', cacheDir: 'node_modules/.vite-still', server: { host: '127.0.0.1', port: 5220, strictPort: false, hmr: false, watch: null } });
  await s.listen(); const a = s.httpServer.address(); return { url: `http://127.0.0.1:${a.port}`, close: () => s.close() };
}
