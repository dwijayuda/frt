// Scoped browser feasibility smoke; does not replace actual human AT/zoom review.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
const require=createRequire(new URL('../../../worlds/package.json',import.meta.url));
const {chromium,firefox}=require('playwright');
const AxeBuilder=require('@axe-core/playwright').default;
const root=resolve('explorable/feasibility/minimalist'),out=resolve('e1rm-review');
mkdirSync(out,{recursive:true});
const server=createServer((req,res)=>{
 const p=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
 if(!['index.html','model.mjs','view.mjs','app.mjs'].includes(p)){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':p.endsWith('.html')?'text/html':'text/javascript'});res.end(readFileSync(resolve(root,p)));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port,results=[];
try{
 for(const [engine,driver] of [['chromium',chromium],['firefox',firefox]]){
  const b=await driver.launch();
  try{for(const width of [320,390,768,1440]){
   const context=await b.newContext({viewport:{width,height:900},reducedMotion:'reduce'});const p=await context.newPage();
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(base);await p.locator('.person').first().waitFor();
   assert.equal(await p.locator('.person').count(),8);
   const audit=async stage=>{
    const geometry=await p.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('body *')].map(e=>({tag:e.tagName,cls:typeof e.className==='string'?e.className:'svg',r:e.getBoundingClientRect().right,sw:e.scrollWidth,cw:e.clientWidth})).filter(e=>e.r>innerWidth+1).slice(0,20)}));
    await p.screenshot({path:resolve(out,engine+'-'+width+'-'+stage+'.png'),fullPage:true});
    assert.ok(geometry.scroll<=geometry.width,JSON.stringify({engine,width,stage,geometry}));
    for(const el of await p.getByRole('button').all()){const r=await el.boundingBox();if(r)assert.ok(r.width>=44&&r.height>=44,JSON.stringify({engine,width,stage,r}))}
    const a=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    assert.deepEqual(a.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[],JSON.stringify({engine,width,stage}));
    results.push({engine,width,stage,axeViolations:0});
   };
   await audit('ready');await p.getByText('Try a different world',{exact:true}).click();await p.locator('#bridge').check();await p.locator('#align').check();
   await p.locator('#next').focus();await p.keyboard.press('Enter');
   await audit('morning');await p.locator('#next').click();
   assert.deepEqual(await p.locator('#metrics strong').allTextContents(),['13','3','3']);assert.equal(await p.locator('.cue').count(),4);
   await p.locator('#people').click();assert.equal(await p.locator('.person').count(),8);
   await p.locator('[data-person="4"]').click();assert.equal(await p.locator('[data-person="4"]').getAttribute('aria-pressed'),'true');
   await audit('resident-list');await p.locator('#places').click();await audit('afternoon');
   await p.locator('#decline').check();await p.locator('#next').click();await p.locator('#next').click();
   assert.deepEqual(await p.locator('#metrics strong').allTextContents(),['13','3','2']);assert.equal(await p.locator('.cue').count(),2);assert.ok(!(await p.locator('[data-person="4"]').getAttribute('aria-label')).includes('Talking'));
   await audit('no-opt-in');await p.locator('#reset').click();assert.equal(await p.locator('#clock').textContent(),'Ready');
   assert.deepEqual(errors,[]);await context.close();
  }}finally{await b.close()}
 }
 console.log('E1RM_BROWSER_CASES '+results.length);
}finally{writeFileSync(resolve(out,'browser-results.json'),JSON.stringify(results,null,2));server.close()}
