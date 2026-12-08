import {test, expect} from '@playwright/test';

test('Town defers research code and keeps the last navigation during loading', async ({page}) => {
  const routeChunk = /\/assets\/routes-[\w-]+\.js$/;
  const fetched = [];
  page.on('request', request => {
    if (routeChunk.test(request.url())) fetched.push(request.url());
  });
  let release;
  const hold = new Promise(resolve => { release = resolve; });
  await page.route(routeChunk, async route => {
    await hold;
    await route.continue();
  });

  await page.goto('./#town');
  const town = page.getByRole('navigation', {name: 'Town navigation'});
  await page.getByRole('button', {name: 'Pause', exact: true}).click();
  const clock = await page.locator('[data-town-clock]').innerText();
  expect(fetched).toEqual([]);
  await town.getByRole('link', {name: 'Research Desk'}).click();

  const request = page.waitForRequest(routeChunk);
  await page.getByRole('link', {name: 'Library After Hours'}).click();
  await request;
  await expect(page.locator('[data-route-status]')).toHaveText('Loading research view…');
  await town.getByRole('link', {name: 'Town', exact: true}).click();
  await expect(page.locator('[data-town-clock]')).toHaveText(clock);
  release();
  await page.waitForResponse(routeChunk);
  await expect(town).toBeVisible();

  await town.getByRole('link', {name: 'Research Desk'}).click();
  await page.getByRole('link', {name: 'Library After Hours'}).click();
  await expect(page.getByRole('navigation', {name: 'World navigation'})).toBeVisible();
  expect(fetched).toHaveLength(1);
  await page.getByRole('navigation', {name: 'World navigation'}).getByRole('link', {name: 'Living Town'}).click();
  await expect(page.locator('[data-town-clock]')).toHaveText(clock);
});
