/** A deterministic presentation allocation, not a new behavioral model.
 * A portable chair pose consumes exactly one authored seat pad. No private
 * contact, latent emotion or invented dialogue becomes a public scene. */
import {campusPosition,campusCapacities,campusSeatSlots} from './campus-paths.ts';
import {residentDistrict,seatFor} from './town-geography.ts';
import {townFeed} from './town.ts';
import {spacedSlot,spacedPair} from './staging-spacing.ts';
import type {Town} from './town.ts';
import type {Facing,Point} from './riverside-paths.ts';
export type CampusStage={point:Point;slot:number;pose:'idle'|'study'|'work'|'greet'|'listen';facing:Facing};
export function campusStaging(world:Town):ReadonlyMap<number,CampusStage>{
 const result=new Map<number,CampusStage>();
 const g=world.geography;
 if(!g)return result;
 const publicMeetings=townFeed(world,'observer').filter(e=>e.tick===world.tick&&e.kind==='meeting'&&e.people.length===2);
 for(let venue=0;venue<5;venue++){
  const group=world.people.filter(p=>p.venue===venue&&residentDistrict(g,p.id)==='campus').sort((a,b)=>a.id-b.id);
  const members=new Set(group.map(p=>p.id));
  const free=new Set(Array.from({length:campusCapacities[venue]},(_,i)=>i));
  const occupiedPoints:Point[]=[];
  const position=(slot:number)=>campusPosition(venue,slot);
  const pads=campusSeatSlots[venue]??[];
  const put=(id:number,slot:number,pose:CampusStage['pose'],facing:Facing='right')=>{
   if(!free.delete(slot)||result.has(id))throw Error('Duplicate campus staging reservation');
   result.set(id,{point:campusPosition(venue,slot),slot,pose,facing});
   occupiedPoints.push(position(slot));
  };
  // The model owns seats. A presentation cannot invent or reassign one.
  for(const p of group){
   const seat=seatFor(g,p.id);
   if(!seat||seat.site!=='campus:'+venue)continue;
   const slot=pads[seat.index];
   if(slot===undefined)throw Error('Missing Campus seat pad');
   put(p.id,slot,seat.task,seat.index===0?'right':'left');
  }
  // A public encounter is depicted only when both participants are in the
  // same physical site and the current feasibility ledger confirms it.
  for(const event of publicMeetings){
   const [a,b]=event.people;
   if(a===b||!members.has(a)||!members.has(b)||result.has(a)||result.has(b))continue;
   if(!g.contacts.some(c=>c.tick===world.tick&&c.channel==='in-person'&&c.place==='campus:'+venue&&c.people.includes(a)&&c.people.includes(b)))continue;
   const pair=[...free].filter(i=>!pads.includes(i));
   const left=spacedPair(pair,position,occupiedPoints);
   if(left===undefined)continue;
   put(a,left,'greet','right');put(b,left+1,'listen','left');
  }
  for(const p of group){
   if(result.has(p.id))continue;
   const slot=spacedSlot([...free].filter(i=>!pads.includes(i)),position,occupiedPoints,group.length)??spacedSlot([...free],position,occupiedPoints,group.length);
   if(slot===undefined)throw Error('Campus occupancy exceeds staging capacity');
   put(p.id,slot,'idle');
  }
 }
 return result;
}
