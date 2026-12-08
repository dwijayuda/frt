import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
test('art previews switch scenery without changing a paused replay or resident selection', async ({page},testInfo)=>{
  await page.goto('./#town');
  await page.getByRole('button',{name:'Pause',exact:true}).click();
  await page.getByRole('combobox',{name:'Find a resident'}).selectOption('0');
  const record=async()=>{
    await page.getByRole('link',{name:'Research Desk',exact:true}).click();
    const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export replay'}).click()]);
    const data = JSON.parse(await readFile(await download.path(),'utf8'));
    await page.getByRole('link',{name:'Town',exact:true}).click();
    return data;
  };
  const before=await record();
  const picker=page.getByLabel('Map style');
  await picker.selectOption('riverside');
  await expect(page.locator('[data-town-map-name]')).toHaveText('Riverside District');
  const bundled=await page.locator('.town-bundled-plate').count();
  await expect(page.locator('.town-venue-art:not([hidden])')).toHaveCount(bundled?0:5);
  if(bundled)await expect.poll(()=>page.locator('.town-local-plate').evaluate(i=>i.complete&&i.naturalWidth===1536&&i.naturalHeight===1024)).toBe(true);
  await expect(page.locator('.town-art-face')).toHaveCount(32);
  await expect(page.locator('.town-inspector-portrait')).toBeVisible();
  await expect(page.getByRole('heading',{name:'Current Activity'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Event Timeline',exact:true})).toBeVisible();
  await expect(page.getByRole('region',{name:'Event Timeline',exact:true})).toHaveAccessibleDescription('Town-wide public events');
  await expect(page.locator('[data-town-timeline-scope]')).toBeVisible();
  await expect.poll(()=>page.locator('.town-venue-art:not([hidden]),.town-art-face').evaluateAll(images=>images.every(i=>i.complete&&i.naturalWidth>0))).toBe(true);
  await picker.selectOption('campus');
  await expect(page.locator('[data-town-map-name]')).toHaveText('Hill Campus');
  await expect(page.locator('[data-town-agent="0"]')).toHaveAttribute('aria-pressed','true');
  for(const width of [320,390,768,1440]){
    await page.setViewportSize({width,height:900});
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    if(width===390||width===1440) await page.screenshot({path:testInfo.outputPath('campus-'+width+'.png'),fullPage:true,animations:'disabled'});
  }
  await expect(page.getByText('Synthetic private state',{exact:true})).toHaveCount(0);
  await page.getByRole('button',{name:'View as resident'}).click();
  await expect(picker).toBeHidden();
  await expect(page.locator('.town-art-timeline')).toBeHidden();
  await expect(page.locator('[data-town-art-timeline]')).toBeEmpty();
  await page.getByRole('button',{name:'Back to town view'}).click();
  await expect(picker).toHaveValue('campus');
  await page.getByRole('link',{name:'Research Desk',exact:true}).click();
  await page.getByRole('button',{name:'Open venue diagram'}).click();
  await expect(page.locator('.town-venue-art:not([hidden])')).toHaveCount(0);
  expect(await record()).toEqual(before);
});

test('reference review captures Riverside and Hill Campus without changing the model', async ({page},testInfo)=>{
  await page.goto('./#town');
  await page.getByRole('button',{name:'Pause',exact:true}).click();
  const record={model:'frt-town-v3',config:{seed:73,population:32,policy:'mixed',access:'open',adaptation:true},tick:42,interventions:[]};
  await page.getByRole('link',{name:'Research Desk',exact:true}).click();
  await page.getByLabel('Import town replay').setInputFiles({name:'review.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(record))});
  await expect(page.getByRole('status').filter({hasText:'Replayed the imported town.'})).toBeVisible();
  await page.getByRole('link',{name:'Town',exact:true}).click();
  await page.getByRole('combobox',{name:'Find a resident'}).selectOption('0');
  for(const style of ['riverside','campus']){
    await page.getByLabel('Map style').selectOption(style);
    await expect.poll(()=>page.locator('.town-venue-art:not([hidden]),.town-art-face,.town-inspector-portrait').evaluateAll(images=>images.every(i=>i.complete&&i.naturalWidth>0))).toBe(true);
    for(const width of [390,1440]){
      await page.setViewportSize({width,height:900});
      await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({path:testInfo.outputPath('reference-review-'+style+'-'+width+'.png'),animations:'disabled'});
    }
  }
});
