import { defineConfig, mergeConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import baseline from '../../vite.config.ts';

export default mergeConfig(baseline, defineConfig({
  root: fileURLToPath(new URL('./', import.meta.url)),
  publicDir: false,
  server: { fs: { allow: [fileURLToPath(new URL('../../', import.meta.url))] } },
  build: { target: 'es2023', outDir: 'dist/hosted' },
}));
