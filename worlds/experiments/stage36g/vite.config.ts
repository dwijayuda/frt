import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { presentationAssets, presentationLicenses } from '../../vite.config.ts';

export default defineConfig({
  base: './',
  plugins: [...presentationAssets, presentationLicenses],
  root: fileURLToPath(new URL('./', import.meta.url)),
  publicDir: false,
  server: { fs: { allow: [fileURLToPath(new URL('../../', import.meta.url))] } },
  build: { target: 'es2023', outDir: 'dist/hosted' },
});
