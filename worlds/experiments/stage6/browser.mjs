import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { CALENDAR_MODEL, FAMILY_MODEL, advanceTownOwned, createTown, defaults, townRecord } from '../../src/town.ts';
import { browsers, launch, upload } from '../stage36a/evidence.mjs';
import { activate, evidenceFrame, serveBundles } from '../stage36g/qualification-tools.mjs';

const bundle = resolve(process.argv[2] ?? '../stage36g/dist');
const output = resolve(process.argv[3] ?? '../stage36g/evidence/stage6');
await mkdir(output, { recursive: true });
const server = await serveBundles({ candidate: resolve(bundle, 'hosted') });
const records = [];
const protectedArt = /family-(home|school|childcare)-v1|clinic-reception-v1|\/assets\/(sol|bea|ari)-/;
const privateDetails = /Household and family|Parentage|Care unmet|Age 7|Riverside School|Community Childcare|Shared home|family clinic appointment/;

function at(tick, seed = 73, familyPlan = 'independent') {
  const w = createTown({ ...defaults, seed, familyPlan }, FAMILY_MODEL);
  while (w.tick < tick) advanceTownOwned(w);
  return w;
}
const shown = (page, name) => page.waitForFunction(name => window.fieldGuideEvidence?.().page === name, name);
const readyModel = (page, name) => page.waitForFunction(name => window.fieldGuideEvidence?.().painting > 0 &&
  window.fieldGuideEvidence().model === name, name);
async function go(page, name, id) {
  await page.evaluate(hash => { location.hash = hash; }, '#' + name + (id === undefined ? '' : '/' + id));
  await shown(page, name);
  if (id !== undefined) await page.waitForFunction(id => window.fieldGuideEvidence?.().selected === id, id);
}
async function openFamilies(page, touch, plan = 'independent') {
  await readyModel(page, CALENDAR_MODEL);
  await go(page, 'research');
  await activate(page, 'families-' + plan, touch);
  await readyModel(page, FAMILY_MODEL);
  await shown(page, 'town');
}
async function load(page, w, touch) {
  await activate(page, 'replay', touch);
  await page.locator('input[type=file]').setInputFiles(upload(w));
  await page.waitForFunction(tick => window.fieldGuideEvidence?.().tick === tick &&
    document.querySelector('.announcement').textContent === 'Replayed the imported town.', w.tick);
  if (await page.getByRole('dialog').isVisible()) await page.keyboard.press('Escape');
  await page.getByRole('dialog').waitFor({ state: 'hidden' });
}
async function save(page, touch) {
  await activate(page, 'replay', touch);
  const [download] = await Promise.all([page.waitForEvent('download'), activate(page, 'save', touch)]);
  const text = await readFile(await download.path(), 'utf8');
  await page.keyboard.press('Escape');
  return text;
}
const familyText = page => page.locator('.perspective-details');
const hasFamilyText = (page, text) => familyText(page).getByText(text).waitFor({ state: 'attached' });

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
        const requests = [], errors = [];
        page.on('request', request => requests.push(request.url()));
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(server.url('candidate'));
        await openFamilies(page, phone);
        await load(page, at(1), phone);
        // Pick Jun and leave their overview before any protected view is loaded
        // by selecting the same adult through their public relationship route.
        await go(page, 'relationships', 4);
        await go(page, 'town');
        await activate(page, 'follow', phone);
        await page.waitForFunction(() => document.querySelector('.summary').textContent.includes('Private context'));
        assert.doesNotMatch(await page.locator('.reading').textContent(), privateDetails);
        assert.ok(!requests.some(url => protectedArt.test(url)));

        await go(page, 'perspective', 4);
        await hasFamilyText(page, 'Riverside School');
        await hasFamilyText(page, /Parentage · Jun and Damar/);
        await hasFamilyText(page, /Sol · Age 7/);
        await page.waitForLoadState('networkidle');
        await page.screenshot({ path: resolve(output, label + '-school.png'), fullPage: true });
        assert.ok(requests.some(url => url.includes('family-school-v1')));
        await go(page, 'town');
        await page.waitForFunction(() => !document.querySelector('.perspective-details').textContent);

        await load(page, at(2), phone);
        await go(page, 'perspective', 4);
        await hasFamilyText(page, /Care unmet this slot/);
        await go(page, 'perspective', 24);
        await hasFamilyText(page, 'Community Childcare');
        await hasFamilyText(page, /Parentage · Sana/);
        await page.waitForLoadState('networkidle');
        await page.screenshot({ path: resolve(output, label + '-childcare.png'), fullPage: true });
        await go(page, 'town');
        await activate(page, 'follow', phone);
        assert.notEqual((await evidenceFrame(page)).placeTitle, 'Residential Quarter');
        await activate(page, 'step', phone);
        await page.waitForFunction(() => window.fieldGuideEvidence?.().placeTitle === 'Residential Quarter');
        assert.doesNotMatch(await page.locator('.reading').textContent(), privateDetails);
        await page.waitForLoadState('networkidle');
        await page.screenshot({ path: resolve(output, label + '-quarter.png') });
        await activate(page, 'step', phone);
        await page.waitForFunction(() => window.fieldGuideEvidence?.().placeTitle !== 'Residential Quarter');

        const clinical = at(14);
        const caregiver = clinical.families.children[0].caregiver;
        await load(page, clinical, phone);
        await go(page, 'perspective', caregiver);
        await hasFamilyText(page, /1 clinic sessions/);
        await activate(page, 'open-journal', phone);
        await shown(page, 'journal');
        await activate(page, 'journal-filter-family', phone);
        await page.getByRole('button', { name: /routine family clinic appointment/ }).waitFor({ state: 'attached' });
        await page.screenshot({ path: resolve(output, label + '-clinic-journal.png'), fullPage: true });
        assert.equal(await save(page, phone), townRecord(clinical));

        await go(page, 'perspective', 0);
        await hasFamilyText(page, /Independent household/);
        assert.doesNotMatch(await familyText(page).textContent(), /Sol|Bea|Parentage|clinic appointment/);
        assert.deepEqual((await new AxeBuilder({ page }).analyze()).violations.map(row => row.id), []);
        assert.deepEqual(errors, []);
        records.push({ engine, viewport: label, coverage: 'school, explicit unmet care, childcare, quarter follow, private clinic, childless alternative', axeViolations: 0 });
        await context.close();
      }

      const context = await browser.newContext({ offline: true, viewport: { width: 390, height: 900 }, hasTouch: true });
      const page = await context.newPage();
      const network = [];
      page.on('request', request => { if (/^https?:/.test(request.url())) network.push(request.url()); });
      await page.goto(pathToFileURL(resolve(bundle, 'living-town.html')).href);
      await openFamilies(page, true, 'adoption');
      await activate(page, 'step', true);
      await go(page, 'perspective', 26);
      await hasFamilyText(page, /Adoption planned/);
      await load(page, at(30, 13, 'adoption'), true);
      await go(page, 'perspective', 26);
      await hasFamilyText(page, /Ari · Age 0/);
      await go(page, 'perspective', 6);
      await hasFamilyText(page, /Parentage · Jun and Damar/);
      await hasFamilyText(page, 'Household and family · Shared home · Damar');
      await hasFamilyText(page, /^Shared funds · [0-8]$/);
      await page.screenshot({ path: resolve(output, engine + '-offline-separated-household.png'), fullPage: true });
      assert.equal(await save(page, true), townRecord(at(30, 13, 'adoption')));
      assert.deepEqual(network, []);
      records.push({ engine, offline: true, coverage: 'opt-in and completed adoption, separate residence, parentage retained, exact replay export' });
      await context.close();
    } finally { await browser.close(); }
  }
} finally { server.close(); }
await writeFile(resolve(output, 'browser-results.json'), JSON.stringify(records, null, 2) + '\n');
console.log(JSON.stringify(records));
