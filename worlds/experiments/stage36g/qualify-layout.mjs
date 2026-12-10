import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';
import { browsers, launch, widths } from '../stage36a/evidence.mjs';
import { activate, evidenceFrame, openTown, serveBundles } from './qualification-tools.mjs';

const root = process.env.FRT_QUALIFY_ROOT ?? 'dist/hosted';
const diagnostic = process.env.FRT_LAYOUT_DIAGNOSTIC === '1';
const pages = [
  ['town', 'town', 'FRT Worlds / Living Town'], ['residents', 'residents', 'Town residents'],
  ['perspective/0', 'perspective', 'Rina’s Perspective'], ['journal/0', 'journal', 'Rina’s Journal'],
  ['relationships/0', 'relationships', 'Relationships'], ['calendar', 'calendar', 'Town calendar'],
  ['what-if', 'what-if', 'What-if replay'], ['research', 'research', 'Research Desk'],
];
const sites = [
  ...widths.map(width => ({ width, height: 900, scenario: width === 320 ? '320-reflow' : 'width-' + width })),
  { width: 900, height: 390, scenario: 'landscape' }, { width: 640, height: 450, scenario: '1280-at-200-percent-reflow' },
  { width: 320, height: 225, scenario: '1280-at-400-percent-reflow' },
];
const sizes = diagnostic ? [...[320, 390, 768, 851, 1024, 1440].map(width => ({ width, height: 900, scenario: 'diagnostic' })),
  sites.at(-1)] : sites;
const output = resolve('evidence', `layout-${browsers.join('-')}${diagnostic ? '-diagnostic' : ''}.json`);
await mkdir('evidence', { recursive: true });
const server = await serveBundles({ candidate: root });
const results = [];
const failures = [];

async function go(page, [hash, id, heading]) {
  await page.evaluate(hash => { location.hash = hash; }, hash);
  await page.waitForFunction(({ id, heading }) => window.fieldGuideEvidence?.().page === id &&
    document.querySelector('.view-heading')?.textContent === heading, { id, heading });
}

async function inspect(page, config) {
  return page.evaluate(({ width, height, dpr }) => {
    const canvas = document.querySelector('canvas');
    const s = window.fieldGuideEvidence();
    const logicalHeight = parseFloat(canvas.style.height);
    const problems = [];
    const expected = width <= 850 ? 'phone' : 'desktop';
    if (document.documentElement.scrollWidth !== width) problems.push('Horizontal overflow');
    if (window.innerHeight !== height || window.devicePixelRatio !== dpr || s.layout !== expected) problems.push('Incorrect responsive mode');
    const scale = Math.min(2, dpr);
    if (canvas.width !== width * scale || canvas.height !== Math.round(logicalHeight * scale)) problems.push('Incorrect backing size');
    const shown = [...document.querySelectorAll('button[data-control]')].filter(item => !item.closest('[hidden], [inert]'));
    const mirror = new Map(shown.map(button => [button.dataset.control, button]));
    const active = s.controls.filter(item => !item.disabled);
    for (const item of s.controls) {
      const { x, y, w, h } = item.bounds;
      if (x < -.01 || x + w > width + .01 || y < -.01 || y + h > logicalHeight + .01 || w < 44 || h < 44) {
        problems.push(item.id + ' bounds ' + JSON.stringify(item.bounds));
      }
      const button = mirror.get(item.id);
      if (!button?.textContent || button.disabled !== !!item.disabled) problems.push(item.id + ' semantic mismatch');
    }
    for (const [i, a] of active.entries()) for (const b of active.slice(i + 1)) {
      const x = Math.min(a.bounds.x + a.bounds.w, b.bounds.x + b.bounds.w) - Math.max(a.bounds.x, b.bounds.x);
      const y = Math.min(a.bounds.y + a.bounds.h, b.bounds.y + b.bounds.h) - Math.max(a.bounds.y, b.bounds.y);
      if (x > 1 && y > 1) problems.push('Overlapping targets: ' + a.id + ' / ' + b.id);
    }
    return { page: s.page, logicalHeight, controls: s.controls.length, problems };
  }, config);
}

async function keyboard(page, capture) {
  await go(page, pages[0]);
  const focusFromKeyboard = async (id, key = 'Enter') => {
    // Tab through the real browser tab order, starting from the current focus.
    for (let tab = 0; tab < 110; tab++) {
      if (await page.evaluate(id => document.activeElement?.dataset.control === id, id)) {
        await page.keyboard.press(key);
        return tab;
      }
      await page.keyboard.press('Tab');
    }
    throw Error('Keyboard did not reach ' + id);
  };
  const tabs = {};
  tabs.residents = await focusFromKeyboard('residents');
  await page.waitForFunction(() => window.fieldGuideEvidence().page === 'residents');
  tabs.resident = await focusFromKeyboard('resident-0');
  await page.waitForFunction(() => window.fieldGuideEvidence().page === 'perspective');
  tabs.connections = await focusFromKeyboard('open-relationships');
  await page.waitForFunction(() => window.fieldGuideEvidence().page === 'relationships');
  tabs.list = await focusFromKeyboard('network-view', 'Space');
  await page.waitForFunction(() => window.fieldGuideEvidence().relationship.list);
  const relationship = await page.locator('.reading').ariaSnapshot();
  assert.match(relationship, /Public record/);
  assert.match(relationship, /Relationship history/);
  assert.match(relationship, /Read records with/);
  tabs.replay = await focusFromKeyboard('replay');
  await page.getByRole('dialog').waitFor({ state: 'visible' });
  await page.waitForFunction(() => document.activeElement?.dataset.control === 'close');
  await capture('keyboard-focus');
  const dialog = await page.getByRole('dialog').ariaSnapshot();
  assert.match(dialog, /Open replay/);
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.control), 'load');
  await page.keyboard.press('Shift+Tab');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.control), 'close');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.activeElement?.dataset.control === 'replay');
  return { tabs, relationship, dialog };
}

async function visibility(page, url) {
  await openTown(page, url);
  await activate(page, 'speed');
  await page.waitForFunction(() => document.querySelector('[data-control="speed"]').textContent.includes('2×'));
  await activate(page, 'speed');
  await page.waitForFunction(() => document.querySelector('[data-control="speed"]').textContent.includes('4×'));
  await activate(page, 'play');
  await page.waitForFunction(() => window.fieldGuideEvidence().tick > 42);
  const pausedAt = await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    return window.fieldGuideEvidence().tick;
  });
  await page.waitForTimeout(780);
  assert.equal((await evidenceFrame(page)).tick, pausedAt);
  await page.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForFunction(tick => window.fieldGuideEvidence().tick > tick, pausedAt);
  return { simulated: true, pausedAt, resumedAt: (await evidenceFrame(page)).tick };
}

async function browserZoom(url) {
  // Change browser page zoom in an ephemeral profile. The normal user profile is outside this run.
  const profile = await chromium.launchPersistentContext('', { executablePath: process.env.FRT_CHROMIUM_BIN ?? chromium.executablePath(),
    viewport: { width: 1280, height: 900 } });
  try {
    const page = await profile.newPage();
    await openTown(page, url);
    const settings = await profile.newPage();
    await settings.goto('chrome://settings/appearance');
    const cases = [];
    for (const dpr of [2, 4]) {
      const site = { width: 1280 / dpr, height: 900 / dpr, dpr, scenario: 'browser-zoom' };
      assert.equal(await settings.evaluate(scale => new Promise(resolve => chrome.settingsPrivate.setDefaultZoom(scale, resolve)), dpr), true);
      await page.bringToFront();
      await page.waitForFunction(({ width, dpr }) => devicePixelRatio === dpr &&
        parseFloat(document.querySelector('canvas').style.width) === width, site);
      for (const route of pages) {
        await go(page, route);
        const result = await inspect(page, site);
        cases.push({ ...site, ...result });
        if (result.problems.length) failures.push({ browserName: 'chromium', ...site, ...result });
      }
      await activate(page, 'replay');
      await page.getByRole('dialog').waitFor({ state: 'visible' });
      const visible = await page.evaluate(() => window.fieldGuideEvidence().controls.every(({ bounds }) =>
        bounds.y >= scrollY && bounds.y + bounds.h <= scrollY + innerHeight));
      if (!visible) failures.push({ browserName: 'chromium', ...site, page: 'replay-dialog', problems: ['Dialog controls extend beyond the viewport'] });
      await page.screenshot({ path: resolve('evidence', `chromium-browser-zoom-${dpr * 100}.png`) });
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => document.activeElement?.dataset.control === 'replay');
    }
    return cases;
  } finally {
    await profile.close();
  }
}

try {
  for (const browserName of browsers) {
    const browser = await launch(browserName);
    const audit = { browser: browserName, version: browser.version(), matrix: [] };
    results.push(audit);
    try {
      for (const dpr of diagnostic ? [1] : [1, 2]) {
        const context = await browser.newContext({ deviceScaleFactor: dpr, hasTouch: true });
        try {
          const page = await context.newPage();
          page.setDefaultTimeout(12_000);
          await openTown(page, server.url('candidate'));
          const capture = async (name, fullPage = false) => page.screenshot({ path: resolve('evidence', `${browserName}-${name}.png`), fullPage });
          for (const site of sizes) {
            await page.setViewportSize({ width: site.width, height: site.height });
            await page.waitForFunction(w => parseFloat(document.querySelector('canvas').style.width) === w, site.width);
            const cases = { ...site, dpr, pages: [] };
            audit.matrix.push(cases);
            for (const route of pages) {
              await go(page, route);
              const report = await inspect(page, cases);
              cases.pages.push(report);
              if (report.problems.length) failures.push({ browserName, dpr, ...site, ...report });
            }
            await activate(page, 'replay');
            await page.getByRole('dialog').waitFor({ state: 'visible' });
            const modal = await inspect(page, cases);
            modal.page = 'replay-dialog';
            cases.pages.push(modal);
            if (modal.problems.length) failures.push({ browserName, dpr, ...site, ...modal });
            const visible = await page.evaluate(() => {
              const close = window.fieldGuideEvidence().controls.find(item => item.id === 'close');
              return close.bounds.y - scrollY + close.bounds.h <= innerHeight && close.bounds.y >= scrollY;
            });
            if (!visible) failures.push({ browserName, dpr, ...site, page: 'replay-dialog', problems: ['Close is outside the viewport'] });
            await page.keyboard.press('Escape');
            await page.getByRole('dialog').waitFor({ state: 'hidden' });
          }
          if (dpr === 1 && !diagnostic) {
            await page.setViewportSize({ width: 1440, height: 900 });
            audit.keyboard = await keyboard(page, capture);
            if (browserName === 'chromium') {
              const audits = [];
              for (const route of pages) {
                await go(page, route);
                const axe = await new AxeBuilder({ page }).analyze();
                audits.push({ page: route[1], violations: axe.violations.map(({ id, impact, nodes }) => ({ id, impact,
                  nodes: nodes.map(node => node.target) })) });
              }
              audit.axe = audits;
              assert.ok(audits.every(result => !result.violations.length), 'Unexpected Axe violation');
            }
            audit.visibility = await visibility(page, server.url('candidate'));
          }
          if (dpr === 2 && !diagnostic) {
            await page.setViewportSize({ width: 320, height: 900 });
            await go(page, pages[5]);
            await activate(page, 'date-8', true);
            await activate(page, 'daypart-3', true);
            await activate(page, 'calendar-inspect-mode', true);
            await activate(page, 'calendar-submit', true);
            await page.waitForFunction(() => window.fieldGuideEvidence().historical && window.fieldGuideEvidence().tick === 40);
            await capture('touch-history', true);
            await activate(page, 'return-present', true);
            audit.touch = { cssWidth: 320, dpr, inspected: 40 };
          }
        } finally {
          await context.close();
        }
      }
    } finally {
      await browser.close();
    }
  }
  if (!diagnostic && browsers.includes('chromium')) results.find(result => result.browser === 'chromium').browserZoom =
    await browserZoom(server.url('candidate'));
} finally {
  await writeFile(output, JSON.stringify({ root, results, failures }, null, 2));
  console.log(JSON.stringify(failures, null, 2));
  server.close();
}
assert.equal(failures.length, 0, `${failures.length} responsive cases need attention`);
