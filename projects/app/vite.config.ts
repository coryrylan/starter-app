import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: 'src',
  server: { host: '127.0.0.1', port: 1420, strictPort: true },
  build: { target: 'es2022', outDir: '../dist', emptyOutDir: true },
  test: { dir: '.', include: ['src/**/*.test.ts'], environment: 'jsdom' }
});
