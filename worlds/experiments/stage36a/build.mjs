import { readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { build } from 'vite';
import { bundleOffline } from '../town-presenter/bundle.mjs';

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

  await bundleOffline(configFile, resolve(output, 'offline', mode + '.html'), mode, mode === 'pixi' ? notices : []);
}
