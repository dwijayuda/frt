import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  base: './', root: fileURLToPath(new URL('../../../playground/', import.meta.url)), publicDir: false,
});
