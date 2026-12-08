import {test,expect} from '@playwright/test';

test('Town playback and primary navigation stay reachable across reference widths',async({page},testInfo)=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:1440,height:900});
 await page.goto('./#town/research');
 await page.getByRole('button',{name:'Start Calendar & Life History preview',exact:true}).click();
 const nav=page.getByRole('navigation',{name:'Town navigation'});
 await nav.getByRole('link',{name:'Town',exact:true}).click();
 const toolbar=page.getByRole('group',{name:'Simulation playback'});
 const play=toolbar.getByRole('button',{name:'Play',exact:true});
 await expect(play).toBeVisible();
 await expect(page.locator('.town')).toHaveAttribute('data-town-playback','paused');
 const clock=await page.locator('[data-town-clock]').innerText();
 for(const width of [320,360,390,412,768,1024,1440]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  await expect(nav).toBeVisible();
  for(const name of ['Town','Residents','Relationships','Events','Research Desk']){
   await expect(nav.getByRole('link',{name,exact:true})).toBeVisible();
  }
  if(width<=650){
   expect((await play.boundingBox()).height).toBeGreaterThanOrEqual(44);
   expect((await nav.getByRole('link',{name:'Town',exact:true}).boundingBox()).height).toBeGreaterThanOrEqual(48);
  }
  if(width===390||width===1440)await page.screenshot({path:testInfo.outputPath('reference-review-product-town-'+width+'.png'),animations:'disabled'});
 }
 await nav.getByRole('link',{name:'Residents',exact:true}).focus();
 await page.keyboard.press('Enter');
 await expect(nav.getByRole('link',{name:'Residents',exact:true})).toHaveAttribute('aria-current','page');
 await expect(page.locator('[data-town-screen=residents]')).toBeVisible();
 await expect(page.locator('[data-town-clock]')).toHaveText(clock);
 await nav.getByRole('link',{name:'Town',exact:true}).focus();
 await page.keyboard.press('Enter');
 await expect(nav.getByRole('link',{name:'Town',exact:true})).toHaveAttribute('aria-current','page');
 await expect(page.locator('[data-town-clock]')).toHaveText(clock);
 await expect(page.locator('[data-town-history-notice]')).toBeHidden();
});
