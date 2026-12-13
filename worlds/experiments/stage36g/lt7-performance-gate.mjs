import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { percentile } from './qualification-tools.mjs';

const tests = [
  { layout: 'desktop', p95Ms: 16.7 },
  { layout: 'phone-emulation', p95Ms: 33.3 },
];
const browsers = (process.env.FRT_BROWSER_NAME ?? 'chromium,firefox').split(',');
const editions = process.argv.length > 2 ? process.argv.slice(2) : ['lt6', 'lt7'];
const candidate = editions.at(-1);
const results = [];
for (const edition of editions) {
  const [, ...trials] = (await readFile('evidence/performance-' + edition + '-' + browsers.join('-') + '.ndjson', 'utf8'))
    .trim().split('\n').map(line => JSON.parse(line));
  for (const browser of browsers) for (const { layout, p95Ms } of tests) {
    const matching = trials.filter(trial => trial.browser === browser && trial.config.name === layout);
    const repeated = matching.filter(trial => trial.kind === 'repeated' && !trial.warmup);
    const sustained = matching.filter(trial => trial.kind === 'sustained');
    assert.equal(repeated.length, 5);
    assert.equal(sustained.length, 1);
    const repeatedMedianP95Ms = percentile(repeated.map(trial => trial.frameStats.p95), .5);
    const medianIdleP95Ms = percentile(repeated.map(trial => trial.idleFrameStats.p95), .5);
    // Compare to a hundredth of a millisecond to remove floating point noise.
    const passed = Number(repeatedMedianP95Ms.toFixed(2)) <= p95Ms;
    results.push({ edition, browser, layout, targetP95Ms: p95Ms, repeatedMedianP95Ms,
      medianIdleP95Ms, sustainedP95Ms: sustained[0].frameStats.p95, sustainedP99Ms: sustained[0].frameStats.p99, passed });
  }
}
console.log(JSON.stringify(results, null, 2));
for (const result of results) console.error('::notice::Living Town timing ' + JSON.stringify(result));
if (results.some(row => row.edition === candidate && !row.passed)) process.exitCode = 1;
