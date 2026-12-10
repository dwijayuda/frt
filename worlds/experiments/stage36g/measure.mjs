import { appendFile, mkdir, writeFile } from 'node:fs/promises';
import { arch, cpus, platform, release, totalmem } from 'node:os';
import { resolve } from 'node:path';
import { browsers, launch } from '../stage36a/evidence.mjs';
import { activate, evidenceFrame, openTown, percentile, serveBundles } from './qualification-tools.mjs';

const target = process.env.FRT_MEASURE_TARGET ?? 'candidate';
const root = process.env.FRT_MEASURE_ROOT ?? 'dist/hosted';
const diagnostic = process.env.FRT_DIAGNOSTIC === '1';
const configurations = [{ name: 'desktop', width: 1440, height: 900, dpr: 1, targetP95: 16.7 },
  { name: 'phone-emulation', width: 390, height: 900, dpr: 2, targetP95: 33.3 }];
const samples = diagnostic ? [{ kind: 'diagnostic', duration: 12_000, warmup: false }] : [
  ...Array.from({ length: 8 }, (_, i) => ({ kind: 'repeated', duration: 12_000, warmup: i < 3 })),
  { kind: 'sustained', duration: 60_000, warmup: false },
];
const output = resolve('evidence', 'performance-' + target + '-' + browsers.join('-') + (diagnostic ? '-diagnostic' : '') + '.ndjson');
const stats = numbers => ({ p50: percentile(numbers, .5), p95: percentile(numbers, .95), p99: percentile(numbers, .99) });

async function resources(page) {
  return page.evaluate(() => [performance.getEntriesByType('navigation')[0], ...performance.getEntriesByType('resource')]
    .filter(entry => entry?.name.startsWith('http')).map(entry => ({ path: new URL(entry.name).pathname,
      transfer: entry.transferSize, encoded: entry.encodedBodySize, decoded: entry.decodedBodySize, duration: entry.duration })));
}

async function visit(page, url) {
  const start = performance.now();
  await openTown(page, url);
  const actionableMs = performance.now() - start;
  await page.waitForLoadState('networkidle');
  return { actionableMs, resources: await resources(page) };
}

async function run(page, url, duration, sustained) {
  const cold = await visit(page, url);
  await page.goto('about:blank');
  const warm = await visit(page, url);
  const before = await evidenceFrame(page);
  const idleIntervals = await page.evaluate(duration => new Promise(resolve => {
    const samples = [];
    let first, previous;
    const sample = now => {
      first ??= now;
      if (previous !== undefined) samples.push(now - previous);
      previous = now;
      if (now - first >= duration) resolve(samples);
      else requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  }), sustained ? 650 : 240);
  const idle = (await evidenceFrame(page)).painting - before.painting;
  await activate(page, 'speed');
  await page.waitForFunction(() => document.querySelector('[data-control="speed"]').textContent.includes('2×'));
  await activate(page, 'speed');
  await page.waitForFunction(() => document.querySelector('[data-control="speed"]').textContent.includes('4×'));
  await page.evaluate(() => {
    const supported = PerformanceObserver.supportedEntryTypes.includes('longtask');
    const work = { frames: [], actors: [], heap: [], longTasks: supported ? [] : null, lights: new Set(), running: true };
    window.frameProbe = work;
    let prior, nextSample = 0;
    const tick = now => {
      if (prior !== undefined) work.frames.push(now - prior);
      prior = now;
      if (now >= nextSample) {
        const scene = window.fieldGuideEvidence();
        if (performance.memory) work.heap.push(performance.memory.usedJSHeapSize);
        work.actors.push(scene.actors?.length ?? 0);
        work.lights.add(scene.light);
        nextSample = now + 500;
      }
      if (work.running) requestAnimationFrame(tick);
    };
    if (supported) {
      window.performanceTasks = new PerformanceObserver(list => work.longTasks.push(...list.getEntries()
        .map(({ startTime, duration }) => ({ startTime, duration }))));
      window.performanceTasks.observe({ type: 'longtask' });
    }
    requestAnimationFrame(tick);
  });
  await activate(page, 'play');
  const start = performance.now();
  const actions = [];
  const changes = sustained ? 10 : 2;
  for (let i = 0; i < changes; i++) {
    const planned = start + i * duration / changes;
    if (planned > performance.now()) await page.waitForTimeout(planned - performance.now());
    const control = (await evidenceFrame(page)).controls.find(({ id }) => id === 'district').bounds;
    const previousPaint = (await evidenceFrame(page)).painting;
    const actionStart = performance.now();
    await page.mouse.click(control.x + control.w / 2, control.y + control.h / 2);
    const district = i % 2 ? 'riverside' : 'campus';
    await page.waitForFunction(({ painted, district }) => {
      const now = window.fieldGuideEvidence();
      return now.painting > painted && now.district === district;
    }, { painted: previousPaint, district });
    actions.push(performance.now() - actionStart);
    if (i === 0 || i === changes - 1) {
      await activate(page, 'zoom');
      if (i === 0 && sustained) {
        const { map } = await evidenceFrame(page);
        await page.mouse.move(map.x + map.w / 2, map.y + map.h / 2);
        await page.mouse.down();
        await page.mouse.move(map.x + map.w / 2 - 40, map.y + map.h / 2 + 23, { steps: 3 });
        await page.mouse.up();
      }
    }
  }
  if (performance.now() < start + duration) await page.waitForTimeout(start + duration - performance.now());
  const elapsed = performance.now() - start;
  const timing = await page.evaluate(() => {
    const work = window.frameProbe;
    work.running = false;
    window.performanceTasks?.disconnect();
    const captured = window.fieldGuideEvidence();
    return { ...work, lights: [...work.lights], backing: { width: document.querySelector('canvas').width,
      height: document.querySelector('canvas').height }, decodedImageBytes: captured.decodedImageBytes ?? null,
      sceneCache: captured.sceneCache ?? null,
      finalTick: captured.tick, sampledPaints: captured.painting };
  });
  return { cold, warm, idle, idleIntervals, idleFrameStats: stats(idleIntervals), elapsed, actions, actionStats: stats(actions), frameStats: stats(timing.frames), ...timing,
    peakHeap: timing.heap.length ? Math.max(...timing.heap) : null, steadyHeap: percentile(timing.heap.slice(-8), .5) };
}

await mkdir('evidence', { recursive: true });
await writeFile(output, JSON.stringify({ target, root: resolve(root), fixture: '32-resident Calendar seed 73 slot 42', browsers,
  configurations, samples, environment: { platform: platform(), release: release(), arch: arch(), cpu: cpus()[0]?.model,
    logicalCores: cpus().length, ram: totalmem(), node: process.version } }) + '\n');
const server = await serveBundles({ candidate: root });
try {
  // Run browsers, samples and viewport configurations serially on each host.
  for (const browserName of browsers) {
    const browser = await launch(browserName);
    try {
      const identity = await browser.newPage();
      const gpu = await identity.evaluate(() => {
        const gl = document.createElement('canvas').getContext('webgl2');
        const debug = gl?.getExtension('WEBGL_debug_renderer_info');
        return debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : null;
      });
      await identity.close();
      for (const config of configurations) for (const [i, sample] of samples.entries()) {
        const page = await browser.newPage({ viewport: { width: config.width, height: config.height },
          deviceScaleFactor: config.dpr, hasTouch: config.name !== 'desktop' });
        try {
          const raw = await run(page, server.url('candidate'), sample.duration, sample.kind === 'sustained');
          const result = { browser: browserName, version: browser.version(), gpu, config, trial: i + 1, ...sample, ...raw };
          await appendFile(output, JSON.stringify(result) + '\n');
          console.log(browserName, config.name, sample.kind, 'trial', i + 1, 'p95', result.frameStats.p95);
        } finally {
          await page.context().close();
        }
      }
    } finally {
      await browser.close();
    }
  }
} finally {
  server.close();
}
