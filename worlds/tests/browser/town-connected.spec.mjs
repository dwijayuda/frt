import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {createTown,advanceTown,townRecord,defaults,CONNECTED_MODEL} from '../../src/town.ts';
import {CAST_ART_REVISED,residentCast} from '../../src/town-cast.ts';
import {residentDistrict,publicLocation} from '../../src/town-geography.ts';
const nav=(page,name)=>page.getByRole('navigation',{name:'Town navigation'}).getByRole('link',{name,exact:true});
test('connected district cameras show the same world without changing its replay',async({page},testInfo)=>{
 let w=createTown({...defaults,castArtVersion:CAST_ART_REVISED},CONNECTED_MODEL);
 for(let i=0;i<42;i++)w=advanceTown(w);
 const record=JSON.parse(townRecord(w));
 await page.goto('./#town/research');
 await page.getByLabel('Import town replay').setInputFiles({name:'connected.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(record))});
 await expect(page.locator('[data-town-status]')).toHaveText('Replayed the imported town.');
 await nav(page,'Town').click();
 const visible=async(d)=>{
  await page.getByLabel('Map style').selectOption(d);
  await expect(page.locator('[data-town-agent]')).toHaveCount(32);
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
   const id=w.people.find(p=>residentDistrict(w.geography,p.id)===d)?.id;
   expect(id).not.toBeUndefined();
   await page.getByLabel('Find a resident').selectOption(String(id));
   await expect(page.locator('[data-town-inspect]')).toContainText(publicLocation(w.geography,id));
   await page.screenshot({path:testInfo.outputPath('reference-review-connected-'+d+'-'+width+'.png')});
  }
 }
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
  id=w.people.find(p=>!residentDistrict(w.geography,p.id)&&residentDistrict(next.geography,p.id))?.id;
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
 await page.getByRole('button',{name:'Follow resident',exact:true}).click();
 await page.getByRole('button',{name:'Next moment',exact:true}).click();
 await expect(page.getByLabel('Map style')).toHaveValue(destination);
 await expect(page.locator('[data-town-inspect]')).toContainText(publicLocation(next.geography,id));
 await page.screenshot({path:testInfo.outputPath('reference-review-connected-follow-arrival.png')});
 await nav(page,'Research Desk').click();
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export replay'}).click()]);
 expect(JSON.parse(await readFile(await download.path(),'utf8'))).toEqual(JSON.parse(townRecord(next)));
});
