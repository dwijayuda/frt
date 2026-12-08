import {test, expect} from '@playwright/test';
import {createTown, advanceTown, townRecord} from '../../src/town.ts';
import {riversideNodes} from '../../src/riverside-paths.ts';
import {riversideStaging} from '../../src/riverside-staging.ts';

function travelFixture(cast = [0, 4]) {
  let before = createTown();
  for (let index = 0; index < 120; index++) {
    const after = advanceTown(before);
    const id = cast.find(id => {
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
  await page.getByRole('link',{name:'Research Desk',exact:true}).click();
  const record = page.getByLabel('Import town replay');
  await record.setInputFiles({name:'town.json', mimeType:'application/json', buffer:Buffer.from(townRecord(town))});
  await expect(page.getByText('Replayed the imported town.', {exact:true})).toBeVisible();
  await page.getByRole('link', {name:'Town', exact:true}).click();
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

test('all Riverside residents have a stable full-body design and matching inspector art', async ({page}) => {
  let town = createTown();
  while (town.tick < 42) town = advanceTown(town);
  await importedScene(page, town);
  const rendered = page.locator('.town-riverside-actor');
  await expect(rendered).toHaveCount(town.people.filter(p => p.venue < 5).length);
  await expect(rendered.locator('.town-riverside-sprite')).toHaveCount(await rendered.count());
  const roster = ['rina','nadia','kai','lian','tessa','damar','jun','sora'];
  for (const person of town.people) {
    const sprite = page.locator(`[data-town-agent="${person.id}"] .town-riverside-sprite`);
    await expect(sprite).toHaveAttribute('data-cast-design', roster[person.id % roster.length]);
  }
  for (const id of [1, 5, 7, 31]) {
    await page.getByRole('combobox', {name:'Find a resident'}).selectOption(String(id));
    const face = page.locator(`[data-town-agent="${id}"] .town-art-face`);
    const inspector = page.locator('.town-inspector-portrait');
    await expect(inspector).toHaveAttribute('src', await face.getAttribute('src'));
    await expect.poll(() => inspector.evaluate(img => img.complete && img.naturalWidth === 128)).toBe(true);
  }
});

test('a wheelchair resident follows the same bridge route with its rolling cels', async ({page}, testInfo) => {
  const {before, id} = travelFixture([5,13,21,29]);
  await page.setViewportSize({width:1440,height:900});
  await importedScene(page, before);
  await page.getByRole('combobox', {name:'Find a resident'}).selectOption(String(id));
  const actor = page.locator(`[data-town-agent="${id}"]`);
  await expect(actor.locator('.town-riverside-sprite')).toHaveAttribute('data-cast-design','damar');
  await expect(actor.locator('.town-riverside-sprite')).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByRole('button', {name:'Next moment',exact:true}).evaluate(button => button.click());
  const bridgeFrame = await actor.evaluate((button, crown) => {
    const animation = button.getAnimations().find(a => a.effect.getKeyframes().length >= 5);
    if (!animation) return false;
    const plate = document.querySelector('.town-local-plate');
    const x = crown[0] * plate.clientWidth / 1536, y = crown[1] * plate.clientHeight / 1024;
    const frames = animation.effect.getKeyframes();
    const crownFrame = frames.find(frame => {
      const origin = frame.transform.match(/translate3d\(([^,]+)px,\s*([^,]+)px/);
      return origin && Math.hypot(Number(origin[1]) - x, Number(origin[2]) - y) < 1;
    });
    if (!crownFrame) return false;
    const time = crownFrame.offset * Number(animation.effect.getTiming().duration);
    animation.pause();
    animation.currentTime = time;
    for (const pose of button.querySelector('.town-riverside-sprite').getAnimations()) {
      pose.pause();
      pose.currentTime = time;
    }
    return true;
  }, riversideNodes.bridgeCrown);
  expect(bridgeFrame).toBe(true);
  await page.screenshot({path:testInfo.outputPath('reference-review-riverside-bridge.png')});
});

test('real study, work and public encounters select loaded poses at arrival', async ({page}, testInfo) => {
  const morning = advanceTown(createTown());
  await page.setViewportSize({width:1440,height:900});
  await importedScene(page, morning);
  const actor = id => page.locator(`[data-town-agent="${id}"]`);
  const verifyPose = async (id, scene) => {
    await expect(actor(id)).not.toHaveClass(/town-riverside-walking/);
    await expect(actor(id)).toHaveAttribute('data-riverside-pose', scene.pose);
    await expect(actor(id)).toHaveAttribute('data-riverside-facing', scene.facing);
    const sprite = actor(id).locator('.town-riverside-sprite');
    await expect(sprite).toHaveCSS('background-image', /-activities[^"]+\.(?:png|webp)/);
    expect(await sprite.evaluate(async el => {
      const src = getComputedStyle(el).backgroundImage.slice(5, -2);
      const image = new Image();
      image.src = src;
      await image.decode();
      return [image.naturalWidth, image.naturalHeight];
    })).toEqual([384, 144]);
  };
  const morningScenes = [...riversideStaging(morning)];
  expect(morningScenes.some(([,scene]) => scene.pose === 'study')).toBe(true);
  expect(morningScenes.some(([,scene]) => scene.pose === 'work')).toBe(true);
  for (const [id, scene] of morningScenes) await verifyPose(id, scene);
  const worker = morningScenes.find(([,scene]) => scene.pose === 'work')[0];
  const picker = page.getByRole('combobox', {name:'Find a resident'});
  await picker.selectOption(String(worker));
  await expect(page.locator('.town-activity-art[data-task=work]')).toHaveCSS('background-image', /-activities[^"]+\.(?:png|webp)/);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({path:testInfo.outputPath('reference-review-riverside-activities-1440.png')});

  const afternoon = advanceTown(morning);
  const pair = [...riversideStaging(afternoon)].find(([,scene]) => scene.pose === 'greet');
  expect(pair).toBeDefined();
  await page.getByRole('button', {name:'Next moment',exact:true}).click();
  for (const [id, scene] of riversideStaging(afternoon)) await verifyPose(id, scene);
  await expect(actor(pair[0]).locator('.town-event-cue')).toBeVisible();
  await picker.selectOption(String(pair[0]));
  await expect(page.locator('.town-activity-art')).toHaveCount(0);
  await page.setViewportSize({width:390,height:900});
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({path:testInfo.outputPath('reference-review-riverside-encounters-390.png')});
  await page.getByRole('link',{name:'Research Desk',exact:true}).click();
  await page.getByRole('button',{name:'Open venue diagram'}).click();
  await expect(page.locator('[data-riverside-pose]')).toHaveCount(0);
});
