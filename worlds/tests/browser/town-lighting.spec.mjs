import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {createTown,advanceTown,townRecord,defaults,CALENDAR_MODEL,CONNECTED_MODEL} from '../../src/town.ts';
import {daylightPhases} from '../../src/town-lighting.ts';
const nav=(page,name)=>page.getByRole('navigation',{name:'Town navigation'}).getByRole('link',{name,exact:true});
test('calendar daylight follows simulated slots on both districts without changing replay or historic models',async({page},testInfo)=>{
 await page.setViewportSize({width:1440,height:900});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('./#town/research');
 await page.getByRole('button',{name:'Start Calendar & Life History preview',exact:true}).click();
 await expect(page.locator('[data-town-model]')).toHaveText(CALENDAR_MODEL);
 let world=advanceTown(createTown({...defaults,seed:73},CALENDAR_MODEL));
 await page.getByLabel('Import town replay').setInputFiles({name:'daylight.json',mimeType:'application/json',buffer:Buffer.from(townRecord(world))});
 await expect(page.locator('[data-town-status]')).toHaveText('Replayed the imported town.');
 await nav(page,'Town').click();
 const filters=new Set();
 for(const phase of daylightPhases){
  await expect(page.locator('.town-map')).toHaveAttribute('data-town-light',phase);
  await expect(page.locator('[data-town-clock]')).toContainText(phase[0].toUpperCase()+phase.slice(1));
  for(const district of ['riverside','campus']){
   await page.getByLabel('Map style').selectOption(district);
   const filter=await page.locator('.town-local-plate').evaluate(el=>getComputedStyle(el).filter);
   expect(filter).not.toBe('none');filters.add(filter);
   const light=page.locator('.town-environment-light');
   await expect(light).toHaveAttribute('data-light-district',district);
   expect(Number(await light.evaluate(el=>getComputedStyle(el).opacity))).toBe(phase==='night'?1:phase==='evening'?.42:0);
   const slices=await page.locator('.town-depth-slice').evaluateAll(els=>els.map(el=>getComputedStyle(el).filter));
   expect(slices.length).toBeGreaterThan(0);expect(slices.every(f=>f===filter)).toBe(true);
   expect(await page.locator('[data-town-clock]').evaluate(el=>getComputedStyle(el).filter)).toBe('none');
   await page.screenshot({path:testInfo.outputPath('reference-review-calendar-'+district+'-'+phase+'.png'),animations:'disabled'});
  }
  await page.getByRole('button',{name:'Next moment',exact:true}).click();world=advanceTown(world);
 }
 expect(filters.size).toBe(4);
 await expect(page.locator('.town-map')).toHaveAttribute('data-town-light','morning');
 await expect(page.locator('[data-town-clock]')).toContainText('2028-02-29');
 await nav(page,'Research Desk').click();
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export replay'}).click()]);
 expect(JSON.parse(await readFile(await download.path(),'utf8'))).toEqual(JSON.parse(townRecord(world)));
 await page.getByRole('button',{name:'Start Connected Districts preview',exact:true}).click();
 await expect(page.locator('[data-town-model]')).toHaveText(CONNECTED_MODEL);
 await nav(page,'Town').click();
 await expect(page.locator('.town-map')).not.toHaveAttribute('data-town-light',/./);
 expect(await page.locator('.town-local-plate').evaluate(el=>getComputedStyle(el).filter)).toBe('none');
 await expect(page.locator('.town-environment-light')).toHaveCount(0);
});

test('calendar worker advances every slot and cancellation leaves canonical replay unchanged',async({page},testInfo)=>{
 await page.setViewportSize({width:390,height:900});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('./#town/research');
 await page.getByRole('button',{name:'Start Calendar & Life History preview',exact:true}).click();
 await nav(page,'Town').click();
 const date=page.locator('[data-town-target-date]');
 await date.fill('2028-03-02');
 await page.getByRole('button',{name:'Advance to date',exact:true}).click();
 await expect(page.locator('[data-town-calendar-status]')).toContainText('Reached Thursday · 2028-03-02 · Morning');
 await expect(page.locator('[data-town-clock]')).toContainText('2028-03-02');
 await page.screenshot({path:testInfo.outputPath('reference-review-calendar-mobile-advance.png'),animations:'disabled'});
 let expected=createTown(defaults,CALENDAR_MODEL);
 for(let i=0;i<13;i++)expected=advanceTown(expected);
 const exportReplay=async()=>{
  await nav(page,'Research Desk').click();
  const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export replay'}).click()]);
  return JSON.parse(await readFile(await download.path(),'utf8'));
 };
 const before=await exportReplay();
 // The preview uses the installed art version and current seed; replay from those exact inputs.
 expected=createTown(before.config,CALENDAR_MODEL);
 for(let i=0;i<13;i++)expected=advanceTown(expected);
 expect(before).toEqual(JSON.parse(townRecord(expected)));
 await nav(page,'Town').click();
 await date.fill('2033-02-28');
 await page.getByRole('button',{name:'Advance to date',exact:true}).click();
 await page.getByRole('button',{name:'Cancel advance',exact:true}).click();
 await expect(page.locator('[data-town-calendar-status]')).toHaveText('Advance cancelled. World unchanged.');
 expect(await exportReplay()).toEqual(before);
});

test('calendar history is dated, read-only until explicit branch, and keeps the former present',async({page},testInfo)=>{
 await page.setViewportSize({width:1440,height:900});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('./#town/research');
 await page.getByRole('button',{name:'Start Calendar & Life History preview',exact:true}).click();
 await nav(page,'Town').click();
 await page.locator('[data-town-target-date]').fill('2028-04-01');
 await page.getByRole('button',{name:'Advance to date',exact:true}).click();
 await expect(page.locator('[data-town-calendar-status]')).toContainText('Reached');
 await nav(page,'Events').click();
 await expect(page.locator('[data-town-event-log] .town-record-list li').first()).toContainText('2028-');
 const first=await page.locator('[data-town-event-log] .town-record-list li').first().innerText();
 await page.getByRole('button',{name:'Older records',exact:true}).click();
 await expect(page.locator('[data-town-event-log] .town-record-list li').first()).not.toHaveText(first,{useInnerText:true});
 await page.getByRole('button',{name:'Newer records',exact:true}).click();
 await expect(page.locator('[data-town-event-log] .town-record-list li').first()).toHaveText(first,{useInnerText:true});
 await page.getByText('Explore recorded history',{exact:true}).click();
 await page.locator('[data-town-history-date]').fill('2028-03-01');
 await page.getByRole('button',{name:'Inspect date',exact:true}).click();
 await expect(page.locator('[data-town-clock]')).toContainText('2028-03-01');
 await expect(page.locator('[data-town-running]')).toHaveText('Inspecting history');
 await expect(page.getByRole('button',{name:'Next moment',exact:true})).toBeDisabled();
 await expect(page.locator('[data-town-event-log]')).not.toContainText('2028-04-');
 await page.screenshot({path:testInfo.outputPath('reference-review-calendar-historical-events.png'),animations:'disabled'});
 await page.getByRole('button',{name:'Return to present',exact:true}).click();
 await expect(page.locator('[data-town-clock]')).toContainText('2028-04-01');
 await page.locator('[data-town-history-date]').fill('2028-03-01');
 await page.getByRole('button',{name:'Inspect date',exact:true}).click();
 await page.getByRole('button',{name:'Branch from this date',exact:true}).click();
 await expect(page.locator('[data-town-running]')).toHaveText('Paused');
 await nav(page,'Research Desk').click();
 await page.getByRole('button',{name:'Switch branch',exact:true}).click();
 await expect(page.locator('[data-town-clock]')).toContainText('2028-04-01');
 await page.getByRole('button',{name:'Switch branch',exact:true}).click();
 await expect(page.locator('[data-town-clock]')).toContainText('2028-03-01');
});

test('calendar night masks stay aligned on both mobile districts',async({page},testInfo)=>{
 await page.setViewportSize({width:390,height:900});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('./#town/research');
 await page.getByRole('button',{name:'Start Calendar & Life History preview',exact:true}).click();
 await nav(page,'Town').click();
 for(let i=0;i<2;i++)await page.getByRole('button',{name:'Next moment',exact:true}).click();
 await expect(page.locator('.town-map')).toHaveAttribute('data-town-light','night');
 for(const district of ['riverside','campus']){
  await page.getByLabel('Map style').selectOption(district);
  const light=page.locator('.town-environment-light');
  await expect(light).toHaveAttribute('data-light-district',district);
  const [plate,layer]=await Promise.all([page.locator('.town-local-plate').boundingBox(),light.boundingBox()]);
  expect(Math.abs(plate.x-layer.x)).toBeLessThan(2);
  expect(Math.abs(plate.y-layer.y)).toBeLessThan(2);
  expect(Math.abs(plate.width-layer.width)).toBeLessThan(2);
  expect(Math.abs(plate.height-layer.height)).toBeLessThan(2);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({path:testInfo.outputPath('reference-review-calendar-mobile-night-'+district+'.png'),animations:'disabled'});
 }
});

test('advance stops at public birthday rather than private events or later date',async({page})=>{
 await page.goto('./#town/research');
 await page.getByRole('button',{name:'Start Calendar & Life History preview',exact:true}).click();
 await nav(page,'Town').click();
 await page.locator('[data-town-target-date]').fill('2028-03-03');
 await page.getByText('Optional public event stop',{exact:true}).click();
 await page.getByLabel('Stop early at').selectOption('birthday');
 await page.getByRole('button',{name:'Advance to date',exact:true}).click();
 await expect(page.locator('[data-town-calendar-status]')).toContainText('Stopped after a public birthday');
 await expect(page.locator('[data-town-clock]')).toContainText('2028-02-29');
 await nav(page,'Events').click();
 await page.getByLabel('Event type').selectOption('birthday');
 await expect(page.locator('[data-town-event-log]')).toContainText('turned');
});

test('measure actual five-year browser advancement and cancellation responsiveness',async({page,browserName})=>{
 test.setTimeout(120000);
 await page.goto('./#town/research');
 await page.getByRole('button',{name:'Start Calendar & Life History preview',exact:true}).click();
 await nav(page,'Town').click();
 const date=page.locator('[data-town-target-date]');
 await date.fill('2033-02-28');
 await page.getByRole('button',{name:'Advance to date',exact:true}).click();
 const cancelStart=performance.now();
 await page.getByRole('button',{name:'Cancel advance',exact:true}).click();
 await expect(page.locator('[data-town-calendar-status]')).toHaveText('Advance cancelled. World unchanged.');
 const cancelUiMs=performance.now()-cancelStart;
 await page.evaluate(()=>{
   let previous=performance.now();
   window.__calendarTiming={start:previous,largestGapMs:0,timer:setInterval(()=>{
     const now=performance.now();
     window.__calendarTiming.largestGapMs=Math.max(window.__calendarTiming.largestGapMs,now-previous);
     previous=now;
   },16)};
 });
 const start=performance.now();
 await page.getByRole('button',{name:'Advance to date',exact:true}).click();
 await expect(page.locator('[data-town-calendar-status]')).toContainText('Reached',{timeout:90000});
 await expect(page.locator('[data-town-clock]')).toContainText('2033-02-28');
 const advanceUiMs=performance.now()-start;
 const measurements=await page.evaluate(async()=>{
   await new Promise(resolve=>setTimeout(resolve,100));
   clearInterval(window.__calendarTiming.timer);
   return {largestTimerGapMs:window.__calendarTiming.largestGapMs,jsHeapBytes:performance.memory?.usedJSHeapSize??null};
 });
 console.log('STAGE3_BROWSER_BENCHMARK '+JSON.stringify({browserName,cancelUiMs,advanceUiMs,...measurements}));
 await nav(page,'Events').click();
 await expect(page.locator('[data-town-event-log] .town-record-list li').first()).toContainText('2033-');
});
