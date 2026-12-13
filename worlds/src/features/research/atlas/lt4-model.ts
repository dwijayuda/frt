/** LT4 bounded local Atlas experiments; no affect-to-consent or live Town mutation. */
import {affectDimensions,createAffect,decayAffect,deliverSupport,separationAffect} from '../../../town-affect.ts';
import type {AffectState} from '../../../town-affect.ts';
import {guardedEpisodeStep} from '../../../town-episodes.ts';
import type {Ledger} from '../../../town-episodes.ts';
import {activeEpisode,leaveCurrent} from './lt3-model.ts';

export const growthIds=['after-goodbye','two-goals','care-without-debt'] as const;
export type GrowthId=typeof growthIds[number];
export const isGrowth=(id:string):id is GrowthId=>growthIds.some(x=>x===id);
export {affectDimensions};

type GoodbyeState=Readonly<{episode:Ledger;own:AffectState;memory:readonly string[];tick:number;activity:boolean;
  encounter:boolean;support:'available'|'received'|'declined'|'unavailable';journal:readonly string[]}>;
export function goodbyeStart(retention=0.5,appraisal=true):GoodbyeState{
  if(![0,0.5,1].includes(retention))throw Error('Retention outside finite scenario');
  const own=createAffect(retention,appraisal?1:0);
  separationAffect(own,6,4,true);
  return {episode:leaveCurrent(activeEpisode(),1,false).episode,own,memory:['A jointly chosen studio project took place before separation.'],
    tick:0,activity:false,encounter:false,support:'available',
    journal:['Alex independently ended episode 1. The memory remains; romantic contact is not granted.']};
}
export type GoodbyeAction='advance'|'own-project'|'public-encounter'|'accept-support'|'decline-support';
export function goodbyeMenu(s:GoodbyeState):readonly GoodbyeAction[]{
  const menu:GoodbyeAction[]=[];
  if(s.tick<3)menu.push('advance');
  if(!s.activity)menu.push('own-project');
  if(!s.encounter)menu.push('public-encounter');
  if(s.support==='available')menu.push('accept-support','decline-support');
  return menu;
}
export function goodbyeStep(s:GoodbyeState,action:GoodbyeAction,friendWilling=true):GoodbyeState{
  if(!goodbyeMenu(s).includes(action))throw Error('Unavailable recovery action');
  const own=structuredClone(s.own),note=(text:string)=>[...s.journal,text];
  switch(action){
    case 'advance':decayAffect(own);return {...s,own,tick:s.tick+1,journal:note('One fictional interval elapsed. No required emotional outcome.')};
    case 'own-project':return {...s,activity:true,journal:note('Alex chose an independent studio task. No emotional threshold was required.')};
    case 'public-encounter':return {...s,encounter:true,journal:note('Alex and the former partner were in the same public place. No contact, invitation or permission followed.')};
    case 'decline-support':return {...s,support:'declined',journal:note('Alex declined support. Independent activity remains available.')};
    case 'accept-support':
      if(!friendWilling)return {...s,support:'unavailable',journal:note('The friend independently declined the request. No support was delivered.')};
      deliverSupport(own,createAffect(0.5,1),s.tick,0,2);
      return {...s,own,support:'received',journal:note('A friend independently agreed to one requested conversation. No debt or romantic permission.')};
  }
}
export function goodbyeProjection(s:GoodbyeState){
  return {episode:s.episode.phase,values:{...s.own.values},memory:[...s.memory],tick:s.tick,
    activity:s.activity,encounter:s.encounter,support:s.support,journal:[...s.journal]};
}
/** Separate analyst cases, not a resident tool for deciding another person's assent. */
export function renewalCase(kind:'stale'|'withdrawn'|'fresh'):Ledger{
  const closed=goodbyeStart().episode;
  const id=kind==='stale'?1:2,left=true,right=kind!=='withdrawn';
  let e=guardedEpisodeStep(closed,{kind:'propose',id},left,right);
  e=guardedEpisodeStep(e,{kind:'approve',id,side:'left'},left,right);
  if(right)e=guardedEpisodeStep(e,{kind:'approve',id,side:'right'},left,right);
  return guardedEpisodeStep(e,{kind:'form',id},left,right);
}
export function goodbyeComparison(retention:number,appraisal:boolean,support:boolean){
  let s=goodbyeStart(retention,appraisal);
  const rows=[goodbyeProjection(s)];
  if(support)s=goodbyeStep(s,'accept-support');
  for(let i=0;i<3;i++){s=goodbyeStep(s,'advance');rows.push(goodbyeProjection(s));}
  return rows;
}

/** Analyst-only contrast of optional own policies; no menu or permission changes. */
export function optionalActivityCase(retention:number,feedback:boolean){
  let s=goodbyeStep(goodbyeStart(retention),'advance');
  const selected=!feedback||s.own.values.longing<2.7;
  if(selected)s=goodbyeStep(s,'own-project');
  return {selected,available:!selected&&goodbyeMenu(s).includes('own-project'),episode:s.episode.phase};
}

type Pair=readonly [boolean,boolean];
type Window=Readonly<{credit:1|2;audioAuthorized:boolean}>;
/** Single mentor ledger and one learner credit per window. Fixed request order matches the finite source. */
export function allocateWindow(credit:1|2,requests:readonly number[],audioAuthorized:boolean){
  if(credit!==1&&credit!==2)throw Error('Credit outside finite scenario');
  let remaining:number=credit;
  const done:[boolean,boolean]=[false,false];
  for(const resident of requests){
    if((resident!==0&&resident!==1)||done[resident]||remaining===0||(resident===0&&!audioAuthorized))continue;
    done[resident]=true;remaining--;
  }
  return {done,remaining};
}
const profiles=['00','10','01','11'] as const;
export function projectProfiles(windows:readonly Window[]):readonly string[]{
  let reached=new Set<string>(['00']);
  for(const w of windows){
    const next=new Set<string>();
    for(const req of [[],[0],[1],[0,1]]){
      const {done}=allocateWindow(w.credit,req,w.audioAuthorized);
      for(const prior of reached)next.add([0,1].map(i=>prior[i]==='1'||done[i]?'1':'0').join(''));
    }
    reached=next;
  }
  return profiles.filter(p=>reached.has(p));
}
export const projectCases:readonly {label:string;windows:readonly Window[]}[]=[
  {label:'one-window',windows:[{credit:1,audioAuthorized:true}]},
  {label:'two-credits',windows:[{credit:2,audioAuthorized:true}]},
  {label:'later-window',windows:[{credit:1,audioAuthorized:true},{credit:1,audioAuthorized:true}]},
  {label:'scope-withdrawn',windows:[{credit:2,audioAuthorized:false}]},
];
export type GoalsState=Readonly<{credit:1|2;remaining:number;scope:boolean;owned:Pair;resolved:boolean;
  solo:boolean;journal:readonly string[]}>;
export function goalsStart(credit:1|2=1,audioAuthorized=true):GoalsState{
  return {credit,remaining:credit,scope:audioAuthorized,owned:[false,false],resolved:false,solo:false,
    journal:['Two adults have separate projects. Mira independently requests print practice; Alex chooses about audio.']};
}
export type GoalsAction='request'|'decline'|'withdraw'|'solo';
export function goalsMenu(s:GoalsState):readonly GoalsAction[]{
  const menu:GoalsAction[]=[];
  if(!s.resolved){if(s.scope&&s.remaining>0)menu.push('request');menu.push('decline');}
  if(s.scope)menu.push('withdraw');
  if(s.owned[0]&&!s.solo)menu.push('solo');
  return menu;
}
export function goalsStep(s:GoalsState,action:GoalsAction):GoalsState{
  if(!goalsMenu(s).includes(action))throw Error('Unavailable project action');
  const note=(text:string)=>[...s.journal,text];
  if(action==='withdraw')return {...s,scope:false,journal:note('Alex ended scoped mentor collaboration. Owned practice remains. No future joint route through this scope.')};
  if(action==='solo')return {...s,solo:true,journal:note('Alex used an already-owned audio skill for an independent task.')};
  const allocation=allocateWindow(s.credit,action==='request'?[0,1]:[1],s.scope);
  return {...s,remaining:allocation.remaining,owned:allocation.done,resolved:true,
    journal:note(action==='request'?'Alex requested audio practice. The finite mentor ledger was applied once.':'Alex declined audio practice. Mira’s independent request remains.')};
}
export function goalsProjection(s:GoalsState){
  return {credit:s.credit,remaining:s.remaining,ownSkill:s.owned[0],publicPrintCompletion:s.owned[1],
    scope:s.scope,solo:s.solo,resolved:s.resolved,journal:[...s.journal]};
}

export type Motive='direct'|'private-return';
/** CF03 compatibility in the stated finite rivals. Equality admits both responses. */
export function careCompatible(motive:Motive,gain:boolean,zeroReturn:boolean,cost=1){
  const score=gain&&(motive==='direct'||!zeroReturn)?2:0;
  return {help:cost<=score,decline:score<=cost};
}
export function motiveRows():readonly string[]{
  const rows:string[]=[];
  for(const gain of [false,true])for(const zero of [false,true])for(const motive of ['direct','private-return'] as const){
    const c=careCompatible(motive,gain,zero);
    rows.push(['CF03',gain,zero,motive,c.help,c.decline].join(','));
  }
  return rows;
}
export type CareState=Readonly<{offered:boolean;choice:'undecided'|'accepted'|'declined';providerTime:number;
  delivered:boolean;ownActivity:boolean;own:AffectState;journal:readonly string[]}>;
export function careStart(motive:Motive='direct',zeroReturn=false):CareState{
  const offered=careCompatible(motive,true,zeroReturn).help;
  return {offered,choice:'undecided',providerTime:1,delivered:false,ownActivity:false,own:createAffect(0.5,1),
    journal:[offered?'A friend independently offered one unit of time to help.':'The friend did not offer help in this stipulated case.']};
}
export type CareAction='accept'|'decline'|'own-task';
export function careMenu(s:CareState):readonly CareAction[]{
  const menu:CareAction[]=[];
  if(s.offered&&s.choice==='undecided'&&s.providerTime>0)menu.push('accept','decline');
  if(!s.ownActivity)menu.push('own-task');
  return menu;
}
export function careStep(s:CareState,action:CareAction):CareState{
  if(!careMenu(s).includes(action))throw Error('Unavailable care action');
  const note=(text:string)=>[...s.journal,text];
  if(action==='own-task')return {...s,ownActivity:true,journal:note('Alex chose an independent task, with or without help.')};
  if(action==='decline')return {...s,choice:'declined',journal:note('Alex declined the offer. No time spent or obligation created.')};
  const own=structuredClone(s.own);
  deliverSupport(own,createAffect(0.5,1),0,0,2);
  return {...s,own,choice:'accepted',providerTime:s.providerTime-1,delivered:true,
    journal:note('One agreed unit of help was delivered. No affection, debt or access was awarded.')};
}
export function careProjection(s:CareState){
  return {offered:s.offered,choice:s.choice,delivered:s.delivered,usedTime:1-s.providerTime,
    ownActivity:s.ownActivity,ownValues:{...s.own.values},journal:[...s.journal]};
}
