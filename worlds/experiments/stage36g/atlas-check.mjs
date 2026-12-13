import assert from 'node:assert/strict';
import {mkdir,readdir,stat} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {CALENDAR_MODEL} from '../../src/town.ts';
import {DEFER_OPTIMIZATION} from '../../scripts/stage35b-budgets.mjs';
import {browsers,launch} from '../stage36a/evidence.mjs';
import {activate,evidenceFrame,serveBundles} from './qualification-tools.mjs';

const hosted=resolve('dist/hosted'), offline=resolve('dist/living-town.html');
const output=resolve('../../test-results/atlas-companion');
await mkdir(output,{recursive:true});
const bytes=(await Promise.all((await readdir(hosted,{recursive:true,withFileTypes:true})).filter(f=>f.isFile())
  .map(f=>stat(resolve(f.parentPath,f.name))))).reduce((n,f)=>n+f.size,0);
console.log('LT1_COMPANION_SIZE '+JSON.stringify({hostedBytes:bytes,offlineBytes:(await stat(offline)).size,
  historicalStage7Ceiling:13000000,ceilingMet:bytes<13000000,hostedSizeMode:DEFER_OPTIMIZATION?'report-only':'strict'}));
if (!DEFER_OPTIMIZATION) assert.ok(bytes<13000000,'Atlas candidate exceeds historical Stage 7 hosted size ceiling');
else if (bytes>=13000000) console.warn('Living Town feature development: companion size exceeds previous publication ceiling; release optimization remains open.');
const server=await serveBundles({candidate:hosted});
try {
  for (const name of browsers) {
    const browser=await launch(name);
    try {
      for (const local of [false,true]) {
        const context=await browser.newContext({viewport:local?{width:390,height:844}:{width:1280,height:900},reducedMotion:'reduce'});
        try {
          const network=[];
          if(local)await context.route(/^https?:\/\//,route=>{
            network.push(route.request().url());
            return route.abort();
          });
          const page=await context.newPage();
          await page.goto(local?pathToFileURL(offline).href:server.url('candidate'));
          await page.waitForFunction(model=>window.fieldGuideEvidence?.().painting>0&&window.fieldGuideEvidence().model===model,CALENDAR_MODEL);
          await page.evaluate(()=>{location.hash='#research';});
          await page.waitForFunction(()=>window.fieldGuideEvidence?.().page==='research');
          const before=await evidenceFrame(page);
          assert.equal(before.playing,false);
          const [study]=await Promise.all([context.waitForEvent('page',{timeout:15000}),activate(page,'study-life-journeys')]);
          const errors=[];
          study.on('pageerror',error=>errors.push(error.message));
          await study.getByRole('heading',{name:'Life Journeys',exact:true}).waitFor({timeout:15000});
          await study.getByRole('link',{name:'Back to Relationship Atlas',exact:true}).click();
          await study.getByRole('heading',{name:'Relationship Atlas',exact:true}).waitFor({timeout:15000});
          assert.equal(await study.locator('[data-atlas-count]').textContent(),'455 matching entries · 455 catalog entries');
          await study.getByLabel('Availability',{exact:true}).selectOption('lesson');
          await study.getByRole('link',{name:/PHE:D01/}).click();
          await study.getByRole('link',{name:'Open C01 · Hidden mutuality'}).click();
          await study.getByRole('button',{name:'Inspect compatible histories'}).click();
          assert.equal(await study.locator('.atlas-cell tbody tr').count(),2);
          assert.equal(await study.locator('[data-atlas-analyst]').count(),0);
          assert.equal(await study.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
          await study.screenshot({path:resolve(output,'reference-review-atlas-'+name+'-'+(local?'offline':'hosted')+'.png'),fullPage:true});
          await study.getByRole('link',{name:'Back to Relationship Atlas',exact:true}).click();
          await study.getByRole('link',{name:/^Slow Burn/}).click();
          await study.getByRole('heading',{name:'Slow Burn',exact:true}).waitFor();
          await study.getByRole('button',{name:'Choose the shared task',exact:true}).click();
          assert.equal(await study.getByText('Curious',{exact:true}).count(),1);
          assert.equal(await study.getByRole('button',{name:'Choose the shared task',exact:true}).count(),0);
          assert.equal(await study.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
          await study.screenshot({path:resolve(output,'reference-review-lt2-'+name+'-'+(local?'offline':'hosted')+'.png'),fullPage:true});
          await study.getByRole('link',{name:'Back to Relationship Atlas',exact:true}).click();
          await study.getByRole('link',{name:/^Staying/}).click();
          await study.getByRole('heading',{name:'Staying',exact:true}).waitFor();
          await study.getByRole('button',{name:'End my participation',exact:true}).click();
          assert.equal(await study.locator('[data-lt3-outcome]').textContent(),'Episode closed. Physical location has not changed.');
          assert.equal(await study.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
          await study.screenshot({path:resolve(output,'reference-review-lt3-'+name+'-'+(local?'offline':'hosted')+'.png'),fullPage:true});
          await study.getByRole('link',{name:'Back to Relationship Atlas',exact:true}).click();
          await study.getByRole('link',{name:/^After Goodbye/}).click();
          await study.getByRole('heading',{name:'After Goodbye',exact:true}).waitFor();
          await study.getByRole('button',{name:'Continue without support',exact:true}).click();
          await study.getByRole('button',{name:'Choose my own studio task',exact:true}).click();
          assert.equal(await study.locator('[data-lt4-episode]').textContent(),'Episode closed. No romantic permission.');
          assert.equal(await study.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
          await study.screenshot({path:resolve(output,'reference-review-lt4-'+name+'-'+(local?'offline':'hosted')+'.png'),fullPage:true});
          await study.getByRole('link',{name:'Back to Relationship Atlas',exact:true}).click();
          await study.getByRole('link',{name:/^A Day of Possibilities/}).click();
          await study.getByRole('heading',{name:'A Day of Possibilities',exact:true}).waitFor();
          await study.getByRole('button',{name:'Follow my public position',exact:true}).click();
          assert.equal(await study.locator('[data-lt5-plate]').count(),0);
          await study.getByRole('button',{name:'Begin my visit',exact:true}).click();
          assert.equal(await study.locator('[data-lt5-phase]').textContent(),'Arrived at Riverside café.');
          await study.waitForFunction(()=>{const p=document.querySelector('[data-lt5-plate]');return p?.complete&&p.naturalWidth===1536;});
          await study.getByRole('button',{name:'Complete my own activity',exact:true}).click();
          assert.equal(await study.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
          await study.screenshot({path:resolve(output,'reference-review-lt5-'+name+'-'+(local?'offline':'hosted')+'.png'),fullPage:true});
          await study.getByRole('button',{name:'Leave independently',exact:true}).click();
          assert.equal(await study.locator('[data-lt5-plate]').count(),0);
          await study.getByRole('link',{name:'Back to Relationship Atlas',exact:true}).click();
          await study.getByRole('link',{name:'Open Life Journeys',exact:true}).click();
          await study.getByRole('button',{name:'Start my journey',exact:true}).click();
          await study.getByRole('button',{name:'Follow my public position',exact:true}).click();
          assert.equal(await study.locator('[data-lt6-plate]').count(),0);
          await study.getByRole('button',{name:'Cancel my bookshop appointment',exact:true}).click();
          await study.waitForFunction(()=>{const p=document.querySelector('[data-lt6-plate]');return p?.complete&&p.naturalWidth===1536;});
          assert.equal(await study.locator('[data-lt6-time]').textContent(),'Interval 1 of 1 · Present (paused)');
          await study.waitForFunction(()=>{const p=document.querySelector('[data-lt6-portrait]');return p?.complete&&p.naturalWidth>0;});
          await study.getByRole('button',{name:'Show record tools',exact:true}).click();
          await study.getByRole('button',{name:'Prepare scoped transcript',exact:true}).click();
          assert.equal(JSON.parse(await study.locator('[data-lt6-record]').inputValue()).rows.length,1);
          assert.equal(await study.getByRole('button',{name:'Prepare full fictional replay',exact:true}).count(),0);
          assert.equal(await study.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
          await study.screenshot({path:resolve(output,'reference-review-lt6-'+name+'-'+(local?'offline':'hosted')+'.png'),fullPage:true});
          assert.deepEqual(errors,[]);
          assert.deepEqual(network,[],'The standalone companion opened an HTTP request');
          const after=await evidenceFrame(page);
          assert.equal(after.tick,before.tick);
          assert.equal(after.model,CALENDAR_MODEL);
          console.log('LT1_COMPANION_PASS '+JSON.stringify({browser:name,edition:local?'offline':'hosted',tick:after.tick,model:after.model}));
          console.log('LT2_COMPANION_PASS '+JSON.stringify({browser:name,edition:local?'offline':'hosted',tick:after.tick,model:after.model,scenario:'slow-burn'}));
          console.log('LT3_COMPANION_PASS '+JSON.stringify({browser:name,edition:local?'offline':'hosted',tick:after.tick,model:after.model,scenario:'staying'}));
          console.log('LT4_COMPANION_PASS '+JSON.stringify({browser:name,edition:local?'offline':'hosted',tick:after.tick,model:after.model,scenario:'after-goodbye'}));
          console.log('LT5_COMPANION_PASS '+JSON.stringify({browser:name,edition:local?'offline':'hosted',tick:after.tick,model:after.model,scenario:'cafe'}));
          console.log('LT6_COMPANION_PASS '+JSON.stringify({browser:name,edition:local?'offline':'hosted',tick:after.tick,model:after.model,scenario:'life-journeys'}));
        } finally { await context.close(); }
      }
    } finally { await browser.close(); }
  }
} finally { server.close(); }
