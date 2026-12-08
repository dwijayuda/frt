import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {advanceTown, createTown, defaults, CONNECTED_MODEL, townRecord} from '../../src/town.ts';
import {campusStaging} from '../../src/campus-staging.ts';
import {riversideStaging} from '../../src/riverside-staging.ts';
import {paintedEntries, paintedRoute, paintedSegment} from '../../src/painted-walkways.ts';

const resident = (page,id) => page.locator(`[data-town-agent="${id}"]`);
const starts = seed => createTown({...defaults,seed},CONNECTED_MODEL);
const stageFor = (district,world) => (district==='campus'?campusStaging:riversideStaging)(world);

async function openMoment(page,world,district) {
  await page.goto('./#town/research');
  await page.getByLabel('Import town replay').setInputFiles({name:'stage2.json',mimeType:'application/json',buffer:Buffer.from(townRecord(world))});
  await expect(page.locator('[data-town-status]')).toHaveText('Replayed the imported town.');
  await page.getByRole('navigation',{name:'Town navigation'}).getByRole('link',{name:'Town',exact:true}).click();
  await page.getByLabel('Map style').selectOption(district);
}

test('connected town fits phone, tablet and desktop widths with accessible controls and reduced motion',async({page,browserName})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  let world=starts(73);
  while(world.tick<42)world=advanceTown(world);
  await page.setViewportSize({width:320,height:900});
  await openMoment(page,world,'riverside');
  for(const width of [320,360,390,412,768,1440]){
    await page.setViewportSize({width,height:900});
    for(const district of ['riverside','campus']){
      const picker=page.getByLabel('Map style');
      await picker.selectOption(district);
      await expect(page.locator('[data-town-district-entry]')).toBeVisible();
      const overflows=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
      expect(overflows).toBe(false);
      if(width<=768){
        for(const control of [picker,page.getByRole('button',{name:'Zoom map'})]){
          expect((await control.boundingBox()).height).toBeGreaterThanOrEqual(44);
        }
      }
      if(width===1440)await expect(page.locator('.town-art-timeline h3')).toBeInViewport();
    }
  }
  await page.setViewportSize({width:390,height:900});
  const picker=page.getByLabel('Find a resident');
  await picker.selectOption('0');
  await page.getByRole('button',{name:'Zoom map'}).focus();
  await page.keyboard.press('Tab');
  await expect(picker).toBeFocused();
  await expect(picker).toHaveCSS('outline-style','solid');
  await expect(page.locator('.town-cast')).toHaveAttribute('inert','');
  await expect(page.getByRole('region',{name:/Event Timeline/})).toBeVisible();
  const contrast=await page.locator('.town-map-options :is(button,select):visible,.town-map-key :is(button,select):visible').evaluateAll(controls=>{
    const luminance=color=>{
      const values=color.match(/\d+(?:\.\d+)?/g).slice(0,3).map(Number).map(value=>value/255);
      const [r,g,b]=values.map(value=>value<=0.04045?value/12.92:((value+0.055)/1.055)**2.4);
      return 0.2126*r+0.7152*g+0.0722*b;
    };
    return controls.map(control=>{
      const style=getComputedStyle(control);
      const text=luminance(style.color),fill=luminance(style.backgroundColor);
      return (Math.max(text,fill)+0.05)/(Math.min(text,fill)+0.05);
    });
  });
  expect(contrast.length).toBeGreaterThanOrEqual(4);
  for(const ratio of contrast)expect(ratio).toBeGreaterThanOrEqual(4.5);
  const clock=await page.locator('[data-town-clock]').textContent();
  await page.getByRole('button',{name:'Next moment'}).press('Enter');
  await expect(page.locator('[data-town-clock]')).not.toHaveText(clock);
  await expect(page.locator('.town-riverside-walking')).toHaveCount(0);
  // As in the curated Town test, Firefox checks the populated scene through live
  // controls. Its content process crashes in both axe evaluation modes there.
  if(browserName==='chromium'){
    const scan=await new AxeBuilder({page}).include('.town-layout').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
    expect(scan.violations).toEqual([]);
  }
});

for(const [district,seed] of [['riverside',73],['campus',7]]){
  test(`real ${district} seats, encounters and mobility sequence`,async({page},testInfo)=>{
    test.setTimeout(65000);
    await page.setViewportSize({width:1440,height:900});
    await page.emulateMedia({reducedMotion:'no-preference'});
    let world=starts(seed), task, encounter, motion;
    for(let i=0;i<120&&(!task||!encounter||!motion);i++){
      const before=world;
      const old=stageFor(district,before);
      world=advanceTown(before);
      const current=stageFor(district,world);
      const sitter=[...current].find(([,p])=>p.pose==='study'||p.pose==='work');
      if(!task&&sitter)task={world,id:sitter[0],pose:sitter[1].pose};
      const meeting=[...current].find(([,p])=>p.pose==='greet');
      if(!encounter&&meeting)encounter={world,id:meeting[0]};
      const from=old.get(6)?.point??(before.geography.positions[6].trip?paintedEntries[district]:undefined);
      const to=current.get(6)?.point;
      if(!motion&&from&&to&&Math.hypot(to[0]-from[0],to[1]-from[1])>90){
        const route=paintedRoute(district,from,to,true);
        if(route.length>1)motion={before,route,tick:world.tick};
      }
    }
    expect(task).toBeDefined();
    expect(encounter).toBeDefined();
    expect(motion).toBeDefined();
    await openMoment(page,task.world,district);
    await page.getByLabel('Find a resident').selectOption(String(task.id));
    await expect(resident(page,task.id)).toHaveAttribute('data-riverside-pose',task.pose);
    await expect(resident(page,task.id).locator('.town-riverside-sprite')).toHaveCSS('background-image',/-activities/);
    await page.screenshot({path:testInfo.outputPath(`reference-review-stage2-${district}-seated.png`),animations:'disabled'});

    await openMoment(page,encounter.world,district);
    await page.getByLabel('Find a resident').selectOption(String(encounter.id));
    await expect(resident(page,encounter.id)).toHaveAttribute('data-riverside-pose','greet');
    await expect(page.locator('[data-riverside-pose=listen]:visible').first()).toBeVisible();
    expect(encounter.world.geography.contacts.some(c=>c.channel==='in-person'&&c.place.startsWith(district)&&c.people.includes(encounter.id))).toBe(true);
    await page.screenshot({path:testInfo.outputPath(`reference-review-stage2-${district}-encounter.png`),animations:'disabled'});

    await openMoment(page,motion.before,district);
    await page.getByLabel('Find a resident').selectOption('6');
    await page.getByRole('button',{name:'Next moment'}).click();
    const roller=resident(page,6);
    await expect(roller).toHaveAttribute('data-painted-motion','route');
    const route=JSON.parse(await roller.getAttribute('data-painted-path'));
    expect(route).toEqual(motion.route);
    for(let i=1;i<route.length;i++)expect(paintedSegment(district,route[i-1],route[i],true)).toBe(true);
    const positions=[];
    for(const [index,progress] of [0.08,0.28,0.48,0.68,0.88].entries()){
      positions.push(await page.locator('.town-map').evaluate((map,progress)=>{
        for(const el of map.querySelectorAll('.town-riverside-walking')){
          const [movement]=el.getAnimations();
          if(!movement)continue;
          movement.pause();
          const time=progress*Number(movement.effect.getTiming().duration);
          movement.currentTime=time;
          for(const spriteMotion of el.querySelector('.town-riverside-sprite').getAnimations()){
            spriteMotion.pause();
            spriteMotion.currentTime=time;
          }
        }
        const {x,y}=map.querySelector('[data-town-agent="6"]').getBoundingClientRect();
        return {x,y};
      },progress));
      await page.screenshot({path:testInfo.outputPath(`reference-review-stage2-${district}-roll-${motion.tick}-${index+1}.png`)});
    }
    expect(new Set(positions.map(p=>JSON.stringify(p))).size).toBe(5);
  });
}
