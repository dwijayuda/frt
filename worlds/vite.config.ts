import { defineConfig } from 'vite';
import { readFileSync, readdirSync, createReadStream } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const legacy = fileURLToPath(new URL('../playground/', import.meta.url));
const publicFiles = readdirSync(legacy).filter(file =>
  file === 'index.html' || file === 'styles.css' ||
  (file.endsWith('.mjs') && !file.endsWith('.test.mjs')));

// Keep original PNG registry keys and only substitute verified asset URLs in builds.
function characterDerivatives(codec: 'png'|'webp') {
  const sourceDir = new URL('./art/characters/production/', import.meta.url);
  const derivativeDir = new URL('./.generated/character-' + codec + '/', import.meta.url);
  const townArt = fileURLToPath(new URL('./src/town-art.ts', import.meta.url)).replaceAll('\\', '/');
  const pattern = "const images = import.meta.glob<string>('../art/characters/production/*.png',\n  {eager: true, query: '?url', import: 'default'});";
  return {
    name: 'frt-character-' + codec,
    enforce: 'pre' as const,
    apply: 'build' as const,
    transform(code: string, id: string) {
      if (id.replaceAll('\\', '/') !== townArt) return;
      const registry = code.includes(pattern) ? pattern : pattern.replaceAll('\n', '\r\n');
      if (!code.includes(registry)) throw Error('Character registry changed; review derivative mapping');
      const manifest = JSON.parse(readFileSync(new URL('manifest.json', derivativeDir), 'utf8'));
      const names = readdirSync(sourceDir).filter(name => name.endsWith('.png')).sort();
      if (manifest.pillow !== '12.3.0' ||
          (codec === 'webp' ? manifest.libwebp !== '1.6.0' :
            manifest.codec !== 'png-idat-zopfli' || manifest.zopfli !== '0.4.2') ||
          names.length !== 140 || !Array.isArray(manifest.assets) ||
          manifest.assets.length !== names.length) throw Error('Invalid character derivative manifest');
      const imports: string[] = [];
      const keys: string[] = [];
      const hash = (file: URL) => createHash('sha256').update(readFileSync(file)).digest('hex');
      for (const [i, name] of names.entries()) {
        const row = manifest.assets[i];
        const derivative = name.replace(/\.png$/, '.' + codec);
        if (!/^[a-z0-9-]+\.png$/.test(name) || row.source !== name ||
            row.derivative !== derivative || hash(new URL(name, sourceDir)) !== row.source_sha256 ||
            hash(new URL(derivative, derivativeDir)) !== row.derivative_sha256) {
          throw Error('Missing or stale character derivative: ' + name);
        }
        imports.push('import frtArt' + i + ' from ' +
          JSON.stringify('../.generated/character-' + codec + '/' + derivative + '?url') + ';');
        keys.push(JSON.stringify('../art/characters/production/' + name) + ': frtArt' + i);
      }
      return code.replace(registry, imports.join('\n') + '\nconst images: Record<string,string> = {' +
        keys.join(',') + '};');
    },
  };
}

const webpExperiment = process.env.FRT_CHARACTER_WEBP === '1';
const pngCandidate = process.env.FRT_CHARACTER_PNG === '1';
if (webpExperiment && pngCandidate) throw Error('Select exactly one character derivative codec');

export const presentationAssets = [
  ...(webpExperiment ? [characterDerivatives('webp')] : pngCandidate ? [characterDerivatives('png')] : []),
  {
    name: 'frt-woff2',
    enforce: 'pre' as const,
    apply: 'build' as const,
    transform(code: string, id: string) {
      if (!/\/node_modules\/@fontsource\/(dm-sans|instrument-serif)\/latin-[\w-]+\.css$/.test(id.replaceAll('\\', '/'))) return;
      // All supported browsers use the first, WOFF2 source. Keep the face descriptors and font bytes.
      return code.replace(/,\s*url\(\.\/files\/[\w-]+\.woff\) format\('woff'\)(?=;)/g, '');
    },
  },
];

export const presentationLicenses = {
    name: 'frt-presentation-licenses',
    generateBundle(this: { emitFile: (asset: {type: 'asset'; fileName: string; source: Buffer}) => void }) {
      for (const file of ['LICENSE', 'LICENSE-CC-BY-4.0', 'LICENSING.md']) {
        this.emitFile({type: 'asset', fileName: file, source: readFileSync(new URL('../' + file, import.meta.url))});
      }
      for (const font of ['dm-sans', 'instrument-serif']) {
        this.emitFile({type: 'asset', fileName: font + '-OFL.txt', source:
          readFileSync(new URL('./node_modules/@fontsource/' + font + '/LICENSE', import.meta.url))});
      }
    },
};

export default defineConfig({
  base: './',
  plugins: [...presentationAssets, presentationLicenses, {
    name: 'include-frt-evidence-lab',
    generateBundle() {
      for (const file of publicFiles) {
        this.emitFile({type: 'asset', fileName: 'evidence/' + file, source: readFileSync(legacy + file)});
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
