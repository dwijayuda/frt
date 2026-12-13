/** LT3: local bounded fictional stories. Source protocols are reused, not modified. */
import {guardedEpisodeStep,idleLedger} from '../../../town-episodes.ts';
import type {Ledger} from '../../../town-episodes.ts';
import {agreementLedger,decideAgreement} from '../../../town-agreements.ts';
import type {AgreementLedger} from '../../../town-agreements.ts';

export const commitmentIds=['staying','breach-or-suspicion','repair'] as const;
export type CommitmentId=typeof commitmentIds[number];
export const isCommitment=(s:string):s is CommitmentId=>commitmentIds.some(id=>id===s);
export function activeEpisode():Ledger {
  let s=guardedEpisodeStep(idleLedger(),{kind:'propose',id:1},true,true);
  s=guardedEpisodeStep(s,{kind:'approve',id:1,side:'left'},true,true);
  s=guardedEpisodeStep(s,{kind:'approve',id:1,side:'right'},true,true);
  return guardedEpisodeStep(s,{kind:'form',id:1},true,true);
}
/** A05 witness restricted to the current live episode; move feasibility is not a permission. */
export function leaveCurrent(episode:Ledger,id:number,physicalFeasibility:boolean) {
  if(episode.phase==='idle'||id!==episode.closedThrough+1)throw Error('Not a current live episode');
  return {episode:guardedEpisodeStep(episode,{kind:'close',id},false,false),moved:physicalFeasibility};
}
export type StayState=Readonly<{episode:Ledger;intent:'undecided'|'continue'|'leave';housing:boolean;moved:boolean;journal:readonly string[]}>;
export function stayStart(housing=false):StayState {
  return {episode:activeEpisode(),intent:'undecided',housing,moved:false,journal:['Both adults previously agreed to an active relationship. They currently share a home.']};
}
export type StayAction='continue'|'leave'|'housing'|'relocate';
export function stayMenu(s:StayState):readonly StayAction[] {
  if(s.episode.phase==='active')return s.intent==='continue'?['leave']:['continue','leave'];
  if(s.moved)return [];
  return s.housing?['relocate']:['housing'];
}
export function stayStep(s:StayState,action:StayAction):StayState {
  if(!stayMenu(s).includes(action))throw Error('Unavailable housing action');
  if(action==='continue')return {...s,intent:'continue',journal:[...s.journal,'Alex chose to continue for now. Leaving remains an available choice.']};
  if(action==='leave'){
    const result=leaveCurrent(s.episode,s.episode.closedThrough+1,s.housing);
    return {...s,...result,intent:'leave',journal:[...s.journal,'Alex closed participation independently.',result.moved?'A feasible separate residence was used.':'No feasible relocation in this model. Physical location is unchanged.']};
  }
  if(action==='housing')return {...s,housing:true,journal:[...s.journal,'New fictional context: independent housing becomes available. The episode stays closed.']};
  return {...s,moved:true,journal:[...s.journal,'Alex moved independently to the available residence.']};
}

export type Terms='exclusive'|'shared-funds';
export type BreachCase='kept'|'breached'|'excluded';
type Audience='public'|'researcher'|readonly number[];
type RecordLine=Readonly<{kind:string;text:string;audience:Audience}>;
type Budget=Readonly<{reserved:number;sharedSpent:number;privateSpent:number}>;
export type BreachState=Readonly<{terms:Terms;ledger:AgreementLedger;episode:Ledger;records:readonly RecordLine[];
  budget:Budget;clarified:boolean;declinedClarification:boolean}>;
const names:Record<Terms,string>={exclusive:'mutual exclusivity','shared-funds':'one unit reserved for a shared project'};
export const termName=(terms:Terms)=>names[terms];
function emitTo(records:RecordLine[]){
  return (kind:string,_people:readonly [number,number],text:string,audience:Audience)=>records.push({kind,text,audience});
}
function must(ok:boolean){if(!ok)throw Error('Agreement event rejected');}
export function breachStart(terms:Terms='exclusive',kind:BreachCase='breached'):BreachState {
  const ledger=agreementLedger(),records:RecordLine[]=[],emit=emitTo(records);
  must(decideAgreement(ledger,1,0,1,{type:'propose',kind:'agreement',terms},emit));
  must(decideAgreement(ledger,2,1,0,{type:'assent',version:1},emit));
  // Both histories have the same authorized cue, and neither the private feeling nor suspicion creates an issue.
  must(decideAgreement(ledger,3,1,0,{type:'attraction'},emit));
  records.push({kind:'cue',text:'A shared plan changed. The available note does not say why.',audience:[0,1]});
  must(decideAgreement(ledger,4,0,1,{type:'suspicion'},emit));
  let budget:Budget={reserved:terms==='shared-funds'?1:0,sharedSpent:0,privateSpent:0};
  if(kind!=='kept'){
    must(decideAgreement(ledger,5,1,0,{type:'competing-action',terms},emit,kind==='excluded'?'enforced':'chosen'));
    if(terms==='shared-funds'&&kind==='breached')budget={reserved:0,sharedSpent:0,privateSpent:1};
  }else{
    records.push({kind:'agreement-kept',text:'Mira kept the current terms.',audience:[1]});
    if(terms==='shared-funds')budget={reserved:0,sharedSpent:1,privateSpent:0};
  }
  return {terms,ledger,episode:activeEpisode(),records,budget,clarified:false,declinedClarification:false};
}
export function actualIssues(s:BreachState){return s.ledger.pairs['0:1'].issues.length;}
export function breachProjection(s:BreachState){
  const addressed=s.records.filter(r=>r.audience==='public'||Array.isArray(r.audience)&&r.audience.includes(0));
  return {terms:s.terms,phase:s.episode.phase,clarified:s.clarified,declinedClarification:s.declinedClarification,
    known:addressed.some(r=>r.kind==='agreement-disclosure')?'disclosed breach':
      addressed.some(r=>r.kind==='scoped-confirmation')?'scripted truthful compliance record':'not established',
    records:addressed.map(r=>r.text)};
}
export type BreachAction='clarify'|'decline-clarification'|'leave';
export function breachMenu(s:BreachState):readonly BreachAction[]{
  if(s.episode.phase!=='active')return [];
  return s.clarified||s.declinedClarification?['leave']:['clarify','decline-clarification','leave'];
}
export function breachStep(s:BreachState,action:BreachAction):BreachState{
  if(!breachMenu(s).includes(action))throw Error('Unavailable agreement action');
  const ledger=structuredClone(s.ledger),records=[...s.records],emit=emitTo(records);
  if(action==='leave'){
    must(decideAgreement(ledger,6,0,1,{type:'exit'},emit));
    return {...s,ledger,records,episode:leaveCurrent(s.episode,s.episode.closedThrough+1,false).episode};
  }
  if(action==='decline-clarification')return {...s,declinedClarification:true,
    records:[...records,{kind:'own-choice',text:'Alex chose not to request a clarification.',audience:[0]}]};
  // Scripted independent response to one voluntary request; no forced or repeated disclosure.
  records.push({kind:'question',text:'Alex requested one clarification. Mira independently chose to answer.',audience:[0,1]});
  if(actualIssues(s)>0)must(decideAgreement(ledger,6,1,0,{type:'disclose',issue:1},emit));
  else records.push({kind:'scoped-confirmation',text:'In this stipulated truthful-record case, Mira confirms no breach of the current terms.',audience:[0,1]});
  return {...s,ledger,records,clarified:true};
}

/** New synthetic repair state: no general theory of forgiveness or trust asserted. */
export type RepairState=Readonly<{episode:Ledger;leftContact:boolean;rightContact:boolean;
  apology:'offered'|'acknowledged'|'declined';forgiveness:'undecided'|'forgiven'|'not-forgiven';
  trust:'low'|'higher';trustRaised:boolean;reliance:boolean;relianceUsed:boolean;observations:readonly boolean[];journal:readonly string[]}>;
export function repairStart():RepairState{
  const s=breachStep(breachStart('exclusive','breached'),'clarify');
  const ledger=structuredClone(s.ledger),records=[...s.records];
  must(decideAgreement(ledger,7,1,0,{type:'apologize',issue:1},emitTo(records)));
  return {episode:s.episode,leftContact:true,rightContact:true,apology:'offered',forgiveness:'undecided',
    trust:'low',trustRaised:false,reliance:false,relianceUsed:false,observations:[],journal:[...breachProjection({...s,ledger,records}).records,
      'Both adults currently permit this limited repair conversation, not romantic contact.']};
}
export type RepairAction='acknowledge'|'decline-apology'|'forgive'|'not-forgive'|'observe'|'raise-trust'|'lower-trust'|'rely'|'stop-reliance'|'revoke'|'separate';
export function repairMenu(s:RepairState):readonly RepairAction[]{
  const result:RepairAction[]=[];
  if(s.apology==='offered'&&s.leftContact&&s.rightContact&&s.episode.phase==='active')result.push('acknowledge','decline-apology');
  if(s.forgiveness==='undecided')result.push('forgive','not-forgive');
  if(s.trust==='low'&&!s.trustRaised&&s.observations.some(Boolean))result.push('raise-trust');
  if(s.trust==='higher')result.push('lower-trust');
  if(s.leftContact&&s.rightContact&&s.episode.phase==='active'){
    if(s.observations.length<2)result.push('observe');
    if(!s.relianceUsed&&s.trust==='higher')result.push('rely');
    if(s.reliance)result.push('stop-reliance');
    result.push('revoke');
  }
  if(s.episode.phase==='active')result.push('separate');
  return result;
}
/** Either participant can revoke limited scope independently. */
export function withdrawRepair(s:RepairState,side:'left'|'right'):RepairState{
  if(side==='left'?!s.leftContact:!s.rightContact)return s;
  return {...s,leftContact:side==='left'?false:s.leftContact,rightContact:side==='right'?false:s.rightContact,reliance:false,
    journal:[...s.journal,(side==='left'?'Alex':'Mira')+' withdrew repair-contact permission. Further repair contact is unavailable.']};
}
export function repairStep(s:RepairState,action:RepairAction,reliable=true):RepairState{
  if(!repairMenu(s).includes(action))throw Error('Unavailable repair action');
  const note=(text:string)=>[...s.journal,text];
  switch(action){
    case 'acknowledge':return {...s,apology:'acknowledged',journal:note('Alex acknowledged the apology. No other decision changed.')};
    case 'decline-apology':return {...s,apology:'declined',journal:note('Alex declined the apology. This is a valid outcome.')};
    case 'forgive':return {...s,forgiveness:'forgiven',journal:note('Alex chose forgiveness privately. No contact, trust or relationship grant was created.')};
    case 'not-forgive':return {...s,forgiveness:'not-forgiven',journal:note('Alex chose not to forgive.')};
    case 'observe':return {...s,observations:[...s.observations,reliable],journal:note(reliable?'A separately promised repair task was completed and delivered.':'A promised repair task was not completed. No reliability credit.')};
    case 'raise-trust':return {...s,trust:'higher',trustRaised:true,journal:note('Alex revised a private reliability belief upward. This is not permission.')};
    case 'lower-trust':return {...s,trust:'low',reliance:false,journal:note('Alex revised the reliability belief downward and stopped optional reliance.')};
    case 'rely':return {...s,reliance:true,relianceUsed:true,journal:note('Alex chose limited reliance within the already permitted repair scope.')};
    case 'stop-reliance':return {...s,reliance:false,journal:note('Alex stopped relying on Mira.')};
    case 'revoke':return withdrawRepair(s,'left');
    case 'separate':return {...s,episode:leaveCurrent(s.episode,s.episode.closedThrough+1,false).episode,leftContact:false,reliance:false,journal:note('Alex closed the episode independently. No renewed contact or relationship was granted.')};
  }
}
export function repairComparison(reliable:boolean,forgive:boolean){
  let s=repairStart();
  s=repairStep(s,'acknowledge');
  if(reliable){s=repairStep(s,'observe',true);s=repairStep(s,'observe',true);s=repairStep(s,'raise-trust');}
  s=repairStep(s,forgive?'forgive':'not-forgive');
  return repairStep(s,'separate');
}
export function sourceRows():readonly string[]{
  return [false,true].map(feasible=>{
    const {episode,moved}=leaveCurrent(activeEpisode(),1,feasible);
    return ['A05',feasible,episode.closedThrough,episode.phase==='idle'?0:episode.phase==='proposed'?1:2,
      episode.leftGrant,episode.rightGrant,moved].join(',');
  });
}
