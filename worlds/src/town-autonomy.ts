import {calendarAt} from './town-calendar.ts';
import {homeDistrict, homePlace, institutionPlaces, occupancy, openAt, route, SLOT_BUDGET} from './town-geography.ts';
import type {Geography, Intent} from './town-geography.ts';
import type {Belief} from './town-evidence.ts';

export const AUTONOMY_VERSION = 'town-autonomous-plans-and-evidence-v1';
type Purpose = 'project' | 'read' | 'exercise' | 'community';
export type QuietPreference = 'spiritual' | 'secular' | 'none';
export type ResidentPlan = {
  aspiration: Purpose;
  progress: number;
  quiet: QuietPreference;
  welcomesRomance: boolean;
  careDue: number;
  civicDue: number;
  bookedFor?: number;
  lastLeisure: number;
  lastContribution: number;
  evidence: Record<number, Belief>;
};

export const ownGoals: Readonly<Record<Purpose, string>> = {
  project: 'Develop an independent project', read: 'Make time for reading and learning',
  exercise: 'Keep an outdoor routine', community: 'Contribute time to neighborhood work',
};

export function makePlan(random: (channel: number) => number): ResidentPlan {
  const goals = ['project', 'read', 'exercise', 'community'] as const;
  const choice = random(122);
  return {aspiration: goals[Math.floor(random(120) * goals.length)], progress: 0,
    quiet: choice < .27 ? 'spiritual' : choice < .72 ? 'secular' : 'none',
    welcomesRomance: random(123) < .62, careDue: 1 + Math.floor(random(124) * 15),
    civicDue: 2 + Math.floor(random(125) * 19), lastLeisure: 0, lastContribution: 0, evidence: {}};
}

export const planActivities = {
  clinic: 'Attending a routine clinic appointment', civic: 'Visiting the civic service counter',
  spiritual: 'Taking time for spiritual reflection', secular: 'Taking a quiet secular break',
  read: 'Reading in the library', project: 'Working on an independent project',
  exercise: 'Taking an outdoor break', community: 'Volunteering in the community',
} as const;

type Resident = {id: number; energy: number; money: number; social: number};
type Offer = { intent: Intent; score: number; cost: number };

function earliestArrival(g: Geography, id: number, site: string, tick: number) {
  const duration = route(g.positions[id].at!, site, id === 6).duration;
  // A slot spent entirely travelling leaves no time for a service.
  return tick + Math.floor(duration / SLOT_BUDGET);
}

export function seekAppointment(plans: ResidentPlan[], g: Geography, resident: Resident, tick: number) {
  const plan = plans[resident.id];
  if (plan.bookedFor !== undefined || g.positions[resident.id].trip || resident.money < 1 || resident.energy < 2 ||
      calendarAt(tick).dayIndex < plan.careDue) return false;
  const site = institutionPlaces.clinic;
  const due = earliestArrival(g, resident.id, site.id, tick);
  if (!openAt(site.id, due) || plans.filter(p => p.bookedFor === due).length >= site.capacity ||
      g.positions[resident.id].at !== site.id && occupancy(g, site.id) >= site.capacity) return false;
  plan.bookedFor = due;
  return true;
}

export function plannedActivity(g: Geography, resident: Resident, plan: ResidentPlan, tick: number,
  bias: number, tieBreak: number, opportunity?: number | null): Intent {
  const {id, energy, money, social} = resident;
  const at = g.positions[id].at!;
  const district = homeDistrict(id);
  const {slot, dayIndex} = calendarAt(tick);
  const rest = {destination: homePlace(id), venue: 6, activity: 'Resting'};
  if (slot === 3 || energy < 2) return rest;
  const choice = (destination: string, venue: number, activity: string, score: number, cost = 0): Offer =>
    ({intent: {destination, venue, activity}, score, cost});
  const clinic = institutionPlaces.clinic, civic = institutionPlaces.civic, commons = institutionPlaces.commons;
  const offers = [
    choice(district + ':1', 1, 'Working', money < 4 ? 9 : slot === 0 ? 4 : 1),
    choice('campus:4', 4, planActivities.read, (plan.aspiration === 'read' ? 7 : 3) * bias, 1),
    choice(district + ':1', 1, planActivities.project, (plan.aspiration === 'project' ? 7 : 2) * bias, 1),
    choice(district + ':3', 3, planActivities.exercise, (plan.aspiration === 'exercise' ? 6 : 2) * bias + Math.min(4, (tick - plan.lastLeisure) / 8)),
    choice(district + ':2', 2, planActivities.community, 1 + social * 2 + Math.min(4, (tick - plan.lastContribution) / 12) + (plan.aspiration === 'community' ? 3 * bias : 0)),
    choice(commons.id, commons.venue, 'Spending time at the commons', 2 + Math.min(4, (tick - plan.lastLeisure) / 12)),
    {intent: rest, score: 7 - energy, cost: 0},
  ];
  if (plan.quiet !== 'none' && (tick - plan.lastLeisure > 8)) {
    offers.push(choice(commons.id, commons.venue, planActivities[plan.quiet], 5 + Math.min(4, (tick - plan.lastLeisure) / 9)));
  }
  if (dayIndex >= plan.civicDue) offers.push(choice(civic.id, civic.venue, planActivities.civic, 13, 1));
  if (plan.bookedFor !== undefined && earliestArrival(g, id, clinic.id, tick) === plan.bookedFor) {
    offers.push(choice(clinic.id, clinic.venue, planActivities.clinic, 20, 1));
  }
  if (opportunity === 5) offers.push(choice(homePlace(id), 5, 'Checking the Online App', 8 * social));
  // Evaluate one leg. Subsequent decisions retain an in-progress itinerary.
  const ranked = offers.flatMap(({intent, score, cost}, i) => {
    if (cost > money) return [];
    const destination = intent.destination;
    const arrival = earliestArrival(g, id, destination, tick);
    if (!openAt(destination, arrival) || arrival >= (dayIndex + 1) * 4) return [];
    const limit = [clinic, civic, commons].find(site => site.id === destination);
    if (limit && at !== destination && occupancy(g, destination) >= limit.capacity) return [];
    return [{intent, score: score + Number(opportunity === intent.venue) * 2 - (arrival - tick) * .85 + ((i + 1) * tieBreak % 1) / 3}];
  });
  ranked.sort((a, b) => b.score - a.score);
  return ranked[0]?.intent ?? rest;
}

export function finishPlan(plan: ResidentPlan, activity: string, tick: number): number {
  const {dayIndex} = calendarAt(tick);
  if (activity === planActivities.clinic) {
    plan.careDue = dayIndex + 28;
    delete plan.bookedFor;
    return 1;
  }
  if (activity === planActivities.civic) {
    plan.civicDue = dayIndex + 32;
    return 1;
  }
  if (activity === planActivities.exercise || activity === planActivities.spiritual || activity === planActivities.secular) plan.lastLeisure = tick;
  if (activity === 'Spending time at the commons') plan.lastLeisure = tick;
  if (activity === planActivities.community) plan.lastContribution = tick;
  if (activity === planActivities[plan.aspiration]) plan.progress++;
  return activity === planActivities.project || activity === planActivities.read ? 1 : 0;
}
