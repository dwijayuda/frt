import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { browsers, launch } from '../experiments/stage36a/evidence.mjs';
import { activate, chooseTown, evidenceFrame, openTown } from '../experiments/stage36g/qualification-tools.mjs';
import { CALENDAR_MODEL } from '../src/town-model-registry.ts';

const url = process.argv[2];
const manifest = process.argv[3];
if (manifest) {
  const { files, format } = JSON.parse(await readFile(manifest, 'utf8'));
  assert.equal(format, 'town-inquiry');
  const entries = Object.entries(files);
  for (let start = 0; start < entries.length; start += 12) {
    await Promise.all(entries.slice(start, start + 12).map(async ([path, sha]) => {
      const response = await fetch(new URL(path, url), { signal: AbortSignal.timeout(20_000) });
      assert.ok(response.ok, path + ' returned HTTP ' + response.status);
      const body = Buffer.from(await response.arrayBuffer());
      assert.equal(createHash('sha256').update(body).digest('hex'), sha, path);
    }));
  }
  console.log(`Verified ${entries.length} live hosted file hashes`);
}

for (const engine of browsers) {
  const browser = await launch(engine);
  try {
    for (const phone of [false, true]) {
      const context = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 },
        hasTouch: phone, deviceScaleFactor: phone ? 2 : 1 });
      const page = await context.newPage();
      const failures = [];
      context.on('response', response => {
        if (response.url().startsWith(url) && !response.ok() && response.status() !== 304) failures.push(response.url());
      });
      page.on('pageerror', error => failures.push(error.message));
      await openTown(page, url);
      assert.equal(await page.locator('#guide > canvas').count(), 1);
      assert.equal((await evidenceFrame(page)).model, CALENDAR_MODEL);
      assert.equal((await evidenceFrame(page)).layout, phone ? 'phone' : 'desktop');
      const tick = (await evidenceFrame(page)).tick;
      await activate(page, 'step', phone);
      await page.waitForFunction(previous => window.fieldGuideEvidence().tick > previous, tick);
      const paused = (await evidenceFrame(page)).tick;
      await activate(page, 'meeting-inquiry', phone);
      const inquiry = page.getByRole('dialog', { name: 'Who might Rina meet?' });
      await inquiry.getByLabel('Offer one setting').selectOption('community');
      const compare = inquiry.getByRole('button', { name: 'Compare meetings' });
      if (phone) await compare.tap();
      else await compare.click();
      await inquiry.getByRole('heading', { name: 'Community offered' }).waitFor();
      await page.keyboard.press('Escape');
      assert.equal((await evidenceFrame(page)).tick, paused);
      await chooseTown(page, 'families', phone, 'adoption');
      await page.getByRole('dialog', { name: 'Start Families town' }).waitFor();
      await activate(page, 'close', phone);
      assert.equal((await evidenceFrame(page)).model, CALENDAR_MODEL);
      await page.evaluate(() => { location.hash = '#research'; });
      await page.locator('.route-notice').waitFor();
      assert.equal((await evidenceFrame(page)).tick, paused);
      assert.equal((await evidenceFrame(page)).page, 'town');
      assert.equal(context.pages().length, 1);
      assert.deepEqual(failures, []);
      console.log(`${engine} ${phone ? 'phone' : 'desktop'} Canvas publication passed`);
      await context.close();
    }
  } finally {
    await browser.close();
  }
}
