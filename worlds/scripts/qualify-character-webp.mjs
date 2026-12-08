import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

// Deliberately a review tool, not an automatic production admission step.
// Reports must come from the same exact-head run and its derivative manifest.
export function qualify(manifest, reports) {
  const fail = message => { throw Error(message); };
  if (manifest.pillow !== '12.3.0' || manifest.libwebp !== '1.6.0' ||
      !Array.isArray(manifest.assets) || manifest.assets.length !== 140) fail('Unexpected manifest');
  const expected = new Map();
  for (const row of manifest.assets) {
    if (!/^[a-z0-9-]+\.png$/.test(row.source) || expected.has(row.source) ||
        row.derivative !== row.source.replace(/\.png$/, '.webp') ||
        !/^[0-9a-f]{64}$/.test(row.source_sha256) ||
        !/^[0-9a-f]{64}$/.test(row.derivative_sha256) ||
        !Number.isSafeInteger(row.source_bytes) || !Number.isSafeInteger(row.derivative_bytes) ||
        row.derivative_bytes <= 0 || row.derivative_bytes >= row.source_bytes) fail('Invalid manifest entry');
    expected.set(row.source,row);
  }
  const exactByBrowser = new Map();
  for (const report of reports) {
    if (report.codec !== 'webp' || !['chromium','firefox'].includes(report.browser) ||
        exactByBrowser.has(report.browser) || typeof report.version !== 'string' || !report.version ||
        !Array.isArray(report.assets) || report.assets.length !== expected.size) fail('Invalid browser report');
    const seen = new Set(), exact = new Set();
    for (const row of report.assets) {
      const entry=expected.get(row.source);
      if (!entry || seen.has(row.source) ||
          entry.source_sha256 !== row.source_sha256 || entry.derivative_sha256 !== row.derivative_sha256)
        fail('Unknown, duplicated or stale browser asset');
      seen.add(row.source);
      if (row.equalDimensions === true && row.width === entry.width && row.height === entry.height &&
          row.normal?.differingChannels === 0 && row.normal?.maxDifference === 0 &&
          row.normal?.alphaDifferences === 0 && row.normal?.opaqueDifferences === 0 &&
          row.normal?.meanAbsoluteDifference === 0) exact.add(row.source);
    }
    exactByBrowser.set(report.browser,exact);
  }
  if (exactByBrowser.size !== 2) fail('Require complete Chromium and Firefox reports');
  const selected = manifest.assets.filter(row=>[...exactByBrowser.values()].every(set=>set.has(row.source)));
  const fallback = manifest.assets.filter(row=>!selected.includes(row));
  return {
    browsers:reports.map(({browser,version})=>({browser,version})),
    qualified:selected.map(({source,source_sha256,derivative_sha256})=>({source,source_sha256,derivative_sha256})),
    fallback:fallback.map(row=>row.source),
    originalBytes:manifest.assets.reduce((n,row)=>n+row.source_bytes,0),
    selectedBytes:selected.reduce((n,row)=>n+row.derivative_bytes,0)+fallback.reduce((n,row)=>n+row.source_bytes,0),
  };
}
if(process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const paths=process.argv.slice(2);
  if(paths.length!==3)throw Error('Usage: node scripts/qualify-character-webp.mjs manifest.json chromium.json firefox.json');
  const [manifest,...reports]=paths.map(path=>JSON.parse(readFileSync(path,'utf8')));
  console.log(JSON.stringify(qualify(manifest,reports),null,2));
}
