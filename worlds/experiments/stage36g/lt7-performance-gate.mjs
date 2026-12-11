import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { percentile } from './qualification-tools.mjs';

const tests = [
  { layout: 'desktop', p95Ms: 16.7 },
  { layout: 'phone-emulation', p95Ms: 33.3 },
];
const browsers = ['chromium', 'firefox'];
const editions = ['lt6', 'lt7'];
const results = [];
for (const edition of editions) {
  const [, ...trials] = (await readFile('evidence/performance-' + edition + '-chromium-firefox.ndjson', 'utf8'))
    .trim().split('\n').map(line => JSON.parse(line));
  for (const browser of browsers) for (const { layout, p95Ms } of tests) {
    const matching = trials.filter(trial => trial.browser === browser && trial.config.name === layout);
    const repeated = matching.filter(trial => trial.kind === 'repeated' && !trial.warmup);
    const sustained = matching.filter(trial => trial.kind === 'sustained');
    assert.equal(repeated.length, 5);
    assert.equal(sustained.length, 1);
    const repeatedMedianP95Ms = percentile(repeated.map(trial => trial.frameStats.p95), .5);
    // The inherited thresholds are reported to one decimal millisecond.
    const passed = Number(repeatedMedianP95Ms.toFixed(1)) <= p95Ms;
    results.push({ edition, browser, layout, targetP95Ms: p95Ms, repeatedMedianP95Ms,
      sustainedP95Ms: sustained[0].frameStats.p95, sustainedP99Ms: sustained[0].frameStats.p99, passed });
  }
}
console.log(JSON.stringify(results, null, 2));
for (const result of results) console.error('::notice::LT7 timing ' + JSON.stringify(result));
if (results.some(row => row.edition === 'lt7' && !row.passed)) process.exitCode = 1;
