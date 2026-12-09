import { createHash } from 'node:crypto';
import { appendFile, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { arch, cpus, platform, release, totalmem } from 'node:os';
import { resolve } from 'node:path';
import { performance } from 'node:perf_hooks';
import { baseline, browsers, evidence, fixture, launch, point, probe, ready, serve, variants } from './evidence.mjs';

const count = Number(process.env.FRT_MEASURED ?? 5);
const warmups = Number(process.env.FRT_WARMUPS ?? 3);
const duration = Number(process.env.FRT_SAMPLE_MS ?? 60_000);
const sizes = [{ name: 'desktop', width: 1440, height: 900, dpr: 1 },
  { name: 'phone-emulation', width: 390, height: 900, dpr: 2 }];
const configs = process.env.FRT_VIEWPORT ? sizes.filter(s => s.name === process.env.FRT_VIEWPORT) : sizes;
if (!Number.isInteger(count) || count < 1 || !Number.isInteger(warmups) || warmups < 0 ||
    duration < 3000 || !configs.length) throw Error('Invalid benchmark configuration');

const sortedStats = numbers => {
  const ordered = [...numbers].sort((a,b) => a - b);
  const pick = percentile => ordered[Math.max(0, Math.ceil(ordered.length * percentile) - 1)] ?? null;
  return { p50: pick(.50), p95: pick(.95), p99: pick(.99) };
};

async function directory(path) {
  const files = await readdir(path, { withFileTypes: true });
  let bytes = 0, entries = 0;
  for (const file of files) {
    const item = resolve(path, file.name);
    if (file.isDirectory()) {
      const child = await directory(item);
      bytes += child.bytes;
      entries += child.entries;
    } else if (file.name !== 'fieldwork.html') {
      bytes += (await stat(item)).size;
      entries++;
    }
  }
  return { bytes, entries };
}

async function network(page) {
  return page.evaluate(() => [performance.getEntriesByType('navigation')[0], ...performance.getEntriesByType('resource')]
    .filter(entry => entry?.name.startsWith('http'))
    .map(({ name, initiatorType, transferSize, encodedBodySize, decodedBodySize, startTime, duration }) => ({
      path: new URL(name).pathname, initiatorType, transferSize, encodedBodySize, decodedBodySize, startTime, duration,
    })));
}

async function configure(page, variant) {
  if (variant === 'baseline') {
    await page.locator('[data-town-speed]').selectOption('4');
    await page.locator('[data-town=pause]').click();
  } else {
    await point(page, 'speed4', false);
    await point(page, 'play', false);
  }
}

async function swap(page, variant, index) {
  if (variant === 'baseline') {
    await page.locator('[data-town-map-style-picker]').selectOption(index % 2 ? 'riverside' : 'campus');
    if (index === 0 || index === 9) await page.locator('[data-town=zoom]').click();
  } else {
    await point(page, 'district', false);
    if (index === 0 || index === 9) await point(page, 'zoom', false);
  }
}

async function measure(page, variant, url, world) {
  const start = performance.now();
  await ready(page, variant, url, world);
  const coldActionableMs = performance.now() - start;
  const cold = await network(page);
  // A hash change on the original game can reuse its document and its
  // ResourceTiming buffer. Preserve the HTTP cache while isolating the visit.
  await page.goto('about:blank');
  const startWarm = performance.now();
  await ready(page, variant, url, world);
  const warmActionableMs = performance.now() - startWarm;
  const warm = await network(page);
  let idleFrames = null;
  if (variant !== 'baseline') {
    const initial = await probe(page);
    await page.waitForTimeout(220);
    const settled = await probe(page);
    idleFrames = settled.paintedFrames - initial.paintedFrames;
  }
  await configure(page, variant);
  await page.evaluate(renderer => {
    const work = { frames: [], heap: [], actors: [], longTasks: [], started: performance.now(), running: true };
    window.benchmarkWork = work;
    let previous = work.started, nextSample = work.started;
    const frame = at => {
      work.frames.push(at - previous);
      previous = at;
      if (at >= nextSample) {
        if (performance.memory) work.heap.push(performance.memory.usedJSHeapSize);
        work.actors.push(renderer === 'baseline' ?
          document.querySelectorAll('.town-riverside-actor:not([hidden])').length :
          window.townRenderEvidence().actorCount);
        nextSample = at + 500;
      }
      if (work.running) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    if (PerformanceObserver.supportedEntryTypes.includes('longtask')) {
      window.benchmarkObserver = new PerformanceObserver(list => work.longTasks.push(...list.getEntries().map(
        ({startTime, duration}) => ({ startTime, duration }))));
      window.benchmarkObserver.observe({ type: 'longtask' });
    }
  }, variant);
  const began = performance.now();
  const input = [];
  for (let i = 0; i < 10; i++) {
    const at = began + i * duration / 10;
    if (at > performance.now()) await page.waitForTimeout(at - performance.now());
    const changed = performance.now();
    await swap(page, variant, i);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    input.push(performance.now() - changed);
  }
  if (began + duration > performance.now()) await page.waitForTimeout(began + duration - performance.now());
  const timing = await page.evaluate(() => {
    window.benchmarkWork.running = false;
    window.benchmarkObserver?.disconnect();
    return { ...window.benchmarkWork, elapsed: performance.now() - window.benchmarkWork.started,
      longTasksSupported: PerformanceObserver.supportedEntryTypes.includes('longtask') };
  });
  const after = variant === 'baseline' ? await page.locator('[data-town-clock]').innerText() : await probe(page);
  return {
    coldActionableMs, warmActionableMs, cold, warm, input, inputStats: sortedStats(input), idleFrames,
    ...timing, frameStats: sortedStats(timing.frames), peakHeap: timing.heap.length ? Math.max(...timing.heap) : null,
    steadyHeap: sortedStats(timing.heap.slice(-8)).p50, after,
  };
}

const server = await serve();
const file = resolve(evidence, process.env.FRT_BENCHMARK_FILE ?? 'benchmark.ndjson');
const { world } = fixture();
const bytes = await Promise.all(variants.map(async variant => {
  const path = variant === 'baseline' ? process.env.FRT_BASELINE_OFFLINE : resolve('dist/offline', variant + '.html');
  const standalone = path && await readFile(path).catch(() => undefined);
  const folder = variant === 'baseline' ? baseline : resolve('dist', variant);
  return { variant, hosted: await directory(folder), offline: standalone && {
    bytes: standalone.length, sha256: createHash('sha256').update(standalone).digest('hex'),
  } };
}));
await writeFile(file, JSON.stringify({
  protocol: { count, warmups, duration, configs, browsers, fixture: 'Calendar seed 73 slot 42 Rina', bytes },
  environment: { platform: platform(), release: release(), arch: arch(), cpu: cpus()[0]?.model, logicalCores: cpus().length,
    ram: totalmem(), node: process.version },
}) + '\n');
try {
  for (const browserName of browsers) {
    const browser = await launch(browserName);
    try {
      const context = await browser.newContext();
      const page = await context.newPage();
      const gpu = await page.evaluate(() => {
        const gl = document.createElement('canvas').getContext('webgl2');
        const debug = gl?.getExtension('WEBGL_debug_renderer_info');
        return debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : null;
      });
      await context.close();
      for (const config of configs) {
        // Rotate throughput order by trial instead of always giving the same
        // renderer the coolest machine and the cleanest preceding browser.
        for (let i = -warmups; i < count; i++) {
          for (let option = 0; option < variants.length; option++) {
            const variant = variants[(option + i + warmups) % variants.length];
            const context = await browser.newContext({
              viewport: { width: config.width, height: config.height },
              deviceScaleFactor: config.dpr, hasTouch: config.name === 'phone-emulation',
            });
            const page = await context.newPage();
            const descriptor = { browserName, version: browser.version(), gpu, config: config.name, variant, sample: i };
            try {
              const data = await measure(page, variant, server.url(variant), world);
              await appendFile(file, JSON.stringify({ ...descriptor, ...data }) + '\n');
              console.log(JSON.stringify({ ...descriptor, frameStats: data.frameStats, peakHeap: data.peakHeap }));
            } catch (error) {
              await appendFile(file, JSON.stringify({ ...descriptor, failure: String(error) }) + '\n');
              console.error(descriptor, String(error));
              process.exitCode = 1;
            } finally {
              await context.close();
            }
          }
        }
      }
    } finally {
      await browser.close();
    }
  }
} finally {
  server.close();
}
