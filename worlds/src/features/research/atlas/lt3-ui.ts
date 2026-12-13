import {escape as esc} from '../../../shared/markup.ts';
import {stayStart,stayMenu,stayStep,breachStart,breachMenu,breachStep,breachProjection,actualIssues,termName,
  repairStart,repairMenu,repairStep,repairComparison,withdrawRepair} from './lt3-model.ts';
import type {CommitmentId,Terms,StayAction,BreachAction,RepairAction} from './lt3-model.ts';

export const commitmentInfo={
  staying:{title:'Staying',intro:'Commitment is not the same as sharing a home. Explore decisions and housing constraints separately.'},
  'breach-or-suspicion':{title:'Breach or Suspicion',intro:'An ambiguous change of plans does not establish a broken agreement. Compare actual actions and authorized observations.'},
  repair:{title:'Repair',intro:'After a disclosed breach, decide about apology, forgiveness, reliability, contact and separation independently.'},
} as const;
const yes=(b:boolean)=>b?'Yes':'No';
const panel=(title:string,content:string)=>'<section class="panel atlas-detail"><h2>'+esc(title)+'</h2>'+content+'</section>';
const action=(id:string,label:string)=>'<button type="button" class="secondary" data-atlas="lt3:'+id+'" data-focus="lt3-'+id+'">'+esc(label)+'</button>';
const actions=(items:string[])=>'<div class="atlas-actions">'+items.join('')+'</div>';
const stat=(label:string,value:string|number)=>'<div><strong>'+esc(String(value))+'</strong><span>'+esc(label)+'</span></div>';
const stats=(items:string[])=>'<div class="lt2-stats" role="status">'+items.join('')+'</div>';
const journal=(items:readonly string[])=>'<ol class="atlas-journal">'+items.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>';
const table=(head:string[],rows:(string|number)[][])=>'<div class="lt2-table" role="region" aria-label="Fictional comparison table" tabindex="0"><table class="atlas-cell"><thead><tr>'+
  head.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((c,i)=>
    i===0?'<th scope="row">'+esc(String(c))+'</th>':'<td>'+esc(String(c))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const source=(path:string,label:string)=>'<a href="https://github.com/dwijayuda/frt/blob/76d702ec3de9ef93a64512ca0b31897cddde02b1/'+path+'">'+esc(label)+'</a>';
const stayLabels:Record<StayAction,string>={continue:'Continue for now',leave:'End my participation',housing:'Compare new housing availability',relocate:'Use the available residence'};
const breachLabels:Record<BreachAction,string>={clarify:'Request one clarification','decline-clarification':'Do not request clarification',leave:'End my participation'};
const repairLabels:Record<RepairAction,string>={
  acknowledge:'Acknowledge apology','decline-apology':'Decline apology',forgive:'Choose forgiveness privately','not-forgive':'Choose not to forgive',
  observe:'Inspect next agreed repair task','raise-trust':'Revise my trust upward','lower-trust':'Revise my trust downward',
  rely:'Choose limited reliance','stop-reliance':'Stop relying',revoke:'Withdraw repair-contact permission',separate:'End my participation'
};

export function createCommitment(){
  let id:CommitmentId='staying',analyst=false,terms:Terms='exclusive';
  let stay=stayStart(),breach=breachStart(terms),repair=repairStart();
  function open(next:CommitmentId){id=next;analyst=false;terms='exclusive';stay=stayStart();breach=breachStart(terms);repair=repairStart();}
  function command(value:string){
    if(value==='analyst'){analyst=true;return;}
    if(value==='resident'||value==='reset'){open(id);return;}
    if(analyst)return;
    if(id==='staying'){
      const next=stayMenu(stay).find(a=>a===value);if(next)stay=stayStep(stay,next);
    }else if(id==='breach-or-suspicion'){
      if(value==='terms:exclusive'||value==='terms:shared-funds'){
        terms=value==='terms:exclusive'?'exclusive':'shared-funds';breach=breachStart(terms);return;
      }
      const next=breachMenu(breach).find(a=>a===value);if(next)breach=breachStep(breach,next);
    }else{
      const next=repairMenu(repair).find(a=>a===value);if(next)repair=repairStep(repair,next);
    }
  }
  function stayingResident(){
    return panel('One home, separate decisions',stats([stat('My current decision',stay.intent),stat('Episode',stay.episode.phase==='active'?'Active':'Closed'),
      stat('Independent housing',stay.housing?'Available':'Unavailable'),stat('Residence',stay.moved?'Separate residence':'Shared residence')])+
      (stay.episode.phase==='active'?'<p>You may continue for now or end participation independently. The other adult’s current intentions are not disclosed.</p>':
      '<p data-lt3-outcome>Episode closed. '+(stay.moved?'Physical relocation completed.':'Physical location has not changed.')+'</p>')+
      actions(stayMenu(stay).map(a=>action(a,stayLabels[a])))+journal(stay.journal))+
      panel('Why?','<p>Closure in this finite example does not need housing resources or a partner’s assent. Relocation is separate. Co-residence is not proof of willingness or safety. This is not a legal procedure or safety guarantee.</p>');
  }
  function stayingAnalyst(){
    const rows=[['Continue, no independent housing',stayStep(stayStart(false),'continue')],
      ['Leave, no independent housing',stayStep(stayStart(false),'leave')],
      ['Leave, housing available',stayStep(stayStart(true),'leave')]] as const;
    return panel('Same residence, different decisions',table(['Case','Own intent','Episode','Relocated'],rows.map(([label,s])=>[label,s.intent,s.episode.phase,yes(s.moved)]))+
      '<p>The two leave cases instantiate the accepted A05 witness. The continuing case is a separate scripted control. '+source('FRT/Research/PersistenceExit.lean','A05 source')+'</p>');
  }
  function breachResident(){
    const v=breachProjection(breach);
    return panel('Current agreement','<p>Choose a separate fictional agreement case. Both adults previously assented to these terms. Changing case starts a new experiment.</p>'+
      actions([action('terms:exclusive','New exclusivity case'),action('terms:shared-funds','New shared-budget case')])+
      stats([stat('Current terms',termName(v.terms)),stat('Breach established by record',v.known),stat('Episode',v.phase==='active'?'Active':'Closed')])+
      '<p data-lt3-evidence>'+(v.known==='not established'?'An ambiguous cue does not establish a breach.':esc(v.known))+'</p>'+
      actions(breachMenu(breach).map(a=>action(a,breachLabels[a])))+journal(v.records))+
      panel('Why?','<p>Private attraction and suspicion do not create a breach. Actual conflicting action against current terms does. Addressed records exclude hidden issues and private feelings. A scripted truthful clarification is specific to this example, not a way to detect deception in real life.</p>');
  }
  function breachAnalyst(){
    const rows=(['exclusive','shared-funds'] as const).flatMap(t=>(['kept','breached','excluded'] as const).map(k=>{
      const s=breachStart(t,k);return [termName(t)+' · '+k,actualIssues(s),s.budget.reserved,s.budget.sharedSpent,s.budget.privateSpent];
    }));
    return panel('Actual events and the same ambiguous cue',table(['Terms and case','Actual issues','Reserved','Shared spent','Private spent'],rows)+
      '<p>The excluded option is an analyst-only comparison policy, not a resident action. The one reserved unit is spent once or remains reserved. Before disclosure the addressed cue cannot distinguish the kept and breached cases. '+source('worlds/src/town-agreements.ts','Existing agreement ledger')+'</p>');
  }
  function repairResident(){
    return panel('After the disclosed breach',stats([stat('Apology',repair.apology),stat('Forgiveness',repair.forgiveness),stat('Private trust belief',repair.trust),
      stat('Completed repair tasks',repair.observations.filter(Boolean).length),stat('Limited reliance',yes(repair.reliance)),
      stat('Repair contact',repair.leftContact&&repair.rightContact?'Permitted':'Withdrawn'),stat('Episode',repair.episode.phase==='active'?'Active':'Closed')])+
      '<p data-lt3-contact>'+(repair.leftContact&&repair.rightContact&&repair.episode.phase==='active'?'Limited repair conversation only.':'No further repair contact in this run.')+'</p>'+
      actions(repairMenu(repair).map(a=>action(a,repairLabels[a])))+journal(repair.journal))+
      panel('Why?','<p>Apology, forgiveness, belief, actual performance, reliance and permission are separate records. This fictional rule allows one upward trust revision after observed reliability; it is not a measured psychological effect. Forgiveness is not required for trust revision. Neither grants contact or renews an episode. Refusal and separation are valid outcomes.</p>');
  }
  function repairAnalyst(){
    const rows=[['Apology only, forgive',repairComparison(false,true)],['Reliable acts, no forgiveness',repairComparison(true,false)],
      ['Reliable acts, forgive',repairComparison(true,true)],['Counterpart revokes scope',withdrawRepair(repairStart(),'right')]] as const;
    return panel('Independent outcomes',table(['Case','Forgiveness','Reliable acts','Trust','Contact','Episode'],
      rows.map(([label,s])=>[label,s.forgiveness,s.observations.filter(Boolean).length,s.trust,yes(s.leftContact&&s.rightContact),s.episode.phase]))+
      '<p>Separate scripted outcomes, not predictions. Withdrawal need not itself close the episode. No contact or episode is renewed by forgiveness or belief. Fresh mutual scope and grants belong to the separate accepted protocol. '+source('FRT/Research/RelationshipEpisodes.lean','Guarded episode source')+'</p>');
  }
  function render(){
    return '<p class="atlas-note">LT3 · Bounded fictional scenario · no live Town or replay changes.</p>'+
      panel('Information scope',actions([action('resident','Start resident story'),action('analyst','Compare fictional explanations'),action('reset','Reset scenario')])+
      '<p data-lt3-scope>'+(analyst?'Analyst comparison: separate stipulated histories.':'Resident: only Alex’s own choices and authorized observations.')+'</p>')+
      (id==='staying'?(analyst?stayingAnalyst():stayingResident()):id==='breach-or-suspicion'?(analyst?breachAnalyst():breachResident()):(analyst?repairAnalyst():repairResident()));
  }
  return {open,command,render};
}
