import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
const require=createRequire(new URL('../../worlds/package.json',import.meta.url));
const {chromium,firefox}=require('playwright');
const {expect}=require('@playwright/test');
const axeModule=require('@axe-core/playwright');
const AxeBuilder=axeModule.default||axeModule.AxeBuilder;
const dist=resolve('explorable/dist'), out=resolve('explorable-review-e1');
mkdirSync(out,{recursive:true});
const prefix='/frt/explorable/play/';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.ttf':'font/ttf','.txt':'text/plain','.md':'text/plain'};
const server=createServer((req,res)=>{
 try{
  const pathname=new URL(req.url,'http://localhost').pathname;
  if(!pathname.startsWith(prefix))throw Error('Outside pilot');
  const file=resolve(dist,decodeURIComponent(pathname.slice(prefix.length)||'index.html'));
  if(!file.startsWith(dist+'/'))throw Error('Outside distribution');
  const body=readFileSync(file);
  res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'});res.end(body);
 }catch{res.writeHead(404);res.end('Not found')}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port+prefix;
const results=[];
const reflowResults=[];
try{
 for(const [engineName,engine] of [['chromium',chromium],['firefox',firefox]]){
  const browser=await engine.launch();
  try{
   for(const width of [320,390,768,1440]){
    const context=await browser.newContext({viewport:{width,height:900},hasTouch:width===390,reducedMotion:'reduce'});
    const page=await context.newPage();const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('requestfailed',r=>errors.push(r.url()));
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
    page.on('request',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('data:'))errors.push('unexpected request '+r.url())});
    const activate=async locator=>{if(width===390)await locator.tap();else await locator.click()};
    const next=()=>activate(page.getByRole('button',{name:'Next →',exact:true}));
    const audit=async(id)=>{
     const a=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
     assert.deepEqual(a.violations.map(x=>({id:x.id,nodes:x.nodes.map(n=>n.target)})),[]);
     return a.violations.length;
    };
    const scene=async(id)=>{
     await expect(page.locator('[data-scene]')).toHaveAttribute('data-scene',id);
     await page.evaluate(async()=>{await document.fonts.load('20px "Patrick Hand"');await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))});
     assert.equal(await page.evaluate(()=>[...document.fonts].some(f=>f.family.includes('Patrick Hand')&&f.status==='loaded')),true);
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
     const buttons=await page.getByRole('button').all();
     for(const b of buttons){const rect=await b.boundingBox();if(rect)assert.ok(rect.height>=44 && rect.width>=44,JSON.stringify({engine:engineName,width,scene:id,control:await b.textContent(),rect}))}
     const axeViolations=await audit(id);
     await page.screenshot({path:resolve(out,engineName+'-'+width+'-'+id+'.png'),fullPage:true,animations:'disabled'});
     results.push({engine:engineName,width,scene:id,axeViolations});
    };
    await page.goto(base);await scene('cover');
    await page.getByRole('link',{name:'Skip to lesson'}).focus();await page.keyboard.press('Enter');
    await expect(page.locator('#main')).toBeFocused();
    await activate(page.getByRole('button',{name:'Begin →'}));await scene('encounter');
    await expect(page.locator('#scene-title')).toBeFocused();
    await next();await scene('predict');
    await expect(page.getByRole('button',{name:'Next →',exact:true})).toBeDisabled();
    const prediction=page.getByRole('button',{name:'I’m unsure',exact:true});
    await prediction.focus();await page.keyboard.press('Enter');
    await expect(prediction).toHaveAttribute('aria-pressed','true');
    await next();await scene('alex');
    assert.equal(await page.getByRole('article').count(),2);
    assert.deepEqual(await page.locator('[data-world]').evaluateAll(bs=>bs.map(b=>b.dataset.world)),['0','1']);
    assert.equal(await page.getByText('Hypothetical actual world',{exact:true}).count(),0);
    await activate(page.locator('[data-world="1"]'));
    await expect(page.locator('#possibility-feedback')).toContainText('only one');
    await activate(page.locator('[data-world="0"]'));
    await expect(page.locator('#possibility-feedback')).toContainText('both like');
    await audit('alex-selected');await page.screenshot({path:resolve(out,engineName+'-'+width+'-alex-selected.png'),fullPage:true});
    await next();await scene('mira');
    assert.deepEqual(await page.locator('[data-world]').evaluateAll(bs=>bs.map(b=>b.dataset.world)),['0','2']);
    await activate(page.locator('[data-world="2"]'));await expect(page.locator('#possibility-feedback')).toContainText('only one');
    await next();await scene('analyst');
    await expect(page.getByText('Does Alex know both like each other?')).toContainText('No');
    await expect(page.getByText('Does Mira know both like each other?')).toContainText('No');
    await activate(page.locator('summary'));await expect(page.getByText('Exactly three worlds',{exact:false})).toBeVisible();
    await audit('analyst-sources');await page.screenshot({path:resolve(out,engineName+'-'+width+'-analyst-sources.png'),fullPage:true});
    await next();await scene('transfer');await activate(page.getByRole('button',{name:'Yes',exact:true}));
    await expect(page.locator('#feedback')).toContainText('Not necessarily');
    await activate(page.getByRole('button',{name:'No',exact:true}));await expect(page.locator('#feedback')).toContainText('Exactly');
    await audit('transfer-feedback');await page.screenshot({path:resolve(out,engineName+'-'+width+'-transfer-feedback.png'),fullPage:true});
    await next();await scene('context');await activate(page.getByRole('button',{name:'Not necessarily',exact:true}));await expect(page.locator('#feedback')).toContainText('source');
    await next();await scene('recap');await expect(page.getByText('Chapter 2 is not available yet.')).toBeVisible();
    await expect(page.getByRole('link',{name:'Explore the existing Living Town (advanced)'})).toHaveAttribute('href','https://dwijayuda.github.io/frt/worlds/play/');
    await activate(page.getByRole('button',{name:'← Back'}));await expect(page.locator('[data-scene]')).toHaveAttribute('data-scene','context');
    await page.reload();await expect(page.getByRole('button',{name:'Not necessarily',exact:true})).toHaveAttribute('aria-pressed','true');
    await page.goto(base+'#c01/alex');await expect(page.locator('[data-scene]')).toHaveAttribute('data-scene','alex');
    await next();await expect(page.locator('[data-scene]')).toHaveAttribute('data-scene','mira');
    await page.goBack();await expect(page.locator('[data-scene]')).toHaveAttribute('data-scene','alex');
    await page.goForward();await expect(page.locator('[data-scene]')).toHaveAttribute('data-scene','mira');
    await activate(page.getByRole('button',{name:'Restart chapter'}));await expect(page.locator('[data-scene]')).toHaveAttribute('data-scene','cover');
    await page.goto(base+'#c01/predict');await expect(page.getByRole('button',{name:'Next →',exact:true})).toBeDisabled();
    await page.goto(base+'#not-a-chapter');await expect(page.locator('[data-scene]')).toHaveAttribute('data-scene','cover');
    assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion:reduce)').matches),true);
    assert.deepEqual(errors,[]);
    await context.close();
   }
   const fallback=await browser.newPage({viewport:{width:320,height:900}});
   await fallback.route('**/*.ttf',r=>r.abort());await fallback.goto(base+'#c01/alex');
   await fallback.evaluate(()=>document.fonts.ready);
   assert.equal(await fallback.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   await expect(fallback.locator('#scene-title')).toBeVisible();
   await fallback.screenshot({path:resolve(out,engineName+'-320-font-fallback.png'),fullPage:true});
   await fallback.close();
   // 320 CSS px corresponds to 400% reflow on a 1280px-wide viewport; text enlargement is tested separately.
   const zoom=await browser.newPage({viewport:{width:320,height:256},reducedMotion:'reduce'});
   for(const id of ['cover','alex','analyst','transfer','context','recap']){
    await zoom.goto(base+'#c01/'+id);
    await expect(zoom.locator('[data-scene]')).toHaveAttribute('data-scene',id);
    await zoom.evaluate(async()=>{await document.fonts.ready;document.documentElement.style.fontSize='40px'});
    assert.equal(await zoom.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,engineName+' reflow '+id);
    const resetControls=await zoom.locator('[data-action=reset]').all();
    assert.equal(resetControls.length,id==='recap'?2:1);
    for(const control of resetControls){
     await control.scrollIntoViewIfNeeded();await expect(control).toBeVisible();
     const rect=await control.boundingBox();assert.ok(rect&&rect.width>=44&&rect.height>=44,JSON.stringify({engine:engineName,scene:id,control:await control.textContent(),rect}));
    }
    reflowResults.push({engine:engineName,scene:id,width:320,height:256,rootFontSize:'40px'});
    await zoom.screenshot({path:resolve(out,engineName+'-reflow-'+id+'.png'),fullPage:true});
   }
   await zoom.close();
  }finally{await browser.close()}
 }
 writeFileSync(resolve(out,'browser-results.json'),JSON.stringify(results,null,2));
 writeFileSync(resolve(out,'reflow-results.json'),JSON.stringify(reflowResults,null,2));
 console.log('E1_BROWSER_SCENES '+results.length);
}finally{writeFileSync(resolve(out,'browser-partial-results.json'),JSON.stringify(results,null,2));server.close()}
