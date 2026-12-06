import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('tutorial starts in a social group, changes contexts and carries Ren into the story',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('./#social');await expect(page.getByRole('heading',{name:'Nobody starts with a partner.'})).toBeVisible();
 await page.getByRole('button',{name:'University',exact:true}).click();
 await expect(page.getByRole('button',{name:/Say hello to Sol/})).toHaveCount(0);
 await page.getByRole('button',{name:/Say hello to Ren/}).click();
 await expect(page.getByRole('status',{name:'Latest events'})).toContainText('Ren');
 await page.getByRole('button',{name:'Workplace',exact:true}).click();
 await page.getByRole('button',{name:/Say hello to Jo/}).click();
 await page.getByRole('button',{name:'Online App',exact:true}).click();
 await expect(page.getByRole('button',{name:/Request introduction to Jo/})).toHaveCount(0);
 await page.getByRole('button',{name:/Request introduction to Ika/}).click();
 await expect(page.getByRole('button',{name:/Get to know Jo/})).toHaveCount(0);
 await page.getByRole('button',{name:/Get to know Ren/}).click();
 await expect(page.getByRole('heading',{name:'A Saturday in the neighborhood'})).toBeVisible();
 await expect(page.getByRole('button',{name:/Meet Ren now/})).toBeVisible();
 await page.getByRole('button',{name:/Meet Ren now/}).click();
 await expect(page.getByText('You met, and both chose to exchange information.')).toBeVisible();
 expect(errors).toEqual([]);
});
test('social opening reflows, is keyboard operable, and permits independent ending',async({page})=>{
 await page.goto('./#social');
 for(const width of [320,375,768,1440]){await page.setViewportSize({width,height:850});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 const report=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
 expect(report.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([]);
 for(let i=0;i<3;i++){const b=page.getByRole('button',{name:/Watch the group/});await b.focus();await page.keyboard.press('Enter');}
 await page.getByRole('button',{name:/Continue my own life/}).click();await expect(page.getByRole('heading',{name:'A life of your own.'})).toBeVisible();
});

test('characters are actionable directly on the board',async({page})=>{
 await page.goto('./#social');
 await page.getByRole('button',{name:'Introduce yourself to Ren on the board'}).click();
 await expect(page.getByRole('status',{name:'Latest events'})).toContainText('Mira met Ren');
 await expect(page.getByText('Round 1 / 3',{exact:true})).toBeVisible();
});
