import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFile} from 'node:fs/promises';
import {createTown,advanceTown,intervene,townRecord,defaults,CALENDAR_MODEL} from '../../src/town.ts';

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
  // setViewportSize resolves before the application's ResizeObserver necessarily
  // commits the responsive mode. Reading open before that commit can make the
  // conditional toggle reopen a panel the observer just closed (or refocus it
  // before the focus-preservation rule runs). Wait for the real mode marker;
  // retain the actual hidden/visible assertions, not a retrying corrective toggle.
  await expect(disclosure).toHaveAttribute('data-town-compact',width<=850?'compact':'wide');
  const summary=disclosure.locator(':scope > summary');
  if(width<=850){
   // At the initial wide -> compact transition focus is outside the panel:
   // require the product's default closed behavior, not a test-made closure.
   if(width===320)await expect(disclosure).toHaveJSProperty('open',false);
   if(await disclosure.evaluate(el=>el.open))await summary.click();
   await expect(disclosure).toHaveJSProperty('open',false);
   await expect(advance.getByRole('button',{name:'Advance to date',exact:true})).toBeHidden();
  }else if(!await disclosure.evaluate(el=>el.open))await summary.click();
  await page.evaluate(()=>{document.activeElement?.blur();window.scrollTo(0,0);});
  const geometry=await page.locator('.town-map-viewport').evaluate(viewport=>{
   const plate=viewport.querySelector('.town-local-plate');
   const rect=plate.getBoundingClientRect();
   return {top:viewport.getBoundingClientRect().top,bottom:rect.bottom,viewportBottom:viewport.getBoundingClientRect().bottom,
    plateWidth:rect.width,plateHeight:rect.height,naturalWidth:plate.naturalWidth,naturalHeight:plate.naturalHeight,
    identity:document.querySelector('[data-town-name]').getBoundingClientRect().top,
    activity:document.querySelector('.town-current-activity strong').getBoundingClientRect().top,
    timeline:document.querySelector('[data-town-art-timeline] p').getBoundingClientRect().bottom};
  });
  console.log('STAGE35C_FIRST_FOLD '+JSON.stringify({browser:testInfo.project.use.browserName,width,...geometry}));
  expect(geometry.plateWidth/geometry.plateHeight).toBeCloseTo(geometry.naturalWidth/geometry.naturalHeight,2);
  expect(geometry.bottom).toBeLessThanOrEqual(geometry.viewportBottom+1);
  if(width===390){
   expect(geometry.top).toBeLessThanOrEqual(330);
   expect(geometry.activity).toBeLessThan(820);
  }
  if(width===1440)expect(geometry.timeline).toBeLessThan(900);
  if(width<=650){
   const picker=page.getByLabel('Find a resident');
   const locate=page.getByRole('button',{name:'Locate on map',exact:true});
   for(const control of [summary,picker,locate])expect((await control.boundingBox()).height).toBeGreaterThanOrEqual(44);
   await picker.focus();await page.keyboard.press('Tab');
   await expect(locate).toBeFocused();
   await page.evaluate(()=>{document.activeElement?.blur();window.scrollTo(0,0);});
  }
  await page.screenshot({path:testInfo.outputPath('reference-review-product-slot42-'+width+'.png'),animations:'disabled'});
  if(width<=850){
   await summary.focus();await page.keyboard.press('Enter');
   await expect(disclosure).toHaveJSProperty('open',true);
  }
  await expect(history.locator('summary')).toBeVisible();
  await expect(advance.getByRole('button',{name:'Advance to date',exact:true})).toBeVisible();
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

test('What-if replay names the trajectories and reports only executed changes',async({page},testInfo)=>{
 await page.setViewportSize({width:1440,height:900});
 let original=createTown({...defaults,seed:73},CALENDAR_MODEL);
 while(original.tick<42)original=advanceTown(original);
 const altered=intervene(original,{at:42,agent:0,kind:'set',trait:'status'});
 const screen=page.locator('[data-town-screen=research]');
 const result=screen.locator('[data-town-pair]');
 await page.goto('./#town/research');
 await page.getByLabel('Import town replay').setInputFiles({name:'original.json',mimeType:'application/json',buffer:Buffer.from(townRecord(original))});
 await expect(screen.locator('[data-town-status]')).toHaveText('Replayed the imported town.');
 await expect(screen.getByRole('region',{name:'What-if replay',exact:true})).toBeVisible();
 await expect(screen.getByText('Current simulation',{exact:true})).toBeVisible();
 await expect(result).toBeEmpty();
 await screen.getByRole('button',{name:'Fork current town',exact:true}).click();
 const cards=screen.locator('.town-trajectory');
 await expect(cards.nth(0)).toContainText('Original trajectory');
 await expect(cards.nth(0)).toContainText('Saved trajectory');
 await expect(cards.nth(1)).toContainText('Alternate trajectory');
 await expect(cards.nth(1)).toContainText('Current simulation');
 await expect(result).toHaveText('No comparison run for these trajectories yet.');
 await screen.getByLabel('Research resident').selectOption('0');
 await screen.getByLabel('Development area').selectOption('status');
 await screen.getByRole('button',{name:'Raise actual trait by one unit',exact:true}).click();
 const compare=screen.getByRole('button',{name:'Compare next 24 slots',exact:true});
 await compare.focus();
 await compare.evaluate(button=>{
  button.click();
  button.parentElement.querySelector('[data-town=cancel-comparison]').click();
 });
 await expect(compare).toBeFocused();
 await expect(screen.locator('[data-town-status]')).toHaveText('Comparison cancelled.');
 await expect(result.getByRole('group')).toHaveCount(0);
 await compare.press('Enter');
 await expect(result.getByRole('heading',{name:'Executed comparison',exact:true})).toBeVisible();
 await expect(compare).toBeFocused();
 await expect(result.getByText('Simulated slots 43–66',{exact:true})).toBeVisible();
 const totals=[original,altered].map(start=>{
  let end=start;
  while(end.tick<66)end=advanceTown(end);
  return ['formation','separation','growth'].map(kind=>(end.totals[kind]??0)-(start.totals[kind]??0));
 });
 expect(totals[0]).not.toEqual(totals[1]);
 for(const [index,name] of ['Original','Alternate'].entries()){
  const group=result.getByRole('group',{name:name+' results',exact:true});
  await expect(group.locator('dt')).toHaveText(['Relationships begun','Separations','Development gains']);
  await expect(group.locator('dd')).toHaveText(totals[index].map(String));
 }
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  await page.evaluate(()=>{document.activeElement?.blur();window.scrollTo(0,0);});
  await page.screenshot({path:testInfo.outputPath(`reference-review-what-if-${width}.png`),animations:'disabled'});
 }
 const exported=async()=>{
  const [download]=await Promise.all([page.waitForEvent('download'),screen.getByRole('button',{name:'Export replay'}).click()]);
  return JSON.parse(await readFile(await download.path(),'utf8'));
 };
 expect(await exported()).toEqual(JSON.parse(townRecord(altered)));
 await screen.getByRole('button',{name:'Switch branch'}).click();
 await expect(cards.nth(0)).toContainText('Current simulation');
 await expect(result.getByRole('group')).toHaveCount(0);
 expect(await exported()).toEqual(JSON.parse(townRecord(original)));
 await page.locator('[data-town-history-drawer] summary').click();
 await page.locator('[data-town-history-date]').fill('2028-02-29');
 await page.getByRole('button',{name:'Inspect date',exact:true}).click();
 await expect(screen.getByText('Recorded history',{exact:true})).toBeVisible();
 await expect(compare).toBeDisabled();
 await page.getByRole('button',{name:'Return to present',exact:true}).click();
 expect(await exported()).toEqual(JSON.parse(townRecord(original)));
 await compare.click();
 await expect(result.getByRole('group',{name:'Original results',exact:true})).toBeVisible();
 // Keep the scan last, so the pinned Firefox need not run its label locators after axe.
 const check=await new AxeBuilder({page}).include('.town-what-if').analyze();
 expect(check.violations).toEqual([]);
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
 // Check both actual mode transitions, rather than letting two viewport
 // changes coalesce into one observer delivery and skip the wide-mode check.
 await page.setViewportSize({width:1024,height:900});
 await expect(panel).toHaveAttribute('data-town-compact','wide');
 await expect(date).toBeFocused();
 await expect(panel).toHaveJSProperty('open',true);
 await expect(date).toHaveValue('2028-03-02');
 await page.setViewportSize({width:390,height:900});
 await expect(panel).toHaveAttribute('data-town-compact','compact');
 await expect(date).toBeFocused();
 await expect(panel).toHaveJSProperty('open',true);
 await expect(date).toHaveValue('2028-03-02');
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
