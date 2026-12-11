import {existsSync,readFileSync} from 'node:fs';
import {defineConfig} from '@playwright/test';

const local = 'http://127.0.0.1:4188/frt/worlds/play/';
const live = 'https://dwijayuda.github.io/frt/worlds/play/';
const cname = new URL('../CNAME',import.meta.url);
const customDomain = existsSync(cname) ? readFileSync(cname,'utf8').trim() : '';
const custom = /^[a-z0-9][a-z0-9.-]*\.[a-z0-9]+$/i.test(customDomain) ?
  `https://${customDomain}/worlds/play/` : undefined;
const baseURL = process.env.FRT_PAGES_TEST_URL || local;
if (![local, live, custom].includes(baseURL)) throw Error('Unexpected Pages test target');

export default defineConfig({
  testDir: './tests',
  testMatch: [
    '**/pages/release.spec.mjs',
    '**/browser/town-product-navigation.spec.mjs',
    '**/browser/town-lighting.spec.mjs',
    '**/browser/town-shell.spec.mjs',
    '**/browser/town-art.spec.mjs',
    '**/browser/town-cast.spec.mjs',
    '**/browser/research-loading.spec.mjs',
    '**/browser/worlds.spec.mjs',
  ],
  workers: 1,
  timeout: 35000,
  use: {baseURL, browserName: process.env.FRT_BROWSER_NAME || 'chromium'},
  webServer: baseURL === local ? {
    command: 'python3 -m http.server 4188 --bind 127.0.0.1 --directory .generated/pages-preflight',
    url: local,
    reuseExistingServer: false,
  } : undefined,
});
