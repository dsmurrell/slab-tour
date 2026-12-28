import { defineConfig } from 'vite';
// Dev server is localhost-only on purpose.
export default defineConfig({
  base: './',
  build: { target: 'es2023', chunkSizeWarningLimit: 1600 },
  server: { host: '127.0.0.1', port: 5211, strictPort: true, watch: { ignored: ['**/shots/**', '**/dist/**'] } },
  preview: { host: '127.0.0.1', port: 5212 },
});
