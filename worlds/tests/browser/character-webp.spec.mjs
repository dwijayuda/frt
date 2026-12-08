import {test, expect} from '@playwright/test';
import {readFile, readdir, stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const digest = bytes => createHash('sha256').update(bytes).digest('hex');

test('optimized build serves all 140 exact historical character derivatives', async ({page}) => {
  test.skip(process.env.FRT_CHARACTER_WEBP !== '1', 'PNG development build');
  test.setTimeout(120_000);
  const generated = resolve('.generated/character-webp');
  const manifest = JSON.parse(await readFile(join(generated, 'manifest.json'), 'utf8'));
  expect(manifest.assets).toHaveLength(140);
  const files = await readdir('dist/assets');
  const hosted = [];
  for (const file of files.filter(file => file.endsWith('.webp'))) {
    const bytes = await readFile(join('dist/assets', file));
    hosted.push({file, hash: digest(bytes)});
  }
  const matches = new Set();
  await page.goto('./');
  for (const row of manifest.assets) {
    const source = await readFile(join('art/characters/production', row.source));
    expect(digest(source)).toBe(row.source_sha256);
    const asset = hosted.find(file => file.hash === row.derivative_sha256 &&
      file.file.startsWith(row.derivative.replace(/\.webp$/, '-') ));
    expect(asset, row.source).toBeTruthy();
    matches.add(asset.file);
    const comparison = await page.evaluate(async ({original, derivative}) => {
      async function decode(url) {
        const img = new Image();
        img.src = url;
        await img.decode();
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d', {willReadFrequently: true});
        ctx.drawImage(img, 0, 0);
        return {width: canvas.width, height: canvas.height,
          pixels: ctx.getImageData(0, 0, canvas.width, canvas.height).data};
      }
      const [a,b] = await Promise.all([decode(original),decode(derivative)]);
      let difference = 0;
      for(let i=0;i<a.pixels.length;i++) if(a.pixels[i] !== b.pixels[i]) difference++;
      return {width:b.width,height:b.height,difference,
        equalDimensions:a.width===b.width&&a.height===b.height};
    }, {original:'data:image/png;base64,' + source.toString('base64'),
      derivative:'./assets/' + asset.file});
    expect(comparison, row.source).toEqual({width:row.width,height:row.height,
      difference:0,equalDimensions:true});
  }
  expect(matches.size).toBe(140);
  expect(files.filter(file => /-(portrait|walk|activities)(-r\d+)?-[^/]+\.png$/.test(file))).toEqual([]);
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
  expect(hostedBytes).toBeLessThan(10_000_000);
});

test('optimized standalone edition plays without HTTP requests', async ({page}) => {
  test.skip(process.env.FRT_CHARACTER_WEBP !== '1', 'PNG development build');
  test.setTimeout(60_000);
  const remote = [];
  await page.route(/^https?:\/\//, route => {remote.push(route.request().url()); return route.abort();});
  await page.goto(pathToFileURL(resolve('dist/fieldwork.html')).href + '#town/research');
  await page.getByRole('button',{name:'Start Calendar & Life History preview',exact:true}).click();
  await page.getByRole('navigation',{name:'Town navigation'}).getByRole('link',{name:'Town',exact:true}).click();
  await expect(page.locator('[data-town-agent]')).toHaveCount(32);
  const portrait=page.locator('[data-town-agent] img').first();
  await expect(portrait).toHaveAttribute('src', /^data:image\/webp;base64,/);
  expect(await portrait.evaluate(async img=>{await img.decode();return img.naturalWidth;})).toBe(128);
  expect(remote).toEqual([]);
});

test('record cold Town asset requests for the optimized hosted build', async ({page,browserName}) => {
  test.skip(process.env.FRT_CHARACTER_WEBP !== '1', 'PNG development build');
  await page.goto('./#town');
  await expect(page.locator('[data-town-agent]').first()).toBeVisible();
  await page.evaluate(async()=>{
    await Promise.allSettled([...document.images].map(img=>img.decode()));
  });
  const metrics=await page.evaluate(()=>{
    const entries=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')];
    const network=entries.filter(entry=>entry.name.startsWith(location.origin));
    return {requests:network.length,transferBytes:network.reduce((n,e)=>n+e.transferSize,0),
      encodedBytes:network.reduce((n,e)=>n+e.encodedBodySize,0),
      decodedBytes:network.reduce((n,e)=>n+e.decodedBodySize,0),
      webp:network.filter(e=>e.name.endsWith('.webp')).map(e=>({path:new URL(e.name).pathname,transferBytes:e.transferSize}))};
  });
  expect(metrics.requests).toBeGreaterThan(0);
  expect(metrics.webp.length).toBeGreaterThan(0);
  console.log('STAGE35B_COLD_TOWN '+JSON.stringify({browserName,...metrics}));
});
