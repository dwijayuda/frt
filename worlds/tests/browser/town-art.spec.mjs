import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
test('art previews switch scenery without changing a paused replay or resident selection', async ({page})=>{
  await page.goto('./#town');
  await page.getByRole('button',{name:'Pause',exact:true}).click();
  await page.getByRole('combobox',{name:'Find a resident'}).selectOption('0');
  await page.getByText('Research desk',{exact:true}).click();
  const record=async()=>{
    const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export replay'}).click()]);
    return JSON.parse(await readFile(await download.path(),'utf8'));
  };
  const before=await record();
  const picker=page.getByLabel('Map style');
  await picker.selectOption('riverside');
  await expect(page.locator('[data-town-map-name]')).toHaveText('Riverside District');
  await expect(page.locator('.town-venue-art:not([hidden])')).toHaveCount(5);
  await expect(page.locator('.town-art-face')).toHaveCount(32);
  await expect.poll(()=>page.locator('.town-venue-art:not([hidden]),.town-art-face').evaluateAll(images=>images.every(i=>i.complete&&i.naturalWidth>0))).toBe(true);
  await picker.selectOption('campus');
  await expect(page.locator('[data-town-map-name]')).toHaveText('Hill Campus');
  await expect(page.locator('[data-town-agent="0"]')).toHaveAttribute('aria-pressed','true');
  for(const width of [320,390,768,1440]){
    await page.setViewportSize({width,height:900});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  }
  await expect(page.getByText('Synthetic private state',{exact:true})).toHaveCount(0);
  await page.getByRole('button',{name:'View as resident'}).click();
  await expect(picker).toBeHidden();
  await page.getByRole('button',{name:'Back to town view'}).click();
  await expect(picker).toHaveValue('campus');
  await picker.selectOption('diagram');
  await expect(page.locator('.town-venue-art:not([hidden])')).toHaveCount(0);
  expect(await record()).toEqual(before);
});
