import {active,axes,ids,localEvaluation,motives,person,relation,dimensions,rankEffort,policies,environments,opportunity} from './life.ts';
import type {Axis,Id,Move,Profile,World,Motive,Policy,Environment} from './life.ts';
import {agents} from './domain.ts';
import {escape,icon} from './shared/markup.ts';
import {exportLife,importLife} from './life-record.ts';
import {advanceLife,currentLife,currentBranch,startLife,seekLife,switchLife,forkLife,comparisonSummary,BRANCH_LIMIT,policyExperiment} from './life-history.ts';

let session=startLife(), compareId=1, actor:Id='mira', target:Id='sol', perspective:'observer'|'agent'|'researcher'='observer';
let feedback='';
let experimentHorizon=15;
let experiment:ReturnType<typeof policyExperiment>|null=null;
let experimentSource:World|null=null;
const world=()=>currentLife(session);
const name=(id:Id)=>agents[id].name;
const options=(selected:Id,exclude?:Id)=>ids.filter(id=>id!==exclude).map(id=>'<option value="'+id+'"'+(id===selected?' selected':'')+'>'+name(id)+'</option>').join('');
const button=(cmd:string,label:string,disabled=false)=>'<button type="button" class="secondary" data-life="'+cmd+'" data-focus="life-'+cmd+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
export function lifeImport(source:string){
  try{if(perspective!=='researcher')throw Error('Researcher view required');const imported=importLife(source);session=imported;compareId=1;experiment=null;experimentSource=null;feedback='Experiment replayed from its recorded actions.';}catch(e){feedback=e instanceof Error?e.message:'Import failed';}
}
function downloadLife(mode:'observer'|'researcher'){
  const url=URL.createObjectURL(new Blob([exportLife(session,mode)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download=mode==='observer'?'frt-life-public.json':'frt-life-experiment.json';a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function change(move:Move){session=advanceLife(session,move);feedback='';}
export function lifeCommand(cmd:string){
  try {
    if(cmd==='observer'||cmd==='agent'||cmd==='researcher'){perspective=cmd;feedback='';return;}
    if(cmd==='reset'){session=startLife();compareId=1;feedback='';experiment=null;experimentSource=null;return;}
    if(cmd==='back'){session=seekLife(session,Math.max(0,session.cursor-1));feedback='Reviewing an earlier fictional state. A new action preserves the original future in a separate branch.';return;}
    if(cmd==='forward'){session=seekLife(session,Math.min(currentBranch(session).frames.length-1,session.cursor+1));feedback='';return;}
    if(cmd==='export-public'){downloadLife('observer');return;}
    if(cmd==='export-life'){if(perspective!=='researcher')throw Error('Researcher view required');downloadLife('researcher');return;}
    if(cmd==='run-ten'){
      let next=session;for(let i=0;i<10&&currentLife(next).turn<300;i++)next=advanceLife(next,{kind:'auto'});
      session=next;feedback='Advanced up to ten autonomous events.';return;
    }
    if(cmd==='policy-experiment'){
      if(perspective!=='researcher')throw Error('Researcher view required');
      experiment=policyExperiment(world(),actor,experimentHorizon);experimentSource=world();feedback='Compared both policies without changing the active world.';return;
    }
    if(cmd==='fork'){session=forkLife(session);feedback='Created a new branch at the current event.';return;}
    if(cmd==='auto'){session=advanceLife(session,{kind:'auto'});feedback='';return;}
    if(cmd==='day'){change({kind:'day'});return;}
    if(perspective==='observer')throw Error('Select Agent or Researcher mode to intervene');
    if(cmd.startsWith('motive+'))change({kind:'motive',actor,motive:cmd.slice(7) as Motive,delta:1});
    else if(cmd.startsWith('motive-'))change({kind:'motive',actor,motive:cmd.slice(7) as Motive,delta:-1});
    else if(cmd.startsWith('reflect-'))change({kind:'reflect',actor,axis:cmd.slice(8) as Axis});
    else if(cmd.startsWith('develop-'))change({kind:'develop',actor,axis:cmd.slice(8) as Axis});
    else if(cmd==='work'||cmd==='rest'||cmd==='seek'||cmd==='recover')change({kind:cmd,actor});
    else if(cmd==='meet'||cmd==='form'||cmd==='support'||cmd==='end'||cmd==='reopen'||cmd==='reopen-support'||cmd==='reassess'||cmd==='renew'||cmd==='discuss'||cmd==='repair'||cmd==='reopen-discussion'||cmd==='reopen-repair')change({kind:cmd,actor,target});
  }catch(e){feedback=e instanceof Error?e.message:'Action failed';}
}
export function lifeSelect(which:string,value:string){
  if(which==='environment'){
    try{if(perspective!=='researcher'||!environments.includes(value as Environment))throw Error('Researcher environment intervention required');change({kind:'environment',environment:value as Environment});}catch(e){feedback=e instanceof Error?e.message:'Environment change failed';}return;
  }
  if(which==='horizon'){const h=Number(value);if([5,15,30,60].includes(h))experimentHorizon=h;return;}
  if(which==='policy'){
    try{if(perspective!=='researcher'||!policies.includes(value as Policy))throw Error('Researcher policy intervention required');change({kind:'policy',actor,policy:value as Policy});}catch(e){feedback=e instanceof Error?e.message:'Policy change failed';}return;
  }
  if(which==='branch'){session=switchLife(session,Number(value));feedback='';return;}
  if(which==='compare'){compareId=Number(value);return;}
  if(!ids.includes(value as Id))return;
  if(which==='actor'){actor=value as Id;if(actor===target)target=ids.find(id=>id!==actor)!;}
  if(which==='target'&&value!==actor)target=value as Id;
}
export function lifeEdit(data:FormData){
  try{
    if(perspective!=='researcher')throw Error('Researcher view required');
    const p=person(world(),actor),profile:Profile={quality:{...p.quality},preference:{...p.preference},motive:{...p.motive},values:data.get('values') as Profile['values'],sameValues:data.has('sameValues')};
    for(const a of axes){profile.quality[a]=Number(data.get('q-'+a));profile.preference[a]=Number(data.get('p-'+a));}
    for(const m of motives)profile.motive[m]=Number(data.get('m-'+m));
    change({kind:'edit',actor,profile});
  }catch(e){feedback=e instanceof Error?e.message:'Edit failed';}
}
const positions=[[24,35],[76,35],[50,15],[25,77],[75,77]];
function board(w:World){
  return '<div class="life-arena"><svg class="network-art" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">'+w.relations.filter(r=>r.meetings||r.phase!=='pre'||(w.environment==='rotating'&&opportunity(w,r.a,r.b))).map(r=>{
    const [x,y]=positions[ids.indexOf(r.a)],[xx,yy]=positions[ids.indexOf(r.b)];
    return '<line x1="'+x+'" y1="'+y+'" x2="'+xx+'" y2="'+yy+'" class="life-edge '+(r.meetings||r.phase!=='pre'?r.phase:'opportunity')+'"/>';
  }).join('')+'</svg>'+w.people.map((p,i)=>{
    const [x,y]=positions[i],a=agents[p.id];
    return '<button class="piece '+a.tint+'" type="button" style="--x:'+x+'%;--y:'+y+'%" data-life-pick="'+p.id+'" data-focus="life-piece-'+p.id+'" aria-pressed="'+(p.id===actor)+'"><span class="token" aria-hidden="true">'+icon(a.symbol,22)+'<b>'+a.mark+'</b></span><span>'+a.name+'</span></button>';
  }).join('')+'</div>';
}
const numberField=(key:string,label:string,n:number)=>'<label>'+label+'<input type="number" min="0" max="10" step="1" required name="'+key+'" value="'+n+'"></label>';
function editor(p:ReturnType<typeof person>){
  return '<form id="life-editor" class="panel life-editor"><h2>Researcher intervention · '+name(p.id)+'</h2><p>Change actual properties directly to test a counterfactual. This is not a paid agent action; other agents retain their last observations.</p><div class="life-form-grid"><fieldset><legend>Actual qualities</legend>'+axes.map(a=>numberField('q-'+a,a,p.quality[a])).join('')+'</fieldset><fieldset><legend>Partner preference weights</legend>'+axes.map(a=>numberField('p-'+a,a,p.preference[a])).join('')+'</fieldset><fieldset><legend>Motives</legend>'+motives.map(m=>numberField('m-'+m,m,p.motive[m])).join('')+'</fieldset></div><label>Value group <select name="values"><option'+(p.values==='A'?' selected':'')+'>A</option><option'+(p.values==='B'?' selected':'')+'>B</option></select></label> <label><input type="checkbox" name="sameValues"'+(p.sameValues?' checked':'')+'> Require matching value group</label><button class="primary" type="submit">Apply researcher intervention</button></form>';
}
function comparison(w:World,p:ReturnType<typeof person>,q:ReturnType<typeof person>){
  const a=localEvaluation(p,q.id),b=localEvaluation(q,p.id),r=relation(w,p.id,q.id);
  const result=(e:ReturnType<typeof localEvaluation>)=>e.score===null?'Unknown / abstain':e.score.toFixed(2)+'/10 · '+(e.eligible?'eligible':'not eligible');
  return '<section class="panel life-inspect"><h2>Two-sided evaluation · Researcher only</h2><p>Compare actual qualities with each agent’s last observed profile. Even a high weighted evaluation does not guarantee a relationship; both agents retain independent choices and resource constraints.</p><div class="life-form-grid"><div><h3>'+name(p.id)+' evaluates '+name(q.id)+'</h3><p>'+result(a)+'</p></div><div><h3>'+name(q.id)+' evaluates '+name(p.id)+'</h3><p>'+result(b)+'</p></div><div><h3>Eligibility</h3><p>'+(a.eligible&&b.eligible?'Both local evaluation rules pass.':'At least one rule has not passed.')+'</p></div></div><h3>Directed experience comparison</h3><div class="life-form-grid"><div>'+experience(r.directed[p.id],name(p.id)+' → '+name(q.id))+'</div><div>'+experience(r.directed[q.id],name(q.id)+' → '+name(p.id))+'</div></div><div class="table-scroll" tabindex="0" role="region" aria-label="Actual and last observed qualities"><table><thead><tr><th scope="col">Quality</th><th scope="col">'+name(p.id)+' actual</th><th scope="col">'+name(q.id)+' remembers</th><th scope="col">'+name(q.id)+' actual</th><th scope="col">'+name(p.id)+' remembers</th></tr></thead><tbody>'+axes.map(axis=>'<tr><th scope="row">'+axis+'</th><td>'+p.quality[axis]+'</td><td>'+(q.known[p.id]?.quality[axis]??'Unknown')+'</td><td>'+q.quality[axis]+'</td><td>'+(p.known[q.id]?.quality[axis]??'Unknown')+'</td></tr>').join('')+'</tbody></table></div></section>';
}
function experience(d:ReturnType<typeof relation>['directed'][Id],heading:string){
  return '<h3>'+heading+'</h3><div class="life-experience">'+dimensions.map(k=>'<div><span>'+k+'</span><meter aria-label="'+k+'" min="0" max="10" value="'+d[k]+'">'+d[k]+' / 10</meter><strong>'+d[k]+'/10</strong></div>').join('')+'</div>';
}
function experimentPanel(w:World,id:Id){
  if(perspective!=='researcher')return '';
  const ready=experiment&&experimentSource===w&&experiment.actor===id&&experiment.horizon===experimentHorizon?experiment:null;
  const labels={days:'Elapsed model days',spentTime:'Time spent',spentEnergy:'Energy spent',spentMoney:'Money spent',moneyChange:'Net money change',qualityChange:'Total quality-point change',recoveryChange:'Recovery-load change',activeTie:'Active tie at end (0/1)',meetings:'Completed meetings'};
  const result=ready?'<div class="table-scroll" role="region" tabindex="0" aria-label="Policy experiment results"><table><thead><tr><th scope="col">Measure for '+name(id)+'</th><th scope="col">Priority</th><th scope="col">Trade-off</th></tr></thead><tbody>'+Object.entries(labels).map(([k,label])=>'<tr><th scope="row">'+label+'</th><td>'+ready.priority.metrics[k as keyof typeof labels]+'</td><td>'+ready.tradeoff.metrics[k as keyof typeof labels]+'</td></tr>').join('')+'</tbody></table></div>':'<p>No result for this snapshot and horizon yet.</p>';
  return '<section class="panel life-effort"><h2>Controlled policy experiment</h2><p>Run both policies for '+name(id)+' from the current state. Other agents keep their original policies. This does not advance or edit your world.</p><label>Autonomous event horizon <select data-life-select="horizon" data-focus="life-horizon">'+[5,15,30,60].map(h=>'<option value="'+h+'"'+(h===experimentHorizon?' selected':'')+'>'+h+'</option>').join('')+'</select></label> '+button('policy-experiment','Compare policies',w.turn+experimentHorizon+1>300)+result+'<p>Same event count does not guarantee equal elapsed days. Counts and quality-point totals are descriptive only, not welfare or attraction measures.</p></section>';
}
function effortPanel(w:World,id:Id){
  const p=person(w,id),choices=rankEffort(w,id);
  return '<section class="panel life-effort"><h2>Effort trade-offs · '+name(id)+'</h2><p>Compare feasible attempts using only the selected agent’s own state, memories and public information. Benefits are stipulated decision units, not expected relationship outcomes. A proposed joint action can be declined.</p><p>Current autonomous policy: <strong>'+p.policy+'</strong></p>'+
    (perspective==='researcher'?'<label>Decision policy <select data-life-select="policy" data-focus="life-policy">'+policies.map(k=>'<option value="'+k+'"'+(k===p.policy?' selected':'')+'>'+k+'</option>').join('')+'</select></label>':'')+
    '<div class="table-scroll" tabindex="0" role="region" aria-label="Effort options"><table><thead><tr><th scope="col">Feasible attempt</th><th scope="col">Benefit</th><th scope="col">Cost</th><th scope="col">Net</th><th scope="col">Basis</th></tr></thead><tbody>'+choices.map((c,i)=>'<tr><th scope="row">'+escape(c.label)+(i===0?' · trade-off choice':'')+'</th><td>'+c.benefit+'</td><td>'+c.cost+'</td><td>'+c.score+'</td><td>'+escape(c.basis)+'</td></tr>').join('')+'</tbody></table></div><p>The priority policy remains a separate baseline. Fork at the same state, change a policy and compare equal numbers of autonomous events.</p></section>';
}
function environmentPanel(w:World){
  return '<section class="panel life-effort"><h2>Social environment</h2><p>Current meeting network: <strong>'+w.environment+'</strong>. Open allows every pair to meet. Rotating schedules two disjoint pairs per day; every pair has an opportunity once in five days. Formation offers after acquaintance are not spatially constrained in this model.</p>'+
  (perspective==='researcher'?'<label>Meeting environment <select data-life-select="environment" data-focus="life-environment">'+environments.map(k=>'<option value="'+k+'"'+(w.environment===k?' selected':'')+'>'+k+'</option>').join('')+'</select></label>':'')+
  '<p>Today’s possible meetings: '+w.relations.filter(r=>opportunity(w,r.a,r.b)).map(r=>name(r.a)+' / '+name(r.b)).join(' · ')+'. Opportunity does not mean willingness or availability of resources.</p></section>';
}
function recordPanel(){
 return '<section class="panel life-effort"><h2>Experiment records</h2><p>Save the current event prefix. The public record contains only public history and pair status; it cannot be imported as a full world.</p>'+button('export-public','Save public history')+
 (perspective==='researcher'?'<p>Researcher files contain synthetic profile interventions and policy inputs. Import reconstructs a single branch from the initial world, replacing the current session. Export other branches separately before importing.</p>'+button('export-life','Save reproducible experiment')+'<label>Replay experiment file <input type="file" accept=".json,application/json" data-life-file="true"></label>':'')+'</section>';
}
function branchPanel(){
  const b=currentBranch(session),other=session.branches.find(x=>x.id===compareId)??session.branches[0];
  const options=session.branches.map(x=>'<option value="'+x.id+'"'+(x.id===session.active?' selected':'')+'>World '+x.id+(x.parent?' · from '+x.parent+' @ '+x.forkAt:' · original')+'</option>').join('');
  const compareOptions=session.branches.map(x=>'<option value="'+x.id+'"'+(x.id===other.id?' selected':'')+'>World '+x.id+'</option>').join('');
  const a=comparisonSummary(world()),c=comparisonSummary(other.frames.at(-1)!);
  const publicKeys=['day','event','active','ended','meetings'] as const;
  const privateKeys=['time','energy','money','recovery'] as const;
  const keys=perspective==='researcher'?[...publicKeys,...privateKeys]:publicKeys;
  return '<section class="panel life-branches"><h2>Parallel histories</h2><p>Rewind and choose another action to preserve both futures. Explicit forks start at the current event.</p><div class="life-branch-controls"><label>Active history <select data-life-select="branch" data-focus="life-branch">'+options+'</select></label>'+button('fork','Fork current state',session.branches.length>=BRANCH_LIMIT)+'<label>Compare with final state of <select data-life-select="compare" data-focus="life-compare">'+compareOptions+'</select></label></div><div class="table-scroll" role="region" tabindex="0" aria-label="History comparison"><table><thead><tr><th scope="col">Measure</th><th scope="col">World '+b.id+' · current event</th><th scope="col">World '+other.id+' · final event</th></tr></thead><tbody>'+keys.map(k=>'<tr><th scope="row">'+k+'</th><td>'+a[k]+'</td><td>'+c[k]+'</td></tr>').join('')+'</tbody></table></div><p>These are descriptive outputs, not measures of relationship success. Different histories may have different durations.</p></section>';
}
export function lifePage(){
  const w=world(),p=person(w,actor),r=relation(w,actor,target),evaluation=localEvaluation(p,target),can=perspective!=='observer';
  const safe=perspective==='researcher'||perspective==='agent';
  const label=r.phase==='in'?'In relationship':r.phase==='post'?'Post-relationship':'Pre-relationship';
  return '<main id="workspace" class="workspace standalone" tabindex="-1"><div class="page-heading"><span class="topic">Living World · experimental model</span><h1 tabindex="-1">Relationships take effort.</h1><p>Five fictional agents develop themselves, discover others, form voluntary relationships and sometimes separate. Explore trade-offs over time.</p></div>'+
    '<div class="play-grid"><div class="worldboard"><div class="board-toolbar"><div class="perspectives" role="group" aria-label="Living World perspective">'+(['observer','agent','researcher'] as const).map(v=>'<button type="button" data-life="'+v+'" data-focus="life-'+v+'" aria-pressed="'+(perspective===v)+'">'+v[0].toUpperCase()+v.slice(1)+'</button>').join('')+'</div><span>Day '+w.day+' · Event '+w.turn+'</span></div>'+board(w)+'<div class="life-board-caption">Dotted = acquainted · Solid = active relationship · Broken = ended. Fine dashed lines show current unacquainted rotating opportunities. Positions are illustrative.</div><div class="timeline life-transport">'+button('back','Rewind',session.cursor===0)+button('forward','Replay',session.cursor===currentBranch(session).frames.length-1)+button('auto','Autonomous turn',w.turn>=300)+button('run-ten','Run 10 events',w.turn>=300)+button('day','Next day',w.turn>=300)+button('reset','Restart')+'</div></div>'+
    '<aside class="action-stack"><section class="panel"><h2>Choose a perspective</h2><label>Selected agent <select data-life-select="actor" data-focus="life-actor">'+options(actor)+'</select></label><label>Other agent <select data-life-select="target" data-focus="life-target">'+options(target,actor)+'</select></label><p>Meeting opportunity today: <strong>'+(opportunity(w,actor,target)?'Available':'Unavailable')+'</strong>.</p><div class="life-phase"><strong>'+label+'</strong><span>'+name(actor)+' / '+name(target)+'</span></div><p>'+r.meetings+' completed meetings. '+r.disagreements+' goal disagreements · '+r.repairs+' repairs. '+(r.declined.length?'Formation offer closed until the declining agent reopens it.':'')+'</p><p>Public seeking status: '+name(actor)+(p.seeking?' open':' not seeking')+' · '+name(target)+(person(w,target).seeking?' open':' not seeking')+'.</p>'+
    (safe?'<div class="life-budget"><span>Time <b>'+p.time+'</b></span><span>Energy <b>'+p.energy+'</b></span><span>Money <b>'+p.money+'</b></span></div><p>'+name(actor)+(p.seeking?' is open to new relationships.':' is not seeking.')+' '+(active(w,actor)?'Has an active relationship.':'')+'</p><p>Local evaluation of '+name(target)+': '+(evaluation.score===null?'not established':evaluation.score.toFixed(2)+'/10 · '+(evaluation.eligible?'eligible':'not eligible'))+'. This is a model-specific evaluation, not attraction or probability.</p><p>Recovery load: '+p.recovery+'/10.</p><p>Total effort spent: '+p.spent.time+' time · '+p.spent.energy+' energy · '+p.spent.money+' money.</p>':'<p>Private qualities, motives and evaluations are hidden in Observer view.</p>')+
    (can?'<h3>Interact</h3><div class="life-actions">'+button('meet','Meet · 1 time, 1 energy',r.phase==='post'||r.declined.length>0||!opportunity(w,actor,target))+button('form','Offer relationship · 1 time, 1 energy',r.phase!=='pre'||r.declined.length>0)+button('support','Offer shared support · 1 time, 2 energy, 1 money',r.phase!=='in'||r.supportDeclined.length>0)+button('reopen-support','Reopen shared support offers',!r.supportDeclined.includes(actor)||r.phase!=='in')+button('discuss','Discuss life priorities · 1/1',r.phase!=='in'||r.discussionDeclined.length>0)+button('repair','Offer repair · 1/1',r.phase!=='in'||r.repairDeclined.length>0||r.directed[actor].strain===0)+button('reopen-discussion','Reopen discussion offers',r.phase!=='in'||!r.discussionDeclined.includes(actor))+button('reopen-repair','Reopen repair offers',r.phase!=='in'||!r.repairDeclined.includes(actor))+button('renew','Renew own commitment · 1/1',r.phase!=='in'||r.directed[actor].commitment===10)+button('reassess','Reassess own commitment · 1/1',r.phase!=='in'||r.directed[actor].commitment===0)+button('end','End relationship',r.phase!=='in')+button('reopen','Reopen formation offers',!r.declined.includes(actor))+'</div><h3>Develop self</h3><div class="life-actions">'+axes.map(a=>button('develop-'+a,'Develop '+a+' · 2/2/1',p.quality[a]>=10)).join('')+axes.map(a=>button('reflect-'+a,'Reflect on '+a+' preference · 1/1',p.preference[a]>=10)).join('')+button('work','Work · 2 time, 2 energy')+button('rest','Rest · 1 time')+button('recover','Recovery · 1 time',p.recovery===0)+button('seek','Toggle seeking')+'</div><details><summary>Reconsider personal goals</summary><p>Each voluntary revision costs one time and one energy.</p><div class="life-goals">'+motives.map(m=>'<div><span>'+m+' · '+p.motive[m]+'</span>'+button('motive-'+m,'Decrease '+m,p.motive[m]===0)+button('motive+'+m,'Increase '+m,p.motive[m]===10)+'</div>').join('')+'</div></details>':'<p>Choose Agent mode to act as the selected fictional person, or Researcher to edit the model.</p>')+
    '<p role="status" class="status-note">'+escape(feedback||w.events.at(-1)||'Choose an autonomous turn or an agent action.')+'</p></section></aside></div>'+
    (safe?'<section class="panel life-inspect"><h2>'+name(actor)+' · local profile</h2><div class="life-form-grid"><div><h3>Actual qualities (synthetic)</h3>'+axes.map(a=>'<p>'+a+' <strong>'+p.quality[a]+'</strong></p>').join('')+'</div><div><h3>Preference weights</h3>'+axes.map(a=>'<p>'+a+' <strong>'+p.preference[a]+'</strong></p>').join('')+'</div><div><h3>Motives (synthetic)</h3>'+motives.map(m=>'<p>'+m+' <strong>'+p.motive[m]+'</strong></p>').join('')+'</div></div><h3>Last known profile of '+name(target)+'</h3><p>'+ (p.known[target]?axes.map(a=>a+': '+p.known[target]!.quality[a]).join(' · '):'No profile observation yet.')+'</p><p>Value group '+p.values+' · '+(p.sameValues?'Matching values required':'No mandatory value match')+'.</p><p>Pair investment: '+r.investment[actor]+' · Support received: '+r.support[actor]+'. Past investment remains after separation.</p>'+experience(r.directed[actor],name(actor)+'’s own directed experience of '+name(target))+'</section>':'')+
    (safe?effortPanel(w,actor):'')+experimentPanel(w,actor)+environmentPanel(w)+(perspective==='researcher'?comparison(w,p,person(w,target))+editor(p):'')+branchPanel()+recordPanel()+
    '<section class="panel life-history"><h2>World history</h2><ol reversed>'+w.events.slice(-15).reverse().map(e=>'<li>'+escape(e)+'</li>').join('')+'</ol><p>Rewind and take another action to create a new branch without destroying the original future. No automatic reconciliation.</p></section><section class="panel"><h2>Research boundaries</h2><p>LW01–LW12 is an illustrative finite model, not an empirical relationship predictor. Motives, actual properties, perceived properties and preference weights are separate. One active romantic tie per agent is a declared toy constraint. Meetings reveal profiles perfectly by stipulation; actual changes do not automatically change past perceptions. Directed interest, trust, satisfaction, commitment, strain and recovery are distinct hypothetical states. Unmaintained ties accumulate synthetic strain; agents may autonomously exit. Local thresholds, costs and trajectories are arbitrary teaching rules. No universal human value, compulsory relationship or consent inference.</p><a href="https://github.com/dwijayuda/frt/blob/design/frt-worlds/research/LIVING-WORLD.md">Read model assumptions and research agenda</a></section></main>';
}
