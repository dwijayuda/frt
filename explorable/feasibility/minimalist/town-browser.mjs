// Review-only served browser smoke of the real Town-backed adapter.
// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {resolve,extname} from 'node:path';
const require=createRequire(new URL('../../../worlds/package.json',import.meta.url));
const {chromium,firefox}=require('playwright');
const AxeBuilder=require('@axe-core/playwright').default;
const root=resolve('e1rm-review/town-preview'),out=resolve('e1rm-review'),results=[];
const server=createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 const file=resolve(root,'.'+pathname);
 if(!file.startsWith(root+'/')||!existsSync(file)||!['.html','.js','.css'].includes(extname(file))){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.css':'text/css'}[extname(file)]});res.end(readFileSync(file));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port+'/town.html';
try{
 for(const [engine,driver] of [['chromium',chromium],['firefox',firefox]]){
  const b=await driver.launch();
  try{for(const width of [320,390,768,1440]){
   const context=await b.newContext({viewport:{width,height:900},reducedMotion:'reduce'});const p=await context.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(base);await p.locator('.person').first().waitFor();
   for(const [model,count] of [['small',16],['calendar',32]]){
    await p.locator('#model').selectOption(model);
    assert.equal(await p.locator('.person').count(),count);
    const timings=await p.evaluate(()=>Array.from({length:8},()=>{const start=performance.now();document.getElementById('step').click();document.body.getBoundingClientRect();return performance.now()-start}));
    assert.equal(await p.locator('#clock').textContent(),'Moment 8');
    await p.locator('#people').click();await p.locator('[data-person="0"]').click();
    assert.equal(await p.locator('[data-person="0"]').getAttribute('aria-pressed'),'true');
    assert.equal(await p.locator('.person').count(),count);
    await p.locator('#places').click();
    const geometry=await p.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
    await p.screenshot({path:resolve(out,'town-'+engine+'-'+width+'-'+model+'.png'),fullPage:true});
    assert.ok(geometry.scroll<=geometry.width,JSON.stringify({engine,width,model,geometry}));
    for(const button of await p.getByRole('button').all()){const r=await button.boundingBox();if(r)assert.ok(r.width>=44&&r.height>=44,JSON.stringify({engine,width,model,r}))}
    const axe=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    assert.deepEqual(axe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[],JSON.stringify({engine,width,model}));
    if(width===390&&model==='small'){
     await p.locator('#speed').selectOption('450');await p.locator('#play').click();
     await p.waitForFunction(()=>Number(document.getElementById('clock').textContent.match(/\d+/)[0])>=10);
     await p.locator('#play').click();const paused=await p.locator('#clock').textContent();await p.waitForTimeout(650);assert.equal(await p.locator('#clock').textContent(),paused);
    }
    await p.locator('#restart').click();assert.equal(await p.locator('#clock').textContent(),'Moment 0');
    assert.deepEqual(errors,[]);results.push({engine,width,model,count,axeViolations:0,timingsMs:timings});
   }
   await context.close();
  }}finally{await b.close()}
 }
 console.log('E1RM_TOWN_BROWSER_CASES '+results.length);
}finally{writeFileSync(resolve(out,'town-browser-results.json'),JSON.stringify(results,null,2));server.close()}
