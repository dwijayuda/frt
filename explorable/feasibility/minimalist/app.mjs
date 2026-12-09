import {start,step,projection} from './model.mjs';
import {render} from './view.mjs';
let state=start(),layout='places',selected=-1;
const by=id=>document.getElementById(id);
function update(){
 const v=projection(state);
 by('world').innerHTML=render(v,layout,selected);
 by('metrics').replaceChildren(...[['eligible','Possible connections'],['presence','Co-presences'],['conversations','Conversations']].map(([key,label])=>{const d=document.createElement('div'),s=document.createElement('strong'),t=document.createElement('small');s.textContent=v.metrics[key];t.textContent=label;d.append(s,t);return d}));
 by('clock').textContent=v.slot<0?'Ready':v.slot===0?'Morning':'Afternoon · complete';
 by('next').disabled=v.slot===1;by('next').textContent=v.slot<0?'Begin':'Next moment';
 for(const id of ['places','people'])by(id).setAttribute('aria-pressed',String(layout===id));
 const a=v.agents.find(a=>a.id===selected);
 by('inspector').textContent=a?a.name+' · '+({'group-0':'Community A','group-1':'Community B',bridge:'Shared activity','personal time':'Independent project',ready:'Ready'}[a.venue]??a.venue):'Select a resident to see their visible activity.';
 by('events').replaceChildren(...(v.events.length?v.events.map(e=>{const p=document.createElement('p');p.textContent=(e.slot===0?'Morning: ':'Afternoon: ')+e.text;return p}):[document.createTextNode('No conversations recorded yet.')]));
}
by('next').onclick=()=>{state=step(state);update()};
function reset(){state=start(Object.fromEntries(['bridge','align','decline'].map(id=>[id,by(id).checked])));update()}
by('reset').onclick=reset;
for(const id of ['bridge','align','decline'])by(id).onchange=reset;
for(const id of ['places','people'])by(id).onclick=()=>{layout=id;update()};
by('world').onclick=e=>{const b=e.target.closest('[data-person]');if(!b)return;selected=Number(b.dataset.person);update();by('world').querySelector('[data-person="'+selected+'"]')?.focus()};
update();
