import { resolve } from 'node:path';
import { build } from 'vite';
import { bundleOffline } from '../town-presenter/bundle.mjs';

const configFile = resolve('vite.config.ts');
await build({ configFile });
await bundleOffline(configFile, resolve('dist', 'field-guide.html'));
