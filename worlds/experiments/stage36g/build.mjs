import { resolve } from 'node:path';
import { copyFile, readFile, unlink, writeFile } from 'node:fs/promises';
import { build } from 'vite';
import { bundleOffline } from '../town-presenter/bundle.mjs';

const configFile = resolve('vite.config.ts');
await build({
  configFile,
  build: { rolldownOptions: { input: {
    town: resolve('index.html'),
    research: resolve('research/index.html'),
  } } },
});
const researchConfig = resolve('research.config.ts');
await copyFile(resolve('../../public/mark.svg'), resolve('dist/hosted/research/mark.svg'));

const game = resolve('dist/living-town.html');
const study = resolve('dist/research.html');
const evidence = resolve('dist/evidence.html');
await bundleOffline(configFile, game);
await bundleOffline(researchConfig, study);
await bundleOffline(resolve('evidence.config.ts'), evidence);
const mark = 'data:image/svg+xml;base64,' + (await readFile('../../public/mark.svg')).toString('base64');
const companion = (name, source) => '<template id="offline-' + name + '">' + Buffer.from(source).toString('base64') + '</template>';
const research = (await readFile(study, 'utf8')).replaceAll('./mark.svg', mark);
const documents = companion('research', research) + companion('evidence', await readFile(evidence));
await writeFile(game, (await readFile(game, 'utf8')).replace('</body>', () => documents + '\n</body>'));
await Promise.all([unlink(study), unlink(evidence)]);
