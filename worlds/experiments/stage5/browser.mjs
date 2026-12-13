import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { AGREEMENT_MODEL, CALENDAR_MODEL, advanceTownOwned, createTown, defaults, townRecord } from '../../src/town.ts';
import { browsers, launch, upload } from '../stage36a/evidence.mjs';
import { activate, evidenceFrame, serveBundles } from '../stage36g/qualification-tools.mjs';

const bundle = resolve(process.argv[2] ?? '../stage36g/dist');
const output = resolve(process.argv[3] ?? '../stage36g/evidence/stage5');
await mkdir(output, { recursive: true });
const server = await serveBundles({ candidate: resolve(bundle, 'hosted') });
const results = [];
const privateTerms = /registered a civil marriage|filed civil dissolution|suspected a breach|disclosed a breach|restored trust|chose to restore trust/i;

const at = (seed, tick) => {
  const w = createTown({ ...defaults, seed }, AGREEMENT_MODEL);
  while (w.tick < tick) advanceTownOwned(w);
  return w;
};
const ready = page => page.waitForFunction(() => window.fieldGuideEvidence?.().painting > 0);
const shown = (page, name) => page.waitForFunction(name => window.fieldGuideEvidence?.().page === name, name);
const model = (page, name) => page.waitForFunction(name => window.fieldGuideEvidence?.().model === name, name);
const route = async (page, name, id) => {
  await page.evaluate(hash => { location.hash = hash; }, '#' + name + (id === undefined ? '' : '/' + id));
  await shown(page, name);
  if (id !== undefined) await page.waitForFunction(id => window.fieldGuideEvidence?.().selected === id, id);
};
async function load(page, world, touch) {
  await activate(page, 'replay', touch);
  await page.locator('input[type=file]').setInputFiles(upload(world));
  await page.waitForFunction(tick => window.fieldGuideEvidence?.().tick === tick &&
    document.querySelector('.announcement').textContent === 'Replayed the imported town.', world.tick);
  if (await page.getByRole('dialog').isVisible()) await page.keyboard.press('Escape');
  await page.getByRole('dialog').waitFor({ state: 'hidden' });
}
async function journal(page, id, touch) {
  await route(page, 'perspective', id);
  await activate(page, 'open-journal', touch);
  await shown(page, 'journal');
  await activate(page, 'journal-filter-agreements', touch);
}
async function selectEntry(page, title, touch) {
  const entry = page.getByRole('button', { name: title });
  await activate(page, await entry.getAttribute('data-control', { timeout: 5000 }), touch);
  await page.getByRole('list', { name: 'Selected journal entry' }).getByText(title).waitFor({ state: 'attached', timeout: 5000 });
}
async function save(page, touch) {
  await activate(page, 'replay', touch);
  const [download] = await Promise.all([page.waitForEvent('download'), activate(page, 'save', touch)]);
  const text = await readFile(await download.path(), 'utf8');
  await page.keyboard.press('Escape');
  return text;
}
async function openCandidate(page, touch) {
  await ready(page);
  await model(page, CALENDAR_MODEL);
  await route(page, 'research');
  await activate(page, 'commitments-start', touch);
  await activate(page, 'replace-town', touch);
  await model(page, AGREEMENT_MODEL);
  await shown(page, 'town');
}

try {
  for (const engine of browsers) {
    const browser = await launch(engine);
    try {
      for (const phone of [false, true]) {
        const label = engine + (phone ? '-phone' : '-desktop');
        const context = await browser.newContext({
          viewport: phone ? { width: 390, height: 900 } : { width: 1440, height: 900 },
          hasTouch: phone, deviceScaleFactor: phone ? 2 : 1, reducedMotion: 'reduce',
        });
        const page = await context.newPage();
        const failures = [];
        const requests = [];
        page.on('pageerror', error => failures.push(error.message));
        page.on('request', request => requests.push(request.url()));
        await page.goto(server.url('candidate'));
        await openCandidate(page, phone);
        assert.ok(!requests.some(url => url.includes('civic-room-v1')));
        await load(page, at(73, 12), phone);
        await route(page, 'perspective', 0);
        await route(page, 'town');
        await activate(page, 'follow', phone);
        assert.notEqual((await evidenceFrame(page)).placeTitle, 'Civic Service Room');
        await activate(page, 'step', phone);
        await page.waitForFunction(() => window.fieldGuideEvidence?.().tick === 13 &&
          window.fieldGuideEvidence().placeTitle === 'Civic Service Room' &&
          [0, 2].every(id => window.fieldGuideEvidence().actors.some(actor => actor.id === id)));
        await page.waitForLoadState('networkidle');
        await page.waitForFunction(() => document.querySelector('.reading').textContent.includes('chose to share the milestone'));
        assert.doesNotMatch(await page.locator('.reading').textContent(), privateTerms);
        await page.screenshot({ path: resolve(output, label + '-public-ceremony.png') });
        for (let i = 0; i < 4 && (await evidenceFrame(page)).placeTitle === 'Civic Service Room'; i++) await activate(page, 'step', phone);
        assert.notEqual((await evidenceFrame(page)).placeTitle, 'Civic Service Room');

        await load(page, at(73, 13), phone);
        await journal(page, 0, phone);
        await selectEntry(page, /registered a civil marriage/, phone);
        await page.screenshot({ path: resolve(output, label + '-participant-journal.png'), fullPage: true });
        assert.equal(await save(page, phone), townRecord(at(73, 13)));

        await load(page, at(13, 10), phone);
        await journal(page, 10, phone);
        await page.getByRole('button', { name: /chose to restore trust/i }).waitFor({ state: 'attached' });
        assert.doesNotMatch(await page.locator('.reading').textContent(), /Spent a unit reserved/);
        await page.screenshot({ path: resolve(output, label + '-repair.png'), fullPage: true });

        await route(page, 'events');
        assert.doesNotMatch(await page.locator('.reading').textContent(), privateTerms);
        assert.deepEqual((await new AxeBuilder({ page }).analyze()).violations.map(row => row.id), []);
        assert.deepEqual(failures, []);
        results.push({ engine, viewport: label, scene: 'ceremony entry and departure', audience: 'private registration and addressed repair', replay: 'exact export', axeViolations: 0 });
        await context.close();
      }

      const offline = await browser.newContext({ offline: true, viewport: { width: 390, height: 900 }, hasTouch: true });
      const page = await offline.newPage();
      const requests = [];
      page.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
      await page.goto(pathToFileURL(resolve(bundle, 'living-town.html')).href);
      await openCandidate(page, true);
      await load(page, at(13, 21), true);
      await journal(page, 4, true);
      await selectEntry(page, /filed civil dissolution/, true);
      await page.screenshot({ path: resolve(output, engine + '-offline-dissolution.png'), fullPage: true });
      assert.equal(await save(page, true), townRecord(at(13, 21)));
      assert.deepEqual(requests, []);
      results.push({ engine, offline: true, replay: 'offline civil dissolution journal and exact export' });
      await offline.close();
    } finally { await browser.close(); }
  }
} finally { server.close(); }
await writeFile(resolve(output, 'browser-results.json'), JSON.stringify(results, null, 2) + '\n');
console.log(JSON.stringify(results));
