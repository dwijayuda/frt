import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { build } from 'vite';

const configFile = resolve('vite.config.ts');
const candidate = process.argv[2];
if (candidate && !['canvas', 'pixi'].includes(candidate)) throw Error('Use canvas or pixi');
const output = resolve('dist');
const lock = JSON.parse(await readFile('package-lock.json', 'utf8'));
const notices = [];
for (const [dir, entry] of Object.entries(lock.packages)) {
  if (!dir) continue;
  const names = await readdir(dir);
  const files = names.filter(file => /^(LICENSE|LICENCE|COPYING|NOTICE)(\.|$)/i.test(file));
  if (!files.length && !dir.includes('/@types/')) throw Error('Missing dependency license file in ' + dir);
  notices.push(dir + ' ' + entry.version + ' (' + entry.license + ')\n' +
    (await Promise.all(files.map(file => readFile(resolve(dir, file), 'utf8')))).join('\n'));
}

for (const mode of candidate ? [candidate] : ['canvas', 'pixi']) {
  await build({ configFile, mode, build: { outDir: resolve(output, mode), emptyOutDir: true } });
  if (mode === 'pixi') await writeFile(resolve(output, mode, 'RENDERER-LICENSES.txt'), notices.join('\n\n'));

  const result = await build({
    configFile, mode,
    build: {
      assetsInlineLimit: Number.MAX_SAFE_INTEGER,
      modulePreload: false,
      rolldownOptions: { output: { codeSplitting: false } },
      write: false,
    },
  });
  if (Array.isArray(result)) throw Error('Expected one offline build');
  const chunks = result.output.filter(file => file.type === 'chunk');
  const html = result.output.find(file => file.fileName === 'index.html');
  const css = result.output.find(file => file.fileName.startsWith('assets/') && file.fileName.endsWith('.css'));
  if (chunks.length !== 1 || chunks[0].imports.length || chunks[0].dynamicImports.length ||
      html?.type !== 'asset' || css?.type !== 'asset') throw Error('Incomplete single-file bundle');
  const licenseFiles = result.output.filter(file => file.type === 'asset' && /^(LICENSE|LICENSING|.*-OFL)/.test(file.fileName));
  const licenses = licenseFiles.map(file => file.fileName + '\n\n' + String(file.source));
  if (mode === 'pixi') licenses.push(...notices);
  const notice = licenses.join('\n\n').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const encoded = String(html.source)
    .replace(/<script\b[^>]*src="[^"]+"[^>]*><\/script>/, () =>
      '<script type="module">' + chunks[0].code.replace(/<\/script/gi, '<\\/script') + '</script>')
    .replace(/<link\b[^>]*rel="stylesheet"[^>]*>/, () =>
      '<style>' + String(css.source).replace(/<\/style/gi, '<\\/style') + '</style>')
    .replace('</body>', () => '<template id="license-notices"><pre>' + notice + '</pre></template>\n</body>');
  await mkdir(resolve(output, 'offline'), { recursive: true });
  await writeFile(resolve(output, 'offline', mode + '.html'), encoded);
}
