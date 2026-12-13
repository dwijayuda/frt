import {escape as esc} from '../../../shared/markup.ts';
import {visitIds,visitInfo,visitStart,visitMenu,visitStep,visitProjection,visitComparison} from './lt5-model.ts';
import type {VisitId,VisitAction} from './lt5-model.ts';
import riverside from '../../../../art/maps/production/riverside-circulation.webp?url';
import campus from '../../../../art/maps/production/hill-campus-circulation.webp?url';

export const placeInfo={'day-of-possibilities':{title:'A Day of Possibilities',intro:'Choose your own destination or online activity. Actual opportunities depend on travel, time, capacity and independent choices.'}} as const;
const yes=(v:boolean)=>v?'Yes':'No';
const button=(id:string,label:string,pressed?:boolean)=>'<button type="button" class="secondary" data-atlas="lt5:'+esc(id)+'" data-focus="lt5-'+esc(id)+'"'+
  (pressed===undefined?'':' aria-pressed="'+pressed+'"')+'>'+esc(label)+'</button>';
const buttons=(items:string[])=>'<div class="atlas-actions">'+items.join('')+'</div>';
const panel=(title:string,body:string)=>'<section class="panel atlas-detail"><h2>'+esc(title)+'</h2>'+body+'</section>';
const stat=(label:string,value:string|number)=>'<div><strong>'+esc(String(value))+'</strong><span>'+esc(label)+'</span></div>';
const table=(head:readonly string[],rows:readonly (readonly (string|number)[])[])=>'<div class="lt2-table" role="region" tabindex="0" aria-label="Fictional comparison"><table class="atlas-cell"><thead><tr>'+
  head.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((x,i)=>i===0?'<th scope="row">'+esc(String(x))+'</th>':'<td>'+esc(String(x))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const labels:Record<VisitAction,string>={begin:'Begin my visit',continue:'Continue travel',task:'Complete my own activity',
  conversation:'Offer one conversation',send:'Submit one message',deliver:'Advance to delivery window',leave:'Leave independently'};
function scene(v:ReturnType<typeof visitProjection>,following:boolean){
  if(!following)return '<p>Public-position follow is off. No scene is requested by this panel.</p>';
  if(v.scene.kind!=='scene')return '<p data-lt5-fallback>'+esc(v.scene.kind==='private'?'Private context — no scene displayed.':v.scene.kind==='online'?'Online channel — no physical scene.':v.scene.kind==='travel'?'Travelling — no arrived public scene.':'Off-map or unavailable — text fallback.')+'</p>';
  const [x,y]=v.scene.anchor,url=v.scene.district==='riverside'?riverside:campus;
  return '<figure style="margin:0"><div style="position:relative"><img data-lt5-plate src="'+esc(url)+'" alt="'+esc(v.scene.district==='riverside'?'Existing Riverside district watercolor':'Existing Hill Campus watercolor')+'" width="1536" height="1024" style="display:block;width:100%;height:auto">'+
    '<svg aria-hidden="true" viewBox="0 0 1536 1024" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"><circle data-lt5-anchor cx="'+x+'" cy="'+y+'" r="17" fill="#fffdf6" stroke="#343b36" stroke-width="5"/><circle cx="'+x+'" cy="'+y+'" r="7" fill="#59645a"/></svg></div>'+
    '<figcaption>Alex’s arrived public approach marker. Existing plate and authored foot anchor; not a new interior, seat, animation or physical-accessibility claim.</figcaption></figure>';
}
export function createPlaces(){
  let id:VisitId='cafe',s=visitStart(id),analyst=false,following=false;
  function open(){id='cafe';s=visitStart(id);analyst=false;following=false;}
  function command(value:string){
    if(value==='resident'){s=visitStart(id);analyst=false;following=false;return;}
    if(value==='analyst'){analyst=true;following=false;return;}
    if(value==='reset'){s=visitStart(id);following=false;return;}
    if(value.startsWith('visit:')){
      const next=visitIds.find(x=>x===value.slice(6));
      if(next){id=next;s=visitStart(id);following=false;}return;
    }
    if(analyst)return;
    if(value==='follow'){following=!following;return;}
    const action=visitMenu(s).find(x=>x===value);if(action)s=visitStep(s,action);
  }
  function render(){
    const v=visitProjection(s),info=visitInfo[id];
    const controls=panel('Choose a separate visit',buttons(visitIds.map(x=>button('visit:'+x,visitInfo[x].title,x===id)))+
      '<p>Changing the visit resets this local story. Café, studio and Garden Terrace use existing venues; the terrace represents the park-like quiet path. Online is a channel, not a destination.</p>'+
      buttons([button('resident','Start resident visit',!analyst),button('analyst','Compare fictional contexts',analyst),button('reset','Reset visit')]));
    if(analyst)return controls+panel('Matched context controls — '+info.title,
      table(['Case','Advertised','Physical arrival','Offer or send available','Own task','Contacts','Receipt','Travel units'],
      visitComparison(id).map(r=>[r.label,yes(r.advertised),yes(r.arrival),yes(r.available),yes(r.task),r.contacts,r.message,r.travel]))+
      '<p>These are separately stipulated histories, not a resident’s knowledge or tools to choose another person’s policy. The same advertised opportunity is not proof of opening, capacity, arrival, authorization or willingness. Actual feasible exposure and willingness differ. No pairing probability or general causal law.</p>');
    return controls+panel(info.title,
      '<p>Listed opportunity: '+esc(info.title)+'. The fictional listing does not establish actual availability or permission.</p>'+
      '<p>'+esc(id==='online'?'A message can be submitted only within current permission; delivery uses the next window and fresh authorization.':info.task+' is an independent purpose. An optional conversation is not required.')+'</p>'+
      '<p role="status" data-lt5-phase>'+esc(v.phase==='arrived'?'Arrived at '+info.title+'.':v.phase==='outward'||v.phase==='returning'?'Travelling — not yet arrived.':v.phase==='done'?'Visit ended independently.':v.phase==='online'?'Online channel opened.':v.phase==='blocked'?'Venue unavailable.':'Ready to choose.')+'</p>'+
      '<div class="lt2-stats">'+stat('Own location',v.ownLocation)+stat('Interval',v.tick)+stat('Travel units',v.travel)+stat('Time remaining',v.remaining)+stat('Resource credit',v.credit)+stat('Own activity',yes(v.taskDone))+stat('Contacts',v.contacts)+stat('Receipt',v.message)+'</div>'+
      buttons(v.menu.map(a=>button(a,id==='online'&&a==='begin'?'Open online channel':labels[a])))+
      '<ol class="atlas-journal">'+v.journal.map(j=>'<li>'+esc(j)+'</li>').join('')+'</ol>')+
      panel('Authorized follow',buttons([button('follow',following?'Hide public position':'Follow my public position',following)])+scene(v,following))+
      panel('Why?','<p>Travel consumes real finite model slots before activity. The accepted geography checks route, opening and occupancy. The local ledger charges one time unit for each own activity or optional contact; café purchase or studio practice costs one resource credit. The visit may end without contact. No action creates romance or changes the live Town. No tracking of Mira’s private itinerary.</p><p><a href="https://github.com/dwijayuda/frt/blob/da7ae33440de1386f3bee8b50075854798453d68/worlds/src/town-geography.ts">Accepted geography source</a> · <a href="https://github.com/dwijayuda/frt/blob/da7ae33440de1386f3bee8b50075854798453d68/tests/LT2Fixture.lean">Finite S11 source</a></p>');
  }
  return {open,command,render};
}
