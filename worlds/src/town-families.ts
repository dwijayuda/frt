import { calendarAt } from './town-calendar.ts';
import { familyPlaces, homePlace, institutionPlaces, occupancy, openAt, place, route, SLOT_BUDGET } from './town-geography.ts';
import type { Geography, Intent } from './town-geography.ts';

export const FAMILY_VERSION = 'town-family-care-ledger-v1';
export const familyPlans = ['independent', 'adoption', 'birth'] as const;
export type FamilyPlan = typeof familyPlans[number];
type Adult = { id: number; age: number; energy: number; money: number; activity: string };
type Visit = 'home' | 'school' | 'childcare' | 'clinic' | 'quarter';
type Household = {
  id: string; home: string; residents: number[]; funds: number; contributions: number; spent: number;
};
export type Child = {
  id: string; name: string; initialAge: number; since: number; home: string; at: string;
  parents: number[]; guardians: number[]; caregiver?: number; coverage: 'covered' | 'unmet' | 'ended';
  learning: number; play: number; visits: number; missed: number; arrived: number; lastClinic?: number;
};
type Parenthood = { adult: number; mode: 'adoption' | 'birth'; due: number };
export type Families = {
  households: Household[]; children: Child[]; pending?: Parenthood;
  time: Record<number, { travel: number; care: number; paidWork: number }>;
  assignments: Record<number, { child: string; visit: Visit | 'rejoin'; origin: string; destination: string }>;
};
type Note = (kind: string, adults: number[], text: string, site?: string) => void;

const rooms = familyPlaces;
const visits = { school: rooms.school.id, childcare: rooms.childcare.id, clinic: institutionPlaces.clinic.id, quarter: rooms.quarter.id };
const appointment = 'Attending a personal appointment';
const care = 'Spending personal time';

export function createFamilies(g: Geography): Families {
  const shared = rooms.junHome.id;
  const single = rooms.singleHome.id;
  g.positions[4].at = shared;
  g.positions[6].at = shared;
  g.positions[24].at = single;
  return {
    households: [
      { id: 'shared', home: shared, residents: [4, 6], funds: 0, contributions: 0, spent: 0 },
      { id: 'single', home: single, residents: [24], funds: 0, contributions: 0, spent: 0 },
    ],
    children: [
      { id: 'sol', name: 'Sol', initialAge: 7, since: 0, home: shared, at: shared, parents: [4, 6], guardians: [4, 6],
        coverage: 'covered', caregiver: 4, learning: 0, play: 0, visits: 0, missed: 0, arrived: 0 },
      { id: 'bea', name: 'Bea', initialAge: 4, since: 0, home: single, at: single, parents: [24], guardians: [24],
        coverage: 'covered', caregiver: 24, learning: 0, play: 0, visits: 0, missed: 0, arrived: 0 },
    ],
    assignments: {}, time: {},
  };
}

export const childAge = (child: Child, tick: number) =>
  child.initialAge + Math.floor((calendarAt(tick).dayIndex - calendarAt(child.since).dayIndex) / 365);

export function eligibleGuardians(adults: readonly Adult[], ids: readonly number[], age: number) {
  return ids.length > 0 && ids.length <= 2 && new Set(ids).size === ids.length &&
    ids.every(id => Number.isInteger(id) && adults[id]?.id === id && adults[id].age >= 18 && adults[id].age - age >= 14);
}

export function reassignCare(child: Child, adults: readonly Adult[], geography: Geography,
  from: number, to: number, consent: boolean, tick: number): boolean {
  if (!consent || from === to || child.caregiver !== from || !child.guardians.includes(to) ||
      !eligibleGuardians(adults, [from, to], childAge(child, tick)) ||
      geography.positions[from]?.at !== child.at || geography.positions[to]?.at !== child.at) return false;
  child.caregiver = to;
  return true;
}

export function moveOut(families: Families, resident: number, emit: Note) {
  const household = families.households.find(row => row.residents.length > 1 && row.residents.includes(resident));
  if (!household) return;
  household.residents = household.residents.filter(id => id !== resident);
  for (const child of families.children) if (child.home === household.home && child.caregiver === resident) {
    // The departing adult does not get an automatic return trip to the other household.
    delete child.caregiver;
  }
  delete families.assignments[resident];
  // A move changes residence only; the child ledger retains guardians and parentage.
  emit('family-residence', [resident, ...household.residents], 'An adult chose a separate residence. Parenthood continues.');
}

export function scheduleParenthood(families: Families, adult: Adult, mode: Parenthood['mode'], accepted: boolean, tick: number) {
  if (!accepted || !['adoption', 'birth'].includes(mode) || families.pending || adult.age < 18 ||
      families.children.some(child => child.parents.includes(adult.id)) ||
      families.households.some(house => house.residents.includes(adult.id))) return false;
  families.pending = { adult: adult.id, mode, due: tick + (mode === 'birth' ? 1120 : 24) };
  return true;
}

function finishParenthood(families: Families, adults: Adult[], geography: Geography, tick: number, emit: Note) {
  const pending = families.pending;
  if (!pending || tick < pending.due) return;
  const adult = adults[pending.adult];
  const home = homePlace(adult.id);
  if (geography.positions[adult.id].at !== home || adult.energy < 2 || !eligibleGuardians(adults, [adult.id], 0)) return;
  families.children.push({
    id: 'ari', name: 'Ari', initialAge: 0, since: tick, home, at: home, parents: [adult.id], guardians: [adult.id],
    caregiver: adult.id, coverage: 'covered', learning: 0, play: 0, visits: 0, missed: 0, arrived: tick,
  });
  families.households.push({ id: 'ari-home', home, residents: [adult.id], funds: 0, contributions: 0, spent: 0 });
  delete families.pending;
  emit('family-parenthood', [adult.id], pending.mode === 'adoption' ?
    'Completed an opt-in adoption placement with a caregiver present.' : 'A scheduled birth opened a new care responsibility.', home);
}

export function familyResidence(families: Families, id: number) {
  return families.households.find(house => house.residents.includes(id))?.home ?? homePlace(id);
}

function nextVisit(child: Child, tick: number): Visit {
  const { slot, dayIndex, weekday } = calendarAt(tick);
  const age = childAge(child, tick);
  if (slot === 1 && (dayIndex % 28 >= 3 && dayIndex % 28 <= 5) &&
      (child.lastClinic === undefined || tick - child.lastClinic >= 28)) return 'clinic';
  if (slot === 0 && age >= 5 && weekday >= 1 && weekday <= 5) return 'school';
  if (slot === 1 && age < 5 && weekday >= 1 && weekday <= 5) return 'childcare';
  if (slot === 2 && age >= 3 && dayIndex % 2 === 0) return 'quarter';
  return 'home';
}

export function planFamilyCare(families: Families, adults: Adult[], g: Geography, tick: number,
  optedIn: FamilyPlan, emit: Note, becomeAdults = false) {
  families.assignments = {};
  families.time = {};
  if (tick === 1 && optedIn !== 'independent' && scheduleParenthood(families, adults[26], optedIn, true, tick)) {
    emit('family-parenthood-plan', [26], optedIn === 'adoption' ? 'Chose to schedule an adoption placement.' :
      'Chose to schedule a birth. Care begins when the placement is feasible.');
  }
  if (calendarAt(tick).slot === 0) for (const household of families.households) {
    for (const id of household.residents) if (adults[id].money > 4 && household.funds < 8) {
      adults[id].money--;
      household.funds++;
      household.contributions++;
    }
  }
  const claimed = new Map<string, number>();
  for (const child of families.children) {
    if (becomeAdults && childAge(child, tick) >= 18) continue;
    const household = families.households.find(house => house.home === child.home)!;
    const visit = nextVisit(child, tick);
    const target = visit === 'home' ? child.home : visits[visit];
    const affiliated = child.guardians.filter(id => household.residents.includes(id) || id === child.caregiver);
    const candidates = affiliated.filter(id => !families.assignments[id] && adults[id].energy > 0 &&
      eligibleGuardians(adults, [id], childAge(child, tick)) && g.positions[id].at === child.at && !g.positions[id].trip);
    candidates.sort((a, b) => adults[b].energy - adults[a].energy || a - b);
    const caregiver = candidates[0];
    if (caregiver === undefined) {
      const returning = affiliated.find(id => !families.assignments[id] && adults[id].energy >= 2 &&
        g.positions[id].at && !g.positions[id].trip && eligibleGuardians(adults, [id], childAge(child, tick)));
      if (returning !== undefined) {
        const origin = g.positions[returning].at!;
        const duration = route(origin, child.at, true).duration;
        if (openAt(child.at, tick + Math.floor(duration / SLOT_BUDGET))) {
          families.assignments[returning] = { child: child.id, visit: 'rejoin', origin, destination: child.at };
        }
      }
      continue;
    }
    if (child.caregiver !== undefined && caregiver !== child.caregiver) {
      // Automatic handoff is a shared plan among current co-resident guardians;
      // a separate residence never creates a meetup or a new authorization.
      const former = child.caregiver;
      if (!household.residents.includes(former) || !reassignCare(child, adults, g, former, caregiver, true, tick)) continue;
      emit('family-handoff', child.guardians, 'Care passed to an authorized guardian already present.', child.at);
    }
    child.caregiver = caregiver;
    const canVisit = (site: string) => openAt(site, tick) &&
      route(child.at, site, true).duration < SLOT_BUDGET &&
      (site === child.at || occupancy(g, site) + (claimed.get(site) ?? 0) < place(site).capacity);
    const cost = visit === 'clinic' || visit === 'childcare' ? 1 : 0;
    if (!canVisit(target) || household.funds < cost || (visit !== 'home' && adults[caregiver].energy < 2)) {
      if (visit !== 'home') emit('family-missed-visit', child.guardians, 'The planned visit was deferred. Travel, cost or care time was unavailable.');
      families.assignments[caregiver] = { child: child.id, visit: 'home', origin: child.at, destination: canVisit(child.home) ? child.home : child.at };
    } else {
      families.assignments[caregiver] = { child: child.id, visit, origin: child.at, destination: target };
    }
    const destination = families.assignments[caregiver].destination;
    if (destination !== child.at) claimed.set(destination, (claimed.get(destination) ?? 0) + 1);
  }
}

export function familyIntent(families: Families, id: number): Intent | undefined {
  const task = families.assignments[id];
  return task ? { destination: task.destination, venue: place(task.destination).venue,
    stepFree: true, activity: task.visit === 'clinic' ? appointment : care } : undefined;
}

export function finishFamilyCare(families: Families, adults: Adult[], g: Geography, tick: number, emit: Note, becomeAdults = false) {
  for (const child of families.children) {
    if (becomeAdults && childAge(child, tick) >= 18) continue;
    const id = child.guardians.find(adult => families.assignments[adult]?.child === child.id);
    const task = id === undefined ? undefined : families.assignments[id];
    const paid = task?.visit === 'clinic' || task?.visit === 'childcare';
    const household = families.households.find(house => house.home === child.home)!;
    const arrived = task && g.positions[id!].available && g.positions[id!].at === task.destination &&
      (adults[id!].activity === care || adults[id!].activity === appointment);
    if (task?.child === child.id && arrived && (!paid || household.funds > 0)) {
      const wasUnmet = child.coverage === 'unmet';
      child.coverage = 'covered';
      child.caregiver = id;
      if (child.at !== task.destination) child.arrived = tick;
      child.at = task.destination;
      if (paid) {
        household.funds--;
        household.spent++;
      }
      if (task.visit === 'school') child.learning++;
      if (task.visit === 'childcare' || task.visit === 'quarter') child.play++;
      if (task.visit === 'clinic') {
        child.visits++;
        child.lastClinic = tick;
      }
      // A short paid task fits beside quiet supervision only at the home
      // desk, with no travel and two available units after care.
      const travel = route(task.origin, task.destination, true).duration;
      const careTime = Math.min(2, SLOT_BUDGET - travel);
      const paidWork = task.visit === 'home' && task.origin === child.home && task.destination === child.home &&
        adults[id!].money < 6 && [1, 2].includes(calendarAt(tick).slot) ? SLOT_BUDGET - careTime : 0;
      adults[id!].money += paidWork;
      families.time[id!] = { travel, care: careTime, paidWork };
      if (task.visit !== 'home' && task.visit !== 'rejoin') emit('family-' + task.visit, child.guardians, {
        school: 'Completed a supervised school session.',
        childcare: 'Completed supervised play at childcare.',
        clinic: 'Attended a routine family clinic appointment.',
        quarter: 'Spent supervised play time in the Residential Quarter.',
      }[task.visit], child.at);
      if (wasUnmet) emit('family-restored', child.guardians, 'An authorized guardian resumed care.', child.at);
    } else {
      const changed = child.coverage !== 'unmet';
      child.coverage = 'unmet';
      child.missed++;
      if (changed) emit('family-unmet', child.guardians, 'No verified caregiver was available here this slot. Care is recorded as unmet.', child.at);
    }
  }
  finishParenthood(families, adults, g, tick, emit);
}
