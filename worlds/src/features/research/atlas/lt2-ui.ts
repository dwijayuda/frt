import {escape as esc} from '../../../shared/markup.ts';
import {evaluatorTrace,anchorMass,slowStart,slowSlot,slowMenu,slowStep,slowRun,pathStart,pathMenu,pathStep,pathExperiment,
  silenceStart,silenceMenu,silenceStep,silenceProjection,silenceCases} from './lt2-model.ts';
import type {InitiationId,SlowAction,PathAction,SilenceAction} from './lt2-model.ts';

export const initiationInfo = {
  'slow-burn': {title:'Slow Burn',intro:'Build a friendship through shared or independent studio activities. Attraction, invitation and agreement are separate.'},
  'missed-paths': {title:'Missed Paths',intro:'Explore how schedules and a bridge affect an encounter without changing anyone’s willingness.'},
  silence: {title:'Silence',intro:'A prior connection, one message, and an observation window. No reply does not reveal someone’s motive.'},
} as const;
const yes=(x:boolean)=>x?'Yes':'No';
const panel=(title:string,content:string)=>'<section class="panel atlas-detail"><h2>'+esc(title)+'</h2>'+content+'</section>';
const action=(id:string,label:string,disabled=false)=>'<button type="button" class="secondary" data-atlas="lt2:'+id+
  '" data-focus="lt2-'+id+'"'+(disabled?' disabled':'')+'>'+esc(label)+'</button>';
const actions=(items:string[])=>'<div class="atlas-actions">'+items.join('')+'</div>';
const journal=(items:readonly string[])=>'<ol class="atlas-journal">'+items.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>';
const table=(head:string[],rows:(string|number)[][])=>'<div class="lt2-table" role="region" aria-label="Fictional comparison table" tabindex="0"><table class="atlas-cell"><thead><tr>'+
  head.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((c,i)=>
    i===0?'<th scope="row">'+esc(String(c))+'</th>':'<td>'+esc(String(c))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const stat=(label:string,value:string|number)=>'<div><strong>'+esc(String(value))+'</strong><span>'+esc(label)+'</span></div>';
const stats=(items:string[])=>'<div class="lt2-stats" role="status">'+items.join('')+'</div>';
const src='https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/';
const source=(path:string,label:string)=>'<a href="'+src+path+'">'+esc(label)+'</a>';
const reason={undelivered:'Message not delivered',unavailable:'Delivered, recipient unavailable','no-reply':'Delivered, recipient chose not to reply'} as const;
const slowNames:Record<SlowAction,string>={shared:'Choose the shared task',solo:'Work independently',invite:'Invite Mira for one coffee date',friendship:'Continue without a date invitation'};
const pathNames:Record<PathAction,string>={visit:'Try to reach the studio',local:'Work locally instead',invite:'Invite Mira for one coffee date',leave:'Leave without inviting'};
const silenceNames:Record<SilenceAction,string>={wait:'Wait one observation window',project:'Work on my own project',receipt:'Check the delivery receipt'};

export function createInitiation(){
  let id:InitiationId='slow-burn', analyst=false;
  let slow=slowStart(), path=pathStart(), silence=silenceStart();
  function open(next:InitiationId){id=next;analyst=false;slow=slowStart();path=pathStart();silence=silenceStart();}
  function command(value:string){
    if(value==='analyst'){analyst=true;return;}
    if(value==='resident'||value==='reset'){open(id);return;}
    if(analyst)return;
    if(id==='slow-burn'){
      const selected=slowMenu(slow).find(a=>a===value);
      if(selected)slow=slowStep(slow,selected);
    }else if(id==='missed-paths'){
      if(value==='reopen'&&path.phase==='done'){path=pathStart(true);return;}
      const selected=pathMenu(path).find(a=>a===value);
      if(selected)path=pathStep(path,selected);
    }else{
      const selected=silenceMenu(silence).find(a=>a===value);
      if(selected)silence=silenceStep(silence,selected);
    }
  }
  function slowResident(){
    const slot=slowSlot(slow);
    return panel('Studio week',stats([stat('Activities completed',slow.slot+'/3'),stat('Shared tasks',slow.shared),
      stat('Own private interest',slow.interest?'Attracted':slow.shared?'Curious':'Not yet attracted')])+
      (slow.outcome==='ongoing'?(slot?'<h3>'+esc(slot.name)+'</h3><p>'+ (slot.available&&slot.sharedOffer?'Mira independently offered to share this studio task. You may accept this task-specific offer or do your own work.':slot.available?'Mira is present but has not offered a shared task. Only your own task is available.':'Mira has another activity. Only your own task is feasible.')+'</p>':
      '<h3>Choose how to continue</h3><p>Interest does not automatically create an invitation, assent or commitment.</p>'):'<p data-lt2-outcome>'+esc(slow.outcome==='accepted'?'One coffee date agreed.':slow.outcome==='declined'?'Invitation declined. No date arranged.':'No date invitation.')+'</p>')+
      actions(slowMenu(slow).map(a=>action(a,slowNames[a])))+
      stats([stat('Invitation sent',yes(slow.invitation)),stat('Date accepted',yes(slow.assent))])+
      journal(slow.journal))+
      panel('Why?', '<p>In this synthetic story only, two completed positive shared tasks change Alex’s own interest bit. This is a stipulated rule, not a measurement scale. Mira’s feelings are not inferred or displayed. A shared activity is not permission for romance. One explicit invitation can be declined; acceptance is only for one meeting.</p>');
  }
  function slowAnalyst(){
    const seq=[true,false,true];
    const traces=(['learning','formation','reporting'] as const).map(r=>{
      const trace=evaluatorTrace(r,false,seq);
      return [r,trace.map(t=>t.report?'1':'0').join(' · '),trace.map(t=>t.selected?'1':'0').join(' · '),trace.map(t=>t.desired?'1':'0').join(' · ')];
    });
    const commands:SlowAction[]=['shared','solo','shared','invite'];
    return panel('Compare evaluator mechanisms', '<p>Analyst-only abstract input sequence: 1, 0, 1; initial desired bit 0 and initial likely bit true. This is separate from the studio story. Learning and transformation share selected-act traces; a reporting-shift rival can share reports without sharing actual selected acts.</p>'+
      table(['Rival','Report','Selected act','Desired-state anchor'],traces)+
      '<p>Named P05 accurate-channel state-anchor experiment: unnormalized mass '+anchorMass('formation')+' versus '+anchorMass('reporting')+'. These are source-defined masses, not probabilities of attraction.</p><p>'+source('Research/EvaluatorDynamics.lean','P07 source')+' · '+source('Examples/Adaptive.lean','P05 source')+'</p>')+
      panel('Compare independent responses',table(['Fixed scripted response','Own interest','Invitation','Assent','Outcome'],
        (['accept','decline'] as const).map(reply=>{const s=slowRun(commands,reply);return [reply,yes(s.interest),yes(s.invitation),yes(s.assent),s.outcome];}))+
      '<p>Same completed activities and Alex’s invitation, alternative independently scripted replies. This is a new fictional comparison, not a control over another resident.</p>');
  }
  function pathResident(){
    return panel(path.reopened?'New context: bridge reopened':'Different schedules', '<p>Public notice: the bridge is reported open. A report is not actual travel feasibility.</p>'+
      stats([stat('Arrivals',path.arrivals),stat('Exposures',path.exposures),stat('Invitations',path.invitations),stat('Accepted meeting',path.paired)])+
      (path.phase==='plan'?'<p>Choose your own plan.</p>':path.phase==='arrived'?'<p>Both adults reached the studio. A date still requires an invitation and an independent yes.</p>':'<p data-lt2-outcome>'+esc(path.paired?'One coffee date agreed.':'No date arranged.')+'</p>')+
      actions(pathMenu(path).map(a=>action(a,pathNames[a])))+journal(path.journal)+
      (path.phase==='done'&&!path.reopened?actions([action('reopen','Replay after the bridge reopens')]):''))+
      panel('Why?', '<p>Actual route availability constrains the menu. It does not change the scripted independent willingness. The resident does not see that hidden willingness before a response. Opening a route does not guarantee a date in every case.</p>');
  }
  function pathAnalyst(){
    const rows=(['opportunity','willingness'] as const).flatMap(kind=>[false,true].map(reopened=>{
      const e=pathExperiment(kind,reopened);
      return [kind+(reopened?' · reopened':' · initial'),yes(e.open),yes(e.willing),yes(e.edge),e.result.exposures,e.result.invitations,e.result.assent,e.result.paired];
    }));
    return panel('Compare two rival histories','<p>Both initial cases have no feasible edge and no accepted meeting, but can have different actual encounters and replies. In both, the same report says open. Reopening changes actual opportunity only.</p>'+
      table(['Case','Route','Willing','Edge','Exposure','Invite','Assent','Meeting'],rows)+
      '<p>S11 defines a feasible edge as exposure AND willingness; equal edge masks do not establish equal stochastic laws or motives. '+source('Research/ReciprocalSelection.lean','Source witness')+'</p>');
  }
  function silenceResident(){
    const v=silenceProjection(silence);
    return panel('Observation window',stats([stat('Windows elapsed',v.window+'/3'),stat('Own projects',v.projects),stat('Independent receipt sources',Number(!!v.receipt))])+
      '<p>One prior message has been sent. No new outreach is available. No reply is observed during the stipulated window.</p>'+
      actions(silenceMenu(silence).map(a=>action(a,silenceNames[a])))+
      journal(v.journal)+(v.links.length?'<p>Visible link: receipt refers to the original message.</p>':'')+
      '<h3>Compatible explanations</h3><ul data-lt2-compatible>'+v.compatible.map(h=>'<li>'+esc(reason[h])+'</li>').join('')+'</ul>'+
      (v.window===3?'<p data-lt2-outcome>The observation window is complete. Motive is not established.</p>':'')+
      '<p>Checking the same channel receipt again does not create another independent observation.</p>')+
      panel('Why?', '<p>These are alternatives in a finite demonstration, not probability estimates. A truthful delivery receipt can establish delivery, not desire or intent. No reply over this window does not justify a diagnosis or automatic ghosting label. Hidden and future message endpoints do not appear in the resident view.</p>');
  }
  function silenceAnalyst(){
    const rows=silenceCases.map(kind=>{
      let s=silenceStart();for(let i=0;i<3;i++)s=silenceStep(s,'wait',kind);
      const before=silenceProjection(s);s=silenceStep(s,'receipt',kind);const after=silenceProjection(s);
      return [reason[kind],before.window+' no-reply windows',yes(!!after.receipt?.delivered),after.compatible.length];
    });
    return panel('Compare hypothetical histories',table(['Stipulated cause','Visible transcript','Delivered','Compatible cases after receipt'],rows)+
      '<p>All three produce the same no-response transcript before receipt. The unavailable and no-reply cases remain compatible after a delivered receipt. Repeated copies of that receipt are one source. '+source('Examples/Evidence.lean','K06 conditional disclosure')+' · '+source('Research/CommunicationProvenance.lean','K10 lineage')+' · '+source('Research/ConversationGraph.lean','K11 visible chronological links')+'</p>');
  }
  function render(){
    return '<p class="atlas-note">LT2 · Bounded fictional scenario · no change to the live Town or its replays.</p>'+
      panel('Information scope',actions([action('resident','Start resident story'),action('analyst','Compare fictional explanations'),action('reset','Reset scenario')])+
      '<p data-lt2-scope>'+ (analyst?'Analyst comparison: stipulated ground truth in separate model runs.':'Resident: choose only Alex’s actions and inspect the available record.')+'</p>')+
      (id==='slow-burn'?(analyst?slowAnalyst():slowResident()):id==='missed-paths'?(analyst?pathAnalyst():pathResident()):(analyst?silenceAnalyst():silenceResident()));
  }
  return {open,command,render};
}
