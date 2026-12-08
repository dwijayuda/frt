import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {createTown,advanceTown,townRecord,defaults,CALENDAR_MODEL} from '../../src/town.ts';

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

test('compact calendar chrome and public timeline preserve the matched seed 73 slot 42 replay',async({page},testInfo)=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:1440,height:900});
 let world=createTown({...defaults,seed:73},CALENDAR_MODEL);
 for(let i=0;i<42;i++)world=advanceTown(world);
 const record=townRecord(world);
 await page.goto('./#town/research');
 await page.getByLabel('Import town replay').setInputFiles({name:'calendar-slot42.json',mimeType:'application/json',buffer:Buffer.from(record)});
 await expect(page.locator('[data-town-status]')).toHaveText('Replayed the imported town.');
 const nav=page.getByRole('navigation',{name:'Town navigation'});
 await nav.getByRole('link',{name:'Town',exact:true}).click();
 await page.getByLabel('Find a resident').selectOption('0');
 const scope=page.locator('[data-town-timeline-scope]');
 await expect(scope).toHaveText('Town-wide public events');
 await expect(page.locator('[data-town-inspector-role]')).toBeVisible();
 await expect(page.locator('[data-town-inspector-role]')).not.toHaveText('');
 const advance=page.locator('[data-town-calendar-run]');
 const history=page.locator('[data-town-history-drawer]');
 const bounds=await Promise.all([advance.boundingBox(),history.boundingBox()]);
 expect(Math.abs(bounds[0].y-bounds[1].y)).toBeLessThan(3);
 for(const width of [320,360,390,412,768,1024,1440]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  const disclosure=page.locator('[data-town-time-disclosure]');
  await expect(disclosure).toBeVisible();
  const summary=disclosure.locator(':scope > summary');
  if(width<=650){
   if(await disclosure.evaluate(el=>el.open))await summary.click();
   await expect(advance.getByRole('button',{name:'Advance to date',exact:true})).toBeHidden();
   if(width===390){
    await page.evaluate(()=>window.scrollTo(0,0));
    const top=await page.locator('.town-map-viewport').evaluate(el=>el.getBoundingClientRect().top);
    console.log('STAGE35C_MAP_TOP '+JSON.stringify({browser:testInfo.project.name,width,top}));
    expect(top).toBeLessThanOrEqual(390);
    await page.screenshot({path:testInfo.outputPath('reference-review-product-slot42-'+width+'.png'),animations:'disabled'});
   }
   await summary.focus();await page.keyboard.press('Enter');
   await expect(disclosure).toHaveJSProperty('open',true);
  }else if(!await disclosure.evaluate(el=>el.open))await summary.click();
  await expect(history.locator('summary')).toBeVisible();
  await expect(advance.getByRole('button',{name:'Advance to date',exact:true})).toBeVisible();
  if(width===1440)await page.screenshot({path:testInfo.outputPath('reference-review-product-slot42-'+width+'.png'),animations:'disabled'});
 }
 await page.getByRole('button',{name:'Follow resident',exact:true}).click();
 await expect(scope).toHaveText('Public events for '+world.people[0].name);
 await expect(page.getByRole('heading',{name:'Event Timeline',exact:true})).toBeVisible();
 await expect(page.getByRole('region',{name:'Event Timeline',exact:true})).toHaveAccessibleDescription('Public events for '+world.people[0].name);
 await page.getByRole('button',{name:'Stop following',exact:true}).click();
 await expect(scope).toHaveText('Town-wide public events');
 await page.getByRole('link',{name:'View public event log',exact:true}).click();
 await expect(nav.getByRole('link',{name:'Events',exact:true})).toHaveAttribute('aria-current','page');
 await nav.getByRole('link',{name:'Research Desk',exact:true}).click();
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export replay'}).click()]);
 expect(JSON.parse(await readFile(await download.path(),'utf8'))).toEqual(JSON.parse(record));
});


test('mobile time disclosure preserves focus and keeps active history actions reachable',async({page})=>{
 await page.setViewportSize({width:390,height:900});
 await page.goto('./#town/research');
 await page.getByRole('button',{name:'Start Calendar & Life History preview',exact:true}).click();
 const nav=page.getByRole('navigation',{name:'Town navigation'});
 await nav.getByRole('link',{name:'Town',exact:true}).click();
 const panel=page.locator('[data-town-time-disclosure]');
 const summary=panel.locator(':scope > summary');
 await expect(panel).toHaveJSProperty('open',false);
 await expect(page.getByRole('button',{name:'Next moment',exact:true})).toBeVisible();
 await summary.focus();await page.keyboard.press('Enter');
 await expect(panel).toHaveJSProperty('open',true);
 const date=page.locator('[data-town-target-date]');
 await date.fill('2028-03-02');
 await date.focus();
 await page.setViewportSize({width:1024,height:900});
 await page.setViewportSize({width:390,height:900});
 await expect(date).toBeFocused();
 await expect(panel).toHaveJSProperty('open',true);
 await page.getByRole('button',{name:'Next moment',exact:true}).click();
 await expect(panel).toHaveJSProperty('open',true);
 await page.getByRole('button',{name:'Advance to date',exact:true}).click();
 await expect(page.locator('[data-town-calendar-status]')).toContainText('Reached');
 await page.getByText('Explore recorded history',{exact:true}).click();
 await page.locator('[data-town-history-date]').fill('2028-02-29');
 await page.getByRole('button',{name:'Inspect date',exact:true}).click();
 await expect(page.locator('[data-town-running]')).toHaveText('Inspecting history');
 await expect(summary).toHaveAttribute('aria-disabled','true');
 await summary.focus();await page.keyboard.press('Enter');
 await expect(panel).toHaveJSProperty('open',true);
 await expect(page.getByRole('button',{name:'Return to present',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Return to present',exact:true}).click();
 await expect(summary).not.toHaveAttribute('aria-disabled','true');
 await expect(page.locator('[data-town-history-controls] button[type=submit]')).toBeFocused();
 await summary.focus();await page.keyboard.press('Enter');
 await expect(panel).toHaveJSProperty('open',false);
});
