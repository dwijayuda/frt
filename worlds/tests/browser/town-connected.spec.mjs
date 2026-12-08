import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {createTown,advanceTown,townRecord,defaults,CONNECTED_MODEL} from '../../src/town.ts';
import {CAST_ART_REVISED,residentCast} from '../../src/town-cast.ts';
import {residentDistrict,publicLocation} from '../../src/town-geography.ts';
import {paintedEntries,paintedSegment} from '../../src/painted-walkways.ts';
import {foregroundSlices} from '../../src/painted-depth.ts';
const nav=(page,name)=>page.getByRole('navigation',{name:'Town navigation'}).getByRole('link',{name,exact:true});
test('connected district cameras show the same world without changing its replay',async({page},testInfo)=>{
 let w=createTown({...defaults,seed:73,castArtVersion:CAST_ART_REVISED},CONNECTED_MODEL);
 for(let i=0;i<42;i++)w=advanceTown(w);
 const record=JSON.parse(townRecord(w));
 await page.goto('./#town/research');
 await page.getByLabel('Import town replay').setInputFiles({name:'connected.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(record))});
 await expect(page.locator('[data-town-status]')).toHaveText('Replayed the imported town.');
 await nav(page,'Town').click();
 const visible=async(d)=>{
  await page.getByLabel('Map style').selectOption(d);
  await expect(page.locator('[data-town-agent]')).toHaveCount(32);
  await expect(page.locator('.town-map')).toHaveClass(/town-depth-layered/);
  await expect(page.locator('.town-depth-slice')).toHaveCount(foregroundSlices[d].length);
  const layers=await page.locator('.town-depth-slice').evaluateAll(images=>images.map(img=>({name:img.dataset.slice,z:Number(getComputedStyle(img).zIndex),pointer:getComputedStyle(img).pointerEvents,same:img.getAttribute('src')===img.parentElement.querySelector('.town-local-plate').getAttribute('src')})));
  expect(layers).toEqual(foregroundSlices[d].map(s=>({name:s.id,z:s.depth,pointer:'none',same:true})));
  expect(await page.locator('.town-cast').evaluate(el=>getComputedStyle(el).zIndex)).toBe('auto');
  await expect(page.locator('[data-town-connected-summary]')).toContainText('Travelling');
  if(d==='campus'){
   await expect(page.locator('.town-map')).toHaveClass(/town-campus-plate/);
   await expect.poll(()=>page.locator('.town-local-plate').evaluate(img=>img.naturalWidth)).toBe(1536);
   await expect(page.locator('[data-town-connected-summary]')).not.toContainText('Campus panorama pending');
  }
  for(const p of w.people){
   const actor=page.locator('[data-town-agent="'+p.id+'"]');
   await expect(actor).toHaveAttribute('aria-label',residentCast[p.id].name);
   await expect(actor).toHaveAttribute('data-art-pending','false');
   if(residentDistrict(w.geography,p.id)!==d)await expect(actor).toBeHidden();
   else if(p.venue<5)await expect(actor).toBeVisible();
  }
 };
 for(const [width,height] of [[1440,900],[390,900]]){
  await page.setViewportSize({width,height});
  for(const d of ['riverside','campus']){
   await visible(d);
   await page.getByLabel('Find a resident').selectOption('0');
   await page.screenshot({path:testInfo.outputPath('reference-review-stage2-canonical-'+d+'-'+width+'.png'),animations:'disabled'});
   const id=w.people.find(p=>residentDistrict(w.geography,p.id)===d)?.id;
   expect(id).not.toBeUndefined();
   await page.getByLabel('Find a resident').selectOption(String(id));
   await expect(page.locator('[data-town-inspect]')).toContainText(publicLocation(w.geography,id));
   await expect(page.getByRole('region',{name:'My group attendance'})).toHaveCount(0);
   await page.screenshot({path:testInfo.outputPath('reference-review-connected-'+d+'-'+width+'.png'),animations:'disabled'});
  }
 }
 await page.getByRole('button',{name:'View as resident',exact:true}).click();
 await expect(page.getByRole('region',{name:'My group attendance'})).toBeVisible();
 await page.screenshot({path:testInfo.outputPath('reference-review-connected-own-groups.png'),animations:'disabled'});
 await nav(page,'Research Desk').click();
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export replay'}).click()]);
 expect(JSON.parse(await readFile(await download.path(),'utf8'))).toEqual(record);
 await page.getByRole('button',{name:'Start Connected Districts preview'}).click();
 await expect(page.locator('[data-town-model]')).toHaveText(CONNECTED_MODEL);
});

test('following a travelling resident switches the camera at arrival without altering the replay',async({page},testInfo)=>{
 let w=createTown({...defaults,seed:73,castArtVersion:CAST_ART_REVISED},CONNECTED_MODEL);
 let next=advanceTown(w),id;
 for(let i=0;i<120;i++){
  id=w.people.find(p=>!residentDistrict(w.geography,p.id)&&residentDistrict(next.geography,p.id)&&next.people[p.id].venue<5)?.id;
  if(id!==undefined)break;
  w=next;next=advanceTown(w);
 }
 expect(id).not.toBeUndefined();
 const destination=residentDistrict(next.geography,id);
 await page.goto('./#town/research');
 await page.getByLabel('Import town replay').setInputFiles({name:'follow.json',mimeType:'application/json',buffer:Buffer.from(townRecord(w))});
 await expect(page.locator('[data-town-status]')).toHaveText('Replayed the imported town.');
 await nav(page,'Town').click();
 await page.getByLabel('Map style').selectOption(destination==='campus'?'riverside':'campus');
 await page.getByLabel('Find a resident').selectOption(String(id));
 await expect(page.locator('[data-town-inspect]')).toContainText('Travelling');
 await expect(page.getByRole('region',{name:'Travel progress'})).toContainText('synthetic travel units remaining');
 await expect(page.getByRole('region',{name:'Travel progress'})).toContainText('Off-map circulation');
 await expect(page.getByRole('region',{name:'Travel progress'})).not.toContainText('Destination:');
 await page.getByRole('button',{name:'Follow resident',exact:true}).click();
 await expect(page.locator('[data-town-follow-context]')).toContainText('In transit');
 await expect(page.getByLabel('Map style')).toHaveValue(destination==='campus'?'riverside':'campus');
 await page.screenshot({path:testInfo.outputPath('reference-review-connected-travel-progress.png'),animations:'disabled'});
 await page.getByRole('button',{name:'Next moment',exact:true}).click();
 await expect(page.getByLabel('Map style')).toHaveValue(destination);
 await expect(page.locator('[data-town-follow-context]')).toBeHidden();
 await expect(page.locator('[data-town-district-entry]')).toBeVisible();
 const arriving=page.locator('[data-town-agent="'+id+'"]');
 const path=JSON.parse(await arriving.getAttribute('data-painted-path'));
 expect(path[0]).toEqual(paintedEntries[destination]);
 await expect(page.getByRole('region',{name:'Travel progress'})).toHaveCount(0);
 await expect(page.locator('[data-town-inspect]')).toContainText(publicLocation(next.geography,id));
 await page.screenshot({path:testInfo.outputPath('reference-review-connected-follow-arrival.png')});
 const clock=await page.locator('[data-town-clock]').textContent();
 await page.getByLabel('Map style').selectOption(destination==='campus'?'riverside':'campus');
 await expect(page.getByRole('button',{name:'Follow resident',exact:true})).toBeVisible();
 await expect(page.getByLabel('Find a resident')).toHaveValue(String(id));
 await page.getByRole('button',{name:'Follow resident',exact:true}).click();
 await expect(page.getByLabel('Map style')).toHaveValue(destination);
 await expect(page.getByLabel('Find a resident')).toHaveValue(String(id));
 await expect(page.locator('[data-town-clock]')).toHaveText(clock);
 await nav(page,'Research Desk').click();
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export replay'}).click()]);
 expect(JSON.parse(await readFile(await download.path(),'utf8'))).toEqual(JSON.parse(townRecord(next)));
});

test('following a private resident holds the map without disclosing a district',async({page},testInfo)=>{
 const w=createTown({...defaults,seed:73},CONNECTED_MODEL);
 await page.setViewportSize({width:390,height:900});
 await page.goto('./#town/research');
 await page.getByLabel('Import town replay').setInputFiles({name:'at-home.json',mimeType:'application/json',buffer:Buffer.from(townRecord(w))});
 await expect(page.locator('[data-town-status]')).toHaveText('Replayed the imported town.');
 await nav(page,'Town').click();
 await page.getByLabel('Map style').selectOption('campus');
 await page.getByLabel('Find a resident').selectOption('0');
 const mapSource=await page.locator('.town-local-plate').getAttribute('src');
 const visibleCounts=await page.locator('.town-room-count:visible').allTextContents();
 await page.getByRole('button',{name:'Follow resident',exact:true}).click();
 await expect(page.locator('[data-town-follow-context]')).toContainText('Private context');
 await expect(page.getByLabel('Map style')).toHaveValue('campus');
 await expect(page.locator('.town-local-plate')).toHaveAttribute('src',mapSource);
 await expect(page.locator('.town-current-activity')).toContainText('Home (private context)');
 await expect(page.locator('.town-current-activity')).not.toContainText(/Riverside|Hill Campus|:home:/);
 await expect(page.getByRole('button',{name:'Locate on map'})).toBeDisabled();
 await expect(page.locator('[data-town-agent="0"]')).toBeHidden();
 await page.screenshot({path:testInfo.outputPath('reference-review-stage2-private-follow.png'),animations:'disabled'});
 await page.getByLabel('Map style').selectOption('riverside');
 expect(await page.locator('.town-room-count:visible').allTextContents()).toEqual(visibleCounts);
 await expect(page.getByLabel('Find a resident')).toHaveValue('0');
 await expect(page.locator('[data-town-follow-context]')).toBeHidden();
});

test('connected movement uses guarded pavement or an arrival, not a fabricated walking segment',async({page},testInfo)=>{
 await page.setViewportSize({width:1440,height:900});
 await page.emulateMedia({reducedMotion:'no-preference'});
 let w=createTown({...defaults,seed:73,castArtVersion:CAST_ART_REVISED},CONNECTED_MODEL);
 for(let i=0;i<30;i++)w=advanceTown(w);
 await page.goto('./#town/research');
 await page.getByLabel('Import town replay').setInputFiles({name:'movement.json',mimeType:'application/json',buffer:Buffer.from(townRecord(w))});
 await expect(page.locator('[data-town-status]')).toHaveText('Replayed the imported town.');
 await nav(page,'Town').click();
 let routed=0,arrivals=0;
 for(const district of ['riverside','campus']){
  await page.getByLabel('Map style').selectOption(district);
  for(let i=0;i<8;i++){
   await page.getByRole('button',{name:'Next moment',exact:true}).click();w=advanceTown(w);
   const moves=await page.locator('[data-town-agent][data-painted-motion]:visible').evaluateAll(actors=>actors.map(a=>({
    id:Number(a.dataset.townAgent),mode:a.dataset.paintedMotion,path:a.dataset.paintedPath,walking:a.classList.contains('town-riverside-walking')
   })));
   for(const m of moves){
    if(m.mode==='arrival'){arrivals++;expect(m.path).toBeUndefined();expect(m.walking).toBe(false);}
    else {routed++;expect(m.mode).toBe('route');const points=JSON.parse(m.path);expect(points.length).toBeGreaterThanOrEqual(2);
     for(let n=1;n<points.length;n++)expect(paintedSegment(district,points[n-1],points[n],m.id===6)).toBe(true);}
   }
  }
  await page.screenshot({path:testInfo.outputPath('reference-review-connected-motion-'+district+'.png')});
 }
 expect(routed).toBeGreaterThan(0);expect(arrivals).toBeGreaterThan(0);
 await nav(page,'Research Desk').click();
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export replay'}).click()]);
 expect(JSON.parse(await readFile(await download.path(),'utf8'))).toEqual(JSON.parse(townRecord(w)));
});

 test('mobile locator zooms to a visible selected resident without moving the world',async({page},testInfo)=>{
 let w=createTown({...defaults,seed:73,castArtVersion:CAST_ART_REVISED},CONNECTED_MODEL);
 for(let i=0;i<42;i++)w=advanceTown(w);
 const record=JSON.parse(townRecord(w));
 await page.setViewportSize({width:390,height:900});
 await page.goto('./#town/research');
 await page.getByLabel('Import town replay').setInputFiles({name:'locate.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(record))});
 await expect(page.locator('[data-town-status]')).toHaveText('Replayed the imported town.');
 await nav(page,'Town').click();
 for(const d of ['riverside','campus']){
  const person=w.people.find(p=>residentDistrict(w.geography,p.id)===d&&p.venue<5);
  expect(person).toBeDefined();
  await page.getByLabel('Map style').selectOption(d==='riverside'?'campus':'riverside');
  await page.getByLabel('Find a resident').selectOption(String(person.id));
  const locate=page.getByRole('button',{name:'Locate on map',exact:true});
  await expect(locate).toBeEnabled();
  await expect(page.locator('.town-map-key + .town-map-viewport')).toHaveCount(1);
  await locate.click();
  await expect(page.getByLabel('Map style')).toHaveValue(d);
  await expect(page.locator('.town-map-viewport')).toHaveClass(/town-zoomed/);
  await expect.poll(()=>locate.evaluate(el=>el.getBoundingClientRect().bottom<=el.closest('.town-map-panel').querySelector('.town-map-viewport').getBoundingClientRect().top+1)).toBe(true);
  await expect(page.locator('.town-cast')).not.toHaveAttribute('inert','');
  const actor=page.locator('[data-town-agent="'+person.id+'"]');
  await expect(actor).toBeVisible();
  await expect.poll(()=>actor.evaluate(el=>{const r=el.getBoundingClientRect(),v=el.closest('.town-map-viewport').getBoundingClientRect();return r.left>=v.left-1&&r.right<=v.right+1;})).toBe(true);
  await page.screenshot({path:testInfo.outputPath('reference-review-connected-locate-'+d+'.png'),animations:'disabled'});
  await page.getByRole('button',{name:'Fit map',exact:true}).click();
  await expect(page.locator('.town-cast')).toHaveAttribute('inert','');
  await expect(page.locator('[data-town-agent]:not([aria-pressed=true]) .town-event-cue:not([hidden]):visible')).toHaveCount(0);
 }
 await page.setViewportSize({width:1440,height:900});
 await expect(page.locator('.town-map-viewport + .town-map-key')).toHaveCount(1);
 await page.setViewportSize({width:390,height:900});
 await expect(page.locator('.town-map-key + .town-map-viewport')).toHaveCount(1);
 const off=w.people.find(p=>!residentDistrict(w.geography,p.id)||p.venue>=5);
 expect(off).toBeDefined();
 await page.getByLabel('Find a resident').selectOption(String(off.id));
 await expect(page.getByRole('button',{name:'Locate on map',exact:true})).toBeDisabled();
 await expect(page.locator('[data-town-locate-status]')).toBeVisible();
 await nav(page,'Research Desk').click();
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export replay'}).click()]);
 expect(JSON.parse(await readFile(await download.path(),'utf8'))).toEqual(record);
});
