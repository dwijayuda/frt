import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { CALENDAR_MODEL, GENERATIONS_MODEL, createTown, defaults, townRecord } from '../../src/town.ts';
import { runChronicle } from '../../src/town-chronicle.ts';
import { browsers, launch, upload } from '../stage36a/evidence.mjs';
import { activate, chooseTown, evidenceFrame, openTown, serveBundles } from './qualification-tools.mjs';

const output = resolve(process.argv[2] ?? 'evidence/inquiry');
await mkdir(output, { recursive: true });
const baseline = process.env.FRT_INQUIRY_BASELINE;
const server = await serveBundles({ ...(baseline ? { baseline } : {}), candidate: 'dist/hosted', standalone: 'dist' });
const cut51 = runChronicle(createTown({ ...defaults, seed: 73 }, CALENDAR_MODEL), { tick: 51 }).world;
const button = (page, id) => page.locator('button[data-control="' + id + '"]');
const inquiry = page => page.getByRole('dialog', { name: /^Who might / });
const windowStatus = page => inquiry(page).getByRole('status');

async function waitPage(page, screen) {
  await page.waitForFunction(screen => window.fieldGuideEvidence()?.page === screen, screen);
}

async function whatIf(page, touch) {
  await activate(page, 'replay', touch);
  await activate(page, 'go-what-if', touch);
  await waitPage(page, 'what-if');
}

async function exportRecord(page, id, touch) {
  const [download] = await Promise.all([page.waitForEvent('download'), activate(page, id, touch)]);
  return readFile(await download.path(), 'utf8');
}

async function save(page, touch) {
  await activate(page, 'replay', touch);
  const data = await exportRecord(page, 'save', touch);
  await page.keyboard.press('Escape');
  return data;
}

async function requestGenerations(page, touch) {
  await chooseTown(page, 'generations', touch);
  await page.getByRole('dialog', { name: 'Start Generations town' }).waitFor();
  assert.equal((await evidenceFrame(page)).model, CALENDAR_MODEL);
}

async function compare(page, setting, touch) {
  const dialog = inquiry(page);
  await dialog.getByLabel('Offer one setting').selectOption(setting);
  if (touch) await dialog.getByRole('button', { name: 'Compare meetings' }).tap();
  else await dialog.getByRole('button', { name: 'Compare meetings' }).click();
  await dialog.getByRole('heading', { name: 'Current path' }).waitFor();
  return dialog;
}

async function capture(page, label) {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve(output, label + '.png'), fullPage: !label.includes('after') });
}

async function hosted(browser, engine, touch) {
  const viewport = touch ? { width: 320, height: 720 } : { width: 1440, height: 900 };
  const label = engine + (touch ? '-phone' : '-desktop');
  const context = await browser.newContext({ viewport, hasTouch: touch, reducedMotion: 'reduce' });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    if (baseline) {
      await openTown(page, server.url('baseline'));
      await whatIf(page, touch);
      await activate(page, 'fork', touch);
      await activate(page, 'opportunity-2', touch);
      await activate(page, 'compare', touch);
      await page.waitForFunction(() => Boolean(window.fieldGuideEvidence().replay.comparison));
      await capture(page, label + '-before');
    }

    await openTown(page, server.url('candidate'));
    assert.equal((await evidenceFrame(page)).model, CALENDAR_MODEL);
    await whatIf(page, touch);
    await activate(page, 'fork', touch);
    await activate(page, 'opportunity-4', touch);
    const alternateBefore = await save(page, touch);
    await activate(page, 'swap', touch);
    assert.equal((await evidenceFrame(page)).replay.active, 'original');
    const originalBefore = await save(page, touch);
    await page.evaluate(() => { location.hash = '#town'; });
    await waitPage(page, 'town');
    await page.waitForLoadState('networkidle');
    const traffic = [];
    const onRequest = request => { if (/^https?:/.test(request.url())) traffic.push(request.url()); };
    page.on('request', onRequest);
    const before = await evidenceFrame(page);
    if (!touch) {
      await button(page, 'meeting-inquiry').focus();
      await page.keyboard.press('Enter');
    } else {
      await activate(page, 'meeting-inquiry', true);
    }
    await inquiry(page).waitFor();
    const scroll = await page.evaluate(() => window.scrollY);
    const dialog = await compare(page, 'community', touch);
    const current = dialog.locator('section').filter({ has: page.getByRole('heading', { name: 'Current path' }) });
    const changed = dialog.locator('section').filter({ has: page.getByRole('heading', { name: 'Community offered' }) });
    assert.match(await current.textContent(), /Uma.*Taro/s);
    assert.match(await changed.textContent(), /Bram/);
    assert.doesNotMatch(await dialog.ariaSnapshot(), /researcher trace|private opportunity|relationships begun|separations|development gains/i);
    assert.deepEqual((await new AxeBuilder({ page }).include('.meeting-inquiry').analyze()).violations.map(row => row.id), []);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), viewport.width);
    await capture(page, label + '-after');
    if (touch) await dialog.getByRole('button', { name: 'Return to town' }).tap();
    else await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('data-control')), 'meeting-inquiry');
    assert.equal(await page.evaluate(() => window.scrollY), scroll);
    const after = await evidenceFrame(page);
    for (const key of ['tick', 'replay', 'selected', 'camera', 'offset', 'following']) assert.deepEqual(after[key], before[key], key);
    await activate(page, 'meeting-inquiry', touch);
    await compare(page, 'unchanged', touch);
    const originalProjection = await inquiry(page).ariaSnapshot();
    await page.keyboard.press('Escape');
    assert.deepEqual(traffic, []);
    page.off('request', onRequest);

    await whatIf(page, touch);
    assert.equal(await save(page, touch), originalBefore);
    await activate(page, 'swap', touch);
    assert.equal(await save(page, touch), alternateBefore);
    assert.notEqual(originalBefore, alternateBefore);
    await page.evaluate(() => { location.hash = '#town'; });
    await waitPage(page, 'town');
    await page.waitForLoadState('networkidle');
    traffic.length = 0;
    page.on('request', onRequest);
    await activate(page, 'meeting-inquiry', touch);
    await compare(page, 'unchanged', touch);
    assert.equal(await inquiry(page).ariaSnapshot(), originalProjection);
    assert.deepEqual(traffic, []);
    await page.keyboard.press('Escape');
    page.off('request', onRequest);

    await requestGenerations(page, touch);
    assert.equal(await exportRecord(page, 'export-before-replace-original', touch), originalBefore);
    assert.equal(await exportRecord(page, 'export-before-replace-alternate', touch), alternateBefore);
    await activate(page, 'close', touch);
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    assert.equal((await evidenceFrame(page)).replay.active, 'alternate');
    assert.equal(await save(page, touch), alternateBefore);

    await activate(page, 'replay', touch);
    await page.locator('input[type=file]').setInputFiles(upload(cut51));
    await page.waitForFunction(() => window.fieldGuideEvidence()?.tick === 51);
    await page.keyboard.press('Escape');
    await page.evaluate(() => { location.hash = '#town'; });
    await waitPage(page, 'town');
    await activate(page, 'meeting-inquiry', touch);
    await compare(page, 'square', touch);
    assert.match(await inquiry(page).textContent(), /Rina met Nico at Riverside café/);
    assert.equal((await evidenceFrame(page)).tick, 51);
    await page.keyboard.press('Escape');
    await page.evaluate(() => { location.hash = '#perspective/0'; });
    await waitPage(page, 'perspective');
    await activate(page, 'related-questions', touch);
    const notes = page.getByRole('dialog', { name: 'Related questions' });
    await notes.getByText('Search reference notes').click();
    await notes.getByRole('searchbox', { name: 'Search questions' }).fill('PHE:D01');
    await notes.locator('.notes-results summary').first().click();
    await notes.getByRole('button', { name: 'Open mapped practice example' }).click();
    const example = page.getByRole('dialog', { name: 'Practice example · Hidden mutuality' });
    await example.getByRole('button', { name: 'Inspect compatible histories' }).click();
    await example.getByRole('table').waitFor();
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.querySelector('.town-notes .notes-date').textContent === '');
    await activate(page, 'resident-practice', touch);
    const practice = page.getByRole('dialog', { name: 'Resident practice' });
    await practice.getByRole('heading', { name: 'Practice as Rina' }).waitFor();
    assert.match(await practice.textContent(), /starts Feb 28, 2028 on its own timeline/);
    await practice.getByRole('button', { name: 'Start my journey' }).click();
    await practice.locator('button[data-atlas="lt6:advance"]').click();
    await practice.getByText('Interval 1 of 1 · Present (paused)').waitFor();
    await page.keyboard.press('Escape');
    await practice.waitFor({ state: 'hidden' });
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('data-control')), 'resident-practice');
    assert.equal((await evidenceFrame(page)).tick, 51);
    await activate(page, 'resident-practice', touch);
    await practice.getByText('Interval 1 of 1 · Present (paused)').waitFor();
    await page.keyboard.press('Escape');
    assert.equal(await save(page, touch), townRecord(cut51));
    await requestGenerations(page, touch);
    assert.equal(await exportRecord(page, 'export-before-replace-current', touch), townRecord(cut51));
    await activate(page, 'replace-town', touch);
    await page.waitForFunction(model => window.fieldGuideEvidence()?.model === model, GENERATIONS_MODEL);
    await waitPage(page, 'town');
    assert.equal((await evidenceFrame(page)).replay.branches, undefined);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

async function standalone(browser, engine) {
  const context = await browser.newContext({ viewport: { width: 320, height: 720 }, hasTouch: true });
  try {
    const page = await context.newPage();
    const traffic = [];
    page.on('request', request => { if (/^https?:/.test(request.url())) traffic.push(request.url()); });
    const loopback = process.env.FRT_OFFLINE_LOOPBACK === '1';
    const url = loopback ? server.url('standalone') + 'living-town.html' : pathToFileURL(resolve('dist/living-town.html')).href;
    if (!loopback) await context.setOffline(true);
    await openTown(page, url);
    await context.setOffline(true);
    await activate(page, 'meeting-inquiry', true);
    await compare(page, 'square', true);
    assert.match(await windowStatus(page).textContent(), /same public first meetings/);
    await inquiry(page).getByRole('button', { name: 'Return to town' }).tap();
    await activate(page, 'meeting-inquiry', true);
    await inquiry(page).getByLabel('Offer one setting').selectOption('community');
    await page.evaluate(() => {
      const dialog = document.querySelector('.meeting-inquiry');
      dialog.querySelector('form').requestSubmit();
      dialog.querySelector('.meeting-return').click();
    });
    await inquiry(page).waitFor({ state: 'hidden' });
    await activate(page, 'meeting-inquiry', true);
    await compare(page, 'unchanged', true);
    assert.match(await windowStatus(page).textContent(), /same public first meetings/);
    assert.deepEqual(traffic, loopback ? [url] : []);
    console.log(engine + ' standalone inquiry passed with no follow-up HTTP requests');
  } finally {
    await context.close();
  }
}

try {
  for (const engine of browsers) {
    const browser = await launch(engine);
    try {
      for (const touch of [false, true]) await hosted(browser, engine, touch);
      await standalone(browser, engine);
      console.log(engine + ' inquiry passed desktop, 320 px touch, replay preservation and accessibility checks');
    } finally {
      await browser.close();
    }
  }
} finally {
  server.close();
}
