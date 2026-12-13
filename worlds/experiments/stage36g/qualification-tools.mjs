import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };

export async function serveBundles(bundles) {
  const server = createServer(async (request, response) => {
    const match = /^\/frt\/worlds\/play\/([a-z-]+)\/(.*)$/.exec(new URL(request.url, 'http://127.0.0.1').pathname);
    const root = match && Object.hasOwn(bundles, match[1]) && resolve(bundles[match[1]]);
    if (!root) return response.writeHead(404).end();
    const rest = match[2];
    const file = resolve(root, rest.endsWith('/') || !rest ? rest + 'index.html' : rest);
    if (!file.startsWith(root + sep)) return response.writeHead(404).end();
    try {
      const info = await stat(file);
      if (!info.isFile()) return response.writeHead(404).end();
      response.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream',
        'content-length': info.size, 'cache-control': 'public, max-age=3600' });
      createReadStream(file).pipe(response);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  return { url: bundle => `http://127.0.0.1:${server.address().port}/frt/worlds/play/${bundle}/`, close: () => server.close() };
}

export const evidenceFrame = page => page.evaluate(() => window.fieldGuideEvidence());

export async function openTown(page, url) {
  await page.goto(url);
  await page.waitForFunction(() => window.fieldGuideEvidence?.().actors?.length > 5);
  await page.evaluate(() => document.fonts.ready);
}

export async function activate(page, id, touch = false) {
  const paint = () => page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
  await paint();
  await page.waitForFunction(id => window.fieldGuideEvidence?.().controls.some(control => control.id === id && !control.disabled), id);
  const bounds = () => page.evaluate(id => window.fieldGuideEvidence().controls.find(control => control.id === id).bounds, id);
  let { x, y, w, h } = await bounds();
  const scrolled = await page.evaluate(y => {
    const position = document.querySelector('canvas').getBoundingClientRect().top + y;
    if (position >= 0 && position < innerHeight) return false;
    window.scrollBy(0, position - innerHeight / 2);
    return true;
  }, y + h / 2);
  if (scrolled) {
    await paint();
    ({ x, y, w, h } = await bounds());
  }
  const canvas = page.locator('canvas');
  const options = { position: { x: x + w / 2, y: y + h / 2 } };
  if (touch) await canvas.tap(options);
  else await canvas.click(options);
}

export function percentile(numbers, p) {
  return numbers.toSorted((a, b) => a - b)[Math.max(0, Math.ceil(numbers.length * p) - 1)] ?? null;
}

export async function chooseTown(page, variant, touch = false, familyPlan) {
  await activate(page, 'replay', touch);
  await activate(page, 'new-town', touch);
  const dialog = page.getByRole('dialog', { name: 'New town' });
  await dialog.getByLabel('Model', { exact: true }).selectOption(variant);
  if (familyPlan) await dialog.getByLabel('Starting household plan').selectOption(familyPlan);
  const review = dialog.getByRole('button', { name: 'Review replacement' });
  if (touch) await review.tap();
  else await review.click();
}
