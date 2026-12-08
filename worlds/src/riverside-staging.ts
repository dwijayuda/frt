import {isRiversideVenue, riversidePosition} from './riverside-paths.ts';
import type {Facing, Point} from './riverside-paths.ts';
import {townFeed} from './town.ts';
import {spacedSlot,spacedPair} from './staging-spacing.ts';
import {residentDistrict,seatFor} from './town-geography.ts';
import {riversideAnchor,riversideCapacities,riversideSeatSlots} from './riverside-anchors.ts';
import type {Agent, Town} from './town.ts';

type Pose = 'idle' | 'study' | 'work' | 'greet' | 'listen';
type StagedResident = {point: Point; pose: Pose; facing: Facing};

// Screen coordinates on the bundled plate. Reserve the approach for traffic.
const workstations: Readonly<Partial<Record<number, readonly Point[]>>> = {
  0: [[284, 303], [376, 314]],
  1: [[797, 383], [893, 383]],
};
const rendezvous: readonly Point[] = [[435, 363], [941, 414], [1085, 415], [289, 600], [1250, 742]];

export function riversideTask({venue, activity}: Pick<Agent, 'venue' | 'activity'>) {
  if (venue === 0 && activity === 'Studying') return 'study';
  if (venue === 1 && activity === 'Working') return 'work';
}

/** Staging for the current public slot. The gestures illustrate an encounter
 * and make no claim about its words, intentions, or emotions. */
export function riversideStaging(world: Town): ReadonlyMap<number, StagedResident> {
  if(world.geography)return connectedRiversideStaging(world);
  const visible=(_id:number)=>true;
  const staged = new Map<number, StagedResident>();
  const occupied = new Set<number>();
  for (const event of townFeed(world, 'observer')) {
    if (event.tick !== world.tick || event.kind !== 'meeting' || event.people.length !== 2) continue;
    const [a, b] = event.people.map(id => world.people[id]);
    if (!a || !b || a.id === b.id || a.venue !== b.venue || !isRiversideVenue(a.venue) || occupied.has(a.venue)) continue;
    const [x, y] = rendezvous[a.venue];
    staged.set(a.id, {point: [x - 22, y], pose: 'greet', facing: 'right'});
    staged.set(b.id, {point: [x + 22, y], pose: 'listen', facing: 'left'});
    occupied.add(a.venue);
  }
  const seatUse = new Map<number, number>();
  for (const person of world.people) {
    const pose = riversideTask(person);
    if (!visible(person.id)||!pose || staged.has(person.id)) continue;
    const index = seatUse.get(person.venue) ?? 0;
    const point = workstations[person.venue]?.[index];
    if (!point) continue;
    staged.set(person.id, {point, pose, facing: index === 0 ? 'right' : 'left'});
    seatUse.set(person.venue, index + 1);
  }
  return staged;
}

/** Count only waiting residents when laying out the group beside a stage. */
export function riversideWaiting(venue: number, ids: readonly number[], staged: ReadonlyMap<number, StagedResident>) {
  const waiting = ids.filter(id => !staged.has(id));
  return new Map(waiting.map((id, index) => [id, riversidePosition(venue, index, waiting.length)]));
}

/** Same reservation precedence as Campus: model seats, corroborated public
 * physical encounters, then distinct standing positions. Legacy staging is
 * intentionally left separate. */
function connectedRiversideStaging(world:Town):ReadonlyMap<number,StagedResident>{
 const result=new Map<number,StagedResident>(),g=world.geography!;
 const meetings=townFeed(world,'observer').filter(e=>e.tick===world.tick&&e.kind==='meeting'&&e.people.length===2);
 for(let venue=0;venue<5;venue++){
  const group=world.people.filter(p=>p.venue===venue&&residentDistrict(g,p.id)==='riverside').sort((a,b)=>a.id-b.id);
  const members=new Set(group.map(p=>p.id));
  const free=new Set(Array.from({length:riversideCapacities[venue]},(_,i)=>i));
  const occupiedPoints:Point[]=[];
  const position=(slot:number)=>riversideAnchor(venue,slot);
  const pads=riversideSeatSlots[venue]??[];
  const put=(id:number,slot:number,pose:Pose,facing:Facing='right')=>{
   if(!free.delete(slot)||result.has(id))throw Error('Duplicate Riverside staging reservation');
   result.set(id,{point:riversideAnchor(venue,slot),pose,facing});
   occupiedPoints.push(position(slot));
  };
  for(const p of group){
   const seat=seatFor(g,p.id);
   if(!seat||seat.site!=='riverside:'+venue)continue;
   const slot=pads[seat.index];
   if(slot===undefined)throw Error('Missing Riverside seat pad');
   put(p.id,slot,seat.task,seat.index===0?'right':'left');
  }
  for(const e of meetings){
   const [a,b]=e.people;
   if(a===b||!members.has(a)||!members.has(b)||result.has(a)||result.has(b))continue;
   if(!g.contacts.some(c=>c.tick===world.tick&&c.channel==='in-person'&&c.place==='riverside:'+venue&&c.people.includes(a)&&c.people.includes(b)))continue;
   const pair=[...free].filter(i=>!pads.includes(i));
   const left=spacedPair(pair,position,occupiedPoints);
   if(left===undefined)continue;
   put(a,left,'greet','right');put(b,left+1,'listen','left');
  }
  for(const p of group){
   if(result.has(p.id))continue;
   const slot=spacedSlot([...free].filter(i=>!pads.includes(i)),position,occupiedPoints,group.length)??spacedSlot([...free],position,occupiedPoints,group.length);
   if(slot===undefined)throw Error('Riverside occupancy exceeds staging capacity');
   put(p.id,slot,'idle');
  }
 }
 return result;
}
