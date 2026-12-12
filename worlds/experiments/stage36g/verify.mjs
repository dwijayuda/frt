import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { CALENDAR_MODEL, createTown, defaults, intervene, townRecord } from '../../src/town.ts';
import { queryChronicle, runChronicle } from '../../src/town-chronicle.ts';
import { CALENDAR_LIMIT, calendarTick } from '../../src/town-calendar.ts';
import { calendarClock } from '../../src/town-lighting.ts';
import { drainChronicle } from '../../src/town-history-transfer.ts';
import { compareTownBranches } from '../../src/features/town/branches.ts';
import { townObserverScene } from '../../src/town-scene-registry.ts';
import { riversideStaging } from '../../src/riverside-staging.ts';
import { CAST_ART_VERSION, castAppearance, castArtFilename, profileFor } from '../../src/town-cast.ts';
import { place } from '../../src/town-geography.ts';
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
  '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.mjs': 'text/javascript', '.svg': 'image/svg+xml' };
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
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
let horizon;
function horizonEvidence() {
  if (horizon) return horizon;
  const expected = runChronicle(initial.world, { tick: CALENDAR_LIMIT });
  const { events, checkpoints } = expected.history;
  const sizes = { events: events.length, checkpoints: checkpoints.length };
  const reader = drainChronicle(expected.history);
  const chunks = [];
  for (let batch; (batch = reader.next());) chunks.push(hash(batch));
  horizon = { state: hash(expected.world), chunks, ack: chunks.length, sizes, export: townRecord(expected.world) };
  return horizon;
}

async function monitorWorkers(page) {
  await page.addInitScript(() => {
    window.workerLedger = { started: 0, stopped: 0, arm: false, audit: undefined };
    const digest = value => crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(value)))
      .then(bytes => [...new Uint8Array(bytes)].map(byte => byte.toString(16).padStart(2, '0')).join(''));
    const NativeWorker = Worker;
    window.Worker = class extends NativeWorker {
      constructor(...args) {
        super(...args);
        const ledger = window.workerLedger;
        ledger.started++;
        if (!ledger.arm) return;
        ledger.arm = false;
        const capture = { chunks: [], ack: 0 };
        this.capture = capture;
        this.addEventListener('message', ({ data }) => {
          if (data.kind === 'chunk') capture.chunks.push(digest(data.history));
          if (data.kind === 'done') ledger.audit = Promise.all([digest(data.world), Promise.all(capture.chunks)])
            .then(([state, chunks]) => ({ state, chunks, ack: capture.ack }));
        });
      }
      postMessage(data) {
        if (data.kind === 'ack' && this.capture) this.capture.ack++;
        super.postMessage(data);
      }
      terminate() {
        window.workerLedger.stopped++;
        super.terminate();
      }
    };
  });
}

async function verifyChromeCopy(page) {
  await page.addInitScript(() => {
    const original = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (image, ...args) {
      if (window.chromeCopyEvidence || args.length !== 8 || this.canvas !== document.querySelector('#guide > canvas') ||
          !(image instanceof HTMLCanvasElement) || image.width !== this.canvas.width || image.height !== this.canvas.height) {
        return original.call(this, image, ...args);
      }
      const { width, height } = this.canvas;
      const expectedCanvas = document.createElement('canvas');
      expectedCanvas.width = width;
      expectedCanvas.height = height;
      const expected = expectedCanvas.getContext('2d', { alpha: false });
      expected.putImageData(this.getImageData(0, 0, width, height), 0, 0);
      original.call(expected, image, 0, 0);
      original.call(this, image, ...args);
      const actualPixels = this.getImageData(0, 0, width, height).data;
      const expectedPixels = expected.getImageData(0, 0, width, height).data;
      window.chromeCopyEvidence = { exact: actualPixels.every((channel, index) => channel === expectedPixels[index]),
        fullPixels: width * height, copiedPixels: args[2] * args[3] };
    };
  });
}
function residentHistory(owner, cutoff, kind, before) {
  const authorized = initial.history.events.filter(({ event, audience }) => event.tick <= cutoff &&
    (audience === 'public' ? event.people.includes(owner) : Array.isArray(audience) && audience.includes(owner)) &&
    (kind === 'all' || event.kind === kind)).reverse();
  const start = before ? authorized.findIndex(row => row.id === before) + 1 : 0;
  return authorized.slice(start, start + 5).map(({ id, event, placeId }) => {
    const match = placeId ? place(placeId) : undefined;
    return { id, tick: event.tick, text: event.text, kind: event.kind, ...(match?.exposure === 'public' ? { place: match.label } : {}) };
  });
}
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
  const target = await page.waitForFunction(id => window.fieldGuideEvidence?.().controls.find(
    control => control.id === id && !control.disabled), id);
  const control = await target.jsonValue();
  await target.dispose();
  const { x, y, w, h } = control.bounds;
  await page.locator('canvas').click({ position: { x: x + w / 2, y: y + h / 2 } });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

async function waitPage(page, expected) {
  await page.waitForFunction(expected => {
    const view = window.fieldGuideEvidence();
    const heading = expected === 'residents' ? 'Town residents' : expected === 'perspective' ? view.resident + '’s Perspective' :
      expected === 'journal' ? view.resident + '’s Journal' : {
        relationships: 'Relationships', calendar: 'Town calendar', 'what-if': 'What-if replay', research: 'Research Desk',
      }[expected] ?? 'FRT Worlds / Living Town';
    return view.page === expected && document.querySelector('.view-heading')?.textContent === heading;
  }, expected);
}

async function checkResidentPages(page, capture) {
  await click(page, 'residents');
  await waitPage(page, 'residents');
  await page.waitForLoadState('networkidle');
  const residents = (await probe(page)).roster;
  assert.equal(residents.length, 32);
  assert.equal(await page.locator('button[data-control^=resident-]').count(), 32);
  const art = initial.world.config.castArtVersion;
  residents.forEach(({ id, name, role, portrait }, index) => {
    assert.equal(id, index);
    assert.equal(name, initial.world.people[id].name);
    assert.equal(role, profileFor(initial.world.model, id).occupation);
    const stem = castArtFilename(castAppearance(id, art), 'portrait', art).replace(/\.png$/, '');
    assert.ok(portrait.startsWith(stem + '-'), 'Canonical portrait for ' + name);
  });
  await capture('directory');

  await domButton(page, 'resident-0').focus();
  await page.keyboard.press('Enter');
  await waitPage(page, 'perspective');
  assert.equal(await page.locator('.view-heading').textContent(), 'Rina’s Perspective');
  assert.ok((await page.locator('.perspective-details').textContent()).includes(profileFor(initial.world.model, 0).goal));
  await page.waitForLoadState('networkidle');
  await capture('perspective');
  await click(page, 'open-journal');
  await waitPage(page, 'journal');
  const latest = (await probe(page)).journal;
  assert.equal(latest.owner, 0);
  assert.deepEqual(latest.rows, residentHistory(0, 42, 'all'));
  const withPlace = latest.rows.find(row => row.place);
  if (withPlace) await click(page, 'journal-entry-' + withPlace.id);
  await page.waitForLoadState('networkidle');
  await capture('journal');
  await page.goBack();
  await waitPage(page, 'perspective');
  await page.waitForFunction(() => document.activeElement.dataset.control === 'open-journal');
  await page.goForward();
  await waitPage(page, 'journal');
  await click(page, 'journal-filter-activity');
  const activities = residentHistory(0, 42, 'activity');
  assert.deepEqual((await probe(page)).journal.rows, activities);
  await click(page, 'journal-older');
  const earlier = residentHistory(0, 42, 'activity', activities.at(-1).id);
  assert.ok(earlier.length > 0);
  assert.deepEqual((await probe(page)).journal.rows, earlier);
  await click(page, 'journal-newer');
  assert.deepEqual((await probe(page)).journal.rows, activities);
  await click(page, 'notebook-back');
  await waitPage(page, 'perspective');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.control), 'open-journal');
  await click(page, 'notebook-back');
  await waitPage(page, 'residents');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.control), 'resident-0');

  // At slot 42 this participant-only memory appears in Jun's latest journal.
  const exclusive = initial.history.events.find(row => row.id === '41.101');
  assert.deepEqual(exclusive.audience, [4]);
  await click(page, 'resident-4');
  await click(page, 'open-journal');
  assert.deepEqual((await probe(page)).journal.rows, residentHistory(4, 42, 'all'));
  await click(page, 'journal-entry-' + exclusive.id);
  assert.ok((await page.locator('.records').textContent()).includes(exclusive.event.text));
  await click(page, 'replay');
  await click(page, 'history');
  await page.waitForFunction(() => window.fieldGuideEvidence().journal?.cutoff === 38);
  assert.deepEqual((await probe(page)).journal.rows, residentHistory(4, 38, 'all'));
  assert.ok(!(await page.locator('.reading').textContent()).includes(exclusive.event.text));
  await click(page, 'replay');
  await click(page, 'history');
  await click(page, 'journal-entry-' + exclusive.id);
  const cleared = await domButton(page, 'residents').evaluate((button, privateText) => {
    button.click();
    const stillPresent = document.querySelector('.reading').textContent.includes(privateText);
    const rgba = Array.from(document.querySelector('canvas').getContext('2d').getImageData(200, 175, 1, 1).data);
    return { stillPresent, rgba };
  }, exclusive.event.text);
  assert.equal(cleared.stillPresent, false);
  assert.deepEqual(cleared.rgba, [0, 0, 0, 255]);
  await waitPage(page, 'residents');
  await click(page, 'resident-0');
  await click(page, 'open-journal');
  assert.deepEqual((await probe(page)).journal.rows, residentHistory(0, 42, 'all'));
  assert.ok(!(await page.locator('.reading').textContent()).includes(exclusive.event.text));
  await click(page, 'replay');
  assert.equal(await download(page, () => click(page, 'save')), townRecord(initial.world));
  await page.keyboard.press('Escape');
}

function relationshipEvidence(scope, owner, counterpart, cutoff, skip = 0) {
  const authorized = initial.history.events.filter(({ audience, event }) => event.tick <= cutoff && event.people.includes(owner) &&
    (audience === 'public' || scope === 'resident' && Array.isArray(audience) && audience.includes(owner)));
  const network = [...new Set(authorized.flatMap(({ event }) => event.people).filter(id => id !== owner))]
    .sort((a, b) => initial.world.people[a].name.localeCompare(initial.world.people[b].name) || a - b);
  counterpart ??= network[0];
  const rows = authorized.filter(({ event }) => event.people.includes(counterpart)).reverse()
    .slice(skip, skip + 5).map(({ id, event: { tick, kind, text } }) => ({ id, tick, kind, text }));
  return { scope, cutoff, owner, counterpart, network, rows };
}

async function checkRelationship(page, scope, owner, counterpart, cutoff = 42, skip = 0) {
  const expected = relationshipEvidence(scope, owner, counterpart, cutoff, skip);
  const name = initial.world.people[owner].name;
  const pair = expected.counterpart === undefined ? name : name + ' and ' + initial.world.people[expected.counterpart].name;
  const pageNumber = 1 + skip / 5;
  const summary = [scope === 'public' ? 'Public record' : 'Known to ' + name, pair,
    'Through ' + calendarClock(cutoff), 'Page ' + pageNumber].join(' · ');
  await page.waitForFunction(text => document.querySelector('.summary')?.textContent === text, summary);
  const { relationship: { list, page: number, ...current }, spoken } = await page.evaluate(() => ({
    relationship: window.fieldGuideEvidence().relationship,
    spoken: [...document.querySelectorAll('.records li')].map(row => row.textContent),
  }));
  assert.equal(number, pageNumber);
  assert.deepEqual(current, expected);
  assert.equal(spoken.length, current.rows.length);
  for (const [i, row] of current.rows.entries()) assert.ok(spoken[i].includes(row.text));
  return { ...current, list };
}

async function checkRelationships(page, capture, browserName) {
  await page.goBack();
  await waitPage(page, 'perspective');
  await click(page, 'open-relationships');
  await waitPage(page, 'relationships');
  const publicRina = await checkRelationship(page, 'public', 0);
  await page.waitForLoadState('networkidle');
  await capture('relationships-network');
  await click(page, 'relationships-owner');
  await checkRelationship(page, 'resident', 0, 6);
  await click(page, 'relationship-older');
  await checkRelationship(page, 'resident', 0, 6, 42, 5);
  await click(page, 'relationship-newer');
  await checkRelationship(page, 'resident', 0, 6);
  await click(page, 'relationships-public');
  const rani = 10;
  assert.ok(publicRina.network.includes(rani));
  for (let i = 0; i < Math.floor(publicRina.network.indexOf(rani) / 6); i++) await click(page, 'network-next');
  await click(page, 'connection-' + rani);
  await click(page, 'replay');
  await click(page, 'history');
  await page.waitForFunction(() => window.fieldGuideEvidence().relationship?.cutoff === 38);
  const priorPair = await checkRelationship(page, 'public', 0, rani, 38);
  assert.deepEqual(priorPair.rows, []);
  assert.ok(!priorPair.network.includes(rani));
  await click(page, 'replay');
  await click(page, 'history');
  await page.waitForFunction(() => window.fieldGuideEvidence().relationship?.cutoff === 42);
  await page.goBack();
  await waitPage(page, 'perspective');
  await page.waitForFunction(() => document.activeElement.dataset.control === 'open-relationships');
  await page.goForward();
  await waitPage(page, 'relationships');
  await page.evaluate(() => { location.hash = '#relationships/4'; });
  await page.waitForFunction(() => window.fieldGuideEvidence().relationship?.owner === 4);
  await checkRelationship(page, 'public', 4);
  await click(page, 'relationships-owner');
  const own = await checkRelationship(page, 'resident', 4);
  const other = 16;
  assert.ok(own.network.includes(other));
  await click(page, 'network-view');
  for (let i = 0; i < Math.floor(own.network.indexOf(other) / 6); i++) await click(page, 'network-next');
  await domButton(page, 'connection-' + other).focus();
  await page.keyboard.press('Enter');
  const jun = await checkRelationship(page, 'resident', 4, other);
  assert.ok(jun.list);
  const exclusive = initial.history.events.find(row => row.id === '41.101');
  const opposite = initial.history.events.find(row => row.id === '41.102');
  assert.deepEqual(exclusive.audience, [4]);
  assert.deepEqual(opposite.audience, [other]);
  assert.ok(jun.rows.some(row => row.id === exclusive.id));
  assert.ok(!jun.rows.some(row => row.id === opposite.id));
  await click(page, 'network-view');
  await page.waitForLoadState('networkidle');
  await capture('relationships-direction');
  const violations = browserName === 'chromium' ? (await new AxeBuilder({ page }).analyze()).violations.map(v => v.id) : [];
  assert.deepEqual(violations, []);
  const cleared = await domButton(page, 'relationships-reverse').evaluate((button, privateText) => {
    button.click();
    return { oldText: document.querySelector('.reading').textContent.includes(privateText),
      pixels: Array.from(document.querySelector('canvas').getContext('2d').getImageData(200, 175, 1, 1).data) };
  }, exclusive.event.text);
  assert.deepEqual(cleared, { oldText: false, pixels: [0, 0, 0, 255] });
  await page.waitForFunction(() => window.fieldGuideEvidence().relationship?.owner === 16 &&
    document.querySelector('.summary').textContent.startsWith('Known to Teo'));
  const teo = await checkRelationship(page, 'resident', other, 4);
  assert.ok(teo.rows.some(row => row.id === opposite.id));
  assert.ok(!(await page.locator('.reading').textContent()).includes(exclusive.event.text));
  await page.waitForLoadState('networkidle');
  await capture('relationships-reverse');
  await click(page, 'relationships-public');
  await checkRelationship(page, 'public', other, 4);
  for (const row of [exclusive, opposite]) assert.ok(!(await page.locator('.reading').textContent()).includes(row.event.text));
  await click(page, 'relationships-owner');
  await click(page, 'replay');
  await click(page, 'history');
  await page.waitForFunction(() => window.fieldGuideEvidence().relationship?.cutoff === 38);
  await checkRelationship(page, 'resident', other, 4, 38);
  assert.ok(!(await page.locator('.reading').textContent()).includes(opposite.event.text));
  await page.waitForLoadState('networkidle');
  await capture('relationships-cutoff');
  await click(page, 'replay');
  await click(page, 'history');
  await page.waitForFunction(() => window.fieldGuideEvidence().relationship?.cutoff === 42);
  await checkRelationship(page, 'resident', other, 4);
  await click(page, 'replay');
  assert.equal(await download(page, () => click(page, 'save')), townRecord(initial.world));
  await page.keyboard.press('Escape');
  await page.reload();
  await waitPage(page, 'relationships');
  await checkRelationship(page, 'public', other);
  return browserName === 'chromium' ? violations : 'not run';
}

async function openTool(page, id, destination) {
  await click(page, 'replay');
  await click(page, id);
  await waitPage(page, destination);
}

async function waitOperation(page, tick) {
  await page.waitForFunction(tick => {
    const result = window.fieldGuideEvidence();
    return !result.replay.operation && result.tick === tick;
  }, tick, { timeout: 120_000 }).catch(async failure => {
    const { replay, calendar, tick: actual } = await probe(page);
    const summary = await page.locator('.summary').textContent();
    throw Error(`Expected slot ${tick}, got ${actual} (${JSON.stringify({ replay, calendar, summary })})`, { cause: failure });
  });
}

async function checkTimeTools(page, capture) {
  await click(page, 'residents');
  await click(page, 'resident-0');
  await openTool(page, 'go-calendar', 'calendar');
  await capture('calendar');
  await click(page, 'stop-birthday');
  await click(page, 'date-31');
  await click(page, 'daypart-3');
  await click(page, 'calendar-submit');
  const birthday = runChronicle(initial.world, { tick: calendarTick({ year: 2028, month: 3, day: 31 }, 3),
    event: { kind: 'birthday', view: 'observer' } });
  assert.equal(birthday.matched, true);
  await waitOperation(page, birthday.world.tick);
  await click(page, 'calendar-inspect-mode');
  await click(page, 'date-9');
  await click(page, 'daypart-1');
  await click(page, 'calendar-submit');
  await page.waitForFunction(() => window.fieldGuideEvidence().historical && window.fieldGuideEvidence().tick === 42);
  await click(page, 'replay');
  const historyControls = (await probe(page)).controls;
  assert.ok(['load', 'save', 'ask-restart'].every(id => historyControls.find(control => control.id === id)?.disabled));
  await page.keyboard.press('Escape');
  await click(page, 'return-present');
  await waitOperation(page, birthday.world.tick);
  // Forking within history retains the original endpoint and cuts the alternate at the selected slot.
  await click(page, 'calendar-submit');
  await click(page, 'branch-date');
  assert.deepEqual((await probe(page)).replay.branches, { original: birthday.world.tick, alternate: 42, fork: 42 });
  await openTool(page, 'go-what-if', 'what-if');
  await click(page, 'opportunity-2');
  const changed = intervene(initial.world, { at: 42, agent: 0, kind: 'opportunity', venue: 2 });
  await click(page, 'compare');
  const result = compareTownBranches([birthday.world, changed]);
  assert.equal(result.kind, 'executed');
  const expected = { from: result.from, until: result.until, original: result.counts[0], alternate: result.counts[1] };
  await page.waitForFunction(() => document.querySelector('.summary').textContent.includes('Executed slots '));
  assert.deepEqual((await probe(page)).replay.comparison, expected);
  await page.waitForLoadState('networkidle');
  await capture('what-if');
  await click(page, 'replay');
  assert.equal(await download(page, () => click(page, 'save')), townRecord(changed));
  await page.keyboard.press('Escape');
  await click(page, 'swap');
  assert.equal((await probe(page)).tick, birthday.world.tick);
  await click(page, 'replay');
  assert.equal(await download(page, () => click(page, 'save')), townRecord(birthday.world));
  await page.keyboard.press('Escape');
  await openTool(page, 'go-research', 'research');
  await capture('research');
  await page.goBack();
  await waitPage(page, 'what-if');
  await page.goForward();
  await waitPage(page, 'research');
  const [study] = await Promise.all([page.context().waitForEvent('page', { timeout: 12_000 }), click(page, 'study-lab')]);
  await study.locator('h1').filter({ hasText: /Research Lab/ }).waitFor({ state: 'visible', timeout: 12_000 });
  assert.match(study.url(), /\/research\/index\.html#lab$/);
  await study.close();
  const [evidence] = await Promise.all([page.context().waitForEvent('page', { timeout: 12_000 }), click(page, 'study-evidence')]);
  await evidence.getByRole('heading', { name: /FRT Playground/ }).first().waitFor({ state: 'visible', timeout: 12_000 });
  await evidence.close();
  const beforeReload = await page.evaluate(() => ({ started: window.workerLedger.started, stopped: window.workerLedger.stopped }));
  assert.ok(beforeReload.started >= 2);
  assert.equal(beforeReload.started, beforeReload.stopped);
  await page.reload();
  await waitPage(page, 'research');
  await openTool(page, 'go-calendar', 'calendar');
  for (let i = 0; i < 5; i++) await click(page, 'next-year');
  await click(page, 'date-28');
  await click(page, 'daypart-3');
  assert.deepEqual((await probe(page)).calendar, { mode: 'advance', year: 2033, month: 2, day: 28, phase: 3 });
  await click(page, 'calendar-submit');
  await click(page, 'cancel-advance');
  await waitOperation(page, 42);
  assert.match(await page.locator('.summary').textContent(), /Advance cancelled/);
  console.log('Verifying five-year chronicle transfer');
  const expectedHorizon = horizonEvidence();
  await page.evaluate(() => { window.workerLedger.arm = true; });
  const start = performance.now();
  await click(page, 'calendar-submit');
  await waitOperation(page, CALENDAR_LIMIT);
  const elapsed = performance.now() - start;
  const audit = await page.evaluate(() => window.workerLedger.audit);
  const { export: record, sizes, ...worker } = expectedHorizon;
  assert.deepEqual(audit, worker);
  await click(page, 'replay');
  assert.equal(await download(page, () => click(page, 'save')), record);
  const legacy = createTown(defaults);
  await page.locator('input[type=file]').setInputFiles(upload(legacy));
  await page.waitForFunction(() => document.querySelector('.dialog-summary').textContent.includes('Choose a Calendar'));
  assert.equal((await probe(page)).tick, CALENDAR_LIMIT);
  const lifecycle = await page.evaluate(() => ({ started: window.workerLedger.started, stopped: window.workerLedger.stopped }));
  assert.equal(lifecycle.started, 2);
  assert.equal(lifecycle.started, lifecycle.stopped);
  return { birthday: birthday.world.tick, comparison: expected, horizon: { tick: CALENDAR_LIMIT, elapsed, ...sizes,
    chunks: audit.chunks.length, worldSHA256: audit.state }, lifecycle, preservedResearch: true };
}

try {
  for (const browserName of browsers) {
    const browser = await launch(browserName);
    try {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
      const page = await context.newPage();
      page.setDefaultTimeout(15_000);
      await monitorWorkers(page);
      await verifyChromeCopy(page);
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
      const staging = riversideStaging(initial.world);
      await page.waitForFunction(ids => window.fieldGuideEvidence().actors?.some(actor => actor.pose !== 'idle' && ids.includes(actor.id)),
        [...staging.keys()]);
      const start = await probe(page);
      publicActors(initial.world, start);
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
      const chromeCopy = await page.evaluate(() => window.chromeCopyEvidence);
      assert.ok(chromeCopy?.exact && chromeCopy.copiedPixels < chromeCopy.fullPixels, JSON.stringify(chromeCopy));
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
      assert.equal((await probe(page)).controls.length, 8);
      await page.keyboard.press('Escape');
      await page.getByRole('dialog').waitFor({ state: 'hidden' });
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.waitForFunction(() => parseFloat(document.querySelector('canvas').style.width) === 1440);
      await checkResidentPages(page, capture);
      const relationshipAxe = await checkRelationships(page, capture, browserName);
      const timeTools = await checkTimeTools(page, capture);
      await context.close();

      const offline = await browser.newContext({
        viewport: { width: 390, height: 900 }, deviceScaleFactor: 2, hasTouch: true, reducedMotion: 'reduce',
        acceptDownloads: true, offline: true,
      });
      await offline.route(/^https?:/, route => route.abort());
      const phone = await offline.newPage();
      phone.setDefaultTimeout(15_000);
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
      await phone.getByRole('dialog').waitFor({ state: 'hidden' });
      const restoreAllowed = await phone.locator('canvas').evaluate(canvas =>
        canvas.dispatchEvent(new Event('contextlost', { cancelable: true })));
      assert.equal(restoreAllowed, true, 'Canvas 2D can restore only when context loss is not canceled');
      assert.equal((await probe(phone)).lost, true);
      await domButton(phone, 'open-calendar').focus();
      assert.equal(await phone.evaluate(() => document.activeElement.dataset.control), 'open-calendar');
      await phone.keyboard.press('Enter');
      await waitPage(phone, 'calendar');
      await domButton(phone, 'return-town').focus();
      await phone.keyboard.press('Enter');
      await waitPage(phone, 'town');
      assert.ok((await probe(phone)).sceneCache.bytes > 0);
      const restored = await phone.locator('canvas').evaluate(canvas => {
        canvas.dispatchEvent(new Event('contextrestored'));
        const { tick, lost, sceneCache } = window.fieldGuideEvidence();
        return { tick, lost, sceneCacheBytes: sceneCache.bytes };
      });
      assert.deepEqual(restored, { tick: 42, lost: false, sceneCacheBytes: 0 });
      await phone.setViewportSize({ width: 320, height: 890 });
      await phone.waitForFunction(() => parseFloat(document.querySelector('canvas').style.width) === 320);
      for (const id of ['residents', 'resident-0', 'open-journal']) {
        const item = (await probe(phone)).controls.find(control => control.id === id);
        assert.ok(item && item.bounds.w >= 44 && item.bounds.h >= 44);
        const { x, y, w, h } = item.bounds;
        await phone.locator('canvas').tap({ position: { x: x + w / 2, y: y + h / 2 } });
        await phone.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      }
      await waitPage(phone, 'journal');
      assert.deepEqual((await probe(phone)).journal.rows, residentHistory(0, 42, 'all'));
      assert.equal(await phone.evaluate(() => document.documentElement.scrollWidth), 320);
      await phone.screenshot({ path: resolve(evidence, browserName + '-journal-phone.png'), fullPage: true });
      for (const id of ['relationships', 'network-view']) {
        const target = (await probe(phone)).controls.find(control => control.id === id);
        assert.ok(target && target.bounds.w >= 44 && target.bounds.h >= 44);
        const { x, y, w, h } = target.bounds;
        await phone.locator('canvas').tap({ position: { x: x + w / 2, y: y + h / 2 } });
        await phone.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      }
      await waitPage(phone, 'relationships');
      const phoneRelation = await checkRelationship(phone, 'public', 0);
      assert.ok(phoneRelation.list);
      assert.equal(await phone.evaluate(() => document.documentElement.scrollWidth), 320);
      await phone.screenshot({ path: resolve(evidence, browserName + '-relationships-phone.png'), fullPage: true });
      await openTool(phone, 'go-calendar', 'calendar');
      await phone.screenshot({ path: resolve(evidence, browserName + '-calendar-phone.png'), fullPage: true });
      await openTool(phone, 'go-research', 'research');
      const [offlineStudy] = await Promise.all([offline.waitForEvent('page', { timeout: 12_000 }), click(phone, 'study-lab')]);
      await offlineStudy.locator('h1').filter({ hasText: /Research Lab/ }).waitFor({ state: 'visible', timeout: 12_000 });
      assert.ok(offlineStudy.url().startsWith('blob:'));
      await offlineStudy.close();
      const [offlineEvidence] = await Promise.all([offline.waitForEvent('page', { timeout: 12_000 }), click(phone, 'study-evidence')]);
      await offlineEvidence.getByRole('heading', { name: /FRT Playground/ }).first().waitFor({ state: 'visible', timeout: 12_000 });
      await offlineEvidence.locator('#lab-select').selectOption('anchor-lab');
      await offlineEvidence.waitForURL(/#anchor-lab$/);
      await offlineEvidence.close();
      const older = runChronicle(createTown({ ...defaults, seed: 73, castArtVersion: CAST_ART_VERSION }, CALENDAR_MODEL), { tick: 1 });
      await click(phone, 'replay');
      await phone.locator('input[type=file]').setInputFiles(upload(older.world));
      await waitOperation(phone, 1);
      assert.equal(await download(phone, () => click(phone, 'save')), townRecord(older.world));
      await click(phone, 'ask-restart');
      await click(phone, 'restart-same-seed');
      await waitPage(phone, 'town');
      const restarted = await probe(phone);
      assert.equal(restarted.tick, 0);
      assert.equal(restarted.playing, true);
      const cleaned = await phone.evaluate(() => {
        window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: false }));
        const canvas = document.querySelector('canvas');
        const entry = window.fieldGuideEvidence();
        return { textureBytes: entry.decodedImageBytes, sceneryBytes: entry.sceneCache.bytes, width: canvas.width, height: canvas.height };
      });
      assert.deepEqual(cleaned, { textureBytes: 0, sceneryBytes: 0, width: 0, height: 0 });
      assert.deepEqual(network, []);
      assert.deepEqual(errors, []);
      await offline.close();
      results.push({ browserName, version: browser.version(), viewports: widths, axe: browserName === 'chromium' ? axe : 'not run',
        status: 'passed', exactReplayTicks: [39, 42, 43], cutoff: 38,
        contextRecovery: 'synthetic loss and restoration with keyboard routing',
        surfaceCleanup: 'simulated non-persisted pagehide', chromeCopy, offline: 'phone DPR 2',
        bridgeActor, publicFollow: 'Nadia, Riverside → private and in transit → Hill Campus',
        residents: 32, journal: 'Exact owner, filter, cursor and cutoff; old owner pixels and text cleared',
        relationships: { scopes: ['public', 'Jun → Teo', 'Teo → Jun'], cutoff: 38, exactGraphAndRows: true,
          scopeScrub: 'synchronous semantic text and canvas pixel check', offlineTouchWidth: 320, axe: relationshipAxe },
        timeTools,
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
