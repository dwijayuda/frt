import {escape as esc} from '../../../shared/markup.ts';
import {residentCast,CAST_ART_REVISED} from '../../../town-cast.ts';
import {AUTONOMY_MODEL} from '../../../town-model-registry.ts';
import {portraitUrl} from '../../../town-art.ts';
import {startJourney,stepJourney,seekJourney,forkJourney,switchJourney,journeyBranch,journeyProjection,journeyLabels,
  JOURNEY_LIMIT,JOURNEY_BRANCH_LIMIT,exportJourney,importJourney} from './lt6-model.ts';
import type {Journey,JourneyScope,JournalRow,Transcript} from './lt6-model.ts';
import riverside from '../../../../art/maps/production/riverside-circulation.webp?url';
import campus from '../../../../art/maps/production/hill-campus-circulation.webp?url';

const panel=(title:string,body:string)=>'<section class="panel atlas-detail"><h2>'+esc(title)+'</h2>'+body+'</section>';
const button=(id:string,label:string,disabled=false,pressed?:boolean)=>'<button type="button" class="secondary" data-atlas="lt6:'+esc(id)+'" data-focus="lt6-'+esc(id)+'"'+
  (disabled?' disabled':'')+(pressed===undefined?'':' aria-pressed="'+pressed+'"')+'>'+esc(label)+'</button>';
const buttons=(items:string[])=>'<div class="atlas-actions">'+items.join('')+'</div>';
const stat=(label:string,value:string|number)=>'<div><strong>'+esc(String(value))+'</strong><span>'+esc(label)+'</span></div>';
const notice=(s:string)=>'<p class="atlas-note">'+esc(s)+'</p>';
function journal(rows:readonly JournalRow[]){
  if(!rows.length)return '<p>No intervals recorded yet. Choose an activity or advance your ordinary routine.</p>';
  return '<ol class="lt6-journal" data-lt6-journal>'+rows.map(row=>'<li><time datetime="'+esc(row.date)+'">'+esc(row.date)+' · '+esc(row.period)+'</time>'+
    '<h3>'+esc(row.activity)+'</h3><p>'+esc(row.location)+'</p>'+
    (row.notices.length?'<ul>'+row.notices.map(n=>'<li><span class="lt6-notice-date">'+esc(n.date+' · '+n.period)+'</span> '+esc(n.text)+'</li>').join('')+'</ul>':
      '<p class="atlas-note">No addressed or own public event recorded for this interval.</p>')+'</li>').join('')+'</ol>';
}
function scenery(v:ReturnType<typeof journeyProjection>,follow:boolean){
  if(!follow)return '<p>Scene follow is off. Your journal remains available.</p>';
  if(v.scene.kind!=='scene')return '<p data-lt6-fallback>'+esc(v.scene.kind==='private'?'Private context — no scene displayed.':v.scene.kind==='online'?'Online channel — no physical scene.':v.scene.kind==='travel'?'Travelling — no arrived public scene.':'Off-map or unavailable — text fallback.')+'</p>';
  const [x,y]=v.scene.anchor,url=v.scene.district==='riverside'?riverside:campus;
  return '<figure class="lt6-scene"><div><img data-lt6-plate src="'+esc(url)+'" alt="'+esc(v.scene.district==='riverside'?'Existing Riverside watercolor':'Existing Hill Campus watercolor')+'" width="1536" height="1024">'+
    '<svg aria-hidden="true" viewBox="0 0 1536 1024"><circle cx="'+x+'" cy="'+y+'" r="17" fill="#fffdf6" stroke="#343b36" stroke-width="5"/><circle cx="'+x+'" cy="'+y+'" r="7" fill="#59645a"/></svg></div>'+
    '<figcaption>Own arrived public approach; existing artwork and anchor. Not a seat, exact path or real-world accessibility claim.</figcaption></figure>';
}
export function createJourneys(){
  let s:Journey|undefined,scope:JourneyScope='resident',follow=false,transcript:Transcript|undefined;
  let record='',feedback='',chosen=0;
  function open(){scope='resident';record=feedback='';}
  function select(key:string,value:string){
    if(key!=='lt6-actor'||s||transcript)return;
    const id=Number(value);if(residentCast.some(p=>p.id===id&&p.age>=18))chosen=id;
  }
  function importRecord(source:string){
    if(transcript)throw Error('Start a new journey before importing another record');
    const result=importJourney(source,scope);
    record='';follow=false;
    if(result.kind==='transcript'){s=undefined;transcript=result.transcript;scope='resident';feedback='Imported as read-only text; not a playable or verified history.';}
    else{s=result.journey;chosen=s.actor;feedback='Recomputed the selected fictional timeline through the own-resident guards.';}
  }
  function command(value:string){
    feedback='';record='';
    if(value==='new'){s=undefined;transcript=undefined;scope='resident';follow=false;return;}
    if(transcript)return;
    if(value==='start'&&!s){s=startJourney(chosen);return;}
    if(!s)return;
    if(value==='analyst'){scope='analyst';follow=false;return;}
    if(value==='resident'){scope='resident';return;}
    if(value==='transcript'){record=exportJourney(s,'transcript',scope);return;}
    if(value==='replay'){record=exportJourney(s,'replay',scope);return;}
    if(value==='prev'){s=seekJourney(s,s.cursor-1);return;}
    if(value==='next'){s=seekJourney(s,s.cursor+1);return;}
    if(value==='present'){s=seekJourney(s,journeyBranch(s).inputs.length);return;}
    if(value.startsWith('branch:')){s=switchJourney(s,Number(value.slice(7)));return;}
    if(scope!=='resident')return;
    if(value==='fork'){s=forkJourney(s);return;}
    if(value==='follow'){follow=!follow;return;}
    const action=journeyProjection(s).menu.find(a=>a===value);
    if(action)s=stepJourney(s,action);
  }
  const importForm=()=>'<form id="lt6-import" class="lt6-record-form"><label for="lt6-record-input">Paste a local fictional journey record</label>'+
    '<textarea id="lt6-record-input" name="record" rows="5" maxlength="65536" required></textarea><button type="submit" class="secondary">Import local record</button></form>';
  function render(){
    if(transcript)return panel('Read-only imported transcript','<p role="status">Imported transcript · not a restorable replay. Text is unverified.</p><p>'+esc(transcript.resident)+'</p>'+
      journal(transcript.rows)+buttons([button('new','Start a new journey')]));
    const warning='<p class="lt6-warning">Fictional relationships may include refusal, separation and loss. You may pause or exit at any time. No romance score, required relationship or simulated dialogue.</p>';
    if(!s)return warning+panel('Choose one fictional adult','<div class="atlas-field"><label for="lt6-actor">Resident</label><select id="lt6-actor" data-atlas-select="lt6-actor" data-focus="lt6-actor">'+
      residentCast.filter(p=>p.age>=18).map(p=>'<option value="'+p.id+'"'+(p.id===chosen?' selected':'')+'>'+esc(p.name+' · '+p.occupation)+'</option>').join('')+
      '</select></div><p>Your role is locked once started. Other residents retain their own policies. A new journey starts a separate fictional timeline; the live Town is unaffected.</p>'+
      buttons([button('start','Start my journey')])+notice('You can import a scoped transcript here. To restore a full replay, start a journey and explicitly open analyst replay access.')+importForm());
    const v=journeyProjection(s),active=s.active;
    const time='<p data-lt6-time role="status">'+esc('Interval '+v.cursor+' of '+v.present+(v.historical?' · Historical cutoff (read-only)':' · Present (paused)'))+'</p>';
    const history=panel('Timeline and history',time+buttons([button('prev','Previous interval',v.cursor===0),button('next','Next recorded interval',!v.historical),
      button('present','Return to present',!v.historical),...(scope==='resident'?[button('fork','Fork from this cutoff',!v.historical||s.branches.length>=JOURNEY_BRANCH_LIMIT)]:[])])+
      buttons(s.branches.map(b=>button('branch:'+b.id,'Timeline '+b.id,false,b.id===active)))+
      notice('A historical cutoff is read-only until you explicitly fork. The original future is retained. Maximum '+JOURNEY_BRANCH_LIMIT+' timelines, '+JOURNEY_LIMIT+' intervals per timeline.'));
    const role=panel('My resident record','<div class="lt6-resident"><img data-lt6-portrait src="'+esc(portraitUrl(s.actor,AUTONOMY_MODEL,CAST_ART_REVISED))+'" alt="" width="128" height="128"><div><h3>'+esc(v.name)+' · '+v.age+'</h3><p>'+esc(v.goal)+'</p><p>'+esc(v.date+' · '+v.period)+'</p></div></div>'+
      '<p data-lt6-activity>'+esc(v.activity)+'</p><p>'+esc(v.location)+'</p><div class="lt2-stats">'+stat('Own energy',v.energy)+stat('Own resources',v.money)+stat('Own project progress',v.progress)+stat('Relationship',v.relationship)+'</div>'+
      '<p>My setting preference: '+esc(journeyLabels[v.setting as keyof typeof journeyLabels])+'</p>');
    const actionPanel=scope==='analyst'?panel('Analyst replay access','<p class="lt6-warning">A full fictional replay contains the seed, model and exact own choices. It can reconstruct other residents’ private synthetic states. It is not a private transcript. This view does not permit gameplay changes.</p>'+buttons([button('resident','Return to resident role')])):
      panel('My choices',v.historical?'<p>Historical view — no choices until an explicit fork.</p>':
        v.menu.length?buttons(v.menu.map(a=>button(a,journeyLabels[a])))+'<p>Setting preferences guide the existing policy until replaced; they are not guaranteed destinations. Appointments, travel, capacity and resources still apply. Only your own preference, cancellation or withdrawal may be submitted; all other actions remain autonomous.</p>':
        '<p>Bounded journey complete. You may review or fork its recorded history.</p>');
    const records=panel('Local records','<p>Scoped transcript includes only this resident’s visible journal through the current cutoff; no seed, inputs, hidden event counts or state. It is not a replay, and this is not secrecy against inference or local code inspection.</p>'+
      buttons([button('transcript','Prepare scoped transcript'),...(scope==='analyst'?[button('replay','Prepare full fictional replay')]:[button('analyst','Open analyst replay access')]),button('new','Start a new journey')])+
      (record?'<label class="atlas-field" for="lt6-record-output">Prepared local record<textarea id="lt6-record-output" data-lt6-record readonly rows="8">'+esc(record)+'</textarea></label>':'')+
      notice('Full replay import requires explicit analyst access. Transcript import is read-only. Nothing is uploaded.')+importForm()+
      (feedback?'<p role="status">'+esc(feedback)+'</p>':''));
    return warning+'<div class="lt6-layout"><div>'+role+panel('Watercolor view',scope==='resident'?buttons([button('follow',follow?'Hide public position':'Follow my public position',false,follow)])+scenery(v,follow):'<p>Scene follow is off in analyst replay access.</p>')+
      actionPanel+'</div><div>'+history+panel('My dated journal',journal(v.journal))+'</div></div>'+records;
  }
  return {open,select,command,importRecord,render};
}
