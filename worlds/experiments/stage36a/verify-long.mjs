import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { performance } from 'node:perf_hooks';
import { CALENDAR_MODEL, townLimit, townRecord } from '../../src/town.ts';
import { queryChronicle } from '../../src/town-chronicle.ts';
import { browsers, evidence, exportReplay, fixture, launch, point, probe, ready, upload } from './evidence.mjs';

const end = townLimit(CALENDAR_MODEL);
const { world, history } = fixture(end);
const hash = createHash('sha256');
for (const entry of history.events) hash.update(JSON.stringify(entry)).update('\n');
const summary = {
  tick: end, events: history.events.length, checkpoints: history.checkpoints.length,
  orderedArchiveSha256: hash.digest('hex'), replayBytes: Buffer.byteLength(townRecord(world)), results: [],
};
const oracle = queryChronicle(history, { view: 'resident', resident: 0, until: end - 4, limit: 80 });

await mkdir(evidence, { recursive: true });
for (const name of browsers) {
  const browser = await launch(name);
  try {
    for (const variant of ['canvas', 'pixi']) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, offline: true });
      try {
        const page = await context.newPage();
        page.setDefaultTimeout(120_000);
        await context.route('http**/*', request => request.abort());
        await ready(page, variant, pathToFileURL(resolve('dist/offline', variant + '.html')).href, world);
        await point(page, 'replay');
        const start = performance.now();
        await page.getByLabel('Town replay file').setInputFiles(upload(world));
        await page.waitForFunction(tick => window.townRenderEvidence().tick === tick, end);
        const importMs = performance.now() - start;
        assert.equal(await exportReplay(page, variant), townRecord(world));
        await point(page, 'cutoff-day');
        assert.equal((await probe(page)).tick, end - 4);
        await point(page, 'journal');
        const rows = await page.locator('[data-record]').evaluateAll(rows => rows.map(row => ({
          id: row.dataset.record, tick: Number(row.dataset.tick),
          text: row.textContent.split(' · ').slice(3).join(' · '),
        })));
        assert.deepEqual(rows, oracle.map(row => ({ id: row.id, tick: row.event.tick, text: row.event.text })));
        summary.results.push({ browser: name, version: browser.version(), variant, importMs, matchedRows: rows.length });
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
}
await writeFile(resolve(evidence, 'five-year-verification.json'), JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary));
