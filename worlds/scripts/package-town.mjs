import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {dirname, resolve} from 'node:path';
import {build} from 'vite';

const outputFile = resolve(process.argv[2] ?? 'dist/fieldwork.html');
const result = await build({
  publicDir: false,
  build: {
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    modulePreload: false,
    rolldownOptions: {output: {codeSplitting: false}},
    write: false,
  },
});
if (Array.isArray(result)) throw Error('Expected one browser build');
const {output} = result;
const chunks = output.filter(file => file.type === 'chunk');
if (chunks.length !== 1 || chunks[0].imports.length || chunks[0].dynamicImports.length) {
  throw Error('The offline game needs a single self-contained module');
}
const html = output.find(file => file.fileName === 'index.html');
const styles = output.filter(file => file.type === 'asset' && file.fileName.startsWith('assets/') && file.fileName.endsWith('.css'));
if (!html || styles.length !== 1) throw Error('Expected the game HTML and one bundled stylesheet');
const logo = 'data:image/svg+xml;base64,' + (await readFile('public/mark.svg')).toString('base64');
const scripts = chunks[0].code.replaceAll('./mark.svg', logo).replace(/<\/script/gi, '<\\/script');
const css = String(styles[0].source).replace(/<\/style/gi, '<\\/style');
const licenses = output.filter(file => file.type === 'asset' && /^(LICENSE|LICENSING|.*-OFL)/.test(file.fileName));
const notices = licenses.map(file => file.fileName + '\n\n' + String(file.source)).join('\n\n')
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const page = String(html.source)
  .replace('./mark.svg', logo)
  .replace(/<script\b[^>]*src="[^"]+"[^>]*><\/script>/, () => '<script type="module">' + scripts + '</script>')
  .replace(/<link\b[^>]*rel="stylesheet"[^>]*>/, () => '<style>' + css + '</style>')
  .replace('</body>', () => '<template id="license-notices"><pre>' + notices + '</pre></template>\n</body>');
await mkdir(dirname(outputFile), {recursive: true});
await writeFile(outputFile, page);
console.log('Playable file written to ' + outputFile);
