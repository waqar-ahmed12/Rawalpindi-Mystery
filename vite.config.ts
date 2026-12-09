import { defineConfig } from 'vite';

// base './' so the built game works from any folder or host (artifact, GitHub Pages, a USB stick)
export default defineConfig({
  base: './',
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 1500 },
  server: { host: true, port: 5173 },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
} as any);
