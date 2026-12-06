import AxeBuilder from '@axe-core/playwright';
import {expect,test} from '@playwright/test';

test('predict, inspect worlds, share evidence and replay the first lesson', async({page})=>{
  await page.goto('./');
  await expect(page.getByRole('heading',{name:/Can both people like each other/})).toBeVisible();
  await expect(page.getByRole('status')).toHaveCount(0);
  await expect(page.getByText('2 of 4 possible')).toBeVisible();
  await page.getByRole('button',{name:'Jules',exact:true}).click();
  await expect(page.getByText('Worlds consistent with Jules’s information.')).toBeVisible();
  await page.getByLabel('Yes, they can both be unsure').check();
  await page.getByRole('button',{name:'Test my prediction'}).click();
  await expect(page.getByRole('status')).toContainText('matches the model');
  await page.getByRole('button',{name:'Share feelings'}).click();
  await expect(page.getByText('1 of 4 possible')).toBeVisible();
  await page.getByRole('button',{name:'Forget'}).click();
  await expect(page.getByText('4 of 4 possible')).toBeVisible();
  await page.getByRole('button',{name:'Previous step'}).click();
  await expect(page.getByText('1 of 4 possible')).toBeVisible();
  await page.getByRole('button',{name:'Replay history'}).click();
  await expect(page.getByText('4 of 4 possible')).toBeVisible();
  await page.getByRole('button',{name:'Formal',exact:true}).click();
  await expect(page.getByRole('link',{name:'Open the Lean source'})).toHaveAttribute('href',/7b9c051aa292669bb703bc940b2569d579ed6b81/);
  await page.getByRole('button',{name:'Reset lesson'}).click();
  await expect(page.getByRole('button',{name:'Test my prediction'})).toBeDisabled();
});

test('message and mechanism lessons, anchor, export and replay', async({page})=>{
  await page.goto('./#learn/same-signal');
  await page.getByLabel('The feeling cannot be identified').check();
  await page.getByRole('button',{name:'Test my prediction'}).click();
  await expect(page.getByText('impossible',{exact:true})).toBeVisible();

  await page.goto('./#learn/mechanisms');
  await page.getByRole('button',{name:'Try a new activity'}).click();
  await expect(page.getByText('Step 1 / 1')).toBeVisible();
  await page.getByLabel('Reveal toy states').check();
  await expect(page.getByText('Toy state: Positive').first()).toBeVisible();
  await page.getByLabel('Direct state anchor').check();
  await expect(page.getByText(/anchor [01]/).first()).toBeVisible();
  await page.getByText('Interaction log',{exact:true}).click();
  const pending=page.waitForEvent('download');
  await page.getByRole('button',{name:'Export replay'}).click();
  await expect(await pending).toBeTruthy();
  await page.getByText('Replay an export',{exact:true}).click();
  await page.getByLabel('Mechanism replay JSON').fill(JSON.stringify({config:{version:1,seed:31,flip:1,anchor:true,policy:'feedback'},choices:[true,false]}));
  await page.getByRole('button',{name:'Load mechanism replay'}).click();
  await expect(page.getByText('Step 2 / 2')).toBeVisible();
});

test('laboratory, sandbox and theory have working controls', async({page})=>{
  await page.goto('./#laboratory');
  await page.getByRole('button',{name:'Run seeded batch'}).click();
  await expect(page.getByText(/batch:/).first()).toBeVisible();
  await page.getByRole('button',{name:'Sweep flip weights'}).click();
  await expect(page.getByRole('columnheader',{name:'Flip weight'})).toBeVisible();
  await page.getByRole('link',{name:'Sandbox',exact:true}).click();
  await page.getByRole('button',{name:'Add agent'}).click();
  await expect(page.getByRole('group',{name:'Inspect an agent'}).getByRole('button',{name:'Inez'})).toBeVisible();
  await page.getByRole('button',{name:'Autonomous round'}).click();
  await expect(page.getByText(/History · step/)).toBeVisible();
  await page.getByLabel('Inspect this agent’s private record').check();
  await expect(page.getByText('Prefers:',{exact:true})).toBeVisible();
  await page.getByRole('link',{name:'Theory',exact:true}).click();
  await page.getByRole('group',{name:'Concept atlas'}).getByRole('button',{name:'Adaptive policies'}).click();
  await expect(page.getByRole('heading',{name:'Adaptive policies'})).toBeVisible();
  await page.getByRole('button',{name:'No',exact:true}).click();
  await expect(page.getByRole('status')).toContainText('Correct');
});

test('preference and order labs use computed outcomes', async({page})=>{
  await page.goto('./#learn/order');
  await page.getByRole('button',{name:'Set on'}).click();
  await page.getByRole('button',{name:'Toggle'}).click();
  await expect(page.getByRole('heading',{name:'Off',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Try reverse order'}).click();
  await expect(page.getByRole('heading',{name:'On',exact:true})).toBeVisible();
  await page.goto('./#learn/preferences');
  await page.getByRole('button',{name:'Change menu'}).click();
  await page.getByRole('button',{name:'Switch available option'}).click();
  await expect(page.getByRole('heading',{name:'A ranks above B'})).toBeVisible();
  await expect(page.getByText(/Observed choice: B/)).toBeVisible();
});

test('keyboard, mobile layout and accessibility', async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('./');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link',{name:'Skip to content'})).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const report=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
  expect(report.violations).toEqual([]);
});
