import {test,expect} from '@playwright/test';
test('v5 private social history and opt-in activity setting remain accessible on mobile',async({page})=>{
  await page.setViewportSize({width:390,height:900});
  await page.goto('./#town');
  await page.getByRole('link',{name:'Research Desk',exact:true}).click();
  await page.getByLabel('Enable optional quiet-time choices in new v5 town').check();
  await page.getByRole('button',{name:'Start new Social Lives (v5) town'}).click();
  await expect(page.locator('[data-town-model]')).toHaveText('frt-town-v5');
  await expect(page.getByRole('button',{name:'Play',exact:true})).toBeVisible();
  await page.getByRole('combobox',{name:'Research resident'}).selectOption('0');
  await expect(page.locator('.town-social-life')).toHaveCount(0);
  await page.getByRole('button',{name:'View as resident'}).click();
  await expect(page.locator('.town-social-life')).toContainText('Contact gap is not a loneliness diagnosis.');
  await expect(page.locator('.town-social-life')).toContainText('Memories of separation');
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
  await page.getByRole('button',{name:'Back to town view'}).click();
  await expect(page.locator('.town-social-life')).toHaveCount(0);
});
