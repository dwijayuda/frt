import {test, expect} from '@playwright/test';
import {mkdir, writeFile} from 'node:fs/promises';
import {join} from 'node:path';

// Hold the actual built lazy research module, not a fake DOM or a timer.
// A missing/misidentified request fails closed. Only delivery is controlled.
const chunk = '**/assets/routes-*.js';
const skip = page => page.getByRole('link', {name:'Skip to world', exact:true});
const main = page => page.getByRole('main');
const loading = page => page.locator('[data-route-status]');
const heading = (page,name) => page.getByRole('heading',{name,exact:true});
const journeyTitle = 'Same signal, different worlds';

async function instrument(page) {
  await page.addInitScript(() => {
    const events = [];
    const snapshot = () => ({
      t: performance.now(), hash: location.hash,
      active: document.activeElement?.id || document.activeElement?.className || document.activeElement?.tagName || null,
      workspace: !!document.querySelector('#workspace'),
      town: !!document.querySelector('#workspace.town'),
      status: document.querySelector('[data-route-status]')?.textContent ?? null,
    });
    const record = (kind,extra={}) => events.push({kind,...snapshot(),...extra});
    document.addEventListener('focusin',()=>record('focusin'),true);
    document.addEventListener('focusout',()=>record('focusout'),true);
    document.addEventListener('keydown',e=>record('keydown',{key:e.key}),true);
    document.addEventListener('click',e=>{
      if(e.target instanceof Element && e.target.closest('.skip'))
        record('skip-click',{defaultPrevented:e.defaultPrevented});
    });
    let previous = '';
    new MutationObserver(()=>{
      const s=snapshot(), key=JSON.stringify([s.workspace,s.town,s.status,s.hash]);
      if(key!==previous){previous=key;record('mount-state');}
    }).observe(document,{childList:true,subtree:true});
    window.__keyboardProbe={snapshot,events:()=>events.slice()};
  });
  await page.emulateMedia({reducedMotion:'reduce'});
}

async function holdResearch(page, {town=false, fail=false}={}) {
  await instrument(page);
  let release, held=0;
  const gate=new Promise(resolve=>{release=resolve;});
  await page.route(chunk, async route=>{
    held++;
    await gate;
    if(fail) await route.abort('failed'); else await route.continue();
  });
  if(town){
    await page.goto('./#town/research');
    await page.getByRole('link',{name:'Model Journey',exact:true}).click();
  } else {
    await page.goto('./#journey/signal',{waitUntil:'commit'});
  }
  await expect(loading(page)).toHaveText('Loading research view…');
  await expect.poll(()=>held,{timeout:10000}).toBeGreaterThan(0);
  if(town) await expect(page.locator('#workspace.town')).toBeVisible();
  else await expect(page.locator('#workspace')).toHaveCount(0);
  return {release,held:()=>held};
}
async function activateCold(page){
  await page.keyboard.press('Tab');
  await expect(skip(page)).toBeFocused();
  await page.keyboard.press('Enter');
}
async function activateMountedOrOutgoing(page){
  await skip(page).focus();
  await expect(skip(page)).toBeFocused();
  await page.keyboard.press('Enter');
}
async function events(page){return page.evaluate(()=>window.__keyboardProbe.events());}
async function report(page,info,control,extra={}){
  const value={control,browser:info.project.use.browserName,...extra,
    ...await page.evaluate(()=>({final:window.__keyboardProbe.snapshot(),events:window.__keyboardProbe.events()}))};
  console.log('WORLD_KEYBOARD_REPAIR '+JSON.stringify(value));
  const body=JSON.stringify(value,null,2);
  // Playwright may discard successful-test output directories. Retain required
  // diagnostics explicitly in the dedicated runner-owned evidence directory.
  const dir=process.env.FRT_KEYBOARD_EVIDENCE_DIR;
  if(dir){await mkdir(dir,{recursive:true});await writeFile(join(dir,control+'-'+value.browser+'.json'),body);}
  await info.attach(control+'.json',{body,contentType:'application/json'});
}
async function noWorkspaceFocusAfterSkip(page){
  const rows=await events(page);
  const i=rows.findIndex(e=>e.kind==='skip-click');
  expect(i).toBeGreaterThanOrEqual(0);
  expect(rows.slice(i+1).filter(e=>e.kind==='focusin'&&e.active==='workspace')).toEqual([]);
}

test('KF03 early keyboard activation is honored once after mount',async({page},info)=>{
  const gate=await holdResearch(page);
  try{
    await activateCold(page);
    await expect(skip(page)).toBeFocused();
    const clicks=(await events(page)).filter(e=>e.kind==='skip-click');
    expect(clicks).toHaveLength(1);
    expect(clicks[0]).toMatchObject({workspace:false,defaultPrevented:true});
    gate.release();
    await expect(main(page)).toBeFocused();
    await expect(heading(page,journeyTitle)).toBeVisible();
    expect((await events(page)).filter(e=>e.kind==='focusin'&&e.active==='workspace')).toHaveLength(1);
    await report(page,info,'KF03',{held:gate.held()});
  }finally{gate.release();}
});

test('KF03b pending research skip must not target outgoing Town',async({page},info)=>{
  const gate=await holdResearch(page,{town:true});
  try{
    await activateMountedOrOutgoing(page);
    await expect(skip(page)).toBeFocused();
    await expect(page.locator('#workspace.town')).not.toBeFocused();
    gate.release();
    await expect(heading(page,journeyTitle)).toBeVisible();
    await expect(main(page)).toBeFocused();
    expect((await events(page)).filter(e=>e.kind==='focusin'&&e.active==='workspace'&&e.town)).toEqual([]);
    await report(page,info,'KF03b',{held:gate.held()});
  }finally{gate.release();}
});

test('KF04 without activation initial mount does not steal focus',async({page},info)=>{
  const gate=await holdResearch(page);
  try{
    await page.keyboard.press('Tab');
    await expect(skip(page)).toBeFocused();
    gate.release();
    await expect(heading(page,journeyTitle)).toBeVisible();
    await expect(skip(page)).toBeFocused();
    expect((await events(page)).filter(e=>e.kind==='skip-click')).toEqual([]);
    await report(page,info,'KF04',{held:gate.held()});
  }finally{gate.release();}
});

test('KF05 a later focus decision cancels even if focus returns to skip',async({page},info)=>{
  const gate=await holdResearch(page,{town:true});
  try{
    await activateMountedOrOutgoing(page);
    await expect(skip(page)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(skip(page)).not.toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(skip(page)).toBeFocused();
    expect((await events(page)).filter(e=>e.kind==='skip-click')).toHaveLength(1);
    gate.release();
    await expect(heading(page,journeyTitle)).toBeVisible();
    // Preserve the preexisting ordinary navigation heading-focus behavior.
    await expect(heading(page,journeyTitle)).toBeFocused();
    await expect(main(page)).not.toBeFocused();
    await noWorkspaceFocusAfterSkip(page);
    await report(page,info,'KF05',{held:gate.held()});
  }finally{gate.release();}
});

test('KF06 superseded lazy research route cannot consume old skip intent',async({page},info)=>{
  const gate=await holdResearch(page);
  try{
    await activateCold(page);
    const oldStatus=await loading(page).elementHandle();
    await page.evaluate(()=>{location.hash='#lab';});
    // The old status is replaced by route(), proving the new generation ran.
    await oldStatus.waitForElementState('hidden');
    await expect(loading(page)).toHaveText('Loading research view…');
    expect(await oldStatus.evaluate(el=>el.isConnected)).toBe(false);
    gate.release();
    await expect(heading(page,'Research Laboratory')).toBeVisible();
    await expect(heading(page,'Research Laboratory')).toBeFocused();
    await expect(main(page)).not.toBeFocused();
    await noWorkspaceFocusAfterSkip(page);
    await report(page,info,'KF06',{held:gate.held()});
  }finally{gate.release();}
});

test('KF06b superseding with Town discards the request and late research completion',async({page},info)=>{
  const gate=await holdResearch(page);
  try{
    await activateCold(page);
    await page.evaluate(()=>{location.hash='#town';});
    await expect(page.locator('#workspace.town')).toBeVisible();
    await expect(main(page)).not.toBeFocused();
    const response=page.waitForResponse(r=>/\/assets\/routes-[^/]+\.js$/.test(new URL(r.url()).pathname)&&r.ok());
    gate.release();
    await response;
    // Open another real route; old cold-start intent cannot leak to it.
    await page.evaluate(()=>{location.hash='#lab';});
    await expect(heading(page,'Research Laboratory')).toBeFocused();
    await expect(main(page)).not.toBeFocused();
    await noWorkspaceFocusAfterSkip(page);
    await report(page,info,'KF06b',{held:gate.held()});
  }finally{gate.release();}
});

test('KF07 failed import cannot transfer stale focus; fresh-document retry works',async({page},info)=>{
  const gate=await holdResearch(page,{fail:true});
  try{
    await activateCold(page);
    gate.release();
    const error=page.locator('[data-route-status][role=alert]');
    await expect(error).toContainText('The research view could not load');
    await expect(page.locator('#workspace')).toHaveCount(0);
    await page.getByRole('link',{name:'Return to Living Town',exact:true}).click();
    await expect(page.locator('#workspace.town')).toBeVisible();
    await expect(main(page)).not.toBeFocused();
    await noWorkspaceFocusAfterSkip(page);
    const failureEvents=await events(page);
    await page.unroute(chunk);
    // Rejected module imports may be cached within a document; do not claim
    // successful same-document retry. Explicitly navigate to a fresh document.
    await page.goto('./?kf07=retry#journey/signal');
    await expect(heading(page,journeyTitle)).toBeVisible();
    await expect(main(page)).not.toBeFocused();
    expect((await events(page)).filter(e=>e.kind==='focusin'&&e.active==='workspace')).toEqual([]);
    await activateMountedOrOutgoing(page);
    await expect(main(page)).toBeFocused();
    await report(page,info,'KF07',{failureEvents,retry:'fresh-document',held:gate.held()});
  }finally{gate.release();}
});

test('KF08 repeated pending activation produces a single transfer',async({page},info)=>{
  const gate=await holdResearch(page);
  try{
    await activateCold(page);
    await page.keyboard.press('Enter');
    expect((await events(page)).filter(e=>e.kind==='skip-click')).toHaveLength(2);
    gate.release();
    await expect(main(page)).toBeFocused();
    expect((await events(page)).filter(e=>e.kind==='focusin'&&e.active==='workspace')).toHaveLength(1);
    await page.evaluate(()=>{location.hash='#lab';});
    await expect(heading(page,'Research Laboratory')).toBeFocused();
    expect((await events(page)).filter(e=>e.kind==='focusin'&&e.active==='workspace')).toHaveLength(1);
    await report(page,info,'KF08',{held:gate.held()});
  }finally{gate.release();}
});

test('KF09 mounted Town and research skip links preserve normal accessibility',async({page},info)=>{
  await instrument(page);
  await page.goto('./#town/research');
  await expect(page.locator('#workspace.town')).toBeVisible();
  await activateMountedOrOutgoing(page);
  await expect(main(page)).toBeFocused();
  await page.getByRole('link',{name:'Model Journey',exact:true}).click();
  await expect(heading(page,journeyTitle)).toBeFocused();
  await activateMountedOrOutgoing(page);
  await expect(main(page)).toBeFocused();
  const focuses=(await events(page)).filter(e=>e.kind==='focusin'&&e.active==='workspace');
  expect(focuses.map(e=>e.town)).toEqual([true,false]);
  await report(page,info,'KF09');
});
