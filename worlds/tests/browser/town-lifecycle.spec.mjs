import {test,expect} from '@playwright/test';
test('illustrated relationship cycles are public history, inner state only in resident view',async({page})=>{
  await page.goto('./#town');
  await page.getByText('Research desk',{exact:true}).click();
  const record={model:'frt-town-v3',config:{seed:74,population:32,policy:'mixed',access:'open',adaptation:true},tick:171,interventions:[]};
  await page.getByLabel('Import town replay').setInputFiles({name:'cycle.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(record))});
  await expect(page.getByRole('status').filter({hasText:'Replayed the imported town.'})).toBeVisible();
  await page.getByLabel('Map style').selectOption('riverside');
  await page.getByRole('combobox',{name:'Find a resident'}).selectOption('4');
  const panel=page.locator('.town-cycle-panel');
  await expect(panel).toBeVisible();
  await expect(panel).toContainText('Renewal 1');
  await expect(panel).toContainText('Separation');
  await expect(page.locator('.town-own-state')).toHaveCount(0);
  await page.getByRole('button',{name:'View as resident'}).click();
  await expect(page.locator('.town-own-state')).toBeVisible();
  await page.getByRole('button',{name:'Back to town view'}).click();
  await expect(page.locator('.town-own-state')).toHaveCount(0);
});
