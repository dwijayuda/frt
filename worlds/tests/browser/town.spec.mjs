import {expect,test} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFile} from 'node:fs/promises';

test('town starts independently, can pause and follow a resident, and preserves tutorial access', async ({page}) => {
  await page.goto('./');
  await expect(page.getByRole('heading',{name:'Living Town'})).toBeVisible();
  await expect(page.locator('[data-town-agent]')).toHaveCount(32);
  await expect(page.getByLabel('Map style')).toHaveValue('riverside');
  const clock = page.locator('[data-town-clock]');
  const time = await clock.textContent();
  await expect(clock).not.toHaveText(time);
  await page.getByRole('button',{name:'Pause',exact:true}).click();
  const paused = await clock.textContent();
  await page.waitForTimeout(1600);
  await expect(clock).toHaveText(paused);
  await page.getByRole('combobox',{name:'Find a resident'}).selectOption('0');
  await expect(page.getByRole('heading',{name:/^Ada,/})).toBeVisible();
  await page.getByRole('button',{name:'Follow resident'}).press('Enter');
  await expect(page.getByRole('button',{name:'Stop following'})).toHaveAttribute('aria-pressed','true');
  await expect(page.getByText('Synthetic private state',{exact:true})).toHaveCount(0);
  await page.getByRole('link',{name:'Research Desk',exact:true}).click();
  await page.getByRole('link',{name:'Guided tutorial'}).click();
  await expect(page.getByRole('heading',{name:'Nobody starts with a partner.'})).toBeVisible();
});

test('researcher mode records a replay, forks without changing the reference and compares seeds', async ({page}) => {
  await page.goto('./#town');
  await page.getByRole('combobox',{name:'Find a resident'}).selectOption('0');
  await page.getByRole('link',{name:'Research Desk',exact:true}).click();
  await page.getByRole('checkbox',{name:'Show synthetic private state'}).check();
  await expect(page.getByText('Synthetic private state',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Fork current town'}).click();
  await page.getByRole('button',{name:'Raise actual trait by one unit'}).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button',{name:'Export replay'}).click();
  const path = await (await download).path();
  await page.getByRole('button',{name:'Switch branch'}).click();
  await expect(page.getByRole('status').filter({hasText:'Switched branches.'})).toBeVisible();
  await page.getByLabel('Import town replay').setInputFiles(path);
  await expect(page.getByRole('status').filter({hasText:'Replayed the imported town.'})).toBeVisible();
  await page.getByLabel('Rival policy').selectOption('upward');
  await page.getByRole('button',{name:'Run eight paired seeds'}).click();
  await expect(page.locator('[data-town-results] tbody tr')).toHaveCount(8);
  await expect(page.getByRole('link',{name:'Download experiment inputs and results'})).toBeVisible();
});

test('the map fits mobile and desktop widths with keyboard and reduced motion support', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('./');
  await page.getByRole('button',{name:'Pause',exact:true}).click();
  for (const width of [320,390,768,1440]) {
    await page.setViewportSize({width,height:900});
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  const ada = page.getByRole('button',{name:'Ada',exact:true});
  await ada.focus();
  await ada.press('Enter');
  await expect(ada).toBeFocused();
  await expect(ada).toHaveCSS('transition-duration','0s');
  const check = await new AxeBuilder({page}).analyze();
  expect(check.violations).toEqual([]);
});

test('the field guide teaches one-step play and leads to the research desk', async ({page}) => {
  await page.goto('./');
  await page.getByRole('button',{name:'Find a resident',exact:true}).click();
  const picker = page.getByRole('combobox',{name:'Find a resident'});
  await expect(picker).toBeFocused();
  await picker.selectOption('0');
  const clock = page.locator('[data-town-clock]');
  const before = await clock.textContent();
  await page.getByRole('button',{name:'Advance one moment'}).click();
  await expect(clock).not.toHaveText(before);
  await expect(page.getByRole('button',{name:'Play',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Keep watching'}).click();
  await expect(page.getByRole('button',{name:'Pause',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Open research desk'}).click();
  await expect(page.getByText('Contextual measures',{exact:true})).toBeVisible();
});

test('a renewed relationship retains its earlier episode in the public resident view', async ({page}) => {
  await page.goto('./#town');
  await page.getByRole('link',{name:'Research Desk',exact:true}).click();
  const record = {model:'frt-town-v3', config:{seed:74, population:32, policy:'mixed', access:'open',
    adaptation:true}, tick:171, interventions:[]};
  await page.getByLabel('Import town replay').setInputFiles({
    name:'renewed.json', mimeType:'application/json', buffer:Buffer.from(JSON.stringify(record)),
  });
  await expect(page.getByRole('status').filter({hasText:'Replayed the imported town.'})).toBeVisible();
  await page.getByRole('link',{name:'Town',exact:true}).click();
  await page.getByRole('combobox',{name:'Find a resident'}).selectOption('4');
  const details = page.locator('[data-town-inspect]');
  await expect(details).toContainText('Together with Lea');
  await expect(details).toContainText('Past relationships: Lea');
  await expect(details).not.toContainText('Synthetic private state');
});

test('restarting an imported town keeps its historical simulator version', async ({page}) => {
  await page.goto('./#town');
  await page.getByRole('link',{name:'Research Desk',exact:true}).click();
  const record = {model:'frt-town-v2', config:{seed:74, population:2, policy:'mixed', access:'open',
    adaptation:true}, tick:100, interventions:[]};
  await page.getByLabel('Import town replay').setInputFiles({
    name:'historic.json', mimeType:'application/json', buffer:Buffer.from(JSON.stringify(record)),
  });
  await expect(page.getByRole('status').filter({hasText:'Replayed the imported town.'})).toBeVisible();
  await page.getByRole('button',{name:'Restart',exact:true}).click();
  await expect(page.getByRole('status').filter({hasText:'Replaying from the same seed.'})).toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent('download'), page.getByRole('button',{name:'Export replay'}).click(),
  ]);
  const restarted = JSON.parse(await readFile(await download.path(), 'utf8'));
  expect(restarted.model).toBe(record.model);
  expect(restarted.config).toEqual(record.config);
  expect(restarted.tick).toBeLessThan(record.tick);
});

test('the resident perspective shows own observed impressions and leaves researcher data out', async ({page}) => {
  await page.setViewportSize({width:390, height:900});
  await page.goto('./#town');
  await page.getByRole('link',{name:'Research Desk',exact:true}).click();
  const record = {model:'frt-town-v3', config:{seed:74, population:32, policy:'mixed', access:'open',
    adaptation:true}, tick:34, interventions:[]};
  await page.getByLabel('Import town replay').setInputFiles({
    name:'observation.json', mimeType:'application/json', buffer:Buffer.from(JSON.stringify(record)),
  });
  await expect(page.getByRole('status').filter({hasText:'Replayed the imported town.'})).toBeVisible();
  await page.getByRole('combobox',{name:'Research resident'}).selectOption('12');
  await page.getByRole('button',{name:'Follow resident'}).click();
  await expect(page.locator('[data-town-feed] li')).toHaveCount(5);
  await page.getByRole('checkbox',{name:'Show synthetic private state'}).check();
  await expect(page.getByText('Synthetic private state',{exact:true})).toBeVisible();
  const perspective = page.getByRole('button',{name:'View as resident'});
  await perspective.press('Enter');
  await expect(page.getByRole('heading',{name:'Last seen impressions'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Known events'})).toBeVisible();
  await expect(page.getByRole('region',{name:'Riverside District'})).toBeHidden();
  await expect(page.getByRole('heading',{name:'Research Desk',exact:true})).toBeHidden();
  await expect(page.getByText('Synthetic private state',{exact:true})).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);
  await page.getByRole('button',{name:'Back to town view'}).press('Enter');
  await expect(page.getByRole('region',{name:'Riverside District'})).toBeVisible();
  await expect(page.locator('[data-town-feed] li')).toHaveCount(5);
});
