import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { townRecord } from '../../src/town.ts';
import { queryChronicle } from '../../src/town-chronicle.ts';
import { townObserverScene } from '../../src/town-scene-registry.ts';
import { browsers, evidence, exportReplay, fixture, launch, point, probe, ready, serve, upload, variants, widths } from './evidence.mjs';

const { world, history } = fixture();
const beforeArrival = fixture(39).world;
const server = await serve();
const results = [];
const expectedRows = (view, until, limit, resident) => queryChronicle(history, { view, resident, until, limit })
  .map(row => ({ id: row.id, tick: row.event.tick, text: row.event.text }));
const capturedRows = page => page.locator('[data-record]').evaluateAll(rows =>
  rows.map(row => ({ id: row.dataset.record, tick: Number(row.dataset.tick), text: row.textContent.split(' · ').slice(3).join(' · ') })));

for (const browserName of browsers) {
  let browser;
  try {
    browser = await launch(browserName);
    for (const variant of variants) {
      const result = { browser: browserName, version: browser.version(), variant };
      results.push(result);
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(String(error)));
      const capture = async name => {
        await page.screenshot({ path: resolve(evidence, `${browserName}-${variant}-${name}.png`), caret: 'hide' });
      };
      try {
        await ready(page, variant, server.url(variant), world);
        await capture('desktop');
        await page.setViewportSize({ width: 390, height: 900 });
        if (variant !== 'baseline') await page.waitForFunction(() => window.townRenderEvidence().map.w < 390);
        await capture('mobile');
        if (variant === 'baseline') {
          await page.getByRole('navigation', { name: 'Town navigation' }).getByRole('link', { name: 'Research Desk' }).click();
          assert.equal(await exportReplay(page, variant), townRecord(world));
          result.replay = 'exact baseline export';
          continue;
        }

        for (const width of widths) {
          await page.setViewportSize({ width, height: 900 });
          await page.waitForFunction(w => Math.abs(parseFloat(document.querySelector('canvas').style.width) - w) <= 18, width);
          const scene = await probe(page);
          assert.ok(scene.map.y < 330);
          assert.ok(scene.controls.filter(c => ['play', 'step', 'follow', 'town', 'residents'].includes(c.id))
            .every(c => c.bounds.h >= 44));
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        }
        await page.setViewportSize({ width: 900, height: 390 });
        await capture('landscape');
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.waitForFunction(() => window.townRenderEvidence().map.w > 800);
        assert.equal(await page.locator('canvas:visible').count(), 1);
        assert.equal(await page.locator('.game-text').getAttribute('class'), 'game-text visually-hidden');
        assert.deepEqual(await capturedRows(page), expectedRows('observer', 42, 12));
        assert.ok(await page.locator('.game-ribbon [data-day]').count() > 1, 'Timeline spans actual calendar days');
        await point(page, 'district');
        assert.equal((await probe(page)).district, 'campus');
        await page.waitForTimeout(220);
        await capture('campus');
        await point(page, 'district');
        const { map, actors } = await probe(page);
        const actor = actors.find(({ bounds: b }) => {
          const x = b.x + b.w / 2, y = b.y + b.h / 2;
          return x > map.x + 15 && x < map.x + map.w - 15 && y > map.y + 42 && y < map.y + map.h - 15;
        });
        assert.ok(actor, 'There is a selectable public actor');
        await page.locator('canvas').click({ position: {
          x: actor.bounds.x + actor.bounds.w / 2, y: actor.bounds.y + actor.bounds.h / 2,
        } });
        assert.equal((await probe(page)).resident, world.people[actor.id].name);
        await point(page, 'follow');
        const scene = townObserverScene(world.geography, actor.id);
        assert.equal(scene.kind, 'scene');
        assert.equal((await probe(page)).district, scene.scene.id);

        await point(page, 'residents');
        await point(page, 'resident-0');
        assert.equal((await probe(page)).resident, world.people[0].name);
        await point(page, 'open-journal');
        assert.deepEqual(await capturedRows(page), expectedRows('resident', 42, 80, 0));
        await point(page, 'entry-1');
        assert.equal(await page.locator('[data-control=entry-1]').getAttribute('aria-pressed'), 'true');
        const ownerRows = expectedRows('resident', 42, 80, 0);
        const privateForOthers = history.events.find(row => Array.isArray(row.audience) &&
          !row.audience.includes(0) && !ownerRows.some(own => own.text === row.event.text));
        assert.ok(privateForOthers, 'Fixture exercises the forbidden participant case');
        assert.ok(!(await page.locator('#town').innerText()).includes(privateForOthers.event.text));
        await capture('journal');
        await page.goBack();
        await page.waitForFunction(() => window.townRenderEvidence().screen === 'town');
        await page.goForward();
        await page.waitForFunction(() => window.townRenderEvidence().screen === 'journal');

        const replay = page.locator('[data-control=replay]');
        await replay.focus();
        await page.keyboard.press('Enter');
        await page.waitForFunction(() => window.townRenderEvidence().screen === 'replay');
        assert.equal(await exportReplay(page, variant), townRecord(world));
        await point(page, 'cutoff-day');
        assert.equal((await probe(page)).tick, 38);
        await point(page, 'journal');
        assert.deepEqual(await capturedRows(page), expectedRows('resident', 38, 80, 0));
        await point(page, 'return');
        await point(page, 'town');

        let animated = false;
        for (let i = 0; !animated && i < 5; i++) {
          await point(page, 'step');
          await page.waitForTimeout(65);
          animated = (await probe(page)).walking > 0;
        }
        assert.equal(animated, true, 'Current scene has a real walking route');
        await capture('walking');
        await page.waitForFunction(() => window.townRenderEvidence().walking === 0);
        await point(page, 'replay');
        const advancedTick = (await probe(page)).tick;
        assert.equal(await exportReplay(page, variant), townRecord(fixture(advancedTick).world));
        await page.getByLabel('Town replay file').setInputFiles(upload(world));
        await page.waitForFunction(() => window.townRenderEvidence().tick === 42);
        assert.equal(await exportReplay(page, variant), townRecord(world));
        await point(page, 'town');

        assert.equal(await page.getByRole('button', { name: /text mode|readable controls/i }).count(), 0);
        if (browserName === 'chromium') {
          const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
          result.axe = axe.violations.map(violation => violation.id);
          assert.deepEqual(result.axe, []);
        }
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await point(page, 'step');
        assert.equal((await probe(page)).walking, 0);
        const tickBeforeLoss = (await probe(page)).tick;
        const loss = await page.evaluate(renderer => {
          const canvas = document.querySelector('canvas');
          if (renderer === 'pixi') {
            const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
            const extension = gl?.getExtension('WEBGL_lose_context');
            if (!extension) return 'unavailable';
            window.restoreTownGraphics = () => extension.restoreContext();
            extension.loseContext();
            return 'WebGL extension';
          }
          window.restoreTownGraphics = () => canvas.dispatchEvent(new Event('contextrestored'));
          canvas.dispatchEvent(new Event('contextlost'));
          return 'synthetic Canvas 2D event';
        }, variant);
        result.context = loss;
        if (loss !== 'unavailable') {
          await page.waitForFunction(() => window.townRenderEvidence().loss);
          await page.locator('.graphics-notice:visible').waitFor();
          assert.equal(await page.locator('.game-text:not(.visually-hidden)').count(), 0);
          const painted = (await probe(page)).paintedFrames;
          await page.evaluate(() => window.restoreTownGraphics());
          await page.waitForFunction(before => !window.townRenderEvidence().loss &&
            window.townRenderEvidence().paintedFrames > before, painted);
          assert.equal((await probe(page)).tick, tickBeforeLoss);
        }
        assert.deepEqual(errors, []);

        const offline = await browser.newContext({ viewport: { width: 390, height: 900 }, deviceScaleFactor: 2, offline: true });
        try {
          const standalone = await offline.newPage();
          await offline.route('http**/*', request => request.abort());
          await ready(standalone, variant, pathToFileURL(resolve('dist/offline', variant + '.html')).href, world);
          await point(standalone, 'district');
          await point(standalone, 'replay');
          await standalone.getByLabel('Town replay file').setInputFiles(upload(beforeArrival));
          await standalone.waitForFunction(() => window.townRenderEvidence().tick === 39);
          await point(standalone, 'residents');
          await point(standalone, 'resident-2');
          await point(standalone, 'follow');
          assert.equal((await probe(standalone)).district, 'riverside');
          for (let t = 40; t <= 42; t++) await point(standalone, 'step');
          assert.equal((await probe(standalone)).district, 'campus');
          await point(standalone, 'replay');
          assert.equal(await exportReplay(standalone, variant), townRecord(world));
          result.offline = 'network denied, DPR 2, followed Nadia Riverside to Campus, exact export';
        } finally {
          await offline.close();
        }
        result.status = 'passed';
      } catch (error) {
        result.failure = String(error.stack ?? error);
        await capture('failure').catch(() => {});
      } finally {
        await context.close();
        console.log(JSON.stringify(result));
      }
    }
  } catch (error) {
    results.push({ browser: browserName, failure: String(error) });
  } finally {
    await browser?.close();
  }
}
server.close();
await writeFile(resolve(evidence, 'verification.json'), JSON.stringify(results, null, 2));
if (results.some(result => result.failure)) process.exitCode = 1;
