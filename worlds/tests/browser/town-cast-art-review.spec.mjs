import {test,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {residentCast,CAST_ART_VERSIONS,CAST_ART_VERSION,castArtKeys,castArtFiles} from '../../src/town-cast.ts';
import {createTown,advanceTown,defaults,townRecord,CURATED_MODEL} from '../../src/town.ts';
import {riversideStaging} from '../../src/riverside-staging.ts';
const version=[...CAST_ART_VERSIONS].reverse().find(v=>castArtFiles(v).every(file=>existsSync(new URL('../../art/characters/production/'+file,import.meta.url))))??CAST_ART_VERSION;

test('review decoded runtime cast atlases, not generated concept boards',async({page},testInfo)=>{
 test.setTimeout(90_000);
 await page.setViewportSize({width:1440,height:900});
 await page.goto('./#town/research');
 await page.getByRole('button',{name:'Start Coherent Residents preview'}).click();
 await page.getByRole('navigation',{name:'Town navigation'}).getByRole('link',{name:'Town',exact:true}).click();
 await expect(page.locator('[data-town-agent]')).toHaveCount(32);
 const expected=castArtKeys(version);
 await expect(page.locator('[data-town-agent][data-art-pending="false"]')).toHaveCount(expected.length);
 const result=await page.evaluate(async({profiles,version})=>{
   // Use exact URLs from the game's actor markup, not independent art assignments.
   const root=document.createElement('section');
   root.id='cast-asset-review';root.style.cssText='box-sizing:border-box;width:1360px;padding:20px;background:#fbf6e9;color:#343b36;font:14px system-ui;';
   const title=document.createElement('h1');title.textContent='Runtime art review · '+version;root.append(title);
   const note=document.createElement('p');note.textContent='Decoded game assets; 96×144 source cells displayed at 48×72. This diagnostic is not a gameplay screenshot or visual acceptance.';root.append(note);
   const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;';root.append(grid);
   const urlOf=value=>{const m=value.trim().match(/^url\((.*)\)$/);if(!m)throw Error('Missing CSS image URL');return m[1].replace(/^["']|["']$/g,'');};
   const load=async url=>{const img=new Image();img.src=url;await img.decode();return img;};
   const labels=['Idle','Travel A','Passing/reset','Travel B','Read','Work','Greet','Listen'];
   const records=[];
   for(const p of profiles){
    const actor=document.querySelector('[data-town-agent="'+p.id+'"]');
    if(!actor)throw Error('Missing actor '+p.id);
    const art=actor.querySelector('.town-riverside-sprite');
    const portrait=await load(actor.querySelector('img').src);
    const card=document.createElement('article');card.style.cssText='display:flex;gap:10px;align-items:flex-start;padding:8px;border:1px solid #d8cdb8;border-radius:8px;background:#fffdf6;';grid.append(card);
    portrait.style.cssText='width:72px;height:72px;object-fit:contain;flex:none;';card.append(portrait);
    const info=document.createElement('div');info.style.cssText='min-width:0;flex:1;';card.append(info);
    const label=document.createElement('strong');label.textContent=p.name+' · '+p.age+' · '+p.occupation;info.append(label);
    const rec={id:p.id,name:p.name,design:actor.dataset.castDesign,pending:!art,portrait:[portrait.naturalWidth,portrait.naturalHeight],frames:[],warnings:[]};records.push(rec);
    if(!art){const missing=document.createElement('p');missing.textContent='Illustration pending';info.append(missing);continue;}
    const row=document.createElement('div');row.style.cssText='display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:2px;margin-top:6px;';info.append(row);
    for(const [kind,offset] of [['--atlas',0],['--activities',4]]){
      const img=await load(urlOf(art.style.getPropertyValue(kind)));
      if(img.naturalWidth!==384||img.naturalHeight!==144)throw Error(p.name+' atlas dimensions: '+img.naturalWidth+'x'+img.naturalHeight);
      let previous;
      for(let i=0;i<4;i++){
       const canvas=document.createElement('canvas');canvas.width=96;canvas.height=144;const ctx=canvas.getContext('2d',{willReadFrequently:true});
       ctx.drawImage(img,96*i,0,96,144,0,0,96,144);
       const pixels=ctx.getImageData(0,0,96,144).data;
       let x0=96,y0=144,x1=-1,y1=-1,visible=0,changed=0;
       for(let k=0;k<96*144;k++){
        const a=pixels[k*4+3];
        if(a>=32){const x=k%96,y=Math.floor(k/96);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);visible++;}
        if(previous&&(a>=32||previous[k*4+3]>=32)&&[0,1,2,3].some(c=>Math.abs(pixels[k*4+c]-previous[k*4+c])>16))changed++;
       }
       const bounds=visible?[x0,y0,x1,y1]:null;
       if(!visible)throw Error(p.name+' empty frame '+labels[offset+i]);
       if(x0===0||x1===95||y0===0||y1===143)rec.warnings.push(labels[offset+i]+': alpha touches cell edge');
       if(y1>140)rec.warnings.push(labels[offset+i]+': below nominal foot anchor');
       if(previous&&changed===0)rec.warnings.push(labels[offset+i]+': identical to previous frame at threshold');
       rec.frames.push({pose:labels[offset+i],bounds,visiblePixels:visible,changedPixelsFromPrevious:previous?changed:null});
       previous=pixels;
       const cell=document.createElement('div');cell.style.cssText='text-align:center;font:10px system-ui;color:#59645a;';canvas.style.cssText='display:block;width:48px;height:72px;margin:auto;';cell.append(canvas,labels[offset+i]);row.append(cell);
      }
    }
   }
   document.body.append(root);
   return {version,alphaThreshold:32,changedChannelThreshold:16,records,limitations:['Pixel differences are not gait verification.','Bounds include furniture and props; they are not body measurements.','Art age, identity, consistency and visual style need human review.']};
 },{profiles:residentCast,version});
 expect(result.records.filter(r=>!r.pending).map(r=>r.design).sort()).toEqual([...expected].sort());
 expect(result.records.filter(r=>!r.pending).every(r=>r.frames.length===8&&r.portrait[0]===128&&r.portrait[1]===128)).toBe(true);
 await writeFile(testInfo.outputPath('reference-review-cast-art-metrics.json'),JSON.stringify(result,null,2)+'\n');
 await page.locator('#cast-asset-review').screenshot({path:testInfo.outputPath('reference-review-cast-art-sheet.png'),timeout:30_000});
 await page.evaluate(()=>{
   const board=document.createElement('section');
   board.id='cast-portrait-review';
   board.style.cssText='width:1180px;padding:20px;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:8px;background:#fbf6e9;color:#343b36;text-align:center;';
   for(const card of document.querySelectorAll('#cast-asset-review article')){
     const person=document.createElement('figure');
     person.style.cssText='margin:0;padding:8px;background:#fffdf6;border:1px solid #d8cdb8;border-radius:8px;';
     const portrait=card.querySelector('img').cloneNode();
     portrait.style.cssText='width:112px;height:112px;object-fit:contain;';
     const caption=document.createElement('figcaption');
     caption.style.cssText='font:13px system-ui;';
     caption.textContent=card.querySelector('strong').textContent;
     person.append(portrait,caption);board.append(person);
   }
   document.body.append(board);
 });
 await page.locator('#cast-portrait-review').screenshot({path:testInfo.outputPath('reference-review-cast-portraits.png')});
});

// Sample the actual CSS animation at deterministic times, independently of
// simulation speed. This verifies frame selection, not the artwork's gait.
test('runtime walk animation selects travel cells and reduced motion uses idle',async({page})=>{
 await page.goto('./#town/research');
 await page.getByRole('button',{name:'Start Coherent Residents preview'}).click();
 await page.getByRole('navigation',{name:'Town navigation'}).getByRole('link',{name:'Town',exact:true}).click();
 const actor=page.locator('.town-riverside-actor[data-art-pending="false"]:visible').first();
 await expect(actor).toBeVisible();
 const samples=await actor.evaluate(button=>{
   button.classList.add('town-riverside-walking');
   const sprite=button.querySelector('.town-riverside-sprite');
   const animation=sprite.getAnimations().find(a=>a.animationName==='town-walk');
   if(!animation)throw Error('Missing walking animation');
   animation.pause();
   const duration=Number(animation.effect.getTiming().duration);
   const positions=[.125,.375,.625,.875].map(f=>{
     animation.currentTime=duration*f;
     return parseFloat(getComputedStyle(sprite).backgroundPositionX);
   });
   const frames=animation.effect.getKeyframes();
   return {positions,end:parseFloat(frames.at(-1).backgroundPositionX)};
 });
 for(const [i,expected] of [33.333,66.666,100,66.666].entries())expect(samples.positions[i]).toBeCloseTo(expected,2);
 expect(samples.end).toBeCloseTo(33.333,2);
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect.poll(()=>actor.locator('.town-riverside-sprite').evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
});

test('a curated town step renders travel and arrives at its activity',async({page},testInfo)=>{
  let before=createTown({...defaults,seed:73,castArtVersion:version},CURATED_MODEL);
  let destination;
  for(let slot=0;slot<48;slot++){
    const after=advanceTown(before);
    destination=[...riversideStaging(after)].find(([id,scene])=>{
      const first=before.people[id].venue, last=after.people[id].venue;
      return first<5 && first!==last && id===10 && scene.pose==='listen';
    });
    if(destination)break;
    before=after;
  }
  expect(destination).toBeDefined();
  const [id,scene]=destination;
  await page.setViewportSize({width:1440,height:900});
  await page.goto('./#town/research');
  await page.getByLabel('Import town replay').setInputFiles({
    name:'travel.json',mimeType:'application/json',buffer:Buffer.from(townRecord(before)),
  });
  await expect(page.getByText('Replayed the imported town.',{exact:true})).toBeVisible();
  await page.getByRole('navigation',{name:'Town navigation'}).getByRole('link',{name:'Town',exact:true}).click();
  const picker=page.getByLabel('Find a resident');
  await picker.selectOption(String(id));
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.getByRole('button',{name:'Next moment',exact:true}).evaluate(button=>{
    button.click();
    for(const moving of document.querySelectorAll('.town-riverside-walking')){
      for(const animation of moving.getAnimations({subtree:true}))animation.pause();
    }
  });
  const actor=page.locator('[data-town-agent="'+id+'"]');
  await expect(actor).toHaveClass(/town-riverside-walking/);
  const poses=await actor.evaluate(button=>{
    const sprite=button.querySelector('.town-riverside-sprite');
    const walk=sprite.getAnimations().find(a=>a.animationName==='town-walk');
    const route=button.getAnimations()[0];
    return {cycle:Number(walk.effect.getTiming().duration),route:Number(route.effect.getTiming().duration)};
  });
  for(let frame=0;frame<8;frame++){
    const t=(frame+0.5)*poses.cycle/4;
    await page.evaluate(time=>{
      for(const moving of document.querySelectorAll('.town-riverside-walking')){
        for(const animation of moving.getAnimations({subtree:true}))animation.currentTime=time;
      }
    },Math.min(t,poses.route-1));
    await page.screenshot({path:testInfo.outputPath('reference-review-curated-travel-'+frame+'.png')});
  }
  await page.evaluate(()=>{
    for(const moving of document.querySelectorAll('.town-riverside-walking')){
      for(const animation of moving.getAnimations())animation.finish();
    }
  });
  await expect(actor).not.toHaveClass(/town-riverside-walking/);
  await expect(actor).toHaveAttribute('data-riverside-pose',scene.pose);
  await expect(actor.locator('.town-riverside-sprite')).toHaveCSS('background-image',/-activities[^"]+\.(?:png|webp)/);
  await page.screenshot({path:testInfo.outputPath('reference-review-curated-travel-arrival.png')});
});
