import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {createTown,advanceTown,townRecord,defaults,CALENDAR_MODEL,CONNECTED_MODEL} from '../../src/town.ts';
import {daylightPhases} from '../../src/town-lighting.ts';
import {runChronicle,queryChronicle,chronicleConnections} from '../../src/town-chronicle.ts';
import AxeBuilder from '@axe-core/playwright';
const nav=(page,name)=>page.getByRole('navigation',{name:'Town navigation'}).getByRole('link',{name,exact:true});
const openTimeTools=async(page)=>{
 const panel=page.locator('[data-town-time-disclosure]');
 await expect(panel).toBeVisible();
 if(!await panel.evaluate(el=>el.open))await panel.locator(':scope > summary').click();
 await expect(panel).toHaveJSProperty('open',true);
};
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
   expect(Number(await light.locator('.town-sky-night').evaluate(el=>getComputedStyle(el).opacity))).toBe(phase==='night'?1:0);
   expect(Number(await light.locator('.town-sky-dusk').evaluate(el=>getComputedStyle(el).opacity))).toBe(phase==='evening'?1:0);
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
 await openTimeTools(page);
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
 await openTimeTools(page);
 await date.fill('2033-02-28');
 await page.getByRole('button',{name:'Advance to date',exact:true}).click();
 await page.getByRole('button',{name:'Cancel advance',exact:true}).click();
 await expect(page.locator('[data-town-calendar-status]')).toHaveText('Advance cancelled. World unchanged.');
 expect(await exportReplay()).toEqual(before);
 const restored=advanceTown(expected);
 await page.getByLabel('Import town replay').setInputFiles({name:'next-moment.json',mimeType:'application/json',buffer:Buffer.from(townRecord(restored))});
 await expect(page.locator('[data-town-status]')).toHaveText('Replayed the imported town.');
 await expect(page.locator('[data-town-calendar-status]')).toBeEmpty();
 expect(await exportReplay()).toEqual(JSON.parse(townRecord(restored)));
});

test('calendar history is dated, read-only until explicit branch, and keeps the former present',async({page},testInfo)=>{
 await page.setViewportSize({width:1440,height:900});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('./#town/research');
 await page.getByRole('button',{name:'Start Calendar & Life History preview',exact:true}).click();
 await nav(page,'Town').click();
 await openTimeTools(page);
 await page.locator('[data-town-target-date]').fill('2028-04-01');
 await page.getByRole('button',{name:'Advance to date',exact:true}).click();
 await expect(page.locator('[data-town-calendar-status]')).toContainText('Reached');
 await nav(page,'Events').click();
 await expect(page.locator('[data-town-event-log] .town-record-list li').first()).toContainText('2028-');
 const first=await page.locator('[data-town-event-log] .town-record-list li').first().innerText();
 const older=page.getByRole('button',{name:'Older records',exact:true});
 await older.click();
 await expect(page.locator('[data-town-event-log] .town-record-list li').first()).not.toHaveText(first,{useInnerText:true});
 const newer=page.getByRole('button',{name:'Newer records',exact:true});
 await expect(older).toBeFocused();
 await older.press('Shift+Tab');
 await expect(newer).toBeFocused();
 await newer.press('Enter');
 await expect(page.locator('[data-town-event-log] .town-record-list li').first()).toHaveText(first,{useInnerText:true});
 await openTimeTools(page);
 await page.getByText('Explore recorded history',{exact:true}).click();
 await page.locator('[data-town-history-date]').fill('2028-03-01');
 await page.getByRole('button',{name:'Inspect date',exact:true}).click();
 await expect(page.locator('[data-town-clock]')).toContainText('2028-03-01');
 await expect(page.locator('[data-town-running]')).toHaveText('Inspecting history');
 await expect(page.locator('.town')).toHaveAttribute('data-town-playback','history');
 await expect(page.locator('[data-town-history-notice]')).toBeVisible();
 await expect(page.getByRole('button',{name:'Next moment',exact:true})).toBeDisabled();
 await expect(page.locator('[data-town-event-log]')).not.toContainText('2028-04-');
 await page.screenshot({path:testInfo.outputPath('reference-review-calendar-historical-events.png'),animations:'disabled'});
 await page.getByRole('button',{name:'Return to present',exact:true}).click();
 await expect(page.locator('[data-town-clock]')).toContainText('2028-04-01');
 await expect(page.locator('[data-town-history-notice]')).toBeHidden();
 await page.locator('[data-town-history-date]').fill('2028-03-01');
 await page.getByRole('button',{name:'Inspect date',exact:true}).click();
 await page.getByRole('button',{name:'Branch from this date',exact:true}).click();
 await expect(page.locator('[data-town-running]')).toHaveText('Paused');
 await expect(page.getByRole('button',{name:'Switch to original present'})).toBeFocused();
 await expect(page.locator('[data-town-branch-label]')).toHaveText('Alternate trajectory');
 await expect(page.locator('[data-town-history-notice]')).toBeHidden();
 await page.locator('[data-town-history-date]').fill('2028-02-29');
 await page.getByRole('button',{name:'Inspect date',exact:true}).click();
 await page.getByRole('button',{name:'Branch from this date',exact:true}).click();
 await page.screenshot({path:testInfo.outputPath('reference-review-calendar-repeated-branch.png'),animations:'disabled'});
 await nav(page,'Research Desk').click();
 await page.getByRole('button',{name:'Switch branch',exact:true}).click();
 await expect(page.locator('[data-town-clock]')).toContainText('2028-04-01');
 await expect(page.locator('[data-town-branch-label]')).toHaveText('Original trajectory');
 await page.getByRole('button',{name:'Switch branch',exact:true}).click();
 await expect(page.locator('[data-town-clock]')).toContainText('2028-02-29');
 await page.getByRole('button',{name:'Compare next 24 slots',exact:true}).click();
 await expect(page.locator('[data-town-status]')).toHaveText('Comparison complete.');
 const result=page.locator('[data-town-pair]');
 for(const name of ['Original results','Alternate results']){
  const group=result.getByRole('group',{name,exact:true});
  await expect(group.locator('dt')).toHaveText(['Relationships begun','Separations','Development gains']);
  await expect(group.locator('dd')).toHaveCount(3);
 }
 await expect(page.locator('[data-town-clock]')).toContainText('2028-02-29');
});

test('one and four times playback produce the same five-slot replay',async({page})=>{
 await page.clock.install({time:new Date('2030-01-01T00:00:00Z')});
 await page.clock.pauseAt(new Date('2030-01-01T00:00:01Z'));
 await page.goto('./#town/research');
 const branch=async(speed,elapsed)=>{
  await page.getByRole('button',{name:'Start Calendar & Life History preview',exact:true}).click();
  await nav(page,'Town').click();
  await page.getByRole('combobox',{name:'Speed',exact:true}).selectOption(speed);
  await page.getByRole('button',{name:'Play',exact:true}).click();
  await page.clock.runFor(elapsed);
  await page.getByRole('button',{name:'Pause',exact:true}).click();
  await expect(page.locator('[data-town-clock]')).toContainText('2028-02-29 · Morning');
  await nav(page,'Research Desk').click();
  const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export replay'}).click()]);
  return readFile(await download.path(),'utf8');
 };
 const normal=await branch('1',7200);
 expect(JSON.parse(normal).tick).toBe(5);
 expect(await branch('4',1800)).toEqual(normal);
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

test('calendar follow preserves authorized locations and the canonical 32-resident scene',async({browser,baseURL},testInfo)=>{
 const context=await browser.newContext({baseURL,viewport:{width:390,height:900},hasTouch:true,reducedMotion:'reduce'});
 try{
  const page=await context.newPage();
  let world=createTown({...defaults,seed:73},CALENDAR_MODEL);
  const importWorld=async()=>{
   await nav(page,'Research Desk').click();
   await page.getByLabel('Import town replay').setInputFiles({name:'scene.json',mimeType:'application/json',buffer:Buffer.from(townRecord(world))});
   await expect(page.locator('[data-town-status]')).toHaveText('Replayed the imported town.');
   await nav(page,'Town').click();
   await page.getByLabel('Map style').selectOption('riverside');
   await page.getByLabel('Find a resident').selectOption('0');
  };
  await page.goto('./#town');
  for(let i=0;i<4;i++)world=advanceTown(world);
  await importWorld();
  await page.getByRole('button',{name:'Follow resident',exact:true}).tap();
  await expect(page.locator('[data-town-follow-context]')).toContainText('Private context');
  await page.getByRole('button',{name:'Next moment',exact:true}).tap();
  await expect(page.locator('[data-town-follow-context]')).toContainText('In transit');
  await expect(page.getByRole('region',{name:'Travel progress'})).not.toContainText('Destination:');
  await page.getByRole('button',{name:'Next moment',exact:true}).tap();
  await expect(page.getByLabel('Map style')).toHaveValue('campus');
  await expect(page.locator('[data-town-inspect]')).toContainText('Spending personal time');
  await expect(page.locator('[data-town-inspect]')).not.toContainText(/appointment/i);
  await expect(page.locator('[data-town-agent="0"]')).toHaveAttribute('title',/Spending personal time/);
  await page.screenshot({path:testInfo.outputPath('reference-review-calendar-mobile-follow-arrival.png'),animations:'disabled'});
  await nav(page,'Research Desk').click();
  const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export replay'}).click()]);
  world=advanceTown(advanceTown(world));
  expect(await readFile(await download.path(),'utf8')).toEqual(townRecord(world));
  while(world.tick<42)world=advanceTown(world);
  await importWorld();
  await expect(page.locator('[data-town-agent]')).toHaveCount(32);
  await page.screenshot({path:testInfo.outputPath('reference-review-calendar-reference-390.png'),animations:'disabled'});
  await page.setViewportSize({width:1440,height:900});
  await page.screenshot({path:testInfo.outputPath('reference-review-calendar-reference-1440.png'),animations:'disabled'});
 }finally{await context.close();}
});

test('advance stops at public birthday rather than private events or later date',async({page})=>{
 await page.goto('./#town/research');
 await page.getByRole('button',{name:'Start Calendar & Life History preview',exact:true}).click();
 await nav(page,'Town').click();
 await openTimeTools(page);
 await page.locator('[data-town-target-date]').fill('2028-03-03');
 await page.getByText('Advance options',{exact:true}).click();
 await page.getByLabel('Stop early at').selectOption('birthday');
 await page.getByRole('button',{name:'Advance to date',exact:true}).click();
 await expect(page.locator('[data-town-calendar-status]')).toContainText('Stopped after a public birthday');
 await expect(page.locator('[data-town-clock]')).toContainText('2028-02-29');
 await nav(page,'Events').click();
 await page.getByLabel('Event type',{exact:true}).selectOption('birthday');
 await expect(page.locator('[data-town-event-log]')).toContainText('turned');
});

test('measure exact five-year browser advancement, import and cancellation responsiveness',async({page,browserName},testInfo)=>{
 test.setTimeout(120000);
 await page.addInitScript(()=>{
   window.archiveTransferMs=[];
   window.archiveTransferProfiles=[];
   const WorkerClass=window.Worker;
   window.Worker=class extends WorkerClass{
     constructor(...args){
       super(...args);
       let transfer, profile;
       const heap=()=>performance.memory?.usedJSHeapSize??null;
       this.addEventListener('message',({data})=>{
         if(data?.kind==='transfer'){
           transfer=performance.now();
           profile={chunks:0,events:0,checkpoints:0,maxEvents:0,maxCheckpoints:0,
             startHeapBytes:heap(),peakObservedHeapBytes:heap()};
         }
         if(data?.kind==='chunk'&&profile){
           const events=data.history.events.length, checkpoints=data.history.checkpoints.length;
           profile.chunks++;profile.events+=events;profile.checkpoints+=checkpoints;
           profile.maxEvents=Math.max(profile.maxEvents,events);
           profile.maxCheckpoints=Math.max(profile.maxCheckpoints,checkpoints);
           const sample=heap();
           if(sample!==null)profile.peakObservedHeapBytes=Math.max(profile.peakObservedHeapBytes??0,sample);
         }
         if(data?.kind==='done'&&transfer!==undefined){
           window.archiveTransferMs.push(performance.now()-transfer);
           window.archiveTransferProfiles.push({...profile,endHeapBytes:heap()});
           transfer=undefined;profile=undefined;
         }
       });
     }
   };
 });
 await page.goto('./#town/research');
 await page.getByRole('button',{name:'Start Calendar & Life History preview',exact:true}).click();
 await nav(page,'Town').click();
 await openTimeTools(page);
 const date=page.locator('[data-town-target-date]');
 await date.fill('2033-02-28');
 await page.getByText('Advance options',{exact:true}).click();
 await page.getByLabel('Target daypart').selectOption('3');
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
 await expect(page.locator('[data-town-clock]')).toContainText('2033-02-28 · Night');
 const advanceUiMs=performance.now()-start;
 const measurements=await page.evaluate(async()=>{
   await new Promise(resolve=>setTimeout(resolve,100));
   clearInterval(window.__calendarTiming.timer);
   return {largestTimerGapMs:window.__calendarTiming.largestGapMs,jsHeapBytes:performance.memory?.usedJSHeapSize??null};
 });
 await expect(page.getByRole('button',{name:'Advance to date',exact:true})).toBeDisabled();
 await nav(page,'Research Desk').click();
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export replay'}).click()]);
 const record=await readFile(await download.path());
 expect(JSON.parse(record.toString()).tick).toBe(7312);
 await page.getByRole('button',{name:'Start Calendar & Life History preview',exact:true}).click();
 const importStart=performance.now();
 await page.getByLabel('Import town replay').setInputFiles({name:'exact-horizon.json',mimeType:'application/json',buffer:record});
 await expect(page.locator('[data-town-status]')).toHaveText('Replayed the imported town.',{timeout:90000});
 const importUiMs=performance.now()-importStart;
 const [advanceTransferMs,importTransferMs]=await page.evaluate(()=>window.archiveTransferMs);
 expect(advanceTransferMs).toBeGreaterThan(0);
 expect(importTransferMs).toBeGreaterThan(0);
 console.log('STAGE3_BROWSER_BENCHMARK '+JSON.stringify({browserName,target:7312,cancelUiMs,advanceUiMs,advanceTransferMs,importUiMs,importTransferMs,...measurements}));
 const profiles=await page.evaluate(()=>window.archiveTransferProfiles);
 expect(profiles).toHaveLength(2);
 console.log('STAGE35B_ARCHIVE_TRANSFER '+JSON.stringify({browserName,profiles}));
 // Advance transfers only its delta; import reconstructs the complete archive.
 expect(profiles[1].events).toBe(554884);
 expect(profiles[0].events).toBeGreaterThan(0);
 expect(profiles[0].events).toBeLessThanOrEqual(profiles[1].events);
 for(const profile of profiles){
   expect(profile.maxEvents).toBeLessThanOrEqual(4096);
   expect(profile.maxCheckpoints).toBeLessThanOrEqual(1);
 }
 await nav(page,'Events').click();
 await expect(page.locator('[data-town-event-log] .town-record-list li').first()).toContainText('2033-');
 await page.screenshot({path:testInfo.outputPath('reference-review-calendar-final-slot.png'),animations:'disabled'});
 await openTimeTools(page);
 await page.getByText('Explore recorded history',{exact:true}).click();
 await page.locator('[data-town-history-date]').fill('2028-02-29');
 await page.getByRole('button',{name:'Inspect date',exact:true}).click();
 await page.getByRole('combobox',{name:'Event type',exact:true}).selectOption('birthday');
 await expect(page.locator('[data-town-event-log]')).toContainText('Rina turned 28');
 await expect(page.locator('[data-town-event-log]')).not.toContainText('2033-');
 await page.getByRole('button',{name:'Return to present',exact:true}).click();
 await expect(page.locator('[data-town-clock]')).toContainText('2033-02-28 · Night');
});

test('calendar resident journal and directional pair records use only the selected audience',async({page},testInfo)=>{
 await page.setViewportSize({width:390,height:900});
 const run=runChronicle(createTown({...defaults,seed:73},CALENDAR_MODEL),{tick:32});
 const history=run.history;
 const appointment=queryChronicle(history,{view:'resident',resident:0,kind:'appointment',until:32})[0];
 expect(appointment).toBeTruthy();
 const pair=history.events.find(row=>row.event.kind==='interest'&&row.audience!=='public'&&row.audience!=='researcher'&&row.event.people.length===2&&
   chronicleConnections(history,'observer',row.event.people[0],32,32).includes(row.event.people[1])&&
   queryChronicle(history,{view:'resident',resident:row.event.people[0],person:row.event.people[0],counterpart:row.event.people[1],until:32}).some(e=>e.id===row.id));
 expect(pair).toBeTruthy();
 const [owner,other]=pair.event.people;
 await page.goto('./#town/research');
 await page.getByLabel('Import town replay').setInputFiles({name:'journal.json',mimeType:'application/json',buffer:Buffer.from(townRecord(run.world))});
 await expect(page.locator('[data-town-status]')).toHaveText('Replayed the imported town.');
 await nav(page,'Events').click();
 await expect(page.locator('[data-town-event-log]')).not.toContainText(appointment.event.text);
 await page.getByLabel('Event type',{exact:true}).selectOption('arrival');
 await page.getByLabel('Public place').selectOption('campus:4');
 const placeExpected=queryChronicle(history,{view:'observer',until:32,kind:'arrival',placeId:'campus:4'}).map(row=>row.event.text);
 expect(placeExpected.length).toBeGreaterThan(0);
 await expect(page.locator('[data-town-event-log] li p')).toHaveText(placeExpected);
 await nav(page,'Town').click();
 await page.getByLabel('Find a resident').selectOption('0');
 await page.getByRole('button',{name:'View as resident',exact:true}).click();
 await page.getByRole('button',{name:'Journal',exact:true}).click();
 await page.getByLabel('Known event type').selectOption('appointment');
 await expect(page.locator('[data-town-journal]')).toContainText(appointment.event.text);
 await expect(page.locator('[data-town-journal-owner]')).toHaveText(run.world.people[0].name+'’s known events');
 await expect(page.locator('[data-town-journal-cutoff]')).toContainText(await page.locator('[data-town-clock]').innerText());
 const journalExpected=queryChronicle(history,{view:'resident',resident:0,kind:'appointment',until:32}).map(row=>row.event.text);
 await expect(page.locator('[data-town-journal] li p')).toHaveText(journalExpected);
 await expect(page.locator('[data-town-inspector-role]')).toHaveText('Community planner · she/her');
 await expect(page.getByRole('heading',{name:'Current Activity',exact:true})).toBeVisible();
 await expect(page.locator('[data-town-inspect]')).not.toContainText('Last seen impressions');
 await page.screenshot({path:testInfo.outputPath('reference-review-calendar-mobile-resident-journal.png'),animations:'disabled',fullPage:true});
 await page.setViewportSize({width:1440,height:900});
 await page.evaluate(()=>window.scrollTo(0,0));
 await page.screenshot({path:testInfo.outputPath('reference-review-calendar-desktop-resident-journal.png'),animations:'disabled'});
 await page.setViewportSize({width:390,height:900});
 await nav(page,'Town').click();
 await expect(page.locator('[data-town-journal]')).toBeEmpty();
 await expect(page.locator('[data-town-journal-owner]')).toBeEmpty();
 await expect(page.locator('.town')).not.toContainText(appointment.event.text);
 await page.getByLabel('Find a resident').selectOption('1');
 await page.getByRole('button',{name:'View as resident',exact:true}).click();
 await page.getByRole('button',{name:'Journal',exact:true}).click();
 await page.getByLabel('Known event type').selectOption('appointment');
 await expect(page.locator('[data-town-journal]')).not.toContainText(appointment.event.text);
 await nav(page,'Relationships').click();
 await page.locator('[data-town-relation-resident]').selectOption(String(owner));
 await page.locator('[data-town-counterpart]').selectOption(String(other));
 await expect(page.locator('[data-town-relationship]')).not.toContainText(pair.event.text);
 await expect(page.locator('[data-town-pair-scope]')).toHaveText('Public record');
 await expect(page.locator('.town-pair-portraits')).toHaveAttribute('data-town-direction','public');
 const publicExpected=queryChronicle(history,{view:'observer',person:owner,counterpart:other,until:32}).map(row=>row.event.text);
 await expect(page.locator('[data-town-relationship] .town-record-list li p')).toHaveText(publicExpected);
 await page.getByRole('combobox',{name:'History perspective',exact:true}).selectOption('resident');
 await page.locator('[data-town-counterpart]').selectOption(String(other));
 await expect(page.locator('[data-town-relationship]')).toContainText(pair.event.text);
 await expect(page.locator('[data-town-pair-scope]')).toHaveText(run.world.people[owner].name+'’s known history');
 await expect(page.locator('.town-pair-portraits')).toHaveAttribute('data-town-direction','resident');
 await expect(page.locator('[data-town-pair-name]')).toHaveText([run.world.people[owner].name,run.world.people[other].name]);
 await expect(page.locator('[data-town-pair-role]')).toHaveText(['Selected perspective','Counterpart']);
 const directionalExpected=queryChronicle(history,{view:'resident',resident:owner,person:owner,counterpart:other,until:32}).map(row=>row.event.text);
 await expect(page.locator('[data-town-relationship] .town-record-list li p')).toHaveText(directionalExpected);
 await page.screenshot({path:testInfo.outputPath('reference-review-calendar-mobile-directional-record.png'),animations:'disabled',fullPage:true});
 for(const width of [320,360,390,412,768,1024,1440]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if(width===1440)await page.screenshot({path:testInfo.outputPath('reference-review-calendar-desktop-directional-record.png'),animations:'disabled'});
 }
 await page.locator('[data-town-relation-resident]').selectOption(String(other));
 await page.locator('[data-town-counterpart]').selectOption(String(owner));
 await expect(page.locator('[data-town-relationship]')).not.toContainText(pair.event.text);
 await expect(page.locator('[data-town-pair-scope]')).toHaveText(run.world.people[other].name+'’s known history');
 await expect(page.locator('[data-town-pair-name]')).toHaveText([run.world.people[other].name,run.world.people[owner].name]);
 await expect(page.locator('[data-town-pair-role]')).toHaveText(['Selected perspective','Counterpart']);
 const reverseExpected=queryChronicle(history,{view:'resident',resident:other,person:other,counterpart:owner,until:32}).map(row=>row.event.text);
 await expect(page.locator('[data-town-relationship] .town-record-list li p')).toHaveText(reverseExpected);
 await page.locator('[data-town-relation-resident]').selectOption(String(owner));
 await page.locator('[data-town-counterpart]').selectOption(String(other));
 await expect(page.locator('[data-town-relationship]')).toContainText(pair.event.text);
 await nav(page,'Events').click();
 await expect(page.locator('[data-town-relationship]')).toBeEmpty();
 await expect(page.locator('[data-town-counterpart]')).toBeEmpty();
 await expect(page.locator('.town')).not.toContainText(pair.event.text);
 await nav(page,'Relationships').click();
 await expect(page.locator('[data-town-relationship-scope]')).toHaveValue('observer');
 await expect(page.locator('[data-town-relationship]')).not.toContainText(pair.event.text);
 await nav(page,'Research Desk').click();
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export replay'}).click()]);
 expect(JSON.parse(await readFile(await download.path(),'utf8'))).toEqual(JSON.parse(townRecord(run.world)));
});

test('cancel a calendar import without replacing the active replay',async({page})=>{
 await page.goto('./#town/research');
 await page.getByRole('button',{name:'Start Calendar & Life History preview',exact:true}).click();
 const exportReplay=async()=>{
  const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export replay'}).click()]);
  return JSON.parse(await readFile(await download.path(),'utf8'));
 };
 const initial=await exportReplay();
 const target={...initial,tick:7312};
 await page.getByLabel('Import town replay').setInputFiles({name:'five-years.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(target))});
 const started=performance.now();
 await page.getByRole('button',{name:'Cancel replay import',exact:true}).click();
 await expect(page.locator('[data-town-status]')).toHaveText('Import cancelled. World unchanged.');
 console.log('STAGE3_IMPORT_CANCELLATION '+JSON.stringify({importCancelMs:performance.now()-started}));
 expect(await exportReplay()).toEqual(initial);
});

test('research schedule changes stay private and survive export and replay',async({page},testInfo)=>{
 await page.setViewportSize({width:390,height:900});
 await page.goto('./#town/research');
 await page.getByRole('button',{name:'Start Calendar & Life History preview',exact:true}).click();
 await expect(page.getByText('Change a scheduled activity')).toBeHidden();
 await page.getByLabel('Show synthetic private state').check();
 await page.getByText('Change a scheduled activity').click();
 const editor=page.locator('[data-town-appointment-editor]');
 await editor.getByLabel('Scheduled activity').selectOption('book-review');
 await editor.getByLabel('New date').fill('2028-03-02');
 await editor.getByLabel('New daypart').selectOption('1');
 await editor.getByRole('button',{name:'Reschedule',exact:true}).click();
 await expect(editor.getByRole('status')).toContainText('2028-03-02 · Afternoon');
 await editor.getByLabel('Scheduled activity').selectOption('terrace-check');
 await editor.getByRole('button',{name:'Cancel future occurrences'}).click();
 await expect(editor.getByRole('status')).toHaveText('Future occurrences cancelled.');
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export replay'}).click()]);
 const record=await readFile(await download.path());
 expect(JSON.parse(record.toString()).scheduleChanges.map(change=>[change.id,change.start])).toEqual([['book-review',14],['terrace-check',null]]);
 await page.getByLabel('Show synthetic private state').uncheck();
 await expect(editor.locator('[data-town-schedule-choice]')).toBeEmpty();
 await expect(editor.locator('[data-town-schedule-note]')).toBeEmpty();
 await expect(editor.getByRole('status',{includeHidden:true})).toBeEmpty();
 await page.getByLabel('Import town replay').setInputFiles({name:'updated-schedule.json',mimeType:'application/json',buffer:record});
 await expect(page.locator('[data-town-status]')).toHaveText('Replayed the imported town.');
 await nav(page,'Events').click();
 await expect(page.locator('[data-town-event-log]')).not.toContainText(/was (rescheduled|cancelled)/);
 await nav(page,'Town').click();
 await page.getByLabel('Find a resident').selectOption('0');
 await page.getByRole('button',{name:'View as resident',exact:true}).click();
 await page.getByRole('button',{name:'Journal',exact:true}).click();
 await page.getByLabel('Known event type',{exact:true}).selectOption('appointment-revision');
 await expect(page.locator('[data-town-journal]')).toContainText('Bookshop appointment was rescheduled.');
 await expect(page.locator('[data-town-journal]')).toContainText('Garden terrace appointment was cancelled.');
 await page.screenshot({path:testInfo.outputPath('reference-review-calendar-schedule-journal.png'),animations:'disabled'});
});

test('calendar controls and history drawer remain usable across phone and desktop widths',async({page},testInfo)=>{
 await page.goto('./#town/research');
 await page.getByRole('button',{name:'Start Calendar & Life History preview',exact:true}).click();
 await nav(page,'Town').click();
 for(const width of [320,390,768,1024,1440]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  await openTimeTools(page);
  await expect(page.getByRole('button',{name:'Advance to date',exact:true})).toBeVisible();
  if([320,768,1024].includes(width))await page.screenshot({path:testInfo.outputPath('reference-review-calendar-width-'+width+'.png'),animations:'disabled'});
 }
 await openTimeTools(page);
 await page.getByText('Explore recorded history',{exact:true}).click();
 // Target the new calendar controls, not unrelated inherited UI.
 const result=await new AxeBuilder({page}).include('[data-town-calendar-run]').include('[data-town-history-drawer]').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
 expect(result.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
});
