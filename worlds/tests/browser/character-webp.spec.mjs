import {test, expect} from '@playwright/test';
import {readFile, readdir, stat, writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {HOSTED_LIMIT_BYTES,COLD_LIMIT_BYTES,WEBP_EXPERIMENT_LIMIT_BYTES,ACCEPTED_HOSTED_BASELINE_BYTES,DEFER_OPTIMIZATION} from '../../scripts/stage35b-budgets.mjs';

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const codec = process.env.FRT_CHARACTER_WEBP === '1' ? 'webp' :
  process.env.FRT_CHARACTER_PNG === '1' ? 'png' : undefined;

test('optimized build serves all 140 exact historical character derivatives', async ({page,browserName,browser}, testInfo) => {
  test.skip(!codec, 'Canonical development build');
  test.setTimeout(180_000);
  const generated = resolve('.generated/character-' + codec);
  const manifest = JSON.parse(await readFile(join(generated, 'manifest.json'), 'utf8'));
  expect(manifest.assets).toHaveLength(140);
  const files = await readdir('dist/assets');
  const hosted = [];
  for (const file of files.filter(file => file.endsWith('.' + codec))) {
    const bytes = await readFile(join('dist/assets', file));
    hosted.push({file, hash: digest(bytes)});
  }
  const matches = new Set();
  const diagnostics = [];
  await page.goto('./');
  for (const row of manifest.assets) {
    const source = await readFile(join('art/characters/production', row.source));
    expect(digest(source)).toBe(row.source_sha256);
    const asset = hosted.find(file => file.hash === row.derivative_sha256 &&
      file.file.startsWith(row.derivative.replace(/\.(png|webp)$/, '-') ));
    expect(asset, row.source).toBeTruthy();
    matches.add(asset.file);
    const comparison = await page.evaluate(async ({original, derivative}) => {
      async function load(url) {
        const img=new Image(); img.src=url; await img.decode(); return img;
      }
      const [a,b]=await Promise.all([load(original),load(derivative)]);
      function pixels(img,background) {
        const canvas=document.createElement('canvas');
        canvas.width=img.width; canvas.height=img.height;
        const ctx=canvas.getContext('2d',{willReadFrequently:true});
        if(background){ctx.fillStyle=background;ctx.fillRect(0,0,canvas.width,canvas.height);}
        ctx.drawImage(img,0,0);
        return ctx.getImageData(0,0,canvas.width,canvas.height).data;
      }
      function compare(x,y){
        let differingChannels=0,maxDifference=0,alphaDifferences=0,opaqueDifferences=0,sum=0;
        for(let i=0;i<x.length;i++){
          const d=Math.abs(x[i]-y[i]);
          if(d){differingChannels++;maxDifference=Math.max(maxDifference,d);sum+=d;
            if(i%4===3)alphaDifferences++;
            if(x[i-i%4+3]===255)opaqueDifferences++;
          }
        }
        return {differingChannels,maxDifference,alphaDifferences,opaqueDifferences,meanAbsoluteDifference:sum/x.length};
      }
      const equalDimensions=a.width===b.width&&a.height===b.height;
      if(!equalDimensions)return {width:b.width,height:b.height,equalDimensions};
      const normal=compare(pixels(a),pixels(b));
      const backgrounds={};
      if(normal.differingChannels)for(const bg of ['#ffffff','#000000','#eee1cc'])
        backgrounds[bg]=compare(pixels(a,bg),pixels(b,bg));
      return {width:b.width,height:b.height,equalDimensions,normal,backgrounds};
    }, {original:'data:image/png;base64,' + source.toString('base64'),
      derivative:'./assets/' + asset.file});
    diagnostics.push({source:row.source,source_sha256:row.source_sha256,
      derivative_sha256:row.derivative_sha256,...comparison});
  }
  await writeFile(testInfo.outputPath('reference-review-character-webp-diagnostics.json'),JSON.stringify({codec,browser:browserName,version:browser.version(),assets:diagnostics},null,2)+'\n');
  const differing=diagnostics.filter(row=>!row.equalDimensions||row.normal.differingChannels);
  console.log('STAGE35B_PIXEL_DIAGNOSTICS '+JSON.stringify({count:diagnostics.length,
    differing:differing.length,alphaDifferences:differing.reduce((n,r)=>n+(r.normal?.alphaDifferences??0),0),
    maxDifference:Math.max(0,...differing.map(r=>r.normal?.maxDifference??0)),
    opaqueDifferences:differing.reduce((n,r)=>n+(r.normal?.opaqueDifferences??0),0)}));
  expect(matches.size).toBe(140);
  const otherCodec=codec==='webp'?'png':'webp';
  expect(files.filter(file => /-(portrait|walk|activities)(-r\d+)?-[^/]+\.(png|webp)$/.test(file) && file.endsWith('.'+otherCodec))).toEqual([]);
  async function treeBytes(dir) {
    let bytes = 0;
    for (const entry of await readdir(dir, {withFileTypes:true})) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) bytes += await treeBytes(path);
      else if (entry.name !== 'fieldwork.html') bytes += (await stat(path)).size;
    }
    return bytes;
  }
  const hostedBytes = await treeBytes('dist');
  console.log('STAGE35B_HOSTED_BYTES ' + hostedBytes);
  const targetBytes=codec==='webp'?WEBP_EXPERIMENT_LIMIT_BYTES:HOSTED_LIMIT_BYTES;
  console.log('STAGE35B_HOSTED_SIZE_MODE '+JSON.stringify({mode:DEFER_OPTIMIZATION?'report-only':'strict',hostedBytes,targetBytes,
    targetMet:hostedBytes<targetBytes,baselineBytes:ACCEPTED_HOSTED_BASELINE_BYTES,baselineMet:hostedBytes<ACCEPTED_HOSTED_BASELINE_BYTES}));
  if (!DEFER_OPTIMIZATION) {
    expect(hostedBytes).toBeLessThan(targetBytes);
    expect(hostedBytes).toBeLessThan(ACCEPTED_HOSTED_BASELINE_BYTES);
  }
  expect(differing.map(r=>r.source), 'browser rendering parity must be investigated, not waived').toEqual([]);
});

test('optimized standalone edition plays without HTTP requests', async ({page}) => {
  test.skip(!codec, 'Canonical development build');
  test.setTimeout(60_000);
  const remote = [];
  await page.route(/^https?:\/\//, route => {remote.push(route.request().url()); return route.abort();});
  await page.goto(pathToFileURL(resolve('dist/fieldwork.html')).href + '#town/research');
  await page.getByRole('button',{name:'Start Calendar & Life History preview',exact:true}).click();
  await page.getByRole('navigation',{name:'Town navigation'}).getByRole('link',{name:'Town',exact:true}).click();
  await expect(page.locator('[data-town-agent]')).toHaveCount(32);
  const portrait=page.locator('[data-town-agent] img').first();
  await expect(portrait).toHaveAttribute('src', new RegExp('^data:image/'+codec+';base64,'));
  expect(await portrait.evaluate(async img=>{await img.decode();return img.naturalWidth;})).toBe(128);
  expect(remote).toEqual([]);
});

test('record cold Town asset requests for the optimized hosted build', async ({page,browserName}) => {
  test.skip(!codec, 'Canonical development build');
  await page.goto('./#town');
  await expect(page.locator('[data-town-agent]').first()).toBeVisible();
  // Town can replace lazy images while rendering. Bound the observation rather
  // than wait indefinitely for decode() on detached elements.
  await page.evaluate(async()=>{
    await Promise.race([Promise.allSettled([...document.images].filter(img=>img.complete&&img.naturalWidth).map(img=>img.decode())),
      new Promise(resolve=>setTimeout(resolve,1500))]);
  });
  const metrics=await page.evaluate(()=>{
    const entries=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')];
    const network=entries.filter(entry=>entry.name.startsWith(location.origin));
    return {requests:network.length,transferBytes:network.reduce((n,e)=>n+e.transferSize,0),
      encodedBytes:network.reduce((n,e)=>n+e.encodedBodySize,0),
      decodedBytes:network.reduce((n,e)=>n+e.decodedBodySize,0),
      characterRequests:network.filter(e=>/-(portrait|walk|activities)(-r\d+)?-[^/]+\.(png|webp)$/.test(new URL(e.name).pathname)).map(e=>({path:new URL(e.name).pathname,transferBytes:e.transferSize}))};
  });
  expect(metrics.requests).toBeGreaterThan(0);
  expect(metrics.characterRequests.length).toBeGreaterThan(0);
  expect(metrics.characterRequests.every(entry=>entry.path.endsWith('.'+codec))).toBe(true);
  if (!DEFER_OPTIMIZATION) expect(metrics.transferBytes).toBeLessThan(COLD_LIMIT_BYTES);
  console.log('STAGE35B_COLD_SIZE_MODE '+JSON.stringify({mode:DEFER_OPTIMIZATION?'report-only':'strict',bytes:metrics.transferBytes,targetBytes:COLD_LIMIT_BYTES,targetMet:metrics.transferBytes<COLD_LIMIT_BYTES}));
  console.log('STAGE35B_COLD_TOWN '+JSON.stringify({browserName,...metrics}));
});
