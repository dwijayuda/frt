import { defineConfig } from 'vite';
import { readFileSync, readdirSync, createReadStream } from 'node:fs';
import { fileURLToPath } from 'node:url';

const legacy = fileURLToPath(new URL('../playground/', import.meta.url));
const publicFiles = readdirSync(legacy).filter(file =>
  file === 'index.html' || file === 'styles.css' ||
  (file.endsWith('.mjs') && !file.endsWith('.test.mjs')));

export default defineConfig({
  base: './',
  plugins: [{
    name: 'include-frt-evidence-lab',
    generateBundle() {
      for (const file of publicFiles) {
        this.emitFile({type: 'asset', fileName: 'evidence/' + file, source: readFileSync(legacy + file)});
      }
      for (const file of ['LICENSE', 'LICENSE-CC-BY-4.0', 'LICENSING.md']) {
        this.emitFile({type: 'asset', fileName: file, source: readFileSync(new URL('../' + file, import.meta.url))});
      }
      for (const font of ['dm-sans', 'instrument-serif']) {
        this.emitFile({type: 'asset', fileName: font + '-OFL.txt', source:
          readFileSync(new URL('./node_modules/@fontsource/' + font + '/LICENSE', import.meta.url))});
      }
    },
    configureServer(server) {
      server.middlewares.use('/evidence', (request, response, next) => {
        const file = (request.url?.split('?')[0] ?? '/').slice(1) || 'index.html';
        if (!publicFiles.includes(file)) { next(); return; }
        response.setHeader('Content-Type', file.endsWith('.mjs') ? 'application/javascript' :
          file.endsWith('.css') ? 'text/css' : 'text/html');
        createReadStream(legacy + file).pipe(response);
      });
    },
  }],
});
