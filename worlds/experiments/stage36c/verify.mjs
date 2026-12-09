import assert from 'node:assert/strict';
import { createReadStream } from 'node:fs';
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { townRecord } from '../../src/town.ts';
import { queryChronicle } from '../../src/town-chronicle.ts';
import { townObserverScene } from '../../src/town-scene-registry.ts';
import { riversideStaging } from '../../src/riverside-staging.ts';
import { browsers, fixture, launch, upload, widths } from '../stage36a/evidence.mjs';

const evidence = resolve('evidence');
await mkdir(evidence, { recursive: true });
const results = [];
const hosted = resolve('dist/hosted');
const hostedBytes = (await Promise.all((await readdir(hosted, { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile()).map(entry => stat(resolve(entry.parentPath, entry.name)))))
  .reduce((sum, file) => sum + file.size, 0);
assert.ok(hostedBytes < 11_959_758, 'Hosted package fits the accepted optimization comparison');
const route = '/frt/worlds/review/';
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const server = createServer(async (request, response) => {
  if (!request.url.startsWith(route)) return response.writeHead(404).end();
  const path = resolve(hosted, request.url.slice(route.length) || 'index.html');
  if (!path.startsWith(hosted + sep)) return response.writeHead(404).end();
  try {
    const info = await stat(path);
    response.writeHead(200, { 'content-type': mime[extname(path)] ?? 'application/octet-stream', 'content-length': info.size });
    createReadStream(path).pipe(response);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const url = 'http://127.0.0.1:' + server.address().port + route;
const ready = page => page.waitForFunction(() => window.fieldGuideEvidence?.().painting > 0);
const probe = page => page.evaluate(() => window.fieldGuideEvidence());
const domButton = (page, id) => page.locator('button[data-control="' + id + '"]');
const project = ({ history }, cutoff) => queryChronicle(history, { view: 'observer', limit: 12, until: cutoff })
  .map(row => ({ id: row.id, tick: row.event.tick, text: row.event.text }));
const initial = fixture();
const publicActors = (world, current) => {
  assert.ok(current.actors.length > 0, 'The district has illustrated residents');
  for (const actor of current.actors) {
    const place = townObserverScene(world.geography, actor.id);
    assert.equal(place.kind, 'scene');
    assert.equal(place.scene.id, current.district);
  }
};
const download = async (page, dispatch) => {
  const [receipt] = await Promise.all([page.waitForEvent('download'), dispatch()]);
  return readFile(await receipt.path(), 'utf8');
};
async function click(page, id) {
  const control = (await probe(page)).controls.find(control => control.id === id);
  assert.ok(control && !control.disabled, 'Available canvas control ' + id);
  const { x, y, w, h } = control.bounds;
  await page.locator('canvas').click({ position: { x: x + w / 2, y: y + h / 2 } });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

try {
  for (const browserName of browsers) {
    const browser = await launch(browserName);
    try {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(String(error)));
      const lossUrl = [];
      page.on('response', response => { if (!response.ok()) lossUrl.push(response.url()); });
      await page.goto(url);
      await ready(page);
      await page.waitForLoadState('networkidle');
      const coldBytes = await page.evaluate(() => [...performance.getEntriesByType('navigation'),
        ...performance.getEntriesByType('resource')].reduce((sum, entry) => sum + entry.decodedBodySize, 0));
      assert.ok(coldBytes > 0 && coldBytes < 3_000_000, 'Cold kit entry fits the byte ceiling');
      const capture = async (name, fullPage = false) => {
        await page.screenshot({ path: resolve(evidence, browserName + '-' + name + '.png'), fullPage });
      };
      assert.equal(await page.locator('canvas:visible').count(), 1);
      assert.deepEqual((await probe(page)).records, project(initial, 42));
      assert.ok(await page.evaluate(() => document.fonts.check('400 26px "Instrument Serif"') &&
        document.fonts.check('italic 400 22px "Instrument Serif"')));
      const start = await probe(page);
      publicActors(initial.world, start);
      const staging = riversideStaging(initial.world);
      const showSeat = start.actors.find(actor => actor.pose !== 'idle' && staging.has(actor.id));
      assert.ok(showSeat, 'Actual current scene has a staged activity');
      assert.deepEqual(showSeat.point, staging.get(showSeat.id).point);
      await capture('desktop', true);
      await click(page, 'district');
      await page.waitForFunction(() => window.fieldGuideEvidence().actors?.length > 0);
      const campus = await probe(page);
      assert.equal(campus.district, 'campus');
      publicActors(initial.world, campus);
      await page.waitForLoadState('networkidle');
      await capture('campus');
      await click(page, 'district');
      await click(page, 'zoom');
      assert.equal((await probe(page)).camera.zoom, 1.8);
      const map = (await probe(page)).map;
      const center = { x: map.x + map.w * .52, y: map.y + map.h * .55 };
      await page.mouse.move(center.x, center.y);
      await page.mouse.down();
      await page.mouse.move(center.x - 60, center.y + 30, { steps: 4 });
      await page.mouse.up();
      await page.waitForFunction(() => window.fieldGuideEvidence().camera.pan[0] > 30);
      await domButton(page, 'zoom').focus();
      await page.keyboard.press('ArrowDown');
      await page.waitForFunction(() => window.fieldGuideEvidence().camera.pan[1] > 0);
      assert.equal((await probe(page)).tick, 42);
      await click(page, 'zoom');
      const visible = (await probe(page)).actors.find(actor => actor.id !== 0 &&
        actor.bounds.x > map.x + 12 && actor.bounds.x + actor.bounds.w < map.x + map.w - 12 &&
        actor.bounds.y > map.y + 30 && actor.bounds.y + actor.bounds.h < map.y + map.h - 12);
      assert.ok(visible, 'The resting desktop has a pickable actor');
      await page.locator('canvas').click({ position: { x: visible.bounds.x + visible.bounds.w / 2, y: visible.bounds.y + visible.bounds.h * .28 } });
      await page.waitForFunction(() => window.fieldGuideEvidence().selected !== 0);
      await domButton(page, 'actor-0').focus();
      await page.keyboard.press('Enter');
      assert.equal((await probe(page)).selected, 0);
      const firstRibbon = (await probe(page)).ribbon;
      assert.ok(firstRibbon.length > 1 && firstRibbon.every(row => row.tick <= 42));
      await click(page, 'ribbon-older');
      assert.ok((await probe(page)).ribbon[0].day < firstRibbon[0].day);

      const pressed = (await probe(page)).controls.find(control => control.id === 'step').bounds;
      await page.mouse.move(pressed.x + pressed.w / 2, pressed.y + pressed.h / 2);
      await page.mouse.down();
      await page.waitForFunction(() => window.fieldGuideEvidence().pressed === 'step');
      await page.mouse.move(pressed.x - 25, pressed.y - 25);
      await page.mouse.up();
      assert.equal((await probe(page)).tick, 42, 'Moving away cancels the press');
      await click(page, 'events');
      await click(page, 'later');
      await page.waitForFunction(() => window.fieldGuideEvidence().offset > 0);
      const entry = (await probe(page)).controls.filter(control => control.id.startsWith('record-'))[1];
      await click(page, entry.id);
      assert.equal(await domButton(page, entry.id).getAttribute('aria-pressed'), 'true');
      assert.equal((await probe(page)).tick, 42, 'Record navigation is presentation only');
      await capture('ledger');

      await page.evaluate(() => scrollTo(0, 0));
      await domButton(page, 'replay').focus();
      await page.keyboard.press('Enter');
      await page.getByRole('dialog').waitFor({ state: 'visible' });
      assert.equal(await page.evaluate(() => document.activeElement.dataset.control), 'close');
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => document.activeElement.dataset.control), 'load');
      await page.keyboard.press('Shift+Tab');
      assert.equal(await page.evaluate(() => document.activeElement.dataset.control), 'close');
      await capture('dialog');
      const axe = browserName === 'chromium' ? (await new AxeBuilder({ page }).analyze()).violations.map(v => v.id) : [];
      assert.deepEqual(axe, []);
      assert.equal(await download(page, () => click(page, 'save')), townRecord(initial.world));
      await click(page, 'history');
      await page.getByRole('dialog').waitFor({ state: 'hidden' });
      assert.equal((await probe(page)).historical, true);
      assert.deepEqual((await probe(page)).records, project(initial, 38));
      assert.ok((await probe(page)).controls.find(control => control.id === 'play').disabled);
      assert.equal(await page.evaluate(() => document.activeElement.dataset.control), 'replay');
      await click(page, 'replay');
      await click(page, 'history');
      await page.waitForFunction(() => window.fieldGuideEvidence().tick === 42);
      await click(page, 'step');
      await page.waitForFunction(() => window.fieldGuideEvidence().tick === 43);
      assert.equal((await probe(page)).light, 'evening');
      await page.waitForFunction(() => window.fieldGuideEvidence().lightingOverlay === true);
      await click(page, 'replay');
      assert.equal(await download(page, () => click(page, 'save')), townRecord(fixture(43).world));
      await page.keyboard.press('Escape');
      await page.getByRole('dialog').waitFor({ state: 'hidden' });
      await click(page, 'step');
      await page.waitForFunction(() => window.fieldGuideEvidence().light === 'night' && window.fieldGuideEvidence().lightingOverlay);
      await page.waitForFunction(() => window.fieldGuideEvidence().moving === 0);
      await capture('night');
      await click(page, 'replay');
      await page.locator('input[type=file]').setInputFiles(upload(fixture(41).world));
      await page.waitForFunction(() => window.fieldGuideEvidence().tick === 41);
      await page.keyboard.press('Escape');
      await page.getByRole('dialog').waitFor({ state: 'hidden' });
      await page.waitForFunction(() => window.fieldGuideEvidence().actors?.some(actor => actor.id === 10));
      await click(page, 'step');
      const clipActor = await page.waitForFunction(() => {
        const data = window.fieldGuideEvidence();
        const actor = data.actors?.find(actor => actor.id === 10 && actor.pose === 'walk');
        if (!actor || actor.point[0] < 886 || actor.point[0] > 900 || Math.abs(actor.point[1] - 659) > 9) return false;
        window.testFrameScheduler = window.requestAnimationFrame;
        window.requestAnimationFrame = () => 0;
        return actor;
      }, undefined, { timeout: 6500 });
      const bridgeActor = await clipActor.jsonValue();
      await capture('bridge');
      await page.screenshot({ path: resolve(evidence, browserName + '-bridge-detail.png'), clip: {
        x: bridgeActor.bounds.x - 136, y: bridgeActor.bounds.y - 30, width: 310, height: 190,
      } });
      await page.evaluate(() => { window.requestAnimationFrame = window.testFrameScheduler; });
      assert.deepEqual(lossUrl, []);

      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForFunction(w => parseFloat(document.querySelector('canvas').style.width) === w, width);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
        const current = await probe(page);
        assert.equal(current.layout, width <= 850 ? 'phone' : 'desktop');
        assert.ok(current.controls.every(control => control.bounds.w >= 44 && control.bounds.h >= 44 &&
          control.bounds.x >= 0 && control.bounds.x + control.bounds.w <= width));
      }
      await page.setViewportSize({ width: 900, height: 390 });
      await page.waitForFunction(() => parseFloat(document.querySelector('canvas').style.width) === 900);
      await click(page, 'replay');
      await page.getByRole('dialog').waitFor({ state: 'visible' });
      assert.equal((await probe(page)).controls.length, 4);
      await context.close();

      const offline = await browser.newContext({
        viewport: { width: 390, height: 900 }, deviceScaleFactor: 2, hasTouch: true, reducedMotion: 'reduce',
        acceptDownloads: true, offline: true,
      });
      await offline.route(/^https?:/, route => route.abort());
      const phone = await offline.newPage();
      phone.on('pageerror', error => errors.push(String(error)));
      const network = [];
      phone.on('request', request => { if (/^https?:/.test(request.url())) network.push(request.url()); });
      await phone.goto(pathToFileURL(resolve('dist/living-town.html')).href);
      await ready(phone);
      await phone.waitForFunction(() => window.fieldGuideEvidence().actors?.length > 5);
      await phone.screenshot({ path: resolve(evidence, browserName + '-phone.png'), fullPage: true });
      const replay = (await probe(phone)).controls.find(control => control.id === 'replay').bounds;
      await phone.locator('canvas').tap({ position: { x: replay.x + replay.w / 2, y: replay.y + replay.h / 2 } });
      await phone.getByRole('dialog').waitFor({ state: 'visible' });
      await phone.locator('input[type=file]').setInputFiles(upload(fixture(39).world));
      await phone.waitForFunction(() => window.fieldGuideEvidence().tick === 39);
      assert.equal(await download(phone, () => click(phone, 'save')), townRecord(fixture(39).world));
      await phone.keyboard.press('Escape');
      await phone.getByRole('dialog').waitFor({ state: 'hidden' });
      await domButton(phone, 'actor-2').focus();
      await phone.keyboard.press('Enter');
      await click(phone, 'follow');
      assert.equal((await probe(phone)).district, 'riverside');
      for (const tick of [40, 41, 42]) {
        await click(phone, 'step');
        await phone.waitForFunction(tick => window.fieldGuideEvidence().tick === tick, tick);
        const status = await probe(phone);
        assert.equal(status.district, tick === 42 ? 'campus' : 'riverside');
        assert.ok(!status.moving, 'Reduced motion keeps the same arrived state');
        if (tick < 42) {
          assert.equal(status.fallback, tick === 40 ? 'Private context' : 'In transit · waiting for public arrival');
          assert.ok(!status.actors?.some(actor => actor.id === 2));
          assert.equal(await domButton(phone, 'actor-2').count(), 0);
        }
      }
      await phone.waitForFunction(() => window.fieldGuideEvidence().actors?.some(actor => actor.id === 2));
      publicActors(initial.world, await probe(phone));
      await click(phone, 'replay');
      assert.equal(await download(phone, () => click(phone, 'save')), townRecord(initial.world));
      await phone.keyboard.press('Escape');
      await phone.locator('canvas').dispatchEvent('contextlost');
      assert.equal((await probe(phone)).lost, true);
      await phone.locator('canvas').dispatchEvent('contextrestored');
      assert.equal((await probe(phone)).tick, 42);
      assert.equal((await probe(phone)).lost, false);
      assert.deepEqual(network, []);
      assert.deepEqual(errors, []);
      await offline.close();
      results.push({ browserName, version: browser.version(), viewports: widths, axe: browserName === 'chromium' ? axe : 'not run',
        status: 'passed', exactReplayTicks: [39, 42, 43], cutoff: 38, contextRecovery: 'synthetic event', offline: 'phone DPR 2',
        bridgeActor, publicFollow: 'Nadia, Riverside → private and in transit → Hill Campus',
        hostedBytes, coldBytes, offlineBytes: (await stat(resolve('dist/living-town.html'))).size });
    } finally {
      await browser.close();
    }
  }
} finally {
  await writeFile(resolve(evidence, 'verification.json'), JSON.stringify(results, null, 2));
  server.close();
}
console.log(JSON.stringify(results, null, 2));
