import {test,expect} from '@playwright/test';
test('opt-in v4 starts paused and protects private affect in every map style',async({page})=>{
  await page.goto('./#town');
  await page.getByRole('link',{name:'Research Desk',exact:true}).click();
  await page.getByRole('button',{name:'Start new Emotional Lives (v4) town'}).click();
  await expect(page.locator('[data-town-model]')).toHaveText('frt-town-v4');
  await expect(page.getByRole('button',{name:'Play',exact:true})).toBeVisible();
  await page.getByRole('combobox',{name:'Research resident'}).selectOption('0');
  await expect(page.locator('.town-affect')).toHaveCount(0);
  await page.getByRole('button',{name:'View as resident'}).click();
  await expect(page.locator('.town-affect meter')).toHaveCount(7);
  await page.getByRole('button',{name:'Back to town view'}).click();
  await expect(page.locator('.town-affect')).toHaveCount(0);
  await page.getByLabel('Map style').selectOption('riverside');
  await expect(page.locator('.town-affect')).toHaveCount(0);
});
