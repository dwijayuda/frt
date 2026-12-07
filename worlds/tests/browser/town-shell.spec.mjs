import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {replayTown, townFeed} from '../../src/town.ts';

const link = (page, name) => page.getByRole('navigation', {name:'Town navigation'}).getByRole('link', {name, exact:true});

test('one illustrated town navigation keeps the live session across destinations and browser history',async({page})=>{
  await page.goto('./#town');
  await page.getByRole('button',{name:'Pause',exact:true}).click();
  await expect(page.getByLabel('Map style')).toHaveValue('riverside');
  await expect(page.getByRole('heading',{name:'Living Town',exact:true})).toBeVisible();
  const clock = await page.locator('[data-town-clock]').textContent();
  await expect(page.getByRole('navigation',{name:'World navigation'})).toHaveCount(0);
  await link(page,'Residents').click();
  await expect(page.getByRole('heading',{name:'Residents',exact:true})).toBeFocused();
  await expect(link(page,'Residents')).toHaveAttribute('aria-current','page');
  await page.getByRole('list',{name:'Residents'}).getByRole('button',{name:'Ada',exact:true}).click();
  await expect(page.locator('.town-inspector-portrait')).toBeVisible();
  await link(page,'Research Desk').click();
  await expect(page.getByText('Contextual measures',{exact:true})).toBeVisible();
  const save = async () => {
    const [download] = await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export replay'}).click()]);
    return JSON.parse(await readFile(await download.path(),'utf8'));
  };
  const before = await save();
  await link(page,'Events').click();
  await expect(page.getByRole('heading',{name:'Events',exact:true})).toBeFocused();
  await expect(page.locator('[data-town-event-log] li').first()).toBeVisible();
  await page.goBack();
  await expect(link(page,'Research Desk')).toHaveAttribute('aria-current','page');
  expect(await save()).toEqual(before);
  await link(page,'Town').click();
  await expect(page.locator('[data-town-clock]')).toHaveText(clock);
  await expect(page.locator('[data-town-name]')).toContainText('Ada');
  await link(page,'Research Desk').click();
  await page.getByRole('button',{name:'Open venue diagram'}).click();
  await expect(page.locator('.town-face').first()).toBeVisible();
  await page.getByRole('button',{name:'Return to district'}).click();
  for(const width of [320,390,768,1440]){
    await page.setViewportSize({width,height:900});
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  }
  await page.setViewportSize({width:390,height:900});
  const timeline = page.getByRole('list',{name:'Recent public moments'});
  await timeline.focus();
  await expect(timeline).toBeFocused();
  await expect.poll(() => timeline.evaluate(el => el.scrollWidth - el.clientWidth)).toBeGreaterThan(0);
});

test('journal shows addressed events while Relationships and Events show public records', async ({page},testInfo) => {
  const record = {model:'frt-town-v3',config:{seed:74,population:32,policy:'mixed',access:'open',adaptation:true},
    tick:171,interventions:[]};
  const contents = JSON.stringify(record);
  const world = replayTown(contents);
  const resident = world.people.find(p => townFeed(world,'resident',p.id).some(e => e.private));
  const privateNotice = townFeed(world,'resident',resident.id).find(e => e.private);
  await page.goto('./#town/research');
  await expect(link(page,'Research Desk')).toHaveAttribute('aria-current','page');
  await page.getByLabel('Import town replay').setInputFiles({name:'journal.json',mimeType:'application/json',buffer:Buffer.from(contents)});
  await expect(page.getByText('Replayed the imported town.',{exact:true})).toBeVisible();
  await link(page,'Relationships').click();
  await page.getByRole('combobox',{name:'Resident',exact:true}).selectOption('4');
  await page.getByRole('combobox',{name:'Connection',exact:true}).selectOption({label:'Lea'});
  await expect(page.locator('.town-pair-portraits')).toContainText('Lea');
  await expect(page.locator('.town-episode-list')).toContainText('Episode 2');
  await expect(page.locator('[data-town-relationship]')).not.toContainText(privateNotice.text);
  await page.setViewportSize({width:1440,height:900});
  await page.screenshot({path:testInfo.outputPath('reference-review-relationships-1440.png')});
  await link(page,'Residents').click();
  await page.getByRole('list',{name:'Residents'}).getByRole('button',{name:resident.name,exact:true}).click();
  await page.getByRole('button',{name:'View as resident',exact:true}).click();
  await page.getByRole('button',{name:'Journal',exact:true}).click();
  await expect(page.locator('[data-town-journal]')).toContainText(privateNotice.text);
  await page.setViewportSize({width:390,height:900});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
  const portrait = await page.locator('.town-inspector-portrait').boundingBox();
  const journal = await page.getByRole('heading',{name:'Journal',exact:true}).boundingBox();
  expect(portrait.y).toBeLessThan(journal.y);
  await page.evaluate(() => window.scrollTo(0,0));
  await page.screenshot({path:testInfo.outputPath('reference-review-journal-390.png')});
  await link(page,'Events').click();
  await expect(page.locator('[data-town-event-log]')).not.toContainText(privateNotice.text);
  await expect(page.locator('[data-town-journal]')).toBeEmpty();
  await expect(page.locator('.town-own-state')).toHaveCount(0);
});
