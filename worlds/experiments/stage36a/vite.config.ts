import { defineConfig, mergeConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import baseline from '../../vite.config.ts';

export default defineConfig(({ mode }) => mergeConfig(baseline, {
  root: fileURLToPath(new URL('./', import.meta.url)),
  publicDir: false,
  define: { __RENDERER__: JSON.stringify(mode === 'pixi' ? 'pixi' : 'canvas') },
  resolve: { alias: [{ find: /^\.\/renderer-entry\.ts$/,
    replacement: fileURLToPath(new URL(mode === 'pixi' ? './pixi.ts' : './native.ts', import.meta.url)) }] },
  server: { fs: { allow: [fileURLToPath(new URL('../../', import.meta.url))] } },
  build: { target: 'es2023' },
}));
