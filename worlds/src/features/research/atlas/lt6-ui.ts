import {escape as esc} from '../../../shared/markup.ts';
import {residentCast,CAST_ART_REVISED} from '../../../town-cast.ts';
import {AUTONOMY_MODEL} from '../../../town-model-registry.ts';
import {portraitUrl} from '../../../town-art.ts';
import {startJourney,stepJourney,seekJourney,forkJourney,switchJourney,journeyBranch,journeyProjection,journeyLabels,
  JOURNEY_LIMIT,JOURNEY_BRANCH_LIMIT,exportJourney,importJourney} from './lt6-model.ts';
import type {Journey,JourneyAction,JourneyScope,JournalRow,Transcript} from './lt6-model.ts';
import riverside from '../../../../art/maps/production/riverside-circulation.webp?url';
import campus from '../../../../art/maps/production/hill-campus-circulation.webp?url';

const panel=(title:string,body:string)=>'<section class="panel atlas-detail"><h2>'+esc(title)+'</h2>'+body+'</section>';
const button=(id:string,label:string,disabled=false,pressed?:boolean,primary=false)=>
  '<button type="button" class="'+(primary?'lt6-primary':'secondary')+'" data-atlas="lt6:'+esc(id)+'" data-focus="lt6-'+esc(id)+'"'+
  (disabled?' disabled':'')+(pressed===undefined?'':' aria-pressed="'+pressed+'"')+'>'+esc(label)+'</button>';
const buttons=(items:string[])=>'<div class="atlas-actions">'+items.join('')+'</div>';
const stat=(label:string,value:string|number)=>'<div><strong>'+esc(String(value))+'</strong><span>'+esc(label)+'</span></div>';
const notice=(s:string)=>'<p class="atlas-note">'+esc(s)+'</p>';
const shortDate=new Intl.DateTimeFormat('en',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const when=(row:Pick<JournalRow,'date'|'period'>)=>shortDate.format(new Date(row.date+'T00:00:00Z'))+' · '+row.period;
const timeTag=(row:Pick<JournalRow,'date'|'period'>)=>'<time datetime="'+esc(row.date)+'">'+esc(when(row))+'</time>';
const portrait=(id:number,preview=false)=>'<img '+(preview?'data-lt6-preview':'data-lt6-portrait')+' src="'+
  esc(portraitUrl(id,AUTONOMY_MODEL,CAST_ART_REVISED))+'" alt="" width="128" height="128">';

const choices:Record<JourneyAction,string>={
  advance:'Continued usual routine', 'setting:auto':'Cleared setting preference',
  'setting:community':'Preferred community time', 'setting:terrace':'Preferred outdoor time',
  'setting:square':'Preferred the public square', 'setting:online':'Preferred online time',
  'cancel:book-review':'Cancelled bookshop appointment', 'cancel:terrace-check':'Cancelled terrace appointment',
  withdraw:'Ended current relationship',
};
const preferences:Partial<Record<JourneyAction,string>>={
  'setting:auto':'Usual routine', 'setting:community':'Community', 'setting:terrace':'Outdoors',
  'setting:square':'Public square', 'setting:online':'Online',
};

function journal(rows:readonly JournalRow[],inputs?:readonly JourneyAction[]){
  if(!rows.length)return '<p>Your journal begins when you advance your first interval.</p>';
  return '<ol class="lt6-journal" reversed data-lt6-journal>'+[...rows].reverse().map((row,index)=>{
    const input=inputs?.[rows.length-1-index];
    const notes=row.notices.length?'<details><summary>Recorded events ('+row.notices.length+')</summary><ul>'+
      row.notices.map(n=>'<li>'+(n.date!==row.date||n.period!==row.period?timeTag(n)+' ':'')+esc(n.text)+'</li>').join('')+'</ul></details>':'';
    return '<li>'+timeTag(row)+'<h3>'+esc(row.activity)+'</h3><p>'+esc(row.location)+'</p>'+
      (input&&input!=='advance'?'<p><strong>My choice</strong> · '+esc(choices[input])+'</p>':'')+notes+'</li>';
  }).join('')+'</ol>';
}

function scenery(v:ReturnType<typeof journeyProjection>,follow:boolean){
  if(!follow)return '';
  if(v.scene.kind!=='scene')return '<p data-lt6-fallback>'+esc(v.scene.kind==='private'?'Private context — no scene displayed.':
    v.scene.kind==='online'?'Online channel — no physical scene.':v.scene.kind==='travel'?'Travelling — no arrived public scene.':'Off-map or unavailable — text fallback.')+'</p>';
  const [x,y]=v.scene.anchor,url=v.scene.district==='riverside'?riverside:campus;
  return '<figure class="lt6-scene"><div><img data-lt6-plate src="'+esc(url)+'" alt="" width="1536" height="1024">'+
    '<svg aria-hidden="true" viewBox="0 0 1536 1024"><circle cx="'+x+'" cy="'+y+'" r="17" fill="#fffdf6" stroke="#343b36" stroke-width="5"/><circle cx="'+
    x+'" cy="'+y+'" r="7" fill="#59645a"/></svg></div><figcaption>'+esc(v.location)+' · public approach</figcaption></figure>';
}

function timelineName(id:number){return id===1?'Original timeline':'Alternative '+(id-1);}
function comparison(s:Journey){
  return '<ul class="lt6-compare">'+s.branches.map(branch=>{
    const other=s.cursor<=branch.inputs.length?branch.id===s.active?s:switchJourney(s,branch.id,s.cursor):undefined;
    const row=other?.journal[s.cursor-1];
    const input=branch.inputs[s.cursor-1];
    return '<li><h3>'+timelineName(branch.id)+(branch.id===s.active?' (viewing)':'')+'</h3>'+
      (row?'<p>'+esc(row.activity)+' · '+esc(row.location)+'</p><p><strong>My choice</strong> · '+esc(choices[input])+'</p>':
        '<p>This interval has not been recorded here.</p>')+'</li>';
  }).join('')+'</ul>';
}

type Pending={kind:'restart'}|{kind:'replay';journey:Journey};

export function createJourneys(embedded=false){
  let s:Journey|undefined,scope:JourneyScope='resident',follow=false,transcript:Transcript|undefined;
  let pending:Pending|undefined,compare=false,recordsOpen=false;
  let record='',draft='',feedback='',problem='',chosen=0;

  let requestedActor=0;
  function open(actor?:number){
    if(actor!==undefined&&residentCast.some(p=>p.id===actor&&p.age>=18))requestedActor=actor;
    if(embedded&&!s)chosen=requestedActor;
    scope='resident';record=draft=feedback=problem='';pending=undefined;recordsOpen=false;
  }

  function select(key:string,value:string){
    if(embedded||key!=='lt6-actor'||s||transcript)return;
    const id=Number(value);if(residentCast.some(p=>p.id===id&&p.age>=18))chosen=id;
  }

  function importRecord(source:string){
    if(transcript||pending)return;
    recordsOpen=true;
    feedback=problem='';
    try{
      const result=importJourney(source,scope);
      if(result.kind==='transcript'){draft='';transcript=result.transcript;}
      else{draft=source;pending={kind:'replay',journey:result.journey};}
    }catch(error){
      draft=source;
      problem=error instanceof Error?error.message:'This local record could not be read.';
    }
  }

  function command(value:string){
    if(transcript){
      if(value==='close-transcript')transcript=undefined;
      return;
    }
    if(pending){
      if(value==='keep'){pending=undefined;return;}
      if(value!=='replace')return;
      const next=pending;
      pending=undefined;
      draft=record='';follow=compare=false;
      if(next.kind==='restart'){
        s=undefined;scope='resident';recordsOpen=false;
        if(embedded)chosen=requestedActor;
      }else if(scope==='analyst'){
        s=next.journey;chosen=s.actor;
        feedback='Opened the imported timeline prefix.';
      }
      return;
    }
    feedback=problem='';
    if(value==='records'){recordsOpen=!recordsOpen;return;}
    if(value==='start'&&!s){s=startJourney(chosen);recordsOpen=false;return;}
    if(!s)return;
    if(value==='new'){pending={kind:'restart'};return;}
    if(value==='analyst'){scope='analyst';follow=false;draft=record='';return;}
    if(value==='resident'){scope='resident';draft=record='';return;}
    if(value==='transcript'){record=exportJourney(s,'transcript',scope);return;}
    if(value==='replay'){record=exportJourney(s,'replay',scope);return;}
    if(value==='compare'){compare=!compare;return;}
    record='';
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

  function records(){
    const info=scope==='analyst'?'<p class="lt6-warning">A full replay contains the model, seed and entered choices up to this date. It can reconstruct other residents’ private fictional states. Gameplay is paused in analyst access.</p>':
      notice('A transcript contains this resident’s visible journal through the date you’re viewing. To open a full replay, enter analyst access from a journey.');
    return panel('Local records',buttons([button('records',recordsOpen?'Hide record tools':'Show record tools',false,recordsOpen)])+
      (recordsOpen?info+(s?buttons([button('transcript','Prepare scoped transcript'),...(scope==='analyst'?
        [button('replay','Prepare full fictional replay')]:[button('analyst','Open analyst replay access')]),button('new','Start a new journey')]):'')+
        (record?'<label class="atlas-field" for="lt6-record-output">Prepared local record<textarea id="lt6-record-output" data-lt6-record readonly rows="6">'+esc(record)+'</textarea></label>':'')+
        '<form id="lt6-import" class="lt6-record-form"><label for="lt6-record-input">Paste a local fictional journey record</label>'+
        '<textarea id="lt6-record-input" name="record" rows="4" maxlength="65536" required>'+esc(draft)+'</textarea><button type="submit" class="secondary">Import local record</button></form>'+
        (problem?'<p role="alert" tabindex="-1" data-lt6-focus>'+esc(problem)+'</p>':'')+
        (feedback?'<p role="status">'+esc(feedback)+'</p>':''):''));
  }

  function render(){
    if(transcript)return panel('Read-only imported transcript','<p tabindex="-1" data-lt6-focus>Imported text is unverified and cannot be played.</p>'+
      '<h3>'+esc(transcript.resident)+'</h3>'+journal(transcript.rows)+buttons([button('close-transcript',s?'Return to my journey':'Close transcript')]));
    const decision=pending;
    if(decision){
      const replay=decision.kind==='replay';
      const count=s?.branches.length??0;
      return panel(replay?'Replace this journey with the replay?':'Start a different journey?','<p tabindex="-1" data-lt6-focus>'+
        (replay?'This replay will open '+esc(residentCast[decision.journey.actor].name)+'’s '+decision.journey.cursor+' recorded intervals as one timeline. ':'')+
        'This will discard your current '+(count===1?'timeline':count+' timelines')+' from this session. Keep the journey to export a record first.'+
        '</p>'+buttons([button('keep','Keep current journey'),button('replace',replay?'Replace with replay':'Discard and choose a resident')]));
    }
    if(!s){
      const p=residentCast[chosen];
      const selector='<div class="atlas-field"><label for="lt6-actor">Resident</label>'+
        '<select id="lt6-actor" data-atlas-select="lt6-actor" data-focus="lt6-actor">'+
        residentCast.filter(p=>p.age>=18).map(p=>'<option value="'+p.id+'"'+(p.id===chosen?' selected':'')+'>'+esc(p.name+' · '+p.occupation)+'</option>').join('')+
        '</select></div>';
      return panel(embedded?'Practice as '+p.name:'Choose one fictional adult','<div class="lt6-resident">'+portrait(chosen,true)+'<div><h3>'+esc(p.name)+'</h3><p>'+
        esc(p.occupation+' · Age '+p.age)+'</p></div></div>'+(embedded?'':selector)+
        '<p>You play this resident for up to '+JOURNEY_LIMIT+' intervals in a separate town. Other residents choose for themselves. The story may include refusal, separation and loss.</p>'+
        buttons([button('start','Start my journey',false,undefined,true)]))+records();
    }

    const v=journeyProjection(s),branch=journeyBranch(s);
    const time='<p data-lt6-time tabindex="-1" role="status">'+esc('Interval '+v.cursor+' of '+v.present+
      (v.historical?' · Historical cutoff (read-only)':' · Present (paused)'))+'</p>';
    const role='<section class="panel atlas-detail lt6-now" aria-label="Resident and time"><div class="lt6-resident">'+portrait(s.actor)+
      '<div><h2>'+esc(v.name+' · '+v.age)+'</h2>'+timeTag(v)+'<p><strong data-lt6-activity>'+esc(v.activity)+'</strong> · '+esc(v.location)+'</p></div></div>'+
      '<div class="lt6-now-info">'+time+'<p><strong>'+timelineName(s.active)+'</strong>'+(branch.parent===null?'':' · From '+timelineName(branch.parent).toLowerCase()+' after interval '+branch.forkAt)+
      '</p></div><p class="lt6-goal"><strong>Personal aim</strong> · '+esc(v.goal)+'<br><span>'+
      esc(v.progress===0?'No intervals spent on this aim yet.':v.progress+' '+(v.progress===1?'interval':'intervals')+' spent on this aim.')+'</span></p>'+
      '<details><summary>Resident details</summary><div class="lt2-stats">'+stat('Energy',v.energy)+stat('Resources',v.money)+stat('Relationship',v.relationship)+'</div></details></section>';
    const history=panel('Timeline and history',buttons([button('prev','Previous interval',v.cursor===0),button('next','Next recorded interval',!v.historical),
      ...(v.historical?[button('present','Return to present')]:[])])+
      (s.branches.length>1?buttons(s.branches.map(b=>button('branch:'+b.id,timelineName(b.id),false,b.id===branch.id))):'')+
      (s.branches.length>1&&v.cursor>0?buttons([button('compare','Compare this interval',false,compare)])+(compare?comparison(s):''):'')+
      (v.historical&&scope==='resident'?s.branches.length<JOURNEY_BRANCH_LIMIT?buttons([button('fork','Fork from this cutoff')])+
        notice('Continue from this date in an alternative. The existing future stays available.'):notice('All three timeline slots are in use.'):''));
    const actionPanel=scope==='analyst'?panel('Analyst replay access',buttons([button('resident','Return to resident role')])):
      panel('My choices',v.historical?'<p>Reviewing a past interval. Return to the present or fork from this cutoff to continue.</p>':
        v.menu.length?'<p>Setting preference · <strong>'+esc(preferences[v.setting as JourneyAction]??'Usual routine')+'</strong></p>'+
          buttons([button('advance',journeyLabels.advance,false,undefined,true),...v.menu.filter(a=>a!=='advance'&&!preferences[a]).map(a=>button(a,journeyLabels[a]))])+
          '<details><summary>Change setting and advance</summary>'+notice('A preference guides your routine until you change it. Travel, appointments and available places shape what happens.')+
          buttons(v.menu.filter(a=>preferences[a]).map(a=>button(a,journeyLabels[a])))+'</details>':
          '<p>You reached the end of this journey. Its history is still available.</p>');
    const scene=scope==='resident'?panel('Watercolor view',buttons([button('follow',follow?'Hide public position':'Follow my public position',false,follow)])+scenery(v,follow)):'';
    return '<div class="lt6-layout">'+role+'<div class="lt6-controls">'+actionPanel+history+'</div><div class="lt6-entries">'+
      panel('My dated journal',journal(v.journal,branch.inputs))+'</div>'+(scene?'<div class="lt6-view">'+scene+'</div>':'')+'</div>'+records();
  }
  return {open,select,command,importRecord,render};
}
