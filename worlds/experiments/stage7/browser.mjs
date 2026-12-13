import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { CALENDAR_MODEL, GENERATIONS_MODEL, advanceTownOwned, createTown, defaults, townRecord } from '../../src/town.ts';
import { browsers, launch, upload } from '../stage36a/evidence.mjs';
import { activate, evidenceFrame, serveBundles } from '../stage36g/qualification-tools.mjs';

const bundle=resolve(process.argv[2]??'../stage36g/dist');
const output=resolve(process.argv[3]??'../stage36g/evidence/stage7');
await mkdir(output,{recursive:true});
const server=await serveBundles({candidate:resolve(bundle,'hosted')});
const records=[];
const privateWords=/Merrow|supported living|consented visit|bereavement/i;
const regionArt=/regional-(station|train|market|workshop)-v1/;
const solAdulthoodSlot=16061;

function at(tick,seed=73) {
  const world=createTown({...defaults,seed},GENERATIONS_MODEL);
  while(world.tick<tick)advanceTownOwned(world);
  return world;
}
const shown=(page,name)=>page.waitForFunction(name=>window.fieldGuideEvidence?.().page===name,name);
const ready=(page,name)=>page.waitForFunction(name=>window.fieldGuideEvidence?.().painting>0&&window.fieldGuideEvidence().model===name,name);
const hasDetails=(page,text)=>page.locator('.perspective-details').getByText(text).waitFor({state:'attached'});
const details=page=>page.locator('.perspective-details').textContent();
const scene=(page,title)=>page.waitForFunction(title=>window.fieldGuideEvidence?.().placeTitle===title,title);
async function go(page,name,id) {
  await page.evaluate(hash=>{location.hash=hash;},'#'+name+(id===undefined?'':'/'+id));
  await shown(page,name);
  if(id!==undefined)await page.waitForFunction(id=>window.fieldGuideEvidence?.().selected===id,id);
}
async function start(page,touch) {
  await ready(page,CALENDAR_MODEL);
  await go(page,'research');
  await activate(page,'generations-start',touch);
  await activate(page,'replace-town',touch);
  await ready(page,GENERATIONS_MODEL);
  await shown(page,'town');
}
async function load(page,w,touch) {
  await activate(page,'replay',touch);
  await page.locator('input[type=file]').setInputFiles(upload(w));
  await page.waitForFunction(tick=>window.fieldGuideEvidence?.().tick===tick&&
    document.querySelector('.announcement').textContent==='Replayed the imported town.',w.tick,{timeout:130000});
  if(await page.getByRole('dialog').isVisible())await page.keyboard.press('Escape');
  await page.getByRole('dialog').waitFor({state:'hidden'});
}
async function save(page,touch) {
  await activate(page,'replay',touch);
  const [download]=await Promise.all([page.waitForEvent('download'),activate(page,'save',touch)]);
  const text=await readFile(await download.path(),'utf8');
  await page.keyboard.press('Escape');
  return text;
}
async function selectAndFollow(page,id,touch) {
  await go(page,'relationships',id);
  await go(page,'town');
  await activate(page,'follow',touch);
}
async function journal(page,id,touch) {
  await go(page,'perspective',id);
  await activate(page,'open-journal',touch);
  await shown(page,'journal');
  await activate(page,'journal-filter-life',touch);
}

async function capture(page,label) {
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForLoadState('networkidle');
  await page.screenshot({path:resolve(output,label+'.png'),fullPage:true});
}

async function characterPilot(page,touch,label,adultWorld) {
  await load(page,at(5),touch);
  await go(page,'perspective',0);
  await hasDetails(page,'Supervised practice');
  assert.doesNotMatch(await details(page),/Independent print|teal enamel pin/i);
  await capture(page,label+'-rina-supervised');

  await load(page,at(13),touch);
  await go(page,'perspective',0);
  await hasDetails(page,'Independent print');
  await hasDetails(page,'Shared lesson scope closed');
  await hasDetails(page,'Wearing a teal enamel pin');
  assert.doesNotMatch(await details(page),/I like|I prefer/i);
  await capture(page,label+'-rina-independent');
  await go(page,'perspective',16);
  await hasDetails(page,'I like the teal pin on Rina.');
  await capture(page,label+'-teo-impression');

  await load(page,at(16),touch);
  await go(page,'relationships',0);
  await go(page,'town');
  assert.doesNotMatch(await page.locator('.summary').textContent(),/teal enamel pin/i);
  await load(page,at(17),touch);
  await go(page,'perspective',6);
  await hasDetails(page,'I prefer Rina’s usual look.');
  await capture(page,label+'-damar-impression');
  await go(page,'town');
  assert.doesNotMatch(await details(page),/I like|I prefer/i);

  await load(page,adultWorld,touch);
  await go(page,'perspective',4);
  await hasDetails(page,'Sol · Age 18');
  await hasDetails(page,/Adult · (study|work) · child care ended/);
  await hasDetails(page,/^Adulthood began/);
  const parents=await page.locator('.perspective-details').getByText(/^Parentage/).textContent();
  await capture(page,label+'-sol-adulthood');
  await go(page,'calendar');
  await activate(page,'calendar-inspect-mode',touch);
  await activate(page,'date-24',touch);
  await activate(page,'daypart-3',touch);
  await activate(page,'calendar-submit',touch);
  await page.waitForFunction(tick=>window.fieldGuideEvidence?.().historical&&
    window.fieldGuideEvidence().tick===tick,solAdulthoodSlot-1);
  await go(page,'perspective',4);
  await hasDetails(page,'Sol · Age 17');
  await hasDetails(page,'Childhood portrait');
  await hasDetails(page,parents);
  assert.doesNotMatch(await details(page),/child care ended|Adulthood began/);
  await capture(page,label+'-sol-childhood');
}

try {
  const adultWorld=at(solAdulthoodSlot);
  for(const engine of browsers) {
    const browser=await launch(engine);
    try {
      for(const phone of [false,true]) {
        const label=engine+(phone?'-phone':'-desktop');
        const context=await browser.newContext({viewport:phone?{width:390,height:900}:{width:1440,height:900},
          hasTouch:phone,deviceScaleFactor:phone?2:1,reducedMotion:'reduce'});
        const page=await context.newPage();
        const requests=[],errors=[];
        page.on('request',request=>requests.push(request.url()));
        page.on('pageerror',error=>errors.push(error.message));
        await page.goto(server.url('candidate'));
        await start(page,phone);
        assert.ok(!requests.some(url=>regionArt.test(url)));
        await load(page,at(1),phone);
        await selectAndFollow(page,0,phone);
        await scene(page,'Riverside Station');
        await activate(page,'step',phone);
        await scene(page,'Regional Train');
        await page.waitForFunction(()=>window.fieldGuideEvidence?.().actors.some(actor=>actor.id===0));
        await page.waitForLoadState('networkidle');
        await page.screenshot({path:resolve(output,label+'-regional-train.png')});
        assert.ok(requests.some(url=>url.includes('regional-train-v1')));
        await activate(page,'step',phone);
        await scene(page,'Willow Bay Station');
        assert.equal(await save(page,phone),townRecord(at(3)));

        await load(page,at(7,13),phone);
        await selectAndFollow(page,0,phone);
        await scene(page,'Night Market');
        await page.waitForLoadState('networkidle');
        await page.screenshot({path:resolve(output,label+'-night-market.png')});
        await activate(page,'step',phone);
        await page.waitForFunction(()=>window.fieldGuideEvidence?.().placeTitle!=='Night Market');
        await go(page,'perspective',0);
        await hasDetails(page,'Resident of Willow Bay');
        await hasDetails(page,/Portable skills · editing and layout/);
        await hasDetails(page,'Shared lesson scope closed');
        await page.screenshot({path:resolve(output,label+'-relocation.png'),fullPage:true});

        await load(page,at(60),phone);
        await journal(page,0,phone);
        await page.getByRole('button',{name:/the return journey is still ahead/i}).waitFor({state:'attached'});
        await selectAndFollow(page,0,phone);
        await scene(page,'Night Market');
        for(const tick of [61,62,63]) {
          await activate(page,'step',phone);
          await page.waitForFunction(tick=>window.fieldGuideEvidence?.().tick===tick,tick);
        }
        await scene(page,'Riverside Station');
        await journal(page,0,phone);
        await page.getByRole('button',{name:/returned to Riverside by train/i}).waitFor({state:'attached'});

        await load(page,at(10),phone);
        await selectAndFollow(page,21,phone);
        await page.waitForFunction(()=>document.querySelector('.summary').textContent.includes('Private context'));
        assert.doesNotMatch(await page.locator('.reading').textContent(),privateWords);
        assert.ok(!requests.some(url=>url.includes('clinic-reception-v1')));
        await journal(page,21,phone);
        await page.getByRole('button',{name:/completed a consented visit/i}).waitFor({state:'attached'});
        await go(page,'town');
        assert.doesNotMatch(await page.locator('.reading').textContent(),privateWords);
        assert.deepEqual((await new AxeBuilder({page}).analyze()).violations.map(row=>row.id),[]);
        for(const width of [320,360,390,412,768,1440]) {
          await page.setViewportSize({width,height:900});
          await page.waitForFunction(width=>document.documentElement.scrollWidth===width,width);
        }
        const restoredWidth=phone?390:1440;
        await page.setViewportSize({width:restoredWidth,height:900});
        await page.waitForFunction(width=>parseFloat(document.querySelector('canvas').style.width)===width,restoredWidth);
        await characterPilot(page,phone,label,adultWorld);
        assert.deepEqual(errors,[]);
        const sceneLoads=await page.evaluate(pattern=>performance.getEntriesByType('resource')
          .filter(row=>new RegExp(pattern).test(row.name))
          .map(row=>({asset:new URL(row.name).pathname.split('/').at(-1),durationMs:row.duration,bodyBytes:row.decodedBodySize})),
          regionArt.source);
        assert.ok(sceneLoads.some(row=>row.asset.includes('regional-market-v1')&&row.bodyBytes>0));
        records.push({sceneLoads,engine,viewport:label,rail:'departure, in transit, and arrival',market:'relocation and separate return after the optional visit',
          care:'resident journal only',pilot:'dated portraits, proof and print, addressed impressions',
          replay:'exact export',axeViolations:0,widths:[320,360,390,412,768,1440]});
        await context.close();
      }

      const context=await browser.newContext({offline:true,viewport:{width:390,height:900},hasTouch:true});
      const page=await context.newPage();
      const requests=[];
      page.on('request',request=>{if(/^https?:/.test(request.url()))requests.push(request.url());});
      await page.goto(pathToFileURL(resolve(bundle,'living-town.html')).href);
      await start(page,true);
      await load(page,at(13),true);
      await go(page,'perspective',0);
      await hasDetails(page,'Independent print');
      await hasDetails(page,'Wearing a teal enamel pin');
      await journal(page,0,true);
      await page.getByRole('button',{name:/solo project/i}).waitFor({state:'attached'});
      await go(page,'perspective',0);
      await hasDetails(page,'Shared lesson scope closed');
      await hasDetails(page,/Portable skills · editing and layout/);
      await load(page,at(97),true);
      await go(page,'perspective',21);
      await hasDetails(page,'Merrow · Age 74');
      await hasDetails(page,/Archived · /);
      await page.screenshot({path:resolve(output,engine+'-offline-archive.png'),fullPage:true});
      assert.equal(await save(page,true),townRecord(at(97)));
      assert.deepEqual(requests,[]);
      records.push({engine,offline:true,replay:'portable skill, closed scope, archived elder, exact export'});
      await context.close();
    } finally { await browser.close(); }
  }
} finally { server.close(); }
await writeFile(resolve(output,'browser-results.json'),JSON.stringify(records,null,2)+'\n');
console.log(JSON.stringify(records));
