/** LT2-v1: finite fictional experiments, not a model of real people. */
export const initiationIds = ['slow-burn','missed-paths','silence'] as const;
export type InitiationId = typeof initiationIds[number];
export const isInitiation = (value:string):value is InitiationId => initiationIds.some(id=>id===value);
export type EvaluatorRival = 'learning'|'formation'|'reporting';
export function evaluatorTrace(rival:EvaluatorRival, initial:boolean, signals:readonly boolean[]) {
  let desired=initial, likely=true;
  return signals.map(signal=>{
    if(rival==='learning') likely=signal===desired;
    else if(rival==='formation') desired=signal;
    const selected=likely?desired:!desired;
    return {signal,desired,selected,report:rival==='reporting'?signal:selected};
  });
}
export function anchorMass(rival:'formation'|'reporting') {
  return [false,true].filter(seed=>rival==='formation'?true:seed).length;
}
export type SlowAction='shared'|'solo'|'invite'|'friendship';
export type Reply='accept'|'decline';
export type SlowState=Readonly<{slot:number;shared:number;solo:number;interest:boolean;signals:readonly boolean[];
  journal:readonly string[];invitation:boolean;assent:boolean;outcome:'ongoing'|'friendship'|'accepted'|'declined'}>;
const workshop=[{name:'Monday: pottery',available:true,sharedOffer:true,signal:true},
  {name:'Wednesday: sketching',available:false,sharedOffer:false,signal:false},{name:'Saturday: glazing',available:true,sharedOffer:true,signal:true}] as const;
export function slowStart():SlowState {
  return {slot:0,shared:0,solo:0,interest:false,signals:[],journal:[],invitation:false,assent:false,outcome:'ongoing'};
}
export function slowSlot(s:SlowState){return workshop[s.slot];}
export function slowMenu(s:SlowState):readonly SlowAction[]{
  if(s.outcome!=='ongoing')return [];
  const slot=slowSlot(s);
  return slot?(slot.available&&slot.sharedOffer?['shared','solo']:['solo']):s.shared>0?['invite','friendship']:['friendship'];
}
export function slowStep(s:SlowState,action:SlowAction,reply:Reply='decline'):SlowState{
  if(!slowMenu(s).includes(action))throw Error('Unavailable workshop action');
  const slot=slowSlot(s);
  if(slot){
    const shared=action==='shared',signals=shared?[...s.signals,slot.signal]:s.signals;
    return {...s,slot:s.slot+1,shared:s.shared+Number(shared),solo:s.solo+Number(!shared),signals,
      interest:signals.filter(Boolean).length>=2,
      journal:[...s.journal,slot.name+(shared?': both adults chose and completed a shared task.':': Alex completed an independent task.')]};
  }
  if(action==='friendship')return {...s,outcome:'friendship',journal:[...s.journal,'Alex chose not to invite Mira on a date.']};
  const assent=reply==='accept';
  return {...s,invitation:true,assent,outcome:assent?'accepted':'declined',
    journal:[...s.journal,'Alex invited Mira to one coffee date.',assent?'Mira independently accepted this one invitation.':'Mira declined. No date was arranged.']};
}
export function slowRun(actions:readonly SlowAction[],reply:Reply='decline'):SlowState{
  return actions.reduce((s,a)=>slowStep(s,a,reply),slowStart());
}
export type PathCase='opportunity'|'willingness';
export type PathAction='visit'|'local'|'invite'|'leave';
export type PathState=Readonly<{reopened:boolean;phase:'plan'|'arrived'|'done';arrivals:number;exposures:number;
  invitations:number;assent:number;paired:number;journal:readonly string[]}>;
export function pathStart(reopened=false):PathState{
  return {reopened,phase:'plan',arrivals:0,exposures:0,invitations:0,assent:0,paired:0,journal:[]};
}
export function feasibleEdge(exposed:boolean,willing:boolean){return exposed&&willing;}
export function pathConditions(kind:PathCase,reopened:boolean){
  const open=reopened||kind==='willingness',willing=kind==='opportunity';
  return {open,willing,reportedOpen:true,edge:feasibleEdge(open,willing)};
}
export function pathMenu(s:PathState):readonly PathAction[]{
  return s.phase==='plan'?['visit','local']:s.phase==='arrived'?['invite','leave']:[];
}
export function pathStep(s:PathState,action:PathAction,kind:PathCase='opportunity'):PathState{
  if(!pathMenu(s).includes(action))throw Error('Unavailable route action');
  const c=pathConditions(kind,s.reopened);
  if(action==='local')return {...s,phase:'done',journal:['Alex chose a local project. No encounter or invitation.']};
  if(action==='visit')return c.open?{...s,phase:'arrived',arrivals:1,exposures:1,journal:['Alex reached the studio. Mira attended on her own schedule.']}:
    {...s,phase:'done',journal:['The bridge is closed. Alex cannot reach the studio. The availability report was incorrect.']};
  if(action==='leave')return {...s,phase:'done',journal:[...s.journal,'Alex left without an invitation.']};
  return {...s,phase:'done',invitations:1,assent:Number(c.willing),paired:Number(c.willing),
    journal:[...s.journal,'Alex invited Mira to one future coffee date.',c.willing?'Mira accepted the one meeting.':'Mira declined the invitation.']};
}
export function pathExperiment(kind:PathCase,reopened:boolean){
  const arrived=pathStep(pathStart(reopened),'visit',kind);
  return {kind,reopened,...pathConditions(kind,reopened),result:arrived.phase==='arrived'?pathStep(arrived,'invite',kind):arrived};
}
export type SilenceCase='undelivered'|'unavailable'|'no-reply';
export const silenceCases=['undelivered','unavailable','no-reply'] as const;
export type Receipt=Readonly<{source:'channel:message-1';delivered:boolean}>;
export type Link=Readonly<{parent:number;child:number}>;
export function observedLinks(visible:readonly number[],cursor:number,annotations:readonly Link[]):readonly Link[]{
  return annotations.filter(e=>Number.isInteger(e.parent)&&Number.isInteger(e.child)&&e.parent>=0&&e.parent<e.child&&e.child<cursor&&visible.includes(e.parent)&&visible.includes(e.child));
}
export function reconcileReceipts(records:readonly Receipt[]):readonly Receipt[]{
  if(records.some(r=>r.source!=='channel:message-1'||typeof r.delivered!=='boolean'))throw Error('Untrusted receipt');
  if(records.some(r=>r.delivered!==records[0].delivered))throw Error('Conflicting same-source receipt');
  return records.length?[records[0]]:[];
}
export function compatibleSilence(records:readonly Receipt[]):readonly SilenceCase[]{
  const receipt=reconcileReceipts(records)[0];
  return silenceCases.filter(h=>!receipt||receipt.delivered===(h!=='undelivered'));
}
export type SilenceAction='wait'|'project'|'receipt';
export type SilenceState=Readonly<{window:number;projects:number;records:readonly Receipt[];journal:readonly string[]}>;
export function silenceStart():SilenceState{
  return {window:0,projects:0,records:[],journal:['Earlier: Alex and Mira exchanged messages.','Alex sent one message. No further outreach occurs in this exercise.']};
}
export function silenceMenu(s:SilenceState):readonly SilenceAction[]{
  return s.window<3?['wait','project','receipt']:['receipt'];
}
export function silenceStep(s:SilenceState,action:SilenceAction,kind:SilenceCase='unavailable'):SilenceState{
  if(!silenceMenu(s).includes(action))throw Error('Observation window ended');
  if(action==='receipt'){
    const records=reconcileReceipts([...s.records,{source:'channel:message-1',delivered:kind!=='undelivered'}]);
    return s.records.length?s:{...s,records,journal:[...s.journal,records[0].delivered?'Trusted channel receipt: delivered.':'Trusted channel receipt: not delivered.']};
  }
  return {...s,window:s.window+1,projects:s.projects+Number(action==='project'),
    journal:[...s.journal,'Window '+(s.window+1)+': no reply observed.'+(action==='project'?' Alex worked on an independent project.':' Alex chose to wait.')]};
}
export function silenceProjection(s:SilenceState){
  return {window:s.window,projects:s.projects,journal:s.journal,receipt:s.records[0],compatible:compatibleSilence(s.records),
    links:observedLinks(s.records.length?[0,1,2]:[0,1],3,[{parent:1,child:2}])};
}
export function sourceRows():readonly string[]{
  const rows:string[]=[];
  for(const rival of ['learning','formation'] as const){
    const trace=evaluatorTrace(rival,false,[true,false,true]);
    rows.push(['P07',rival,trace.map(r=>r.selected).join('|'),trace.map(r=>r.desired).join('|')].join(','));
  }
  rows.push(['P05','anchor',anchorMass('formation'),anchorMass('reporting')].join(','));
  for(const exposed of [false,true])for(const willing of [false,true])
    rows.push(['S11',exposed,willing,feasibleEdge(exposed,willing)].join(','));
  const links=observedLinks([0,1,2,4],4,[{parent:0,child:1},{parent:1,child:2},{parent:0,child:3},{parent:1,child:4},{parent:2,child:1}]);
  rows.push('K11,'+links.map(e=>e.parent+'>'+e.child).join('|'));
  return rows;
}
