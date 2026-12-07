import {test, expect} from '@playwright/test';
import {createTown, advanceTown, townRecord} from '../../src/town.ts';

function travelFixture() {
  let before = createTown();
  for (let index = 0; index < 120; index++) {
    const after = advanceTown(before);
    const id = [0, 4].find(id => {
      const a = before.people[id].venue, b = after.people[id].venue;
      return a < 5 && b < 5 && ((a === 4) !== (b === 4));
    });
    if (id !== undefined) return {before, id};
    before = after;
  }
  throw Error('Expected a featured resident to cross the bridge');
}

async function importedScene(page, town) {
  await page.goto('./#town');
  await page.getByRole('button', {name:'Pause', exact:true}).click();
  await page.getByText('Research desk', {exact:true}).click();
  const record = page.getByLabel('Import town replay');
  await record.setInputFiles({name:'town.json', mimeType:'application/json', buffer:Buffer.from(townRecord(town))});
  await expect(page.getByText('Replayed the imported town.', {exact:true})).toBeVisible();
}

test('a real town step draws a featured resident along the bridge route', async ({page}) => {
  const {before,id} = travelFixture();
  await importedScene(page, before);
  const actor = page.locator(`[data-town-agent="${id}"]`);
  await expect(actor.locator('.town-riverside-sprite')).toBeVisible();
  await expect(page.locator('.town-bridge-foreground')).toBeVisible();
  await page.getByRole('button', {name:'Next moment', exact:true}).click();
  await expect.poll(() => actor.evaluate(btn =>
    btn.getAnimations().some(animation => animation.effect.getKeyframes().length >= 5))).toBe(true);
  await expect(actor).not.toHaveClass(/town-riverside-walking/);
});

test('mobile shows the full district at rest, can pan on demand, and keeps reduced motion', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  const {before,id} = travelFixture();
  await importedScene(page, before);
  const actor = page.locator(`[data-town-agent="${id}"]`);
  for (const width of [320,360,390,412,768,1440]) {
    await page.setViewportSize({width,height:900});
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  await page.setViewportSize({width:390,height:900});
  const view = page.locator('.town-map-viewport');
  await expect(page.getByRole('navigation',{name:'Town navigation'})).toBeVisible();
  await expect.poll(() => view.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
  await page.getByRole('button',{name:'Zoom map'}).click();
  await expect.poll(() => view.evaluate(el => el.scrollWidth - el.clientWidth)).toBeGreaterThan(200);
  await page.getByRole('button',{name:'Fit map'}).click();
  await expect.poll(() => view.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
  await page.getByRole('button',{name:'Next moment',exact:true}).click();
  await expect(actor.locator('.town-riverside-sprite')).toBeVisible();
  await expect(actor).not.toHaveClass(/town-riverside-walking/);
  expect(await actor.evaluate(btn => btn.getAnimations().length)).toBe(0);
});
