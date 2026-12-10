import riverside from '../../art/maps/production/riverside-circulation.webp?url';
import campus from '../../art/maps/production/hill-campus-circulation.webp?url';
import clinic from '../../art/maps/institutions/clinic-reception-v1.webp?url';
import civic from '../../art/maps/institutions/civic-room-v1.webp?url';
import commons from '../../art/maps/institutions/commons-room-v1.webp?url';
import familyHome from '../../art/maps/family/family-home-v1.webp?url';
import school from '../../art/maps/family/family-school-v1.webp?url';
import childcare from '../../art/maps/family/family-childcare-v1.webp?url';
import quarter from '../../art/maps/family/residential-quarter-v1.webp?url';
import sol from '../../art/characters/family/sol.webp?url';
import bea from '../../art/characters/family/bea.webp?url';
import ari from '../../art/characters/family/ari.webp?url';
import station from '../../art/maps/regional/regional-station-v1.webp?url';
import train from '../../art/maps/regional/regional-train-v1.webp?url';
import market from '../../art/maps/regional/regional-market-v1.webp?url';
import workshop from '../../art/maps/regional/regional-workshop-v1.webp?url';
import merrow from '../../art/characters/generations/merrow.webp?url';
import grownSol from '../../art/characters/generations/grown-sol.webp?url';
import grownBea from '../../art/characters/generations/grown-bea.webp?url';
import grownAri from '../../art/characters/generations/grown-ari.webp?url';
import { courseTrace } from '../../src/town-life-trace.ts';
import { childAge } from '../../src/town-families.ts';
import { actorArt } from '../../src/town-art.ts';
import { profileFor } from '../../src/town-cast.ts';
import { calendarClock, daylightAt } from '../../src/town-lighting.ts';
import { calendarAt, SLOTS_PER_DAY } from '../../src/town-calendar.ts';
import { familyPlaces, institutionPlaces, regionalPlaces, onRegionalRail, place, privateInstitutionTravel, publicLocation, seatFor } from '../../src/town-geography.ts';
import type { District } from '../../src/town-geography.ts';
import { townFollowScene, townObserverScene, townOwnInstitution } from '../../src/town-scene-registry.ts';
import type { PublicInstitution } from '../../src/town-scene-registry.ts';
import { chronicleConnections, queryChronicle } from '../../src/town-chronicle.ts';
import type { Chronicle } from '../../src/town-chronicle.ts';
import { displayedActivity } from '../../src/features/town/actors.ts';
import { riversideStaging, riversideWaiting } from '../../src/riverside-staging.ts';
import { campusStaging } from '../../src/campus-staging.ts';
import { paintedRoute } from '../../src/painted-walkways.ts';
import { isRiversideVenue, length, riversideFacings, riversideKeyframes } from '../../src/riverside-paths.ts';
import type { Facing, Point } from '../../src/riverside-paths.ts';
import { venues } from '../../src/town.ts';
import type { Event, Town } from '../../src/town.ts';
import type { JournalRequest, RelationshipRequest, ReplayPanel, Screen } from './contract.ts';
import { ownGoals, planActivities } from '../../src/town-autonomy.ts';
import { cueText, estimate } from '../../src/town-evidence.ts';
import { characterPilot, wearsPilotPin } from './character-pilot.ts';

const roomPictures = { clinic, civic, commons, quarter, station, train, market, workshop, bay: station, care: clinic };
const publicRooms = { ...institutionPlaces, ...regionalPlaces, quarter: familyPlaces.quarter };
const grownArt: Readonly<Record<string, string>> = { sol: grownSol, bea: grownBea, ari: grownAri };
const childArt: Readonly<Record<string, string>> = { sol, bea, ari };
const roomFor = new Map<string, string>([
  ...Object.entries(publicRooms).filter(([id]) => id !== 'lodging').map(([id, site]) => [site.id, roomPictures[id as keyof typeof roomPictures]] as const),
  [familyPlaces.school.id, school], [familyPlaces.childcare.id, childcare],
  [familyPlaces.junHome.id, familyHome], [familyPlaces.singleHome.id, familyHome],
]);

type Pose = 'idle' | 'study' | 'work' | 'greet' | 'listen';
type Staging = { point: Point; pose: Pose; facing: Facing };
type ViewState = Readonly<{
  selected: number; district: District; following: boolean; playing: boolean;
  speed: 1 | 2 | 4; screen: Screen; message: string; loading: boolean; present?: number;
  replay?: ReplayPanel;
  institution?: PublicInstitution; trace?: boolean;
}>;

function visibleStages(world: Town, district: District, institution?: PublicInstitution) {
  const geography = world.geography;
  if (institution) {
    const placeId = institution === 'train' ? undefined : publicRooms[institution].id;
    const residents = world.people.filter(person => {
      const position = geography?.positions[person.id];
      if (!geography || !position) return false;
      if (institution === 'train') return onRegionalRail(geography, person.id) && !privateInstitutionTravel(geography, person.id);
      return position.at === placeId && !position.trip && !position.online;
    });
    return new Map<number, Staging>(residents.map((person, i) => [person.id, {
      point: [665 + (i % 3) * 117, 760 + Math.floor(i / 3) * 100], pose: 'idle', facing: 'right',
    }]));
  }
  const staged = district === 'campus' ? campusStaging(world) : riversideStaging(world);
  const result = new Map<number, Staging>();
  const visible = world.people.filter(p => {
    if (!isRiversideVenue(p.venue)) return false;
    if (!geography) return true;
    const location = townObserverScene(geography, p.id);
    return location.kind === 'scene' && location.scene.id === district;
  });
  for (let venue = 0; venue < 5; venue++) {
    const group = visible.filter(p => p.venue === venue);
    const waiting = riversideWaiting(venue, group.map(p => p.id), staged);
    for (const person of group) {
      const fallback = waiting.get(person.id);
      const stage = staged.get(person.id) ?? (fallback && district === 'riverside' ?
        { point: fallback, pose: 'idle', facing: 'right' } as const : undefined);
      if (stage) result.set(person.id, stage);
    }
  }
  return result;
}

const describe = (row: Event, id: string) => ({
  id, tick: row.tick, kind: row.kind, text: row.text,
  day: calendarAt(row.tick).dayIndex + 1, date: calendarClock(row.tick),
});
export type RecordRow = ReturnType<typeof describe>;
const journalPageSize = 5;

function relationshipPage(world: Town, history: Chronicle, owner: number, request: RelationshipRequest,
  portrait: (id: number) => string) {
  const view = request.scope === 'resident' ? 'resident' : 'observer';
  const person = (id: number) => ({ id, name: world.people[id].name, portrait: portrait(id) });
  const nodes = chronicleConnections(history, view, owner, world.tick, world.people.length).map(person)
    .sort((a, b) => a.name.localeCompare(b.name) || a.id - b.id);
  const specified = request.counterpart;
  const counterpart = specified !== undefined && specified !== owner && world.people[specified] ? specified : nodes[0]?.id;
  const found = counterpart === undefined ? [] : queryChronicle(history, { view,
    resident: view === 'resident' ? owner : undefined, person: owner, counterpart, until: world.tick,
    before: world.tick === request.cutoff ? request.before : undefined, limit: 6 });
  const rows = found.slice(0, 5).map(({ id, event }) => describe(event, id));
  return { scope: request.scope, anchor: person(owner), counterpart: counterpart === undefined ? undefined : person(counterpart),
    nodes, rows, next: found.length > rows.length ? rows.at(-1)?.id : undefined };
}

function journalPage(history: Chronicle, owner: number, cutoff: number, request: JournalRequest) {
  // The session supplies the owner and cutoff. The reader supplies a page cursor and a filter.
  const found = queryChronicle(history, { view: 'resident', resident: owner, until: cutoff,
    kind: request.kind === 'all' || request.kind === 'agreements' || request.kind === 'family' || request.kind === 'life' ? undefined : request.kind,
    kindPrefix: request.kind === 'agreements' ? 'agreement-' : request.kind === 'family' ? 'family-' : request.kind === 'life' ? 'life-' : undefined,
    before: request.cutoff === cutoff ? request.before : undefined, limit: journalPageSize + 1 });
  const rows = found.slice(0, journalPageSize).map(({ id, event, placeId }) => {
    const knownPlace = placeId ? place(placeId) : undefined;
    return { ...describe(event, id), location: knownPlace ? {
      district: knownPlace.district, label: knownPlace.label, venue: knownPlace.venue,
      plate: roomFor.get(knownPlace.id) ?? (knownPlace.district === 'campus' ? campus : riverside),
      room: roomFor.has(knownPlace.id),
    } : undefined };
  });
  return { rows, next: found.length > journalPageSize ? rows.at(-1)?.id : undefined };
}

function eventRows(world: Town, history: Chronicle, owner: number | undefined, limit: number, followed?: number) {
  const view = owner === undefined ? 'observer' : 'resident';
  return queryChronicle(history, { view, resident: owner, person: followed, limit, until: world.tick })
    .map(row => describe(row.event, row.id));
}

export function project(world: Town, previous: Town | undefined, history: Chronicle, state: ViewState,
  request?: JournalRequest, relationship?: RelationshipRequest) {
  const { district, selected, screen, following, institution } = state;
  const person = world.people[selected];
  const profile = profileFor(world.model, selected);
  const geography = world.geography;
  const location = geography ? townFollowScene(geography, selected) : undefined;
  const clock = calendarAt(world.tick);
  const art = (id: number) => actorArt(id, world.model, world.config.castArtVersion);
  const stages = screen === 'town' ? visibleStages(world, district, institution) : new Map<number, Staging>();
  const prior = previous && screen === 'town' ? visibleStages(previous, district, institution) : undefined;
  const actors = Array.from(stages, ([id, stage]) => {
    const start = prior?.get(id);
    const points: readonly Point[] = institution ? (previous && !start ? [[1040, 890], stage.point] : []) :
      start ? paintedRoute(district, start.point, stage.point, id === 6) : [];
    const frames = riversideKeyframes(points);
    const distance = points.slice(1).reduce((sum, point, i) => sum + length(points[i], point), 0);
    const motion = frames.length > 1 ? {
      frames, turns: riversideFacings(frames, start?.facing ?? stage.facing),
      duration: Math.min((state.playing ? 2150 : 3100) / state.speed, Math.max(280, distance * 3.7)),
    } : undefined;
    return { id, name: world.people[id].name, art: art(id), ...stage, motion };
  });
  const pose = geography ? seatFor(geography, selected)?.task : undefined;
  const journal = screen === 'journal';
  const own = journal || screen === 'perspective';
  const plan = world.plans?.[selected];
  const protectedContext = plan && (location?.kind === 'private' || geography && privateInstitutionTravel(geography, selected));
  const privateReflection = person.activity === planActivities.spiritual || person.activity === planActivities.secular;
  const ownRoom = geography && screen === 'perspective' ? townOwnInstitution(geography, selected) : undefined;
  const career = world.life?.careers.find(row => row.id === selected);
  const elder = world.life?.elder.host === selected ? world.life.elder : undefined;
  const life = screen === 'perspective' && (career || elder) ? {
    title: career ? 'Work, study and travel' : 'Family life record',
    portrait: elder ? merrow : undefined,
    lines: career ? [
      career.relocated === undefined ? 'Original residence · ' + (career.id % 2 ? 'Hill Campus' : 'Riverside') : 'Resident of Willow Bay',
      career.retired !== undefined ? 'Retired · independent activities available' :
        ({ outbound: 'Regional journey', learning: 'Workshop training', employed: 'Employment', visit: 'Visiting Willow Bay', return: 'Returning to Riverside', local: 'Local activities' })[career.stage],
      career.skills.length ? 'Portable skills · ' + career.skills.join(' and ') : 'Portable skills · none recorded',
      career.scope ? 'Shared lesson scope open' : 'Shared lesson scope closed',
      career.rides + ' train journeys · ' + career.paidShifts + ' paid shifts · ' + career.localProjects + ' independent projects',
    ] : [
      elder!.name + ' · Age ' + elder!.age,
      elder!.died === undefined ? elder!.retired === undefined ? 'Independent support arrangement' : 'Retired · supported living' : 'Archived · ' + calendarClock(elder!.died),
      elder!.visits + ' consented visits · ' + elder!.serviceSlots + ' support windows · ' + elder!.unmet + ' unmet visits',
    ],
  } : undefined;
  const perspective = screen === 'perspective' ? {
    life,
    pilot: characterPilot(world, history, selected),
    family: world.families ? (() => {
      const household = world.families.households.find(row => row.residents.includes(selected));
      const pending = world.families.pending?.adult === selected ? world.families.pending : undefined;
      const child = world.families.children.find(row => row.guardians.includes(selected));
      const grown = child && world.life?.descendants[child.id];
      const ownPosition = geography!.positions[selected];
      const at = ownPosition.at;
      const home = household?.home;
      const shareScene = child && !grown && child.at === at && child.coverage === 'covered' &&
        (home === at || child.caregiver === selected);
      const scene = shareScene && at ? { title: place(at).label, plate: roomFor.get(at) ?? (home === at ? familyHome : undefined) } :
        at && at === home ? { title: place(at).label, plate: familyHome } : undefined;
      return {
        members: household?.residents.map(id => world.people[id].name) ?? [person.name],
        dwelling: household ? place(household.home).label : 'Individual home', funds: household?.funds,
        pending: pending ? (pending.mode === 'birth' ? 'Birth planned' : 'Adoption planned') + ' · ' + calendarClock(pending.due) : undefined,
        child: child ? {
          name: child.name, age: childAge(child, world.tick), portrait: grown ? grownArt[child.id] : childArt[child.id],
          transition: world.life && child.id === 'sol' ? {
            earlier: grown ? childArt[child.id] : undefined,
            label: grown ? 'Adulthood began · ' + calendarClock(grown.reachedAdulthood) : 'Childhood portrait',
          } : undefined,
          parents: child.parents.map(id => world.people[id].name),
          coverage: grown ? 'Adult · ' + grown.role + ' · child care ended' : child.coverage === 'covered' ? 'Care covered' : 'Care unmet this slot',
          caregiver: child.coverage === 'covered' && child.caregiver !== undefined ? world.people[child.caregiver].name : undefined,
          learning: child.learning, play: child.play, visits: child.visits,
        } : undefined,
        scene,
      };
    })() : undefined,
    aspiration: plan ? ownGoals[plan.aspiration] : profile?.goal ?? '',
    pronouns: profile?.pronouns ?? '',
    room: ownRoom ? { plate: roomPictures[ownRoom.id], atlas: art(selected).atlas } : undefined,
    goals: plan ? { progress: plan.progress, energy: person.energy, money: person.money,
      scope: plan.welcomesRomance ? 'Open to a mutual invitation' : 'Prefers an independent path',
      booking: plan.bookedFor === undefined ? undefined : calendarClock(plan.bookedFor) } : undefined,
    memories: plan && world.config.observation !== 'perfect' ? Object.entries(plan.evidence)
      .map(([id, belief]) => ({ id: Number(id), row: belief.reports.at(-1)!, belief }))
      .filter(({ row }) => row !== undefined).sort((a, b) => b.row.tick - a.row.tick || a.id - b.id).slice(0, 4)
      .map(({id, row, belief}) => {
        const reading=estimate(belief,row.cue,world.tick,world.config.evidenceRetention??16);
        return { name: world.people[id].name, portrait: art(id).portrait, date: calendarClock(row.tick),
          impression: cueText(row), context: (reading?.contradicted ? 'Mixed evidence' : 'One-sided evidence') +
            ' · ' + (world.tick - row.tick > 16 ? 'Older report' : row.source === 'online' ? 'Online' : 'In person') };
      }) : Object.entries(person.observations).sort((a, b) => b[1].seen - a[1].seen || Number(a[0]) - Number(b[0]))
      .slice(0, 4).map(([id, observation]) => ({
        name: world.people[Number(id)].name, portrait: art(Number(id)).portrait, date: calendarClock(observation.seen),
        impression: undefined, context: undefined,
      })),
  } : undefined;
  const trace = world.life ? courseTrace(world.life, selected) : undefined;
  const researcher = screen === 'research' && state.trace && plan ? {
    goal: ownGoals[plan.aspiration], activity: person.activity,
    budget: `Energy ${person.energy} / 10 · funds ${person.money} / 16 · ${plan.progress} goal sessions`,
    choices: trace ? [
      'Remembered proposal · ' + (trace.proposed ?? 'none'),
      'Current shared action · ' + (trace.result ?? 'unavailable'),
      trace.independent ? 'Editing and layout remain available for independent work.' : 'Independent editing and layout not yet recorded.',
    ] : queryChronicle(history, { view: 'researcher', person: selected, until: world.tick, limit: 10,
      kindPrefix: world.agreements ? 'agreement-' : undefined })
      .filter(({ event }) => event.private).slice(0, 3).map(({ event }) => `Day ${calendarAt(event.tick).dayIndex + 1} · ${event.text}`),
    // Ground truth is exposed only in this explicitly selected synthetic research view.
    truth: `Communication ${person.quality.communication} · reliability ${person.quality.reliability} · preference code ${person.value}`,
  } : undefined;
  const roster = screen === 'residents' ? world.people.map(p => ({ id: p.id, name: p.name, age: p.age,
    role: profileFor(world.model, p.id)?.occupation ?? '', portrait: art(p.id).portrait })) : [];
  const recent = screen === 'town' ? queryChronicle(history, { view: 'observer', person: selected, limit: 3, until: world.tick }) : [];
  const ceremony = world.agreements && screen === 'town' && institution === 'civic' &&
    queryChronicle(history, { view: 'observer', kind: 'agreement-ceremony', person: selected,
      from: world.tick, until: world.tick, limit: 1 }).length > 0;
  const shared = recent.find(row => row.event.people.some(id => id !== selected));
  const contact = shared?.event.people.find(id => id !== selected);
  const ribbon = [];
  if (screen === 'town') {
    for (let day = clock.dayIndex; day >= Math.max(0, clock.dayIndex - 11); day--) {
      const from = day * SLOTS_PER_DAY + 1;
      const until = Math.min(world.tick, from + SLOTS_PER_DAY - 1);
      const batch = queryChronicle(history, { view: 'observer', from, until, person: following ? selected : undefined, limit: 20 });
      const choice = batch.find(row => row.event.people.length > 1) ?? batch[0];
      if (choice) ribbon.push(describe(choice.event, choice.id));
    }
  }
  return {
    ...state, model: world.model, generations: Boolean(world.life), families: Boolean(world.families), commitments: Boolean(world.agreements), advanced: Boolean(world.plans), researcher, tick: world.tick, population: world.people.length, connected: Boolean(geography),
    date: calendarClock(world.tick), day: clock.dayIndex + 1, weekday: clock.weekdayName.slice(0, 3),
    light: daylightAt(world.tick),
    plate: institution ? roomPictures[institution] : district === 'campus' ? campus : riverside,
    placeTitle: institution === 'train' ? 'Regional Train' : institution ? publicRooms[institution].label : undefined,
    actors, roster, seed: world.config.seed,
    journal: journal && request ? journalPage(history, selected, world.tick, request) : undefined,
    relationships: screen === 'relationships' ? relationshipPage(world, history, selected,
      relationship ?? { scope: 'public', cutoff: world.tick }, id => art(id).portrait) : undefined,
    perspective,
    recent: recent.map(row => describe(row.event, row.id)), ribbon,
    shared: shared && contact !== undefined ? {
      contact: world.people[contact].name, portrait: art(contact).portrait,
      records: queryChronicle(history, { view: 'observer', person: selected, counterpart: contact, limit: 3, until: world.tick })
        .map(row => describe(row.event, row.id)),
    } : undefined,
    resident: {
      name: person.name, age: person.age, role: profile?.occupation ?? '',
      art: art(selected), pose,
      pin: (own || screen === 'town' && stages.has(selected)) && wearsPilotPin(world, selected),
      activity: ceremony ? 'Public ceremony · participants chose to share the milestone' : !own && protectedContext ? 'Spending personal time' : !own && privateReflection ? 'Spending time at the commons' : displayedActivity(person, own),
      location: geography ? publicLocation(geography, selected, own) : venues[person.venue],
    },
    followContext: !own && following && location && location.kind !== 'scene' ? {
      travel: 'In transit · waiting for public arrival',
      private: 'Private context',
      online: 'Online App',
      'off-map': 'Off map',
      unavailable: 'Location unavailable',
    }[location.kind] : '',
    rows: journal && !request ? eventRows(world, history, selected, 80) :
      screen === 'town' || screen === 'events' ?
        eventRows(world, history, undefined, screen === 'town' ? 12 : 80, following ? selected : undefined) : [],
  };
}

export type View = ReturnType<typeof project>;
