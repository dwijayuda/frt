import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { advanceTownOwned, AUTONOMY_MODEL, CALENDAR_MODEL, createTown, defaults, replayTown, townRecord } from '../../src/town.ts';
import { browsers, launch, upload } from '../stage36a/evidence.mjs';
import { activate, evidenceFrame, serveBundles } from '../stage36g/qualification-tools.mjs';

const bundle = resolve(process.argv[2] ?? '../stage36g/dist');
const output = resolve(process.argv[3] ?? '../stage36g/evidence/stage4');
await mkdir(output, { recursive: true });
const server = await serveBundles({ candidate: resolve(bundle, 'hosted') });
const url = server.url('candidate');
const ready = page => page.waitForFunction(() => window.fieldGuideEvidence?.().painting > 0);
const model = (page, expected) => page.waitForFunction(id => window.fieldGuideEvidence?.().model === id, expected);
const shown = (page, name) => page.waitForFunction(name => window.fieldGuideEvidence?.().page === name, name);
const summary = page => page.locator('.summary').textContent();

const fixture = createTown(defaults, AUTONOMY_MODEL);
const visits = new Map();
for (let i = 0; i < 112; i++) {
  const prior = townRecord(fixture);
  advanceTownOwned(fixture, (event, audience, site) => {
    const type = event.kind === 'clinic-visit' ? 'clinic' : event.kind === 'civic-service' ? 'civic' :
      event.kind === 'quiet-visit' && event.text.includes('secular') ? 'commons' : undefined;
    if (type && !visits.has(type)) visits.set(type, { id: event.people[0], tick: event.tick, prior, site });
  });
  for (const visit of visits.values()) if (visit.tick === fixture.tick) visit.present = townRecord(fixture);
}
assert.deepEqual([...visits.keys()].sort(), ['civic', 'clinic', 'commons']);

async function load(page, source, touch = false) {
  await activate(page, 'replay', touch);
  await page.locator('input[type=file]').setInputFiles(upload(replayTown(source)));
  await page.waitForFunction(tick => window.fieldGuideEvidence?.().tick === tick &&
    document.querySelector('.announcement').textContent === 'Replayed the imported town.', JSON.parse(source).tick);
  if (await page.getByRole('dialog').isVisible()) await page.keyboard.press('Escape');
  await page.getByRole('dialog').waitFor({ state: 'hidden' });
}

async function openAs(page, id) {
  await page.evaluate(id => { location.hash = '#perspective/' + id; }, id);
  await page.waitForFunction(id => window.fieldGuideEvidence?.().selected === id && window.fieldGuideEvidence?.().page === 'perspective', id);
}

async function enter(page, visit, touch) {
  await load(page, visit.prior, touch);
  await openAs(page, visit.id);
  await page.evaluate(() => { location.hash = '#town'; });
  await shown(page, 'town');
  await activate(page, 'follow', touch);
  await activate(page, 'step', touch);
  await page.waitForFunction(tick => window.fieldGuideEvidence?.().tick === tick, visit.tick);
}

async function save(page, touch) {
  await activate(page, 'replay', touch);
  const [download] = await Promise.all([page.waitForEvent('download'), activate(page, 'save', touch)]);
  const text = await readFile(await download.path(), 'utf8');
  await page.keyboard.press('Escape');
  await page.getByRole('dialog').waitFor({ state: 'hidden' });
  return text;
}

async function checkAccessibility(page) {
  const scan = await new AxeBuilder({ page }).analyze();
  assert.deepEqual(scan.violations.map(row => row.id), []);
}

const results = [];
try {
  for (const engine of browsers) {
    const browser = await launch(engine);
    try {
      for (const phone of [false, true]) {
        const label = engine + (phone ? '-phone' : '-desktop');
        const context = await browser.newContext({ viewport: phone ? { width: 390, height: 900 } : { width: 1440, height: 900 },
          hasTouch: phone, deviceScaleFactor: phone ? 2 : 1 });
        const page = await context.newPage();
        const requests = [];
        const failures = [];
        page.on('request', request => requests.push(request.url()));
        page.on('pageerror', error => failures.push(error.message));
        await page.goto(url);
        await ready(page);
        await model(page, CALENDAR_MODEL);
        await page.evaluate(() => { location.hash = '#research'; });
        await shown(page, 'research');
        await activate(page, 'model-start', phone);
        await activate(page, 'replace-town', phone);
        await model(page, AUTONOMY_MODEL);
        await shown(page, 'town');
        assert.ok(!requests.some(path => /(?:clinic-reception|civic-room|commons-room)-v1/.test(path)));
        const publicVisit = visits.get(phone ? 'commons' : 'civic');
        await enter(page, publicVisit, phone);
        const place = phone ? 'Hill Campus Commons' : 'Civic Service Room';
        await page.waitForFunction(place => window.fieldGuideEvidence?.().placeTitle === place &&
          window.fieldGuideEvidence().actors?.some(actor => actor.id === window.fieldGuideEvidence().selected), place);
        await page.waitForLoadState('networkidle');
        assert.match(await summary(page), new RegExp(place));
        assert.doesNotMatch(await summary(page), /secular|spiritual/i);
        await page.screenshot({ path: resolve(output, label + '-public-venue.png') });
        assert.equal(await save(page, phone), publicVisit.present);
        await activate(page, 'district', phone);
        assert.equal((await evidenceFrame(page)).placeTitle, undefined);
        assert.equal(await save(page, phone), publicVisit.present);
        await activate(page, 'follow', phone);
        await page.waitForFunction(place => window.fieldGuideEvidence?.().placeTitle === place, place);
        // The next moment uses the actual itinerary and must close the interior when this resident leaves.
        for (let i = 0; i < 8 && (await evidenceFrame(page)).placeTitle === place; i++) await activate(page, 'step', phone);
        assert.notEqual((await evidenceFrame(page)).placeTitle, place);

        const clinical = visits.get('clinic');
        await enter(page, clinical, phone);
        assert.match(await summary(page), /Private context/);
        assert.doesNotMatch(await page.locator('.reading').textContent(), /clinic|appointment/i);
        assert.ok(!requests.some(path => /clinic-reception-v1/.test(path)), 'observer loaded private clinic art');
        await Promise.all([page.waitForResponse(response => response.ok() && response.url().includes('clinic-reception-v1')),
          openAs(page, clinical.id)]);
        await page.waitForLoadState('networkidle');
        assert.match(await summary(page), /Riverside Clinic/);
        assert.match(await page.locator('.perspective-details').textContent(), /goal sessions/);
        await checkAccessibility(page);
        await page.screenshot({ path: resolve(output, label + '-clinic-perspective.png'), fullPage: true });
        await page.evaluate(() => { location.hash = '#research'; });
        await shown(page, 'research');
        await activate(page, 'research-trace', phone);
        await page.locator('.perspective-details').getByText(/preference code/).waitFor({ state: 'attached' });
        await page.screenshot({ path: resolve(output, label + '-research.png'), fullPage: true });
        await page.evaluate(() => { location.hash = '#town'; });
        await shown(page, 'town');
        await page.waitForFunction(() => !document.querySelector('.perspective-details').textContent);
        await checkAccessibility(page);
        assert.equal(await page.locator('#guide > canvas').count(), 1);
        assert.deepEqual(failures, []);
        results.push({ engine, viewport: phone ? '390x900 DPR 2 touch' : '1440x900 DPR 1', place,
          clinic: 'resident only, no observer request', replay: 'same bytes across district and follow', axeViolations: 0 });
        await context.close();
      }

      const offline = await browser.newContext({ offline: true, viewport: { width: 390, height: 900 }, hasTouch: true });
      const page = await offline.newPage();
      const network = [];
      page.on('request', request => { if (/^https?:/.test(request.url())) network.push(request.url()); });
      await page.goto(pathToFileURL(resolve(bundle, 'living-town.html')).href);
      await ready(page);
      const room = visits.get('commons');
      await enter(page, room, true);
      await page.waitForFunction(() => window.fieldGuideEvidence?.().placeTitle === 'Hill Campus Commons');
      assert.equal(await save(page, true), room.present);
      assert.deepEqual(network, []);
      results.push({ engine, offline: true, replay: 'file import, room entry and exact export without HTTP' });
      await offline.close();
    } finally { await browser.close(); }
  }
} finally { server.close(); }
await writeFile(resolve(output, 'browser-results.json'), JSON.stringify({ visits: [...visits.entries()].map(([label, { id, tick, site }]) =>
  ({ label, id, tick, site })), results }, null, 2) + '\n');
console.log(JSON.stringify(results));
