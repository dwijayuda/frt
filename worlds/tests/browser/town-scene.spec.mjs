import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
test('local plate calibration keeps model replay intact and never requires external assets',async({page})=>{
  await page.goto('./#town');
  await page.getByRole('button',{name:'Pause',exact:true}).click();
  await page.getByText('Research desk',{exact:true}).click();
  const record=async()=>{
    const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export replay'}).click()]);
    return JSON.parse(await readFile(await download.path(),'utf8'));
  };
  const before=await record();
  await page.getByLabel('Map style').selectOption('riverside');
  await page.getByText('Painted scene calibration',{exact:true}).click();
  const fixture=await page.evaluate(()=>{
    const canvas=document.createElement('canvas');canvas.width=1600;canvas.height=1000;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#f0ebd9';ctx.fillRect(0,0,1600,1000);
    return canvas.toDataURL('image/png').split(',')[1];
  });
  const layout=await readFile(new URL('../../art/maps/riverside-calibration.example.json',import.meta.url));
  await page.getByLabel('Landscape image').setInputFiles({name:'test-only.png',mimeType:'image/png',buffer:Buffer.from(fixture,'base64')});
  await page.getByLabel('Scene layout JSON').setInputFiles({name:'layout.json',mimeType:'application/json',buffer:layout});
  await page.getByRole('button',{name:'Preview painted scene'}).click();
  await expect(page.getByText('Local painted scene loaded.',{exact:true})).toBeVisible();
  await expect(page.locator('.town-local-plate')).toBeVisible();
  await expect(page.locator('.town-venue-art:not([hidden])')).toHaveCount(0);
  await expect(page.locator('[data-town-agent]')).toHaveCount(32);
  await page.setViewportSize({width:320,height:900});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await expect(page.locator('.town-map-viewport')).toHaveJSProperty('scrollWidth',640);
  await page.getByLabel('Map style').selectOption('campus');
  await expect(page.locator('.town-local-plate')).toBeHidden();
  await page.getByLabel('Map style').selectOption('riverside');
  await expect(page.locator('.town-local-plate')).toBeVisible();
  await page.getByRole('button',{name:'Clear painted scene'}).click();
  await expect(page.locator('.town-local-plate')).toBeHidden();
  await expect(page.locator('.town-venue-art:not([hidden])')).toHaveCount(5);
  expect(await record()).toEqual(before);
});
