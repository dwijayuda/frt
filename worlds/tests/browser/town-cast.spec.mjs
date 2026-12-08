import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {replayTown,townFeed} from '../../src/town.ts';
import {relationshipEpisodes} from '../../src/town-lifecycle.ts';
import {residentCast,CAST_VERSION,CAST_ART_VERSION,CAST_ART_BATCH_12,CAST_ART_REVISED,CAST_ART_VERSIONS,castAppearance,castArtKeys,castArtFiles} from '../../src/town-cast.ts';
const expectedVersion=[...CAST_ART_VERSIONS].reverse().find(v=>castArtFiles(v).every(file=>existsSync(new URL('../../art/characters/production/'+file,import.meta.url))))??CAST_ART_VERSION;
const illustrated=castArtKeys(expectedVersion).length;
const nav=(page,name)=>page.getByRole('navigation',{name:'Town navigation'}).getByRole('link',{name,exact:true});
test('curated identity preview is consistent across map, directory, inspector and replay',async({page},testInfo)=>{
 await page.goto('./#town/research');
 await page.getByRole('button',{name:'Start Coherent Residents preview'}).click();
 await expect(page.locator('[data-town-model]')).toHaveText('frt-town-curated-v1');
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export replay'}).click()]);
 const record=JSON.parse(await readFile(await download.path(),'utf8'));
 expect(record.castVersion).toBe(CAST_VERSION);expect(record.artVersion).toBe(expectedVersion);
 await nav(page,'Town').click();
 await expect(page.locator('[data-town-agent]')).toHaveCount(32);
 await expect(page.locator('[data-town-agent][data-art-pending="true"]')).toHaveCount(32-illustrated);
 await expect(page.locator('[data-town-agent][data-art-pending="false"]')).toHaveCount(illustrated);
 for(const profile of residentCast){
   const actor=page.locator('[data-town-agent="'+profile.id+'"]');
   await expect(actor).toHaveAttribute('aria-label',profile.name);
   await expect(actor).toHaveAttribute('data-cast-design',castAppearance(profile.id,expectedVersion)??profile.key);
 }
 await expect.poll(()=>page.locator('.town-art-face').evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0))).toBe(true);
 await page.getByLabel('Find a resident').selectOption('0');
 await expect(page.locator('[data-town-name]')).toHaveText('Rina, 27');
 await expect(page.locator('[data-town-inspect]')).toContainText('Community planner');
 const mapPortraits=await page.locator('[data-town-agent] img').evaluateAll(imgs=>imgs.map(i=>i.getAttribute('src')));
 expect(new Set(mapPortraits).size).toBe(32);
 const mapPortrait=mapPortraits[0];
 await expect(page.locator('.town-inspector-portrait')).toHaveAttribute('src',mapPortrait);
 await page.setViewportSize({width:1440,height:900});
 await page.screenshot({path:testInfo.outputPath('reference-review-curated-town-1440.png')});
 await nav(page,'Residents').click();
 await expect(page.locator('[data-town-pick]')).toHaveCount(32);
 for(const profile of residentCast){
  const row=page.locator('[data-town-pick="'+profile.id+'"]');
  await expect(row).toContainText(profile.name);
  await expect(row.locator('img')).toHaveAttribute('src',mapPortraits[profile.id]);
 }
 await page.locator('[data-town-pick="0"]').click();
 await expect(page.locator('.town-inspector-portrait')).toHaveAttribute('src',mapPortrait);
 await page.screenshot({path:testInfo.outputPath('reference-review-curated-cast-1440.png'),fullPage:true});
 for(const width of [320,360,390,412,768,1440]){
  await page.setViewportSize({width,height:900});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
 }
 await page.setViewportSize({width:390,height:900});
 await page.screenshot({path:testInfo.outputPath('reference-review-curated-cast-390.png'),fullPage:true});
 await nav(page,'Research Desk').click();
 await page.getByRole('button',{name:'Start legacy v3 experiment'}).click();
 await expect(page.locator('[data-town-model]')).toHaveText('frt-town-v3');
 await nav(page,'Residents').click();
 await expect(page.locator('[data-town-pick="0"]')).toHaveText('Ada');
});

test('curated imported relationship and journal retain canonical names and art; old art stays pinned',async({page},testInfo)=>{
 const config={seed:73,population:32,policy:'mixed',access:'open',adaptation:true,...(expectedVersion===CAST_ART_VERSION?{}:{castArtVersion:expectedVersion})};
 const record={model:'frt-town-curated-v1',config,tick:42,interventions:[],castVersion:CAST_VERSION,artVersion:expectedVersion};
 const world=replayTown(JSON.stringify(record));
 const event=townFeed(world,'observer').find(e=>e.people.length===2&&e.people[0]!==e.people[1]);
 expect(event).toBeTruthy();
 const [id,other]=event.people;
 await page.goto('./#town/research');
 const load=async(r)=>{
  await page.getByLabel('Import town replay').setInputFiles({name:'cast.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(r))});
  await expect(page.locator('[data-town-status]')).toHaveText('Replayed the imported town.');
 };
 await load(record);
 await nav(page,'Town').click();
 const portraits=await page.locator('[data-town-agent] img').evaluateAll(imgs=>imgs.map(i=>i.getAttribute('src')));
 await page.getByRole('combobox',{name:'Find a resident'}).selectOption('0');
 for(const width of [320,360,390,412,768,1440]){
  await page.setViewportSize({width,height:900});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  if(width===390||width===1440){
   await page.evaluate(()=>window.scrollTo(0,0));
   if(width===1440)await expect(page.locator('.town-art-timeline h3')).toBeInViewport();
   await page.screenshot({path:testInfo.outputPath('reference-review-stage1-town-'+width+'.png')});
  }
 }
 await nav(page,'Relationships').click();
 await page.getByRole('combobox',{name:'Resident',exact:true}).selectOption(String(id));
 const available=await page.getByRole('combobox',{name:'Connection',exact:true}).locator('option').evaluateAll(opts=>opts.map(o=>o.value).filter(Boolean));
 // Public connection selection is based on the game's followed feed, not hidden ties.
 const counterpart=available.includes(String(other))?other:Number(available[0]);
 expect(available.length).toBeGreaterThan(0);
 await page.getByRole('combobox',{name:'Connection',exact:true}).selectOption(String(counterpart));
 const pair=page.locator('.town-pair-portraits figure');
 await expect(pair.nth(0)).toContainText(world.people[id].name);
 await expect(pair.nth(1)).toContainText(world.people[counterpart].name);
 await expect(pair.nth(0).locator('img')).toHaveAttribute('src',portraits[id]);
 await expect(pair.nth(1).locator('img')).toHaveAttribute('src',portraits[counterpart]);
 await page.setViewportSize({width:1440,height:900});
 await page.screenshot({path:testInfo.outputPath('reference-review-curated-relationship-1440.png')});
 await nav(page,'Residents').click();
 await page.locator('[data-town-pick="'+id+'"]').click();
 await page.getByRole('button',{name:'View as resident'}).click();
 await page.getByRole('button',{name:'Journal',exact:true}).click();
 await expect(page.locator('.town-inspector-portrait')).toHaveAttribute('src',portraits[id]);
 const ownEvents=townFeed(world,'resident',id);
 if(ownEvents.length)await expect(page.locator('[data-town-journal]')).toContainText(ownEvents.at(-1).text);
 await page.setViewportSize({width:390,height:900});
 await page.screenshot({path:testInfo.outputPath('reference-review-curated-journal-390.png'),fullPage:true});
 await nav(page,'Research Desk').click();
 if(expectedVersion===CAST_ART_REVISED){
  const revised=page.locator('[data-town-agent="10"] .town-riverside-sprite');
  await expect(revised).toHaveAttribute('style',/-activities-r2[^'"]*\.(?:png|webp)/);
  await load({...record,config:{...config,castArtVersion:CAST_ART_BATCH_12},artVersion:CAST_ART_BATCH_12});
  await nav(page,'Town').click();
  await expect(revised).toHaveAttribute('style',/-activities-/);
  await expect(revised).not.toHaveAttribute('style',/-activities-r2/);
  await expect(revised).toHaveAttribute('data-cast-design','rani');
  await nav(page,'Research Desk').click();
 }
 const {castArtVersion,...oldConfig}=config;
 await load({...record,config:oldConfig,artVersion:CAST_ART_VERSION});
 await nav(page,'Town').click();
 await expect(page.locator('[data-town-agent="8"]')).toHaveAttribute('data-art-pending','true');
 await expect(page.locator('[data-town-agent="9"]')).toHaveAttribute('data-art-pending','true');
});

// Each authored profile must agree with its actual rendered identity, not just Rina.
test('every curated resident inspector matches authored profile and portrait on mobile',async({page,browserName},testInfo)=>{
 test.setTimeout(90_000);
 await page.setViewportSize({width:390,height:900});
 await page.goto('./#town/research');
 await page.getByRole('button',{name:'Start Coherent Residents preview'}).click();
 await nav(page,'Town').click();
 await expect(page.locator('[data-town-agent]')).toHaveCount(32);
 const portraits=await page.locator('[data-town-agent] img').evaluateAll(imgs=>imgs.map(i=>i.getAttribute('src')));
 for(const p of residentCast){
   await page.getByLabel('Find a resident').selectOption(String(p.id));
   await expect(page.locator('[data-town-name]')).toHaveText(p.name+', '+p.age);
   const profile=page.locator('.town-authored-profile');
   await expect(profile).toContainText(p.occupation+' · '+p.pronouns);
   await expect(profile).toContainText(p.education);
   await expect(profile).toContainText(p.goal);
   if(castAppearance(p.id,expectedVersion)){
    await expect(profile).not.toContainText('Illustration pending');
    const art=page.locator('.town-activity-art');
    await expect(art).toBeVisible();
    const sprite=page.locator('[data-town-agent="'+p.id+'"] .town-riverside-sprite');
    const atlas=await sprite.evaluate((el,kind)=>{
      const value=el.style.getPropertyValue(kind==='idle'?'--atlas':'--activities');
      return new URL(value.slice(5,-2),document.baseURI).href;
    },await art.getAttribute('data-task'));
    await expect(art).toHaveCSS('background-image','url("'+atlas+'")');
   }else await expect(profile).toContainText('Illustration pending · identity token');
   await expect(page.locator('.town-inspector-portrait')).toHaveAttribute('src',portraits[p.id]);
   if([6,13,25,28].includes(p.id)){
    await page.locator('.town-inspector').screenshot({path:testInfo.outputPath('reference-review-inspector-'+p.key+'-390.png')});
   }
 }
 await page.getByLabel('Find a resident').selectOption('0');
 await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
 const mapCast=page.locator('.town-cast');
 await expect(mapCast).toHaveAttribute('inert','');
 await expect(page.getByText('Zoom in to tap residents on the map.')).toBeVisible();
 const zoom=page.getByRole('button',{name:'Zoom map'});
 const picker=page.getByRole('combobox',{name:'Find a resident'});
 await zoom.focus();
 await page.keyboard.press('Tab');
 await expect(picker).toBeFocused();
 await expect(picker).toHaveCSS('outline-style','solid');
 const undersized=await page.locator('.town-map-panel').evaluate(panel=>
  Array.from(panel.querySelectorAll('button:not(.town-person),select'))
   .filter(el=>{
    const {width,height}=el.getBoundingClientRect();
    return width>0 && height>0 && (width<24 || height<24);
   }).map(el=>el.getAttribute('aria-label')??el.textContent));
 expect(undersized).toEqual([]);
 // Firefox crashes in Axe on this populated scene. The live keyboard and
 // target checks above and the zoom interaction below run in both engines.
 if(browserName==='chromium'){
  const {violations}=await new AxeBuilder({page}).include('.town')
    .withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
  expect(violations.map(violation=>({id:violation.id,targets:violation.nodes.map(node=>node.target)}))).toEqual([]);
 }
 await page.evaluate(()=>window.scrollTo(0,0));
 await page.screenshot({path:testInfo.outputPath('reference-review-curated-town-390.png')});
 await zoom.click();
 await expect(mapCast).not.toHaveAttribute('inert','');
 await expect(page.getByRole('group',{name:'Town residents'})).toBeVisible();
 await mapCast.getByRole('button',{name:'Rina',exact:true}).click();
 await expect(page.locator('[data-town-name]')).toHaveText('Rina, 27');
 await page.getByRole('button',{name:'Fit map'}).click();
 await expect(mapCast).toHaveAttribute('inert','');
});

test('the whole cast retains its identities in relationship, journal and event views',async({page})=>{
 test.setTimeout(120_000);
 const config={seed:73,population:32,policy:'mixed',access:'open',adaptation:true,castArtVersion:expectedVersion};
 const record={model:'frt-town-curated-v1',config,tick:90,interventions:[],castVersion:CAST_VERSION,artVersion:expectedVersion};
 const world=replayTown(JSON.stringify(record));
 await page.setViewportSize({width:390,height:900});
 await page.goto('./#town/research');
 await page.getByLabel('Import town replay').setInputFiles({
  name:'whole-cast.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(record)),
 });
 await expect(page.locator('[data-town-status]')).toHaveText('Replayed the imported town.');
 const portraits=await page.locator('[data-town-agent] img').evaluateAll(imgs=>imgs.map(i=>i.getAttribute('src')));
 await nav(page,'Relationships').click();
 const resident=page.getByRole('combobox',{name:'Resident',exact:true});
 const connection=page.getByRole('combobox',{name:'Connection',exact:true});
 const pair=page.locator('.town-pair-portraits figure');
 for(const p of residentCast){
  await expect(resident.locator('option[value="'+p.id+'"]')).toHaveText(p.name);
  await resident.selectOption(String(p.id));
  const related=await connection.locator('option').evaluateAll(options=>options.map(o=>Number(o.value)));
  if(!related.length){
   await expect(connection).toBeDisabled();
   await expect(pair).toHaveCount(0);
   continue;
  }
  const history=relationshipEpisodes(world,p.id).find(entry=>related.includes(entry.other));
  const other=history?.other??related[0];
  await connection.selectOption(String(other));
  await expect(pair.nth(0).locator('[data-town-pair-name]')).toHaveText(p.name);
  await expect(pair.nth(1).locator('[data-town-pair-name]')).toHaveText(residentCast[other].name);
  await expect(pair.nth(0).locator('[data-town-pair-role]')).toHaveText('Resident');
  await expect(pair.nth(1).locator('[data-town-pair-role]')).toHaveText('Resident');
  await expect(pair.nth(0).locator('img')).toHaveAttribute('src',portraits[p.id]);
  await expect(pair.nth(1).locator('img')).toHaveAttribute('src',portraits[other]);
  await expect(page.locator('.town-episode-list li')).toHaveCount(history?.episodes.length??0);
 }
 await nav(page,'Events').click();
 const publicEvents=townFeed(world,'observer');
 expect(await page.locator('[data-town-event-log] li p').allTextContents()).toEqual(publicEvents.map(e=>e.text).reverse());
 await nav(page,'Town').click();
 await expect(page.locator('[data-town-art-timeline] li p')).toHaveText(publicEvents.slice(-5).map(e=>e.text));
 for(const p of residentCast){
  await nav(page,'Residents').click();
  await page.locator('[data-town-pick="'+p.id+'"]').click();
  await page.getByRole('button',{name:'View as resident'}).click();
  await page.getByRole('button',{name:'Journal',exact:true}).click();
  await expect(page.locator('[data-town-name]')).toHaveText(p.name+', '+p.age);
  await expect(page.locator('.town-inspector-portrait')).toHaveAttribute('src',portraits[p.id]);
  const journal=townFeed(world,'resident',p.id);
  expect(await page.locator('[data-town-journal] li p').allTextContents()).toEqual(journal.map(e=>e.text).reverse());
  await page.getByRole('button',{name:'Back to town view'}).click();
  await expect(page.locator('[data-town-journal]')).toBeEmpty();
 }
});
