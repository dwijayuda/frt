import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { mkdir, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { chromium, firefox } from 'playwright';
import { CALENDAR_MODEL, createTown, defaults, townRecord } from '../../src/town.ts';
import { runChronicle } from '../../src/town-chronicle.ts';

export const widths = [320, 360, 390, 412, 768, 1024, 1440];
export const variants = ['baseline', 'canvas', 'pixi'];
export const evidence = resolve('evidence');
export const baseline = resolve(process.env.FRT_BASELINE_HTML ?? '../../play');
export const browsers = (process.env.FRT_BROWSER_NAME ?? 'chromium,firefox').split(',');
export const fixture = (tick = 42) => runChronicle(createTown({ ...defaults, seed: 73 }, CALENDAR_MODEL), { tick });
export const upload = world => ({
  name: 'calendar.json', mimeType: 'application/json', buffer: Buffer.from(townRecord(world)),
});
const prefix = '/frt/worlds/play/';
const mime = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.webp': 'image/webp', '.png': 'image/png', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml', '.json': 'application/json',
};

export async function serve() {
  await mkdir(evidence, { recursive: true });
  const server = createServer(async (request, response) => {
    const url = new URL(request.url, 'http://127.0.0.1');
    const [, variant, ...parts] = url.pathname.slice(prefix.length - 1).split('/');
    const folder = variant === 'baseline' ? baseline : resolve('dist', variant ?? '');
    const path = resolve(folder, ...parts, ...(parts.at(-1) ? [] : ['index.html']));
    if (!url.pathname.startsWith(prefix) || !variants.includes(variant) ||
        !path.startsWith(folder + sep)) {
      response.writeHead(404).end();
      return;
    }
    try {
      const info = await stat(path);
      if (!info.isFile()) throw Error('Not a file');
      response.writeHead(200, {
        'content-type': mime[extname(path)] ?? 'application/octet-stream',
        'content-length': info.size,
        'cache-control': 'public, max-age=3600',
      });
      createReadStream(path).pipe(response);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  return {
    url: variant => 'http://127.0.0.1:' + server.address().port + prefix + variant + '/',
    close: () => server.close(),
  };
}

export const launch = browser => (browser === 'firefox' ? firefox : chromium).launch({
  executablePath: process.env[browser === 'firefox' ? 'FRT_FIREFOX_BIN' : 'FRT_CHROMIUM_BIN'],
  ...(browser === 'chromium' ? { args: ['--enable-unsafe-swiftshader'] } : {
    headless: process.env.FRT_FIREFOX_HEADED !== '1',
    firefoxUserPrefs: { 'webgl.force-enabled': true },
  }),
});

export const probe = page => page.evaluate(() => window.townRenderEvidence());
export async function ready(page, variant, url, world) {
  if (variant === 'baseline') {
    await page.goto(url + '#town/research');
    await page.getByLabel('Import town replay').setInputFiles(upload(world));
    await page.locator('[data-town-status]').getByText('Replayed the imported town.', { exact: true }).waitFor();
    await page.getByRole('navigation', { name: 'Town navigation' }).getByRole('link', { name: 'Town', exact: true }).click();
    await page.getByLabel('Find a resident').selectOption('0');
    await page.locator('.town-local-plate').evaluate(image => image.decode());
  } else {
    await page.goto(url);
    await page.waitForFunction(() => {
      const state = window.townRenderEvidence?.();
      return state && (state.paintedFrames >= 2 || state.error);
    });
    const state = await probe(page);
    if (state.error) throw Error(state.error);
    await page.waitForFunction(() => window.townRenderEvidence().decodedImageBytes >= 1536 * 1024 * 4);
  }
  await page.evaluate(() => document.fonts.ready);
}

export async function point(page, id, settle = true) {
  if (settle) {
    await page.waitForFunction(controlId => window.townRenderEvidence()?.controls?.some(
      control => control.id === controlId && !control.disabled), id);
  }
  const control = (await probe(page)).controls.find(control => control.id === id);
  if (!control || control.disabled) throw Error('Unavailable canvas control ' + id);
  const { x, y, w, h } = control.bounds;
  await page.locator('canvas').click({ position: { x: x + w / 2, y: y + h / 2 } });
  if (settle) await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

export async function exportReplay(page, variant) {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    variant === 'baseline' ? page.getByRole('button', { name: 'Export replay', exact: true }).click() : point(page, 'export'),
  ]);
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8');
}
