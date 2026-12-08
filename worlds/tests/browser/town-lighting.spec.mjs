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
});
