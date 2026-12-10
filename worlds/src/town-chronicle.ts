import {advanceTownOwned,changeTownSchedule,intervene,replayTown,townLimit} from './town.ts';
import type {Event,EventAudience,EventCapture,Town,TownPerspective} from './town.ts';
import {familyPlaces,institutionPlaces,regionalPlaces,places} from './town-geography.ts';

export const CHECKPOINT_INTERVAL=256;
export type ChronicleEntry={id:string;event:Event;audience:EventAudience;placeId?:string};
export type Checkpoint={tick:number;world:Town};
export type Chronicle={events:ChronicleEntry[];checkpoints:Checkpoint[]};
export type ArchiveQuery={
  view:TownPerspective; resident?:number; person?:number; counterpart?:number; placeId?:string;
  from?:number; until:number; kind?:string; kindPrefix?:string; limit?:number; before?:string;
};

const familyServicePlaces:ReadonlySet<string>=new Set([familyPlaces.school.id,familyPlaces.childcare.id]);
const publicPlaces=new Set([...places,...Object.values(institutionPlaces),familyPlaces.quarter,...Object.values(regionalPlaces)].filter(place=>place.exposure==='public').map(place=>place.id));

export function captureIn(history:Chronicle):EventCapture {
  let tick=-1,ordinal=0;
  for(let i=history.events.length-1;i>=0;i--){
    const previous=history.events[i].event.tick;
    if(tick>=0&&tick!==previous)break;
    tick=previous;
    ordinal++;
  }
  return (event,audience,placeId)=>{
    if(event.tick!==tick){tick=event.tick;ordinal=0;}
    history.events.push({id:`${tick}.${ordinal++}`,event,audience,...(placeId?{placeId}:{})});
  };
}

export function newChronicle(world?:Town):Chronicle {
  return {events:[],checkpoints:world?[{tick:world.tick,world:structuredClone(world)}]:[]};
}

function checkpoint(history:Chronicle,world:Town){
  if(world.tick%CHECKPOINT_INTERVAL===0)history.checkpoints.push({tick:world.tick,world:structuredClone(world)});
}

export function authorized(entry:ChronicleEntry,view:TownPerspective,resident?:number):boolean {
  if(view==='researcher')return true;
  if(view==='observer')return entry.audience==='public';
  if(resident===undefined)return false;
  return entry.audience==='public'?entry.event.people.includes(resident):
    entry.audience!=='researcher'&&entry.audience.includes(resident);
}

/** Upper bound for a recorded slot. Stable event IDs are tick.ordinal. */
function endAt(history:Chronicle,tick:number):number{
  let lo=0,hi=history.events.length;
  while(lo<hi){const mid=(lo+hi)>>>1;if(history.events[mid].event.tick<=tick)lo=mid+1;else hi=mid;}
  return lo;
}
/** Only an existing, authorized cursor at or before the cutoff may page.
 * Seek directly to its slot instead of rescanning the newer history. */
function cursorEnd(history:Chronicle,query:ArchiveQuery):number{
  if(query.before===undefined)return endAt(history,query.until);
  if(!/^\d+\.\d+$/.test(query.before))return 0;
  const [tick,ordinal]=query.before.split('.').map(Number);
  if(!Number.isSafeInteger(tick)||!Number.isSafeInteger(ordinal)||tick>query.until||tick<(query.from??0))return 0;
  const i=endAt(history,tick-1)+ordinal;
  const entry=history.events[i];
  return i<endAt(history,tick)&&entry?.id===query.before&&authorized(entry,query.view,query.resident)?i:0;
}
/** Filter only after authorization. Return a projection without its disclosure ledger. */
export function queryChronicle(history:Chronicle,query:ArchiveQuery) {
  const rows:Array<{id:string;event:Event;placeId?:string}>=[];
  const limit=query.limit??40;
  for(let i=cursorEnd(history,query)-1;i>=0&&rows.length<limit;i--){
    const row=history.events[i];
    if(row.event.tick<(query.from??0))break;
    if(!authorized(row,query.view,query.resident))continue;
    const placeId=row.placeId&&(publicPlaces.has(row.placeId)||
      (row.placeId===institutionPlaces.clinic.id || row.placeId===regionalPlaces.care.id || row.event.kind.startsWith('family-') && familyServicePlaces.has(row.placeId)) &&
      query.view!=='observer'&&row.audience!=='public')?row.placeId:undefined;
    if(query.kind&&row.event.kind!==query.kind||query.kindPrefix&&!row.event.kind.startsWith(query.kindPrefix)||query.placeId&&placeId!==query.placeId||
      query.person!==undefined&&!row.event.people.includes(query.person)||
      query.counterpart!==undefined&&!row.event.people.includes(query.counterpart))continue;
    rows.push({id:row.id,event:row.event,...(placeId?{placeId}:{})});
  }
  return rows;
}

/** Deduplicate connections while scanning, without allocating all matching
 * event projections. A pair is discoverable only from authorized records. */
export function chronicleConnections(history:Chronicle,view:'observer'|'resident',person:number,until:number,population:number):number[]{
  const found=new Set<number>();
  for(let i=endAt(history,until)-1;i>=0&&found.size<population-1;i--){
    const row=history.events[i];
    if(!authorized(row,view,view==='resident'?person:undefined)||!row.event.people.includes(person))continue;
    for(const other of row.event.people)if(other!==person&&other>=0&&other<population)found.add(other);
  }
  return [...found];
}

export function advanceChronicle(world:Town,history:Chronicle):Town {
  const next=advanceTownOwned(structuredClone(world),captureIn(history));
  checkpoint(history,next);
  return next;
}

export function loadChronicle(record:string):{world:Town;history:Chronicle}{
  const history=newChronicle();
  const world=replayTown(record,captureIn(history),world=>checkpoint(history,world));
  return {world,history};
}

export function inspectChronicle(present:Town,history:Chronicle,tick:number):Town {
  if(!Number.isInteger(tick)||tick<0||tick>present.tick)throw Error('Historical slot unavailable');
  let index=history.checkpoints.length-1;
  while(index>=0&&history.checkpoints[index].tick>tick)index--;
  const starting=history.checkpoints[index];
  if(!starting)throw Error('Historical checkpoint unavailable');
  let world=structuredClone(starting.world);
  while(true){
    while(present.intervention[world.intervention.length]?.at===world.tick)world=intervene(world,present.intervention[world.intervention.length]);
    if(world.agenda&&present.agenda){
      while(present.agenda.changes[world.agenda!.changes.length]?.at===world.tick)world=changeTownSchedule(world,present.agenda.changes[world.agenda!.changes.length]);
    }
    if(world.tick===tick)return world;
    advanceTownOwned(world);
  }
}

export function forkChronicle(source:Chronicle,tick:number):Chronicle {
  return {events:source.events.slice(0,endAt(source,tick)),checkpoints:source.checkpoints.filter(row=>row.tick<=tick)};
}

export function recordChronicleChange(history:Chronicle,world:Town):void {
  const last=history.checkpoints.at(-1);
  if(last?.tick===world.tick)history.checkpoints[history.checkpoints.length-1]={tick:world.tick,world:structuredClone(world)};
}

export type RunTarget={tick:number;event?:{kind:string;view:TownPerspective;resident?:number}};

/** Batches own their copy. The caller can discard the entire result on cancellation. */
export function runChronicle(initial:Town,target:RunTarget,progress?:(tick:number)=>void){
  if(!Number.isInteger(target.tick)||target.tick<=initial.tick||target.tick>townLimit(initial.model))throw Error('Invalid advance target');
  const world=structuredClone(initial),history=newChronicle(),record=captureIn(history);
  let matched=false;
  const capture:EventCapture=(event,audience,placeId)=>{
    record(event,audience,placeId);
    const stop=target.event;
    if(stop&&event.kind===stop.kind&&authorized({id:'',event,audience},stop.view,stop.resident)&&
      (stop.resident===undefined||event.people.includes(stop.resident)))matched=true;
  };
  while(world.tick<target.tick&&!matched){
    advanceTownOwned(world,capture);
    checkpoint(history,world);
    if(world.tick%32===0)progress?.(world.tick);
  }
  return {world,history,matched};
}

/** Append a completed worker delta to its original branch. The caller must
 * also verify that the active world is still the same start snapshot.
 * Validate the entire delta before mutating either array. */
export function appendChronicle(history:Chronicle,delta:Chronicle,start:number,end:number):void {
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||end<=start)throw Error('Invalid chronicle interval');
  let previous=start,ordinal=-1;
  for(const row of delta.events){
    const tick=row.event.tick;
    if(!Number.isSafeInteger(tick)||tick<=start||tick>end||tick<previous)throw Error('Invalid chronicle event interval');
    ordinal=tick===previous?ordinal+1:0;
    if(row.id!==`${tick}.${ordinal}`)throw Error('Invalid chronicle event identifier');
    previous=tick;
  }
  previous=start;
  for(const cp of delta.checkpoints){
    if(cp.tick<=previous||cp.tick>end||cp.tick!==cp.world.tick||cp.tick%CHECKPOINT_INTERVAL!==0)throw Error('Invalid chronicle checkpoint interval');
    previous=cp.tick;
  }
  if((history.events.at(-1)?.event.tick??0)>start||(history.checkpoints.at(-1)?.tick??0)>start)throw Error('Chronicle branch mismatch');
  for(const row of delta.events)history.events.push(row);
  for(const cp of delta.checkpoints)history.checkpoints.push(cp);
}
