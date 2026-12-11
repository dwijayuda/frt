import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { presentationAssets } from '../../vite.config.ts';

export default defineConfig({
  base: './',
  root: fileURLToPath(new URL('./research/', import.meta.url)),
  publicDir: false,
  plugins: presentationAssets,
  build: { target: 'es2023', outDir: '../dist/hosted/research', emptyOutDir: true },
});
