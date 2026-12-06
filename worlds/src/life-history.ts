import {createLife,lifeStep,autonomous,person,axes,active} from './life.ts';
import type {World,Move,Id,Policy} from './life.ts';

export type LifeInput = Move | {kind:'auto'};
export type LifeBranch = {id:number; parent:number|null; forkAt:number; frames:World[]; inputs:LifeInput[]};
export type LifeSession = {branches:LifeBranch[]; active:number; cursor:number; nextId:number};
export const BRANCH_LIMIT=12;
export function startLife():LifeSession{return {branches:[{id:1,parent:null,forkAt:0,frames:[createLife()],inputs:[]}],active:1,cursor:0,nextId:2}}
export function currentBranch(s:LifeSession):LifeBranch{
 const b=s.branches.find(b=>b.id===s.active);if(!b)throw Error('Unknown branch');return b;
}
export function currentLife(s:LifeSession):World{return currentBranch(s).frames[s.cursor]}
export function seekLife(s:LifeSession,cursor:number):LifeSession{
 if(!Number.isInteger(cursor)||cursor<0||cursor>=currentBranch(s).frames.length)throw Error('Unknown event');return {...s,cursor};
}
export function switchLife(s:LifeSession,id:number):LifeSession{
 const b=s.branches.find(x=>x.id===id);if(!b)throw Error('Unknown branch');return {...s,active:id,cursor:b.frames.length-1};
}
export function forkLife(s:LifeSession):LifeSession{
 if(s.branches.length>=BRANCH_LIMIT)throw Error('Branch limit reached; restart the world to explore again.');
 const b=currentBranch(s),id=s.nextId;
 return {...s,active:id,nextId:id+1,branches:[...s.branches,{id,parent:b.id,forkAt:s.cursor,frames:b.frames.slice(0,s.cursor+1),inputs:b.inputs.slice(0,s.cursor)}]};
}
export function advanceLife(s:LifeSession,input:LifeInput):LifeSession{
 // Calculate before branching: invalid interventions must not create history.
 const next=input.kind==='auto'?autonomous(currentLife(s)):lifeStep(currentLife(s),input);
 const target=s.cursor===currentBranch(s).frames.length-1?s:forkLife(s);
 const branch=currentBranch(target);
 return {...target,cursor:target.cursor+1,branches:target.branches.map(b=>b.id===branch.id?{...b,frames:[...b.frames,next],inputs:[...b.inputs,structuredClone(input)]}:b)};
}
export function replayLife(inputs:LifeInput[]):World{
 if(inputs.length>300)throw Error('Event limit reached');
 return inputs.reduce((w,input)=>input.kind==='auto'?autonomous(w):lifeStep(w,input),createLife());
}
export function comparisonSummary(w:World){
 return {day:w.day,event:w.turn,active:w.relations.filter(r=>r.phase==='in').length,ended:w.relations.filter(r=>r.phase==='post').length,meetings:w.relations.reduce((s,r)=>s+r.meetings,0),
 time:w.people.reduce((s,p)=>s+p.time,0),energy:w.people.reduce((s,p)=>s+p.energy,0),money:w.people.reduce((s,p)=>s+p.money,0),recovery:w.people.reduce((s,p)=>s+p.recovery,0)};
}

/** Same snapshot, same selected actor, same deterministic schedule and equal
 * autonomous event count; only the selected agent's assigned policy differs. */
export function policyExperiment(initial:World,id:Id,horizon:number){
 if(!Number.isInteger(horizon)||horizon<1||horizon>60||initial.turn+horizon+1>300)throw Error('Choose 1–60 autonomous events within the remaining event budget.');
 const start=person(initial,id);
 const run=(policy:Policy)=>{
   let w=lifeStep(initial,{kind:'policy',actor:id,policy});
   for(let i=0;i<horizon;i++)w=autonomous(w);
   const p=person(w,id);
   return {policy,world:w,metrics:{
     days:w.day-initial.day,
     spentTime:p.spent.time-start.spent.time,
     spentEnergy:p.spent.energy-start.spent.energy,
     spentMoney:p.spent.money-start.spent.money,
     moneyChange:p.money-start.money,
     qualityChange:axes.reduce((s,a)=>s+p.quality[a]-start.quality[a],0),
     recoveryChange:p.recovery-start.recovery,
     activeTie:active(w,id)?1:0,
     meetings:w.relations.filter(r=>r.a===id||r.b===id).reduce((s,r)=>s+r.meetings,0)-initial.relations.filter(r=>r.a===id||r.b===id).reduce((s,r)=>s+r.meetings,0),
   }};
 };
 return {horizon,actor:id,initialTurn:initial.turn,priority:run('priority'),tradeoff:run('tradeoff')};
}
