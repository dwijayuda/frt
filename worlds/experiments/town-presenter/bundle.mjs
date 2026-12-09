import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { build } from 'vite';

export async function bundleOffline(configFile, filename, mode, extraNotices = []) {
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
  licenses.push(...extraNotices);
  const notice = licenses.join('\n\n').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const encoded = String(html.source)
    .replace(/<script\b[^>]*src="[^"]+"[^>]*><\/script>/, () =>
      '<script type="module">' + chunks[0].code.replace(/<\/script/gi, '<\\/script') + '</script>')
    .replace(/<link\b[^>]*rel="stylesheet"[^>]*>/, () =>
      '<style>' + String(css.source).replace(/<\/style/gi, '<\\/style') + '</style>')
    .replace('</body>', () => '<template id="license-notices"><pre>' + notice + '</pre></template>\n</body>');
  await mkdir(dirname(filename), { recursive: true });
  await writeFile(filename, encoded);
}
