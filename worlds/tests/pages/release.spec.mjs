import {test, expect} from '@playwright/test';
import {createHash} from 'node:crypto';

test('approved Pages entry, default model, deep link refresh and evidence work beneath the existing game path', async ({page,baseURL},testInfo)=>{
  const failures=[];
  const escaped=[];
  const {origin,pathname:gamePath}=new URL(baseURL);
  page.on('pageerror', error=>failures.push(error.message));
  page.on('response', response=>{
    if(response.status()>=400)failures.push(response.status()+' '+response.url());
  });
  page.on('request', request=>{
    const url=new URL(request.url());
    if(url.origin===origin && !url.pathname.startsWith(gamePath))escaped.push(url.pathname);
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


test('separate offline ZIP is anonymously accessible and exactly approved', async ({request,baseURL})=>{
  const response=await request.get(new URL('../downloads/frt-worlds-offline.zip',baseURL).href);
  expect(response.ok()).toBe(true);
  const bytes=await response.body();
  expect(createHash('sha256').update(bytes).digest('hex')).toBe('ded9292c147329707fe2094409d87993360a694add51ad02d46008a88a195164');
});


test('legacy offline link, provenance and first-play guide remain reachable', async ({page,request,baseURL})=>{
  await page.goto(new URL('fieldwork.html',baseURL).href);
  await expect(page.getByRole('heading',{name:'FRT Worlds offline edition'})).toBeVisible();
  const link=page.getByRole('link',{name:'Download offline game (ZIP)'});
  await expect(link).toHaveAttribute('href','../downloads/frt-worlds-offline.zip');
  await expect(page.getByRole('link',{name:'Play online'})).toHaveAttribute('href','./');
  const provenance=await request.get(new URL('source-commit.txt',baseURL).href);
  expect(provenance.ok()).toBe(true);
  expect((await provenance.text()).trim()).toBe('e1aa14c2b8171af44fb8b821c302c29c7594f998');
  await page.getByRole('link',{name:'First-play guide'}).click();
  await expect(page.getByRole('heading',{name:'Play FRT Worlds'})).toBeVisible();
  await expect(page.getByRole('link',{name:'Download the standalone offline ZIP'})).toBeVisible();
  await page.getByRole('link',{name:'Open Town'}).click();
  await expect(page.getByRole('navigation',{name:'Town navigation'})).toBeVisible();
});
