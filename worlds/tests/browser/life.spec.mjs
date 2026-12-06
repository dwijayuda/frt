import {test,expect} from '@playwright/test';
test('Living World: effort, observation, formation, maintenance and exit',async({page})=>{
 await page.goto('./#living');
 await expect(page.getByRole('heading',{name:'Relationships take effort.'})).toBeVisible();
 await expect(page.getByText('Private qualities, motives and evaluations are hidden in Observer view.')).toBeVisible();
 await page.getByRole('button',{name:'Agent',exact:true}).click();
 await page.getByRole('button',{name:'Meet · 1 time, 1 energy',exact:true}).click();
 await expect(page.getByText('1 completed meetings.',{exact:false})).toBeVisible();
 await page.getByRole('button',{name:'Offer relationship · 1 time, 1 energy',exact:true}).click();
 await expect(page.getByText('In relationship',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Offer shared support · 1 time, 2 energy, 1 money',exact:true}).click();
 await expect(page.getByText('Pair investment: 1 · Support received: 0.',{exact:false})).toBeVisible();
 await page.getByRole('button',{name:'End relationship',exact:true}).click();
 await expect(page.getByText('Post-relationship',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Rewind',exact:true}).click();
 await expect(page.getByText('In relationship',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Researcher',exact:true}).click();
 await expect(page.getByRole('button',{name:'Apply researcher intervention'})).toBeVisible();
 await page.getByRole('button',{name:'Observer',exact:true}).click();
 await expect(page.getByRole('button',{name:'Apply researcher intervention'})).toHaveCount(0);
 await page.setViewportSize({width:375,height:812});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('Living World directed states follow the selected perspective',async({page})=>{
 await page.goto('./#living');
 await page.getByRole('button',{name:'Agent',exact:true}).click();
 await page.getByRole('button',{name:'Meet · 1 time, 1 energy',exact:true}).click();
 await expect(page.getByRole('heading',{name:/own directed experience/})).toBeVisible();
 await page.getByRole('button',{name:'Researcher',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Directed experience comparison'})).toBeVisible();
 await page.getByRole('button',{name:'Observer',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Directed experience comparison'})).toHaveCount(0);
 await expect(page.getByRole('heading',{name:/own directed experience/})).toHaveCount(0);
});

test('Living World preserves an alternative future and compares histories',async({page})=>{
 await page.goto('./#living');
 await page.getByRole('button',{name:'Agent',exact:true}).click();
 await page.getByRole('button',{name:'Meet · 1 time, 1 energy',exact:true}).click();
 await page.getByRole('button',{name:'Offer relationship · 1 time, 1 energy',exact:true}).click();
 await expect(page.getByText('In relationship',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Rewind',exact:true}).click();
 await page.getByRole('button',{name:'Work · 2 time, 2 energy',exact:true}).click();
 await expect(page.getByLabel('Active history')).toHaveValue('2');
 await expect(page.getByText('Pre-relationship',{exact:true})).toBeVisible();
 await page.getByLabel('Active history').selectOption('1');
 await expect(page.getByText('In relationship',{exact:true})).toBeVisible();
});

test('Researcher can inspect and change the effort policy; observer cannot see ranks',async({page})=>{
 await page.goto('./#living');
 await page.getByRole('button',{name:'Researcher',exact:true}).click();
 await expect(page.getByRole('heading',{name:/Effort trade-offs/})).toBeVisible();
 await page.getByLabel('Decision policy').selectOption('tradeoff');
 await expect(page.getByLabel('Decision policy')).toHaveValue('tradeoff');
 await page.getByRole('button',{name:'Autonomous turn',exact:true}).click();
 await page.getByRole('button',{name:'Observer',exact:true}).click();
 await expect(page.getByRole('heading',{name:/Effort trade-offs/})).toHaveCount(0);
});

test('Living World: mutual discussion and repair are actual state transitions',async({page})=>{
 await page.goto('./#living');
 await page.getByRole('button',{name:'Agent',exact:true}).click();
 await page.getByRole('button',{name:'Meet · 1 time, 1 energy',exact:true}).click();
 await page.getByRole('button',{name:'Offer relationship · 1 time, 1 energy',exact:true}).click();
 await page.getByRole('button',{name:'Discuss life priorities · 1/1',exact:true}).click();
 await expect(page.getByText('1 goal disagreements', {exact:false})).toBeVisible();
 await page.getByRole('button',{name:'Offer repair · 1/1',exact:true}).click();
 await expect(page.getByText('1 repairs.', {exact:false})).toBeVisible();
});

test('controlled policy comparison does not advance active history',async({page})=>{
 await page.goto('./#living');
 await page.getByRole('button',{name:'Researcher',exact:true}).click();
 await page.getByLabel('Autonomous event horizon').selectOption('5');
 await page.getByRole('button',{name:'Compare policies',exact:true}).click();
 await expect(page.getByRole('region',{name:'Policy experiment results'})).toBeVisible();
 await expect(page.getByText('Day 1 · Event 0',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Autonomous turn',exact:true}).click();
 await expect(page.getByRole('region',{name:'Policy experiment results'})).toHaveCount(0);
});

test('rotating environment changes available meetings and is reversible',async({page})=>{
 await page.goto('./#living');
 await page.getByRole('button',{name:'Researcher',exact:true}).click();
 await page.getByLabel('Meeting environment').selectOption('rotating');
 await expect(page.getByRole('button',{name:'Meet · 1 time, 1 energy',exact:true})).toBeDisabled();
 await page.getByRole('button',{name:'Next day',exact:true}).click();
 await expect(page.getByRole('button',{name:'Meet · 1 time, 1 energy',exact:true})).toBeEnabled();
 await page.getByRole('button',{name:'Rewind',exact:true}).click();
 await expect(page.getByRole('button',{name:'Meet · 1 time, 1 energy',exact:true})).toBeDisabled();
});

test('Living World researcher file import and public export are scoped',async({page})=>{
 await page.goto('./#living');
 await expect(page.getByRole('button',{name:'Save public history'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Save reproducible experiment'})).toHaveCount(0);
 await page.getByRole('button',{name:'Researcher',exact:true}).click();
 await page.getByLabel('Replay experiment file').setInputFiles({name:'experiment.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'frt-life',version:1,inputs:[{kind:'day'}]}))});
 await expect(page.getByText('Day 2 · Event 1',{exact:true})).toBeVisible();
 const downloaded=page.waitForEvent('download');
 await page.getByRole('button',{name:'Save reproducible experiment'}).click();
 expect((await downloaded).suggestedFilename()).toBe('frt-life-experiment.json');
 await page.getByRole('button',{name:'Run 10 events',exact:true}).click();
 await expect(page.getByText(/Day \d+ · Event 11/)).toBeVisible();
});

test('Living World responsive navigation in all three perspectives',async({page})=>{
 await page.goto('./#living');
 for(const mode of ['Observer','Agent','Researcher']){
   await page.getByRole('button',{name:mode,exact:true}).click();
   for(const width of [320,375,768,1024,1440]){
     await page.setViewportSize({width,height:850});
     const overflow=await page.evaluate(()=>({pageWidth:document.documentElement.scrollWidth,viewport:innerWidth,offenders:[...document.querySelectorAll('main *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1&&!e.closest('.table-scroll')&&!e.closest('.worldboard')).slice(0,10).map(e=>e.tagName+'.'+e.className)}));
     expect(overflow.pageWidth,mode+' at '+width+': '+JSON.stringify(overflow)).toBeLessThanOrEqual(overflow.viewport);
     await expect(page.getByRole('button',{name:'Autonomous turn',exact:true})).toBeVisible();
   }
 }
});
