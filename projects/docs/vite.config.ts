import { defineConfig } from 'vite';

export default defineConfig({
  root: 'src',
  base: './',
  server: { host: '127.0.0.1', port: 1421, strictPort: true },
  build: { target: 'es2022', outDir: '../dist', emptyOutDir: true }
});
