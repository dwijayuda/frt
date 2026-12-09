// Experimental observer UI only; not production E2 or an alternate default.
// SPDX-License-Identifier: Apache-2.0
import {createTown,advanceTown,defaults,MODEL,CALENDAR_MODEL} from '../../../worlds/src/town.ts';
import {townProjection} from './town-adapter.mjs';
import {render} from './view.mjs';
const by=id=>document.getElementById(id);
let world,layout='places',selected=-1,timer=null;
function pause(){if(timer!==null)clearInterval(timer);timer=null;by('play').textContent='Play';by('play').setAttribute('aria-pressed','false')}
function draw(){
 const v=townProjection(world),focus=document.activeElement?.dataset?.person;
 by('world').innerHTML=render(v,layout,selected);
 if(focus!==undefined)by('world').querySelector('[data-person="'+focus+'"]')?.focus({preventScroll:true});
 by('clock').textContent='Moment '+v.slot+(v.slot>=120?' · complete':'');
 by('step').disabled=v.slot>=120;by('play').disabled=v.slot>=120;
 const a=v.agents.find(p=>p.id===selected);
 by('inspector').textContent=a?a.name+' · '+a.venue:'Select someone to see their public location.';
 by('events').replaceChildren(...(v.events.length?v.events.slice(-5).reverse().map(e=>{const p=document.createElement('p');p.textContent='Moment '+e.slot+': '+e.text;return p}):[document.createTextNode('No public events recorded yet.')]));
 for(const id of ['places','people'])by(id).setAttribute('aria-pressed',String(layout===id));
}
function tick(){if(world.tick>=120){pause();return}world=advanceTown(world);if(world.tick>=120)pause();draw()}
function play(){if(world.tick>=120)return;timer=setInterval(tick,Number(by('speed').value));by('play').textContent='Pause';by('play').setAttribute('aria-pressed','true')}
function restart(){pause();const calendar=by('model').value==='calendar';world=createTown({...defaults,population:calendar?32:16},calendar?CALENDAR_MODEL:MODEL);selected=-1;draw()}
by('play').onclick=()=>timer===null?play():pause();
by('step').onclick=()=>{pause();tick()};
by('restart').onclick=restart;by('model').onchange=restart;
by('speed').onchange=()=>{if(timer!==null){pause();play()}};
for(const id of ['places','people'])by(id).onclick=()=>{layout=id;draw()};
by('world').onclick=e=>{const b=e.target.closest('[data-person]');if(!b)return;selected=Number(b.dataset.person);draw();by('world').querySelector('[data-person="'+selected+'"]')?.focus({preventScroll:true})};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
restart();
