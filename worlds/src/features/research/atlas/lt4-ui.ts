import {escape as esc} from '../../../shared/markup.ts';
import {affectDimensions,goodbyeStart,goodbyeMenu,goodbyeStep,goodbyeProjection,goodbyeComparison,renewalCase,optionalActivityCase,
  goalsStart,goalsMenu,goalsStep,goalsProjection,projectCases,projectProfiles,
  careStart,careMenu,careStep,careProjection,careCompatible} from './lt4-model.ts';
import type {GrowthId,GoodbyeAction,GoalsAction,CareAction} from './lt4-model.ts';

export const growthInfo={
  'after-goodbye':{title:'After Goodbye',intro:'An episode can end while memories and different feelings remain. Explore your own next steps.'},
  'two-goals':{title:'Two Goals',intro:'Two independent projects can compete for one shared resource. Explore practice and portable skills.'},
  'care-without-debt':{title:'Care Without Debt',intro:'A helping action is not proof of motive or a claim on another person.'},
} as const;
const yes=(x:boolean)=>x?'Yes':'No';
const panel=(title:string,body:string)=>'<section class="panel atlas-detail"><h2>'+esc(title)+'</h2>'+body+'</section>';
const button=(id:string,label:string)=>'<button type="button" class="secondary" data-atlas="lt4:'+esc(id)+'" data-focus="lt4-'+esc(id)+'">'+esc(label)+'</button>';
const buttons=(items:string[])=>'<div class="atlas-actions">'+items.join('')+'</div>';
const stat=(label:string,value:string|number)=>'<div><strong>'+esc(String(value))+'</strong><span>'+esc(label)+'</span></div>';
const stats=(items:string[])=>'<div class="lt2-stats" role="status">'+items.join('')+'</div>';
const journal=(items:readonly string[])=>'<ol class="atlas-journal">'+items.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>';
const table=(head:readonly string[],rows:readonly (readonly (string|number)[])[])=>'<div class="lt2-table" role="region" aria-label="Fictional comparison table" tabindex="0"><table class="atlas-cell"><thead><tr>'+
  head.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((c,i)=>
  i===0?'<th scope="row">'+esc(String(c))+'</th>':'<td>'+esc(String(c))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const source=(path:string,label:string)=>'<a href="https://github.com/dwijayuda/frt/blob/e604658a4f1e0167d4f6938711bb832eea4d083a/'+path+'">'+esc(label)+'</a>';
const affect=(values:ReturnType<typeof goodbyeProjection>['values'])=>stats(affectDimensions.map(d=>stat(d,values[d].toFixed(2))));
const goodbyeLabels:Record<GoodbyeAction,string>={'advance':'Let one interval pass','own-project':'Choose my own studio task','public-encounter':'Visit the public space',
  'accept-support':'Request one supportive conversation','decline-support':'Continue without support'};
const goalLabels:Record<GoalsAction,string>={request:'Request audio practice',decline:'Decline audio practice',withdraw:'End my scoped collaboration',solo:'Use my owned audio skill'};
const careLabels:Record<CareAction,string>={accept:'Accept the offered help',decline:'Decline the offered help','own-task':'Choose my own task'};

export function createGrowth(){
  let id:GrowthId='after-goodbye',analyst=false;
  let goodbye=goodbyeStart(),goals=goalsStart(),care=careStart();
  function open(next:GrowthId){id=next;analyst=false;goodbye=goodbyeStart();goals=goalsStart();care=careStart();}
  function command(value:string){
    if(value==='analyst'){analyst=true;return;}
    if(value==='resident'||value==='reset'){open(id);return;}
    if(analyst)return;
    if(id==='after-goodbye'){
      const next=goodbyeMenu(goodbye).find(a=>a===value);if(next)goodbye=goodbyeStep(goodbye,next);
    }else if(id==='two-goals'){
      if(value==='case:one'||value==='case:two'||value==='case:withdrawn'){
        goals=goalsStart(value==='case:one'?1:2,value!=='case:withdrawn');return;
      }
      const next=goalsMenu(goals).find(a=>a===value);if(next)goals=goalsStep(goals,next);
    }else{
      const next=careMenu(care).find(a=>a===value);if(next)care=careStep(care,next);
    }
  }
  function goodbyeResident(){
    const v=goodbyeProjection(goodbye);
    return panel('My own feelings — synthetic units',affect(v.values)+'<p>Mixed feelings are possible. These seven values are fictional, not a diagnostic scale or a recovery score.</p>')+
      panel('Memory and next steps',stats([stat('Episode',v.episode==='idle'?'Closed':'Active'),stat('Intervals',v.tick),stat('Own task',yes(v.activity)),stat('Support',v.support)])+
        '<p data-lt4-episode>Episode closed. No romantic permission.</p><p>'+esc(v.memory.join(' '))+'</p>'+
        buttons(goodbyeMenu(goodbye).map(a=>button(a,goodbyeLabels[a])))+journal(v.journal))+
      panel('Why?','<p>Neither memories nor feelings grant permission. No need to feel better before acting, no required support, and no timer promises recovery. A shared public place does not authorize contact.</p>');
  }
  function goodbyeAnalyst(){
    const cases=[['Faster retention, no support',0,true,false],['Slower retention, no support',1,true,false],
      ['Slower retention, support',1,true,true],['No appraisal effect',1,false,false]] as const;
    const rows=cases.flatMap(([label,r,a,s])=>goodbyeComparison(r,a,s).map(v=>[label+' · '+v.tick,...affectDimensions.map(d=>v.values[d].toFixed(2))]));
    return panel('Separate affect trajectories',table(['Case and interval',...affectDimensions],rows)+
      '<p>Same prior history, different stipulated retention, appraisal and support. The resident scenario is descriptive-only; affect never restricts its optional action menu or authorizes contact. Not an empirical trajectory.</p>')+
      panel('Optional activity policies',table(['Stipulated case','Task selected','Episode'],([0,1] as const).flatMap(r=>([false,true] as const).map(feedback=>{
        const c=optionalActivityCase(r,feedback);return [(r===0?'Faster':'Slower')+' retention · '+(feedback?'affect-linked choice':'fixed choice'),yes(c.selected),c.episode];
      })))+'<p>Analyst-only scripted policy: after one interval choose the task always, or choose it when own longing is below 2.7 fictional units. A task not selected remains available. No recommendation, forced healing, or effect on anyone’s permission.</p>')+
      panel('Separate episode controls',table(['Stipulated case','Episode'],[
        ['Stale episode 1',renewalCase('stale').phase],['Fresh ID, counterpart scope withheld',renewalCase('withdrawn').phase],
        ['Fresh ID, independent mutual grants',renewalCase('fresh').phase]])+
      '<p>Only the separate fresh mutual case forms an episode. These are analyst cases, not tools to change a partner’s choice. '+source('FRT/Research/RelationshipEpisodes.lean','Accepted episode source')+'</p>');
  }
  function goalsResident(){
    const v=goalsProjection(goals);
    return panel('Shared mentor time, different projects','<p>Each case is a separate fictional window. Mira independently requests print practice. Alex decides only about audio. Audio is processed first in the fixed source ordering, not as a fairness recommendation.</p>'+
      buttons([button('case:one','New one-credit case'),button('case:two','New two-credit case'),button('case:withdrawn','New withheld-scope case')])+
      stats([stat('Initial mentor credits',v.credit),stat('Remaining credits',v.remaining),stat('Audio skill owned',yes(v.ownSkill)),stat('Public print completion',yes(v.publicPrintCompletion)),stat('Audio scope',v.scope?'Permitted':'Withdrawn'),stat('Independent task',yes(v.solo))])+
      '<p data-lt4-owned>'+(v.ownSkill?'Audio skill is owned.':'No audio skill acquired in this window.')+'</p>'+
      buttons(goalsMenu(goals).map(a=>button(a,goalLabels[a])))+journal(v.journal))+
      panel('Why?','<p>Each individual project may be feasible without joint feasibility. One credit is spent only once. A scoped route can be withdrawn, while acquired skill remains. Owning the skill here enables one independent task; no general achievement guarantee.</p>');
  }
  function goalsAnalyst(){
    return panel('Attainable project profiles',table(['Case','Possible completion profiles'],projectCases.map(c=>[c.label,projectProfiles(c.windows).join(' · ')]))+
      '<p>Each bit represents completed practice for audio or print, respectively. Profiles are possible outcomes under all declared requests, not probabilities. '+source('tests/ProjectCapabilities.lean','Finite Lean source')+'</p>');
  }
  function careResident(){
    const v=careProjection(care);
    return panel('A voluntary offer',stats([stat('Help offered',yes(v.offered)),stat('My decision',v.choice),stat('Delivered help',yes(v.delivered)),stat('Provider time used',v.usedTime),stat('Own task',yes(v.ownActivity))])+
      '<p data-lt4-care>'+(v.delivered?'Help delivered. No debt or permission created.':v.choice==='declined'?'Offer declined. No provider time spent.':'No help delivered yet.')+'</p>'+
      buttons(careMenu(care).map(a=>button(a,careLabels[a])))+journal(v.journal))+
      panel('My own affect — synthetic units',affect(v.ownValues))+
      panel('Why?','<p>Time spent helping is a record, not proof of motive. You may decline or pursue your own task. Helping never buys affection, access or obligation.</p>');
  }
  function careAnalyst(){
    const rows=([false,true] as const).flatMap(zero=>(['direct','private-return'] as const).map(m=>{
      const c=careCompatible(m,true,zero);return [zero?'Zero private return':'Ordinary menu',m,yes(c.help),yes(c.decline)];
    }));
    return panel('Two motives, compatible choices',table(['Stipulated intervention','Motive','Help compatible','Decline compatible'],rows)+
      '<p>At one unit cost and positive gain, the two ordinary rivals admit the same helping choice. Removing private return separates them in this specific model. This intervention is not a real-person test. '+source('FRT/Research/ConcernIdentification.lean','CF03 source')+'</p>');
  }
  function render(){
    return '<p class="atlas-note">LT4 · Bounded fictional scenario · no live Town or replay changes.</p>'+
      panel('Information scope',buttons([button('resident','Start resident story'),button('analyst','Compare fictional explanations'),button('reset','Reset scenario')])+
      '<p data-lt4-scope>'+(analyst?'Analyst comparison: separate stipulated histories.':'Resident: only Alex’s choices, own state and authorized observations.')+'</p>')+
      (id==='after-goodbye'?(analyst?goodbyeAnalyst():goodbyeResident()):id==='two-goals'?(analyst?goalsAnalyst():goalsResident()):(analyst?careAnalyst():careResident()));
  }
  return {open,command,render};
}
