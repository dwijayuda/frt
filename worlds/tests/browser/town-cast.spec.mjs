import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {residentCast,CAST_VERSION,CAST_ART_VERSION} from '../../src/town-cast.ts';
const nav=(page,name)=>page.getByRole('navigation',{name:'Town navigation'}).getByRole('link',{name,exact:true});
test('curated identity preview is consistent across map, directory, inspector and replay',async({page},testInfo)=>{
 await page.goto('./#town/research');
 await page.getByRole('button',{name:'Start Coherent Residents preview'}).click();
 await expect(page.locator('[data-town-model]')).toHaveText('frt-town-curated-v1');
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export replay'}).click()]);
 const record=JSON.parse(await readFile(await download.path(),'utf8'));
 expect(record.castVersion).toBe(CAST_VERSION);expect(record.artVersion).toBe(CAST_ART_VERSION);
 await nav(page,'Town').click();
 await expect(page.locator('[data-town-agent]')).toHaveCount(32);
 await expect(page.locator('[data-town-agent][data-art-pending="true"]')).toHaveCount(24);
 await expect(page.locator('[data-town-agent][data-art-pending="false"]')).toHaveCount(8);
 for(const profile of residentCast){
   const actor=page.locator('[data-town-agent="'+profile.id+'"]');
   await expect(actor).toHaveAttribute('aria-label',profile.name);
   await expect(actor).toHaveAttribute('data-cast-design',profile.appearance??profile.key);
 }
 await expect.poll(()=>page.locator('.town-art-face').evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0))).toBe(true);
 await page.getByLabel('Find a resident').selectOption('0');
 await expect(page.locator('[data-town-name]')).toHaveText('Rina, 27');
 await expect(page.locator('[data-town-inspect]')).toContainText('Community planner');
 const mapPortrait=await page.locator('[data-town-agent="0"] img').getAttribute('src');
 await expect(page.locator('.town-inspector-portrait')).toHaveAttribute('src',mapPortrait);
 await page.setViewportSize({width:1440,height:900});
 await page.screenshot({path:testInfo.outputPath('reference-review-curated-town-1440.png')});
 await nav(page,'Residents').click();
 await expect(page.locator('[data-town-pick]')).toHaveCount(32);
 for(const profile of residentCast){
  const row=page.locator('[data-town-pick="'+profile.id+'"]');
  await expect(row).toContainText(profile.name);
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
