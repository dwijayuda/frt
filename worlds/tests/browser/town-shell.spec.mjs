import {test,expect} from '@playwright/test';
test('illustrated town is default, compact navigation works and diagram remains available',async({page})=>{
  await page.goto('./#town');
  await page.getByRole('button',{name:'Pause',exact:true}).click();
  await expect(page.getByLabel('Map style')).toHaveValue('riverside');
  await expect(page.getByRole('heading',{name:'Living Town',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Residents',exact:true}).click();
  await expect(page.getByRole('combobox',{name:'Find a resident'})).toBeFocused();
  await page.getByRole('combobox',{name:'Find a resident'}).selectOption('0');
  await expect(page.locator('.town-inspector-portrait')).toBeVisible();
  await page.getByRole('button',{name:'Research Desk',exact:true}).click();
  await expect(page.getByText('Contextual measures',{exact:true})).toBeVisible();
  await page.getByLabel('Map style').selectOption('diagram');
  await expect(page.locator('.town-face').first()).toBeVisible();
  await page.getByLabel('Map style').selectOption('riverside');
  for(const width of [320,390,768,1440]){
    await page.setViewportSize({width,height:900});
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  }
});
