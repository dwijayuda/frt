import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {replayTown,townFeed} from '../../src/town.ts';
import {residentCast,CAST_VERSION,CAST_ART_VERSION,CAST_ART_BATCH_01,CAST_ART_BATCH_02,CAST_ART_VERSIONS,castAppearance,castArtKeys} from '../../src/town-cast.ts';
const expectedVersion=[...CAST_ART_VERSIONS].reverse().find(v=>castArtKeys(v).every(key=>['walk','activities','portrait'].every(kind=>existsSync(new URL('../../art/characters/production/'+key+'-'+kind+'.png',import.meta.url)))))??CAST_ART_VERSION;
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
 const {castArtVersion,...oldConfig}=config;
 await load({...record,config:oldConfig,artVersion:CAST_ART_VERSION});
 await nav(page,'Town').click();
 await expect(page.locator('[data-town-agent="8"]')).toHaveAttribute('data-art-pending','true');
 await expect(page.locator('[data-town-agent="9"]')).toHaveAttribute('data-art-pending','true');
});

// Each authored profile must agree with its actual rendered identity, not just Rina.
test('every curated resident inspector matches authored profile and portrait on mobile',async({page},testInfo)=>{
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
   await expect(profile).toContainText(castAppearance(p.id,expectedVersion)?'Illustrated identity':'Illustration pending · identity token');
   await expect(page.locator('.town-inspector-portrait')).toHaveAttribute('src',portraits[p.id]);
 }
 await page.getByLabel('Find a resident').selectOption('0');
 await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
 await page.screenshot({path:testInfo.outputPath('reference-review-curated-town-390.png'),fullPage:true});
});
