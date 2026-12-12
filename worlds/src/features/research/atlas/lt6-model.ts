/** LT6 resident-role adapter. Reuse the accepted autonomous Town and calendar;
 * no new model ID, policy, random channel, population or persistence. */
import {createTown,advanceTownOwned,intervene,changeTownSchedule,AUTONOMY_MODEL} from '../../../town.ts';
import type {Town,EventCapture} from '../../../town.ts';
import {residentCast,CAST_ART_REVISED} from '../../../town-cast.ts';
import {authorized} from '../../../town-chronicle.ts';
import {calendarAt,dateKey,parseDateKey} from '../../../town-calendar.ts';
import {ownGoals} from '../../../town-autonomy.ts';
import {publicLocation,place} from '../../../town-geography.ts';
import {townObserverScene} from '../../../town-scene-registry.ts';
import {riversideAnchor} from '../../../riverside-anchors.ts';
import {campusPosition} from '../../../campus-paths.ts';
import {onPaintedPath} from '../../../painted-walkways.ts';

export const journeyId='life-journeys' as const;
export const JOURNEY_LIMIT=24, JOURNEY_BRANCH_LIMIT=3, JOURNEY_RECORD_LIMIT=65536;
const SEED=73;
const periods=['Morning','Afternoon','Evening','Night'] as const;
export const journeyActions=['advance','setting:auto','setting:community','setting:terrace','setting:square','setting:online',
  'cancel:book-review','cancel:terrace-check','withdraw'] as const;
export type JourneyAction=typeof journeyActions[number];
export const journeyLabels:Readonly<Record<JourneyAction,string>>={
  advance:'Advance one interval','setting:auto':'Use my usual routine','setting:community':'Prefer community time',
  'setting:terrace':'Prefer outdoor time','setting:square':'Prefer a public square','setting:online':'Prefer an online interval',
  'cancel:book-review':'Cancel my bookshop appointment','cancel:terrace-check':'Cancel my terrace appointment',
  withdraw:'End my current relationship',
};
const settings={'setting:auto':null,'setting:community':2,'setting:terrace':3,'setting:square':4,'setting:online':5} as const;
type Setting=keyof typeof settings;
const isSetting=(a:JourneyAction):a is Setting=>Object.hasOwn(settings,a);
export type JournalNotice=Readonly<{date:string;period:string;text:string}>;
export type JournalRow=Readonly<{date:string;period:string;activity:string;location:string;notices:readonly JournalNotice[]}>;
type Branch=Readonly<{id:number;parent:number|null;forkAt:number;inputs:readonly JourneyAction[]}>;
export type Journey=Readonly<{actor:number;active:number;cursor:number;branches:readonly Branch[];world:Town;journal:readonly JournalRow[]}>;
export type Transcript=Readonly<{format:'frt-life-journey-transcript';version:1;resident:string;rows:readonly JournalRow[]}>;
export type JourneyScope='resident'|'analyst';
const dateAt=(tick:number)=>{const c=calendarAt(tick);return {date:dateKey(c.date),period:periods[c.slot]};};
const validActor=(actor:number)=>Number.isInteger(actor)&&residentCast.some(p=>p.id===actor&&p.age>=18);
function initial(actor:number){
  if(!validActor(actor))throw Error('Choose one canonical fictional adult');
  return createTown({seed:SEED,population:32,policy:'mixed',access:'open',adaptation:true,
    observation:'partial',decision:'goals',castArtVersion:CAST_ART_REVISED},AUTONOMY_MODEL);
}
export function startJourney(actor:number):Journey{
  return {actor,active:1,cursor:0,branches:[{id:1,parent:null,forkAt:0,inputs:[]}],world:initial(actor),journal:[]};
}
export function journeyBranch(s:Journey):Branch{
  const b=s.branches.find(b=>b.id===s.active);if(!b)throw Error('Unknown journey timeline');return b;
}
function available(world:Town,actor:number):JourneyAction[]{
  if(world.tick>=JOURNEY_LIMIT)return [];
  const result:JourneyAction[]=['advance',...(Object.keys(settings) as Setting[])];
  // Only the selected adult's own future, inactive appointments can be cancelled.
  for(const id of ['book-review','terrace-check'] as const){
    const plan=world.agenda?.plans[actor]?.find(p=>p.id===id);
    if(plan&&plan.start>world.tick&&world.agenda?.active[actor]?.plan.id!==id)result.push(id==='book-review'?'cancel:book-review':'cancel:terrace-check');
  }
  // A current partnership is already part of the selected adult's own record.
  if(world.people[actor].partner!==null)result.push('withdraw');
  return result;
}
export function journeyMenu(s:Journey):readonly JourneyAction[]{
  return s.cursor===journeyBranch(s).inputs.length?available(s.world,s.actor):[];
}
function play(world:Town,actor:number,action:JourneyAction):{world:Town;row:JournalRow}{
  if(!validActor(actor)||!available(world,actor).includes(action))throw Error('Unavailable own-resident choice');
  const notices:JournalNotice[]=[];
  const capture:EventCapture=(event,audience)=>{
    if(authorized({id:'',event,audience},'resident',actor))notices.push({...dateAt(event.tick),text:event.text});
  };
  // Never accept an actor/counterpart from imported or UI input. Derive both
  // from the single chosen adult and their current own relationship record.
  let next:Town;
  if(isSetting(action))next=intervene(world,{at:world.tick,agent:actor,kind:'opportunity',venue:settings[action]},capture);
  else if(action==='withdraw'){
    const counterpart=world.people[actor].partner;
    if(counterpart===null)throw Error('No current relationship');
    next=intervene(world,{at:world.tick,agent:actor,kind:'withdraw',counterpart},capture);
  }else if(action==='cancel:book-review'||action==='cancel:terrace-check'){
    next=changeTownSchedule(world,{at:world.tick,resident:actor,id:action.slice(7),start:null},capture);
  }else next=structuredClone(world);
  // Every choice consumes exactly one calendar interval; all residents use
  // their existing policies, including the selected adult for unchosen actions.
  advanceTownOwned(next,capture);
  const row={...dateAt(next.tick),activity:next.people[actor].activity,
    location:publicLocation(next.geography!,actor),notices};
  return {world:next,row};
}
export function stepJourney(s:Journey,action:JourneyAction):Journey{
  if(!journeyMenu(s).includes(action))throw Error('Inspect history read-only; fork explicitly to change it');
  const {world,row}=play(s.world,s.actor,action),branch=journeyBranch(s);
  return {...s,world,cursor:s.cursor+1,journal:[...s.journal,row],
    branches:s.branches.map(b=>b.id===branch.id?{...b,inputs:[...b.inputs,action]}:b)};
}
function reconstruct(actor:number,inputs:readonly JourneyAction[]){
  let world=initial(actor);const journal:JournalRow[]=[];
  for(const action of inputs){const played=play(world,actor,action);world=played.world;journal.push(played.row);}
  return {world,journal};
}
export function seekJourney(s:Journey,cursor:number):Journey{
  const branch=journeyBranch(s);
  if(!Number.isInteger(cursor)||cursor<0||cursor>branch.inputs.length)throw Error('Historical interval unavailable');
  return {...s,...reconstruct(s.actor,branch.inputs.slice(0,cursor)),cursor};
}
export function forkJourney(s:Journey):Journey{
  const branch=journeyBranch(s);
  if(s.cursor===branch.inputs.length||s.branches.length>=JOURNEY_BRANCH_LIMIT)throw Error('Choose a historical cutoff and an available timeline slot');
  const id=Math.max(...s.branches.map(b=>b.id))+1;
  return {...s,active:id,branches:[...s.branches,{id,parent:branch.id,forkAt:s.cursor,inputs:branch.inputs.slice(0,s.cursor)}]};
}
export function switchJourney(s:Journey,id:number,cursor?:number):Journey{
  const b=s.branches.find(b=>b.id===id);if(!b)throw Error('Unknown journey timeline');
  return seekJourney({...s,active:id},cursor??b.inputs.length);
}
/** Only own arrived public district/approach; never a private itinerary or another resident. */
export function journeyScene(world:Town,actor:number){
  const g=world.geography!,v=townObserverScene(g,actor);
  if(v.kind!=='scene')return {kind:v.kind} as const;
  const site=place(g.positions[actor].at!);
  if(site.exposure!=='public')return {kind:'off-map' as const};
  const district=v.scene.id,anchor=district==='riverside'?riversideAnchor(site.venue,0):campusPosition(site.venue,0);
  return onPaintedPath(district,anchor,true)?{kind:'scene' as const,district,anchor}:{kind:'off-map' as const};
}
export function journeyProjection(s:Journey){
  const p=s.world.people[s.actor],plan=s.world.plans![s.actor],branch=journeyBranch(s);
  const setting=s.world.opportunities[s.actor]??null;
  return {name:p.name,age:p.age,goal:ownGoals[plan.aspiration],progress:plan.progress,energy:p.energy,money:p.money,
    activity:p.activity,location:publicLocation(s.world.geography!,s.actor),relationship:p.partner===null?'No current partnership':'Current partnership',
    setting:Object.entries(settings).find(([,value])=>value===setting)?.[0]??'setting:auto',
    ...dateAt(s.world.tick),cursor:s.cursor,present:branch.inputs.length,historical:s.cursor<branch.inputs.length,
    journal:s.journal,scene:journeyScene(s.world,s.actor),menu:journeyMenu(s)};
}
function invalid():never{throw Error('Invalid or unsupported fictional journey record');}
function object(value:unknown):Record<string,unknown>{
  if(value===null||typeof value!=='object'||Array.isArray(value))return invalid();
  return value as Record<string,unknown>;
}
function exact(o:Record<string,unknown>,keys:readonly string[]){
  if(Object.keys(o).length!==keys.length||!keys.every(k=>Object.hasOwn(o,k)))invalid();
}
function shortText(v:unknown,max=512):string{
  if(typeof v!=='string'||v.length>max||v.length===0)return invalid();return v;
}
function dateField(v:unknown){const date=shortText(v,10);parseDateKey(date);return date;}
function periodField(v:unknown){if(typeof v!=='string'||!periods.some(p=>p===v))return invalid();return v;}
function notice(value:unknown):JournalNotice{
  const o=object(value);exact(o,['date','period','text']);return {date:dateField(o.date),period:periodField(o.period),text:shortText(o.text)};
}
function journalRow(value:unknown,index:number):JournalRow{
  const o=object(value);exact(o,['date','period','activity','location','notices']);
  const date=dateField(o.date),period=periodField(o.period),expected=dateAt(index+1);
  if(date!==expected.date||period!==expected.period||!Array.isArray(o.notices)||o.notices.length>64)return invalid();
  return {date,period,activity:shortText(o.activity),location:shortText(o.location),notices:o.notices.map(notice)};
}
export function exportJourney(s:Journey,kind:'transcript'|'replay',scope:JourneyScope):string{
  let record:string;
  if(kind==='transcript')record=JSON.stringify({format:'frt-life-journey-transcript',version:1,resident:residentCast[s.actor].name,rows:s.journal},null,2);
  else{
    if(kind!=='replay'||scope!=='analyst')throw Error('Explicit analyst replay access required');
    record=JSON.stringify({format:'frt-life-journey-replay',version:1,model:AUTONOMY_MODEL,seed:SEED,
      actor:s.actor,inputs:journeyBranch(s).inputs.slice(0,s.cursor)},null,2);
  }
  if(new TextEncoder().encode(record).length>JOURNEY_RECORD_LIMIT)throw Error('Journey record exceeds 64 KiB; choose an earlier cutoff');
  return record;
}
export function importJourney(source:string,scope:JourneyScope):{kind:'transcript';transcript:Transcript}|{kind:'replay';journey:Journey}{
  if(new TextEncoder().encode(source).length>JOURNEY_RECORD_LIMIT)return invalid();
  let raw:unknown;try{raw=JSON.parse(source);}catch{return invalid();}
  const o=object(raw);
  if(o.version!==1)return invalid();
  if(o.format==='frt-life-journey-transcript'){
    exact(o,['format','version','resident','rows']);
    if(typeof o.resident!=='string'||!residentCast.some(p=>p.name===o.resident)||!Array.isArray(o.rows)||o.rows.length>JOURNEY_LIMIT)return invalid();
    return {kind:'transcript',transcript:{format:o.format,version:1,resident:o.resident,rows:o.rows.map(journalRow)}};
  }
  if(o.format!=='frt-life-journey-replay')return invalid();
  if(scope!=='analyst')throw Error('Explicit analyst replay access required');
  exact(o,['format','version','model','seed','actor','inputs']);
  if(o.model!==AUTONOMY_MODEL||o.seed!==SEED||typeof o.actor!=='number'||!validActor(o.actor)||
    !Array.isArray(o.inputs)||o.inputs.length>JOURNEY_LIMIT)return invalid();
  const inputs=o.inputs.map(value=>{const a=journeyActions.find(a=>a===value);if(!a)return invalid();return a;});
  // Recompute through the same own-action guards. Never accept supplied snapshots.
  return {kind:'replay',journey:inputs.reduce(stepJourney,startJourney(o.actor))};
}
