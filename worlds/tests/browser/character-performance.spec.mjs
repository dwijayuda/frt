import {test,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {createTown,defaults,CURATED_MODEL,townRecord} from '../../src/town.ts';
import {CAST_ART_VERSION} from '../../src/town-cast.ts';
import {COLD_LIMIT_BYTES,DEFER_OPTIMIZATION} from '../../scripts/stage35b-budgets.mjs';

const nav=(page,name)=>page.getByRole('navigation',{name:'Town navigation'}).getByRole('link',{name,exact:true});
const origins={canonical:'http://127.0.0.1:4178/',candidate:'http://127.0.0.1:4179/'};

test('paired cold gameplay and district/history resource profiles',async({browser,browserName},testInfo)=>{
  test.skip(DEFER_OPTIMIZATION,'Repeated paired performance profiling deferred to LT7; ordinary functional regressions remain required');
  test.skip(process.env.FRT_PROFILE_CANONICAL!=='1','Paired build not requested');
  test.setTimeout(180_000);
  const results=[];
  for(let repeat=0;repeat<3;repeat++){
    // Alternate ordering to avoid always favouring the second browser context.
    const order=repeat%2?['candidate','canonical']:['canonical','candidate'];
    for(const edition of order){
      const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
      try{
        const page=await context.newPage();
        await page.addInitScript(()=>performance.setResourceTimingBufferSize(2000));
        const cdp=browserName==='chromium'?await context.newCDPSession(page):null;
        if(cdp)await cdp.send('Performance.enable');
        const scriptTime=async()=>cdp?(await cdp.send('Performance.getMetrics')).metrics.find(x=>x.name==='ScriptDuration')?.value??null:null;
        const phase=async(name,action,navigation=false)=>{
          if(!navigation)await page.evaluate(()=>performance.clearResourceTimings());
          const scriptStart=await scriptTime(),start=performance.now();
          await action();
          await page.waitForLoadState('networkidle');
          const elapsedMs=performance.now()-start,scriptEnd=await scriptTime();
          const resources=await page.evaluate(includeNavigation=>{
            const entries=[...(includeNavigation?performance.getEntriesByType('navigation'):[]),...performance.getEntriesByType('resource')];
            const network=entries.filter(e=>e.name.startsWith(location.origin+'/'));
            return {requests:network.length,transferBytes:network.reduce((n,e)=>n+e.transferSize,0),
              encodedBytes:network.reduce((n,e)=>n+e.encodedBodySize,0),
              decodedBytes:network.reduce((n,e)=>n+e.decodedBodySize,0),
              assets:network.filter(e=>/\.(png|webp)$/.test(new URL(e.name).pathname)).map(e=>({
                file:new URL(e.name).pathname.split('/').at(-1),transferBytes:e.transferSize}))};
          },navigation);
          return {name,elapsedMs,scriptMs:scriptStart===null||scriptEnd===null?null:(scriptEnd-scriptStart)*1000,...resources};
        };
        const phases=[];
        phases.push(await phase('cold-default',async()=>{
          await page.goto(origins[edition]+'#town');
          await expect(page.locator('[data-town-agent]').first()).toBeVisible();
        },true));
        phases.push(await phase('calendar-riverside',async()=>{
          await nav(page,'Research Desk').click();
          await page.getByRole('button',{name:'Start Calendar & Life History preview',exact:true}).click();
          await nav(page,'Town').click();
          await expect(page.locator('[data-town-agent]')).toHaveCount(32);
          await page.getByLabel('Map style').selectOption('riverside');
          await expect(page.locator('.town-environment-light')).toHaveAttribute('data-light-district','riverside');
        }));
        phases.push(await phase('hill-campus',async()=>{
          await page.getByLabel('Map style').selectOption('campus');
          await expect(page.locator('.town-environment-light')).toHaveAttribute('data-light-district','campus');
        }));
        phases.push(await phase('historical-v1-import',async()=>{
          await nav(page,'Research Desk').click();
          const record=JSON.parse(townRecord(createTown({...defaults,castArtVersion:CAST_ART_VERSION},CURATED_MODEL)));
          record.tick=42;
          await page.getByLabel('Import town replay').setInputFiles({name:'historical-v1.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(record))});
          await expect(page.locator('[data-town-status]')).toHaveText('Replayed the imported town.');
          await nav(page,'Town').click();
          await expect(page.locator('[data-town-agent][data-art-pending="true"]')).toHaveCount(24);
        }));
        expect(phases[0].transferBytes).toBeGreaterThan(0);
        if(edition==='candidate')expect(phases[0].transferBytes).toBeLessThan(COLD_LIMIT_BYTES);
        results.push({edition,repeat,phases});
      }finally{await context.close();}
    }
  }
  const report={browserName,results,limitations:['Fresh context per sequence; later phases share its cache.',
    'Elapsed includes network-idle wait; CDP ScriptDuration is not a parse-only metric.',
    'Identical Python static HTTP servers without compression; local measurements, not public network or device performance.']};
  console.log('STAGE35B_PAIRED_PROFILE '+JSON.stringify(report));
  await writeFile(testInfo.outputPath('reference-review-paired-profile.json'),JSON.stringify(report,null,2)+'\n');
});
