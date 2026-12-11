/** LT5: finite local day visits using the accepted Town geography, not a new population model. */
import {createGeography,move,homePlace,place,contactChannel,reserveContact,SLOT_BUDGET} from '../../../town-geography.ts';
import type {Geography,Intent} from '../../../town-geography.ts';
import {townObserverScene} from '../../../town-scene-registry.ts';
import {riversideAnchor} from '../../../riverside-anchors.ts';
import {campusPosition} from '../../../campus-paths.ts';
import {onPaintedPath} from '../../../painted-walkways.ts';

export const placeLessonId='day-of-possibilities' as const;
export const visitIds=['cafe','studio','terrace','online'] as const;
export type VisitId=typeof visitIds[number];
export const visitInfo={
  cafe:{title:'Riverside café',site:'riverside:4',task:'Read with a café purchase',cost:1},
  studio:{title:'Hill Campus studio',site:'campus:1',task:'Practice with one equipment credit',cost:1},
  terrace:{title:'Garden Terrace',site:'riverside:3',task:'Take a quiet walk',cost:0},
  online:{title:'Online channel',site:null,task:'Work on my own notebook',cost:0},
} as const;
export type Context='ordinary'|'closed'|'full'|'absent'|'withheld'|'withdrawn';
type Phase='plan'|'outward'|'arrived'|'online'|'blocked'|'returning'|'done';
type Message='none'|'pending'|'delivered'|'not-delivered'|'cancelled';
export type VisitAction='begin'|'continue'|'task'|'conversation'|'send'|'deliver'|'leave';
export type VisitState={
  id:VisitId;context:Context;willing:boolean;geo:Geography;tick:number;phase:Phase;remaining:number;
  credit:number;travel:number;taskDone:boolean;offered:boolean;contacts:number;message:Message;journal:string[];
};
const own=0,other=2; // Local fictional aliases; never a live Town or persisted replay.
const ownIntent=(id:number):Intent=>({destination:homePlace(id),venue:6,activity:'Personal time',stepFree:true});
function intentFor(id:VisitId,person:number):Intent{
  const v=visitInfo[id];
  return v.site?{destination:v.site,venue:place(v.site).venue,activity:v.task,stepFree:true}:
    {destination:homePlace(person),venue:5,activity:'Online notebook',stepFree:true};
}
export function visitStart(id:VisitId='cafe',context:Context='ordinary',willing=true):VisitState{
  if(!visitIds.includes(id))throw Error('Unknown place slice');
  const contexts:readonly Context[]=id==='online'?['ordinary','absent','withheld','withdrawn']:['ordinary','closed','full','absent'];
  if(!contexts.includes(context))throw Error('Unavailable context');
  const geo=createGeography(),site=visitInfo[id].site;
  // Declared initial background occupancy; never expose individual occupants.
  if(site&&context==='full')for(let i=3;i<3+place(site).capacity;i++)geo.positions[i]={at:site,available:false,online:false};
  const tick=context==='closed'?(id==='studio'?2:4):1;
  return {id,context,willing,geo,tick,phase:'plan',remaining:SLOT_BUDGET,credit:1,travel:0,
    taskDone:false,offered:false,contacts:0,message:'none',journal:['Alex chooses an independent visit or online activity. Mira follows a separate stipulated schedule.']};
}
function record(s:VisitState,event:string){s.journal.push(event);}
function moveOther(s:VisitState){
  // The other adult's scheduled activity is a case assumption, never a player action.
  if(s.context==='absent'||s.context==='closed'||s.context==='full')return;
  move(s.geo,other,intentFor(s.id,other),s.tick);
}
function moveOwn(s:VisitState,returning:boolean){
  const result=move(s.geo,own,returning?ownIntent(own):intentFor(s.id,own),s.tick);
  s.travel+=result.travel;s.remaining=SLOT_BUDGET-result.travel;
  const p=s.geo.positions[own];
  if(p.trip){s.phase=returning?'returning':'outward';record(s,'Travel consumed '+result.travel+' units; arrival has not occurred.');return;}
  if(returning){s.phase='done';record(s,'Alex independently returned to a private context.');return;}
  if(s.id==='online'){
    s.phase='online';record(s,'Alex opened the channel without changing physical location.');return;
  }
  if(p.at!==visitInfo[s.id].site){
    s.phase='blocked';record(s,'The requested venue was unavailable at arrival time or at capacity. Alex remained in a private context.');return;
  }
  s.phase='arrived';
  record(s,'Alex arrived at '+visitInfo[s.id].title+'. Travel consumed '+result.travel+' units this interval.');
}
function exposed(s:VisitState){return s.phase==='arrived'&&contactChannel(s.geo,own,other)==='in-person';}
function canTask(s:VisitState){
  if(s.taskDone||s.remaining<1)return false;
  if(s.phase==='blocked'||s.phase==='online')return true;
  return s.phase==='arrived'&&s.geo.positions[own].available&&s.credit>=visitInfo[s.id].cost;
}
export function visitMenu(s:VisitState):readonly VisitAction[]{
  if(s.phase==='plan')return ['begin','leave'];
  if(s.phase==='outward'||s.phase==='returning')return ['continue'];
  if(s.phase==='done')return [];
  const actions:VisitAction[]=[];
  if(canTask(s))actions.push('task');
  if(!s.offered&&s.remaining>=1&&exposed(s))actions.push('conversation');
  if(s.phase==='online'){
    if(s.message==='none'&&s.context!=='withheld'&&s.remaining>=1&&s.credit>=1)actions.push('send');
    if(s.message==='pending')actions.push('deliver');
  }
  actions.push('leave');
  return actions;
}
export function visitStep(previous:VisitState,action:VisitAction):VisitState{
  if(!visitMenu(previous).includes(action))throw Error('Unavailable visit action');
  const s=structuredClone(previous);
  switch(action){
    case 'begin':moveOther(s);moveOwn(s,false);break;
    case 'continue':{
      const returning=s.phase==='returning';s.tick++;s.geo.contacts=[];
      if(!returning)moveOther(s);moveOwn(s,returning);break;
    }
    case 'task':{
      const cost=s.phase==='arrived'?visitInfo[s.id].cost:0;
      s.remaining--;s.credit-=cost;s.taskDone=true;
      record(s,(s.phase==='blocked'?'Alex chose a local independent task.':visitInfo[s.id].task+' completed.')+' One time unit used; resource cost '+cost+'.');break;
    }
    case 'conversation':{
      s.offered=true;s.remaining--;
      if(s.willing&&reserveContact(s.geo,own,other,'encounter',s.tick,false)){
        s.contacts++;record(s,'Mira independently accepted one conversation. No romantic scope was granted.');
      }else record(s,'Mira declined the conversation. No contact occurred.');
      break;
    }
    case 'send':s.remaining--;s.credit--;s.message='pending';
      record(s,'One authorized message was submitted. Delivery is not yet established.');break;
    case 'deliver':{
      s.tick++;s.geo.contacts=[];moveOther(s);move(s.geo,own,intentFor(s.id,own),s.tick);
      // Fresh permission and actual channel availability at delivery, not merely a prior submission.
      const granted=s.context!=='withdrawn'&&s.context!=='withheld'&&s.willing;
      const delivered=granted&&reserveContact(s.geo,own,other,'maintenance',s.tick,true);
      s.message=delivered?'delivered':'not-delivered';s.remaining=SLOT_BUDGET-1;
      if(delivered)s.contacts++;
      record(s,delivered?'Channel receipt: delivered. A reply or relationship is not implied.':'Channel receipt: not delivered. No private reason is disclosed.');
      break;
    }
    case 'leave':{
      if(s.phase==='arrived'){s.tick++;s.geo.contacts=[];moveOwn(s,true);break;}
      if(s.message==='pending'){s.message='cancelled';record(s,'Alex cancelled the pending submission.');}
      s.geo.positions[own].available=false;s.geo.positions[own].online=false;s.phase='done';
      record(s,'Alex ended the visit or channel independently.');break;
    }
  }
  return s;
}
/** Public follow scope: only an arrived public position, never a private destination or counterpart. */
export function visitScene(s:VisitState){
  const view=townObserverScene(s.geo,own);
  if(view.kind!=='scene')return {kind:view.kind} as const;
  const p=s.geo.positions[own],site=p.at?place(p.at):undefined;
  if(!site||site.exposure!=='public')return {kind:'off-map'} as const;
  const d=view.scene.id,anchor=d==='riverside'?riversideAnchor(site.venue,0):campusPosition(site.venue,0);
  return onPaintedPath(d,anchor,true)?{kind:'scene' as const,district:d,anchor,artworkVersion:view.scene.artworkVersion}:
    {kind:'off-map' as const};
}
export function visitProjection(s:VisitState){
  const p=s.geo.positions[own];
  return {advertised:true,phase:s.phase,remaining:s.remaining,credit:s.credit,tick:s.tick,travel:s.travel,taskDone:s.taskDone,
    offered:s.offered,contacts:s.contacts,message:s.message,arrived:s.phase==='arrived',
    ownLocation:p.trip?'Travelling':s.phase==='online'?'Online (physical location unchanged)':p.at===visitInfo[s.id].site?visitInfo[s.id].title:'Private context',
    scene:visitScene(s),journal:[...s.journal],menu:[...visitMenu(s)]};
}
export function visitArrival(id:VisitId,context:Context='ordinary',willing=true){
  let s=visitStep(visitStart(id,context,willing),'begin');
  for(let i=0;i<3&&s.phase==='outward';i++)s=visitStep(s,'continue');
  if(s.phase==='outward')throw Error('Finite visit did not arrive or resolve');
  return s;
}
/** The actual one-slot contact adapter for the accepted S11 finite edge fixture. */
export function visitSourceRows():readonly string[]{
  const rows:string[]=[];
  for(const present of [false,true])for(const willing of [false,true]){
    let s=visitArrival('cafe',present?'ordinary':'absent',willing);
    const available=exposed(s);
    if(visitMenu(s).includes('conversation'))s=visitStep(s,'conversation');
    rows.push(['S11',available,willing,s.contacts===1].join(','));
  }
  return rows;
}
export function visitComparison(id:VisitId){
  const cases:readonly {label:string;context:Context;willing:boolean}[]=id==='online'?
    [{label:'Current grant',context:'ordinary',willing:true},{label:'No grant',context:'withheld',willing:true},
     {label:'Withdrawn before delivery',context:'withdrawn',willing:true},{label:'Unavailable recipient',context:'absent',willing:true}]:
    [{label:'Open, available, accepts',context:'ordinary',willing:true},{label:'Open, available, declines',context:'ordinary',willing:false},
     {label:'Open, absent',context:'absent',willing:true},{label:'Closed on arrival',context:'closed',willing:true},{label:'Full capacity',context:'full',willing:true}];
  return cases.map(c=>{
    let s=visitArrival(id,c.context,c.willing),available=visitMenu(s).includes('conversation')||visitMenu(s).includes('send');
    if(visitMenu(s).includes('task'))s=visitStep(s,'task');
    if(visitMenu(s).includes('conversation'))s=visitStep(s,'conversation');
    if(visitMenu(s).includes('send')){s=visitStep(s,'send');s=visitStep(s,'deliver');}
    return {label:c.label,advertised:true,arrival:s.phase==='arrived',available,task:s.taskDone,contacts:s.contacts,message:s.message,travel:s.travel};
  });
}
