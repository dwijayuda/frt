import {test, expect} from '@playwright/test';
import {readFile, readdir, stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join, resolve} from 'node:path';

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
