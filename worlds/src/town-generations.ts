import { calendarAt } from './town-calendar.ts';
import { homePlace, move, occupancy, openAt, place, regionalPlaces, route, SLOT_BUDGET } from './town-geography.ts';
import type { Geography, Intent } from './town-geography.ts';
import { childAge } from './town-families.ts';
import type { Families } from './town-families.ts';
import { practiceResponse } from './practice-transfer.ts';
import type { Lesson, Project } from './practice-transfer.ts';

export const GENERATIONS_VERSION = 'town-life-course-v1';
type Adult = { id: number; name: string; age: number; energy: number; money: number; activity: string };
type TraceNote = (kind: string, owner: number, text: string, site?: string, shared?: boolean) => void;
type Journey = 'outbound' | 'learning' | 'employed' | 'visit' | 'return' | 'local';
type Capability = 'editing' | 'layout';
type Preference = 'training' | 'paid-work' | 'local-project';
type Career = {
  id: number; stage: Journey; home: string; preference: Preference; offered: boolean; relocation: boolean;
  arrived?: number; returned?: number; relocated?: number; retired?: number;
  practice: number; skills: Capability[]; scope: boolean; localProjects: number; paidShifts: number;
  rides: number; charges: number; tickets: number; lessons: Lesson[]; requested?: Project | null; touring: boolean; commute: boolean; nextCommute: number;
};
type Elder = { id: string; name: string; age: number; host: number; retired?: number; died?: number;
  coverage: 'service' | 'visit' | 'unmet' | 'closed'; lastVisitDay?: number; visits: number; serviceSlots: number; unmet: number };
type Descendant = { id: string; slot: number; name: string; parents: number[]; reachedAdulthood: number;
  home: string; money: number;
  role: 'study' | 'work'; portable: Capability[]; educationSlots: number; workSlots: number };
export type LifeCourse = {
  careers: Career[];
  elder: Elder;
  descendants: Record<string, Descendant>;
};

const sites = regionalPlaces;
const task = {
  station: 'Waiting at the regional station', rail: 'Taking the regional train', training: 'Practising at the Bay Workshop',
  paid: 'Working at the Bay Workshop', market: 'Visiting the Night Market', home: 'Spending personal time',
  care: 'Attending a personal appointment', project: 'Working on a local print project', rest: 'Resting',
} as const;

const intent = (destination: string, activity: string): Intent =>
  ({destination, venue: place(destination).venue, activity, stepFree: true});

export function createLifeCourse(): LifeCourse {
  const career = (id: number, preference: Preference, commute: boolean): Career =>
    ({ id, stage: 'local', home: homePlace(id), preference, offered: false, relocation: false, practice: 0,
      skills: [], scope: false, localProjects: 0, paidShifts: 0, rides: 0, charges: 0, tickets: commute ? 0 : 2, lessons: [], touring: false, commute, nextCommute: 0 });
  return {
    careers: [career(0, 'training', false), career(25, 'paid-work', true)],
    elder: { id: 'elder-merrow', name: 'Merrow', age: 74, host: 21, coverage: 'service', visits: 0, serviceSlots: 0, unmet: 0 },
    descendants: {},
  };
}

export function lifeIntent(life: LifeCourse, g: Geography, actor: Adult, tick: number): Intent | undefined {
  const { id, money, energy } = actor;
  const { dayIndex, slot, weekday } = calendarAt(tick);
  const position = g.positions[id];
  const at = position.at;
  if (!at || position.trip) return;
  const elder = life.elder;
  if (id === elder.host && elder.died === undefined && dayIndex % 7 === 2 && slot < 2 && elder.lastVisitDay !== dayIndex && energy >= 2) {
    return intent(sites.care.id, task.care);
  }
  const career = life.careers.find(c => c.id === id);
  if (!career) return;
  const train = (departure: string, arrival: string) => {
    if (at !== departure) return intent(departure, task.station);
    return (career.tickets > 0 || money >= 1) && regionalTripFeasible(departure,arrival,tick) && occupancy(g, arrival) < place(arrival).capacity ? intent(arrival, task.rail) : intent(departure, task.station);
  };
  switch (career.stage) {
    case 'outbound':
      if (at === sites.bay.id) return intent(career.commute ? sites.workshop.id : sites.lodging.id, task.home);
      return train(sites.station.id, sites.bay.id);
    case 'visit':
      return slot === 0 ? intent(sites.bay.id, task.station) : intent(sites.market.id, task.market);
    case 'return':
      return sitesInBay.has(at) ? train(sites.bay.id, sites.station.id) : intent(career.home, task.rest);
    case 'learning':
    case 'employed': {
      if (slot === 3 || energy < 2) return intent(sites.lodging.id, task.rest);
      if (slot === 2 && (career.practice > 0 || career.paidShifts > 0)) return intent(sites.market.id, task.market);
      if (career.stage === 'learning') return intent(sites.workshop.id, task.training);
      if (career.retired === undefined && (career.commute || weekday >= 1 && weekday <= 5)) return intent(sites.workshop.id, task.paid);
      return slot === 0 ? intent(sites.bay.id, task.station) : intent(sites.market.id, task.market);
    }
    case 'local':
      return scopedLifeAction(career, 'solo') && (career.localProjects === 0 || dayIndex % 7 === 1 && slot === 1) && energy >= 2 ?
        intent('riverside:1', task.project) : undefined;
  }
}

const sitesInBay: ReadonlySet<string> = new Set([sites.bay.id, sites.market.id, sites.workshop.id, sites.lodging.id]);

export function prepareLife(life: LifeCourse, families: Families, adults: Adult[], geography: Geography, tick: number,
  random: (actor: number, channel: number) => number, emit: TraceNote) {
  const { dayIndex, slot } = calendarAt(tick);
  if (tick === 1) {
    for (const career of life.careers) {
      career.offered = true;
      career.relocation = !career.commute && random(career.id, 187) < .72;
      if (career.commute) continue;
      if (random(career.id, 188) < .94) {
        career.stage = 'outbound';
        career.scope = true;
        emit('life-training-offer', career.id, 'Accepted an optional training place across the bay.');
      } else emit('life-training-declined', career.id, 'Chose to stay local and pursue a different project.');
    }
  }
  for (const career of life.careers) {
    if (career.commute && career.retired === undefined && slot === 0 && dayIndex >= career.nextCommute && career.stage === 'local' &&
        adults[career.id].money >= 3 && random(career.id, 190) < .85) career.stage = 'outbound';
    if (!career.commute&&!career.relocation&&career.localProjects>0&&career.stage==='local'&&slot===0&&
        dayIndex>=14&&dayIndex%14===0&&adults[career.id].money>=4&&random(career.id,191)<.52) {
      career.touring=true;
      career.stage='outbound';
      career.tickets+=2;
      // Set aside both fares before a leisure visit.
      adults[career.id].money-=2;
      career.charges+=2;
    }
    if (career.retired === undefined && adults[career.id].age >= 62) {
      career.retired = tick;
      career.preference = 'local-project';
      if(career.commute&&career.stage!=='local')career.stage='return';
      emit('life-retirement', career.id, 'Chose retirement and kept independent projects available.');
    }
  }
  if (tick === 5) {
    life.elder.retired = tick;
    emit('life-retirement', life.elder.host, life.elder.name + ' retired and chose an independent support arrangement.');
  }
  if (tick === 97) {
    life.elder.died = tick;
    life.elder.coverage = 'closed';
    emit('life-bereavement', life.elder.host, life.elder.name + ' died. Their identity and earlier care entries remain in the family record.');
  }
  if (slot !== 0) return;
  for (const child of families.children) {
    if (life.descendants[child.id] || childAge(child, tick) < 18) continue;
    child.coverage = 'ended';
    delete child.caregiver;
    const role = child.learning >= 500 ? 'study' : 'work';
    const slot = 32 + families.children.indexOf(child);
    geography.positions[slot] = { at: child.at, available: false, online: false };
    life.descendants[child.id] = {
      id: child.id, slot, name: child.name, home: child.home, money: 6, parents: [...child.parents], reachedAdulthood: tick,
      role, portable: child.learning >= 500 ? ['editing'] : [], educationSlots: 0, workSlots: 0,
    };
    emit('life-adulthood', child.parents[0], child.name + ' reached adulthood and chose ' + role + '. Child care duties ended.');
    for (const parent of child.parents.slice(1)) emit('life-adulthood', parent, child.name + ' reached adulthood and chose ' + role + '. Child care duties ended.');
  }
}

export function recordBoarding(life: LifeCourse, id: number, from: string | null, g: Geography, actor: Adult, emit: TraceNote) {
  const career = life.careers.find(c => c.id === id);
  const ride = g.positions[id].trip;
  if (!career || !from || !ride || ride.from !== from || ride.intent.activity !== task.rail) return;
  if (career.tickets > 0) career.tickets--;
  else {
    actor.money--;
    career.charges++;
  }
  career.rides++;
  emit('life-departure', id, 'Boarded the regional train.', from, true);
}

function advanceDescendants(life: LifeCourse, g: Geography, tick: number, emit: TraceNote) {
  const {weekday,slot} = calendarAt(tick);
  for (const resident of Object.values(life.descendants)) {
    const position = g.positions[resident.slot];
    const from = position.at;
    const weekdayActivity = weekday !== 0 && weekday !== 6 && slot < 2;
    const destination = weekdayActivity ?
      resident.role === 'study' ? 'campus:0' : 'riverside:1' : resident.home;
    const learning = resident.role === 'study';
    const activity = weekdayActivity ? learning ? 'Attending adult study' : 'Working independently' : task.rest;
    const result = move(g,resident.slot,intent(destination,activity),tick,resident.home);
    if (result.intent?.activity !== activity || !weekdayActivity || position.at !== destination) continue;
    if (learning) {
      resident.educationSlots++;
      if (resident.educationSlots === 500) {
        resident.role = 'work';
        for (const parent of resident.parents) emit('life-descendant-work', parent, resident.name + ' shared completion of adult study and a move into independent work.');
      }
    } else {
      resident.workSlots++;
      resident.money = Math.min(16,resident.money+1);
    }
    if (from !== position.at && (resident.educationSlots === 1 || resident.workSlots === 1)) {
      for (const parent of resident.parents) emit('life-descendant-choice',parent,resident.name+' shared a first independent activity after reaching adulthood.');
    }
  }
}

export function finishLife(life: LifeCourse, adults: Adult[], g: Geography, tick: number, emit: TraceNote) {
  for (const career of life.careers) {
    const actor = adults[career.id];
    const position = g.positions[career.id];
    const at = position.at;
    if (career.stage === 'outbound' && at === sites.bay.id) {
      career.arrived = tick;
      career.stage = career.touring ? 'visit' : career.commute ? 'employed' : 'learning';
      emit('life-journey-arrival', career.id, 'Arrived at Willow Bay after the regional journey.', at, true);
    }
    if (career.stage === 'return' && at === sites.station.id) {
      career.stage = 'local';
      career.returned = tick;
      career.touring = false;
      career.nextCommute = calendarAt(tick).dayIndex + 7;
      emit('life-return', career.id, 'Returned to Riverside by train.', at, true);
    }
    if (!position.available || !at) continue;
    if (actor.activity === task.training && scopedLifeAction(career, 'shared')) {
      career.practice++;
      const request = { recipient: 1, cue: 1, request: 4, credited: true };
      career.lessons.push({ encounter: request, confirmed: 'print' });
      if (career.practice === 1) emit('life-shared-practice', career.id, 'Completed a permitted shared lesson after clarifying the requested format.', at);
      if (career.practice === 2) {
        career.skills = ['editing', 'layout'];
        career.scope = false;
        career.requested = practiceResponse('request', career.lessons, { ...request, recipient: 2 }, () => false);
        career.preference = career.relocation ? 'paid-work' : 'local-project';
        career.stage = career.relocation ? 'employed' : 'return';
        emit('life-portable-skill', career.id, 'Completed practice in editing and layout and closed the shared lesson scope.', at);
      }
    }
    if (career.relocation && career.stage === 'employed' && career.relocated === undefined && at === sites.lodging.id) {
      career.home = sites.lodging.id;
      career.relocated = tick;
      emit('life-relocation', career.id, 'Accepted local employment and established a residence in Willow Bay.', at);
    }
    if (actor.activity === task.paid) {
      career.paidShifts++;
      actor.money = Math.min(16, actor.money + 2);
      if (career.paidShifts === 1 || career.commute) emit('life-work', career.id, 'Finished a paid workshop shift.', at);
      if (career.commute) career.stage = 'return';
    }
    if (actor.activity === task.market && at === sites.market.id && career.arrived !== undefined &&
        (tick - career.arrived < 12 || calendarAt(tick).dayIndex % 28 === 1)) {
      emit('life-market', career.id,'Visited the Night Market in personal time.',at,true);
      if (career.touring) {
        career.stage='return';
        emit('life-long-distance-visit',career.id,'Visited the Night Market on an optional trip. The return journey is still ahead.',at);
      }
    }
    if (actor.activity === task.project && position.at === 'riverside:1') {
      career.localProjects++;
      if (career.localProjects === 1) emit('life-independent-project', career.id, 'Used portable editing and layout skills in a solo project.', at);
    }
  }
  advanceDescendants(life,g,tick,emit);
  const elder = life.elder;
  if (elder.died !== undefined) return;
  const { dayIndex, slot } = calendarAt(tick);
  if (slot > 2) return;
  const inWindow = dayIndex % 7 === 2;
  const visitor = adults[elder.host];
  if (inWindow && elder.lastVisitDay !== dayIndex && g.positions[visitor.id].at === sites.care.id && g.positions[visitor.id].available && visitor.activity === task.care) {
    elder.visits++;
    elder.lastVisitDay = dayIndex;
    elder.coverage = 'visit';
    emit('life-elder-care', visitor.id, 'Completed a consented visit during an open support window.', sites.care.id);
  } else if (slot !== 2 || elder.lastVisitDay === dayIndex) return;
  else if (inWindow && dayIndex % 14 === 9) {
    elder.unmet++;
    elder.coverage = 'unmet';
    emit('life-unmet-care', visitor.id, 'The extra visit and backup were unavailable. The unmet visit is recorded.');
  } else {
    elder.serviceSlots++;
    elder.coverage = 'service';
  }
}

export function scopedLifeAction(career: Career, scope: 'shared' | 'solo'): boolean {
  return scope === 'shared' ? career.scope : career.skills.includes('editing') && career.skills.includes('layout');
}

export function regionalTripFeasible(from: string, to: string, tick: number) {
  const itinerary = route(from, to, true);
  return openAt(to, tick + Math.max(0, Math.floor((itinerary.duration - 1) / SLOT_BUDGET)));
}
