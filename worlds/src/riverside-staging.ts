import {isRiversideVenue, riversidePosition} from './riverside-paths.ts';
import type {Facing, Point} from './riverside-paths.ts';
import {townFeed} from './town.ts';
import {residentDistrict} from './town-geography.ts';
import type {Agent, Town} from './town.ts';

type Pose = 'study' | 'work' | 'greet' | 'listen';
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
  const visible=(id:number)=>!world.geography||residentDistrict(world.geography,id)==='riverside';
  const staged = new Map<number, StagedResident>();
  const occupied = new Set<number>();
  if(world.geography)for(const seat of world.geography.seats){
    if(!seat.site.startsWith('riverside:'))continue;
    const person=world.people[seat.resident],point=workstations[person.venue]?.[seat.index];
    if(!point)throw Error('Missing Riverside seat pad');
    staged.set(person.id,{point,pose:seat.task,facing:seat.index===0?'right':'left'});
  }
  for (const event of townFeed(world, 'observer')) {
    if (event.tick !== world.tick || event.kind !== 'meeting' || event.people.length !== 2) continue;
    const [a, b] = event.people.map(id => world.people[id]);
    if (!a || !b || !visible(a.id) || !visible(b.id) || a.id === b.id || a.venue !== b.venue || !isRiversideVenue(a.venue) || occupied.has(a.venue)) continue;
    if(world.geography&&(staged.has(a.id)||staged.has(b.id)||!world.geography.contacts.some(c=>c.channel==='in-person'&&c.place==='riverside:'+a.venue&&c.tick===world.tick&&c.people.includes(a.id)&&c.people.includes(b.id))))continue;
    const [x, y] = rendezvous[a.venue];
    staged.set(a.id, {point: [x - 22, y], pose: 'greet', facing: 'right'});
    staged.set(b.id, {point: [x + 22, y], pose: 'listen', facing: 'left'});
    occupied.add(a.venue);
  }

  if(world.geography)return staged;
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
