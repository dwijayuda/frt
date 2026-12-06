import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const tags = ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'];
const menu = page => page.getByRole('navigation',{name:'Environments'});
const act = (page,name) => page.getByRole('button',{name,exact:true});

test('the first playable world agrees on public reports and separates under a calibrated reading', async ({page}) => {
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('./#journey/signal');
  await expect(page.getByRole('heading',{name:'Same signal, different worlds'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'What the world shows'})).toHaveCount(0);
  await act(page,'Send input 1').click();
  await expect(page.locator('.comparison-status')).toHaveText('Public histories match so far');
  await expect(page.getByText('Task bit hidden',{exact:true})).toHaveCount(2);
  await expect(page.getByText('Changes to input',{exact:true})).toHaveCount(0);
  await act(page,'Researcher').click();
  await expect(page.getByText('Bit 0',{exact:true})).toBeVisible();
  await expect(page.getByText('Bit 1',{exact:true})).toBeVisible();
  await act(page,'Observer').click();
  await expect(page.getByText('Bit 0',{exact:true})).toHaveCount(0);
  await act(page,'Use calibrated sensor').click();
  await expect(page.locator('.comparison-status')).toContainText('First public difference at turn 2');
  await expect(page.getByRole('heading',{name:'What the world shows'})).toBeVisible();
  await page.getByText('Try a transfer challenge',{exact:true}).click();
  await act(page,'No, it repeats the same evidence.').click();
  await expect(page.getByText(/Correct. A duplicate/)).toBeVisible();
  await act(page,'Rewind one step').click();
  await expect(page.locator('.comparison-status')).toContainText('match');
  await act(page,'Send input 0').click();
  await expect(page.locator('.branch-picker select option')).toHaveCount(2);
  const branch = page.locator('.branch-picker select');
  await branch.selectOption('1');
  await expect(page.locator('.comparison-status')).toContainText('first public difference', {ignoreCase:true});
  const download = page.waitForEvent('download');
  await act(page,'Export public record').click();
  const stream = await (await download).createReadStream();
  let publicText = '';
  for await (const part of stream) publicText += part.toString();
  expect(publicText).not.toMatch(/truth|changes to input|random|"seed"/i);
  expect(errors).toEqual([]);
});

test('the sandbox has independently chosen actions, seed controls and withdrawal', async ({page}) => {
  await page.goto('./#sandbox');
  await expect(page.getByRole('heading',{name:'The workshop commons'})).toBeVisible();
  await page.getByLabel('People',{exact:true}).selectOption('3');
  await page.getByLabel('Local policy',{exact:true}).selectOption('reciprocal');
  await page.getByLabel('Seed',{exact:true}).fill('120');
  await act(page,'Start new workshop').click();
  await expect(page.locator('.arena .piece')).toHaveCount(3);
  await act(page,'Advance an offer').click();
  await expect(page.locator('.turn')).toHaveText('Turn 1');
  await page.getByRole('button',{name:/Ren in The workshop/}).click();
  await expect(page.getByText(/Own task preference:/)).toHaveCount(0);
  await act(page,'Ren').click();
  await expect(page.getByText(/Own task preference:/)).toBeVisible();
  await act(page,'Ren leaves').click();
  await expect(page.getByText('Has withdrawn',{exact:true})).toBeVisible();
  await act(page,'Advance an offer').click();
  await expect(page.locator('.turn')).toHaveText('Turn 3');
  await expect(page.locator('.world-evidence')).not.toContainText('Ren');
  await act(page,'Rewind one step').click();
  await expect(page.getByText('Has withdrawn',{exact:true})).toBeVisible();
});

test('parallel counterfactual, research sweep, import and theory are usable', async ({page}) => {
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('./#parallel');
  await expect(page.getByRole('heading',{name:'Replay a different rule'})).toBeVisible();
  await act(page,'Send input 1').click();
  await act(page,'Use calibrated sensor').click();
  await page.getByLabel('Replay sensor').selectOption('50');
  await expect(page.locator('.parallel-result')).toContainText('reference: 2 · Replay: none');
  await act(page,'Fork this timeline').click();
  await expect(page.locator('.branch-picker select')).toHaveValue('2');
  await menu(page).getByRole('link',{name:'Research Lab'}).click();
  await expect(page.getByRole('heading',{name:'Research Laboratory'})).toBeVisible();
  await expect(page.getByText('5/32',{exact:true}).first()).toBeVisible();
  await page.locator('#lab-config select[name=calibration]').selectOption('60');
  await page.getByLabel('Horizon',{exact:true}).fill('3');
  await page.getByLabel('Replicas',{exact:true}).fill('12');
  await act(page,'Run experiment').click();
  await expect(page.locator('.lab-batch')).toContainText('/ 12');
  await expect(page.locator('.lab-metrics')).toContainText('2/5');
  await page.getByLabel('Import researcher experiment').setInputFiles({
    name:'batch.json',mimeType:'application/json',
    buffer:Buffer.from(JSON.stringify({version:1,scope:'researcher',kind:'seeded-batch',
      config:{calibration:50,horizon:2,seed:1,count:9,enabled:true}})),
  });
  await expect(page.locator('.lab-batch')).toContainText('0 / 9');
  await page.getByLabel('Import researcher experiment').setInputFiles({
    name:'sample.json',mimeType:'application/json',
    buffer:Buffer.from(JSON.stringify({version:1,scope:'researcher',
      config:{scene:'signal',seed:73,calibration:100,population:5,policy:'steady'},
      actions:['one','anchor']})),
  });
  await expect(page.getByRole('heading',{name:'Same signal, different worlds'})).toBeVisible();
  await expect(page.locator('.comparison-status')).toContainText('turn 2');
  await menu(page).getByRole('link',{name:'Theory'}).click();
  await page.getByRole('searchbox').fill('provenance');
  await expect(page.getByRole('heading',{name:'Shared provenance and uncertainty'})).toBeVisible();
  await page.getByRole('searchbox').fill('xxmissing');
  await expect(page.getByRole('heading',{name:'No matching concept'})).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading',{name:'Same signal, different worlds'})).toBeVisible();
  expect(errors).toEqual([]);
});

test('keyboard and responsive navigation, preserved laboratory and axe checks', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('./#journey/signal');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link',{name:'Skip to world'})).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  for (const width of [320,375,768,1024,1440]) {
    await page.setViewportSize({width,height:850});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await expect(act(page,'Send input 1')).toBeVisible();
  }
  await page.setViewportSize({width:375,height:810});
  await act(page,'Send input 1').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.turn')).toHaveText('Turn 1');
  await act(page,'Researcher').click();
  let report = await new AxeBuilder({page}).withTags(tags).analyze();
  expect(report.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([]);
  await menu(page).getByRole('link',{name:'Research Lab'}).click();
  await expect(page.getByRole('heading',{name:'Research Laboratory'})).toBeVisible();
  report = await new AxeBuilder({page}).withTags(tags).analyze();
  expect(report.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([]);
  await page.getByRole('link',{name:'Open the evidence laboratory'}).click();
  await expect(page.getByRole('link',{name:'Start with an experiment'})).toBeVisible();
  await page.getByRole('link',{name:'Start with an experiment'}).click();
  await expect(page.locator('#mechanisms')).toBeVisible();
});

test('Journey lessons replay knowledge, scope, order, provenance, and changing choices', async ({page}) => {
  await page.goto('./#journey/knowledge');
  await act(page,'Mira').click();
  await expect(page.locator('.world-evidence')).toContainText('Private bit');
  await act(page,'Sol shares').click();
  await expect(page.locator('.world-evidence')).toContainText('Only one bit is public');
  await page.getByRole('link',{name:'The quiet reply'}).click();
  await act(page,'Reply voluntarily').click();
  await act(page,'Ask a follow-up').click();
  await act(page,'Toggle disclosure boundary').click();
  await act(page,'Consider disclosure').click();
  await expect(page.locator('.world-evidence').first()).toContainText('shares no detail');
  await page.getByRole('link',{name:'Different histories'}).click();
  await act(page,'Send input 1').click();
  await act(page,'Send input 0').click();
  await expect(page.getByText('Belief 3/6',{exact:true})).toBeVisible();
  await expect(page.getByText('Positive mass 2/4',{exact:true})).toBeVisible();
  await page.getByRole('link',{name:'Echoes of evidence'}).click();
  await act(page,'Mirror one source').click();
  await expect(page.getByText('One origin · 3/4',{exact:true})).toBeVisible();
  await act(page,'Use independent sources').click();
  await expect(page.getByText('Independent origins · 9/10',{exact:true})).toBeVisible();
  await page.getByRole('link',{name:'Changing priorities'}).click();
  await act(page,'Change a hidden factor').click();
  await expect(page.locator('.comparison-status')).toContainText('match');
  await act(page,'Toggle guaranteed delivery').click();
  await expect(page.locator('.comparison-status')).toContainText('turn 2');
});

test('playback speed and pause change presentation while replay retains the recorded steps', async ({page}) => {
  await page.clock.install();
  await page.goto('./#journey/signal');
  await page.getByLabel('Playback speed').selectOption('2');
  await act(page,'Play').click();
  await page.clock.runFor(450);
  await expect(page.locator('.turn')).toHaveText('Turn 1');
  await act(page,'Pause').click();
  await page.clock.runFor(1800);
  await expect(page.locator('.turn')).toHaveText('Turn 1');
  await act(page,'Step forward').click();
  await expect(page.locator('.comparison-status')).toContainText('turn 2');
  await page.getByRole('slider',{name:'Timeline'}).focus();
  await page.keyboard.press('Home');
  await expect(page.locator('.turn')).toHaveText('Turn 0');
  await act(page,'Step forward').click();
  await expect(page.locator('.turn')).toHaveText('Turn 1');
});
