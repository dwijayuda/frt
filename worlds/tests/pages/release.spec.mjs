import {test, expect} from '@playwright/test';

test('approved Pages entry, default model, deep link refresh and evidence work beneath /frt/', async ({page,baseURL},testInfo)=>{
  const failures=[];
  const escaped=[];
  const origin=new URL(baseURL).origin;
  page.on('pageerror', error=>failures.push(error.message));
  page.on('response', response=>{
    if(response.status()>=400)failures.push(response.status()+' '+response.url());
  });
  page.on('request', request=>{
    const url=new URL(request.url());
    if(url.origin===origin && !url.pathname.startsWith('/frt/'))escaped.push(url.pathname);
  });
  for(const width of [390,1440]){
    await page.setViewportSize({width,height:900});
    await page.goto(baseURL);
    await expect(page.locator('[data-town-model]')).toHaveText('frt-town-v3');
    await expect(page.getByRole('navigation',{name:'Town navigation'})).toBeVisible();
    await page.getByRole('button',{name:'Pause',exact:true}).click();
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    await page.screenshot({path:testInfo.outputPath('pages-entry-'+width+'.png'),animations:'disabled'});
    await page.goto(new URL('#town/relationships',baseURL).href);
    await expect(page.getByRole('heading',{name:'Relationships',exact:true})).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading',{name:'Relationships',exact:true})).toBeVisible();
    await page.goto(new URL('#journey/signal',baseURL).href);
    await expect(page.getByRole('heading',{name:'Same signal, different worlds'})).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading',{name:'Same signal, different worlds'})).toBeVisible();
  }
  const response=await page.goto(new URL('evidence/',baseURL).href);
  expect(response?.ok()).toBe(true);
  await expect(page.locator('body')).toBeVisible();
  await page.waitForLoadState('load');
  expect(failures).toEqual([]);
  expect(escaped).toEqual([]);
});
