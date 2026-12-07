import {expect, test} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const act = (page, label) => page.getByRole('button', {name: label, exact: true});
const row = (page, rule) => page.getByRole('row').filter({has: page.getByRole('rowheader', {name: rule})});

test('a new visitor, changed request and revoked scope give different outcomes', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('./#town');
  await page.getByRole('link',{name:'Research Desk',exact:true}).click();
  await page.getByRole('link', {name: 'Library After Hours'}).click();
  await expect(page.getByRole('heading', {name: 'Library After Hours'})).toBeFocused();
  await act(page, 'A new visitor').click();
  await act(page, 'Compare helpers').click();
  await expect(row(page, 'Follows the noticeboard')).toContainText('Accessible print');
  await expect(row(page, 'Learns the request card')).toContainText('Accessible print');
  await expect(page.getByText('Matches request', {exact: true})).toHaveCount(0);
  await act(page, 'Hide comparison').click();
  await expect(page.getByRole('table')).toHaveCount(0);
  await expect(act(page, 'Compare helpers')).toBeFocused();
  await act(page, 'Changed request').focus();
  await page.keyboard.press('Enter');
  await expect(act(page, 'Changed request')).toBeFocused();
  await act(page, 'Propose accessible print').click();
  await expect(page.getByText('Accessible print proposed.', {exact: true})).toBeVisible();
  await act(page, 'Ask what the card means').click();
  await expect(page.getByText('The visitor clarified Audio restoration.')).toBeVisible();
  await expect(page.getByText(/The clarified request is different/)).toBeVisible();
  await act(page, 'Compare helpers').click();
  await expect(row(page, 'Learns the request card')).toContainText('Matches request');
  await expect(row(page, 'Follows the noticeboard')).toContainText('Accessible print');
  await act(page, 'Audio permission withdrawn').click();
  await expect(act(page, 'Ask what the card means')).toBeDisabled();
  await act(page, 'Compare helpers').click();
  await expect(row(page, 'Learns the request card')).toContainText('Blocked by scope');
  await act(page, 'Propose audio restoration').click();
  await expect(page.getByText(/The proposal was blocked/)).toBeVisible();
  await act(page, 'Work independently').click();
  await expect(page.getByText('You worked on your own audio recording.')).toBeVisible();
  expect(errors).toEqual([]);
});

test('correction scope changes recall and the notebook remains usable on small screens', async ({page}) => {
  await page.goto('./#library');
  await page.setViewportSize({width: 360, height: 850});
  await act(page, 'A different convention').click();
  await expect(act(page, 'Keep it in the annex')).toHaveCount(0);
  await act(page, 'Ask what the card means').click();
  await act(page, 'Keep it in the annex').click();
  await act(page, 'Return to the main workshop').click();
  await act(page, 'Compare helpers').click();
  await expect(row(page, 'Learns the request card')).toContainText('Audio restoration');
  await act(page, 'A different convention').click();
  await act(page, 'Ask what the card means').click();
  await act(page, 'Use it in both workshops').click();
  await act(page, 'Return to the main workshop').click();
  await act(page, 'Compare helpers').click();
  await expect(row(page, 'Learns the request card')).toContainText('Accessible print');
  await page.getByText('Practice notes', {exact: true}).click();
  await expect(page.getByText('Nia · All workshops')).toBeVisible();
  for (const width of [320, 360, 768, 1440]) {
    await page.setViewportSize({width, height: 850});
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await page.setViewportSize({width: 360, height: 850});
  const results = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(results.violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([]);
  await act(page, 'Reset workshop').click();
  await expect(act(page, 'Rehearsed request')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('table')).toHaveCount(0);
});
