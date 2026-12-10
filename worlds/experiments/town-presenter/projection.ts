import riverside from '../../art/maps/production/riverside-circulation.webp?url';
import campus from '../../art/maps/production/hill-campus-circulation.webp?url';
import { actorArt } from '../../src/town-art.ts';
import { profileFor } from '../../src/town-cast.ts';
import { calendarClock, daylightAt } from '../../src/town-lighting.ts';
import { calendarAt, SLOTS_PER_DAY } from '../../src/town-calendar.ts';
import { place, publicLocation, seatFor } from '../../src/town-geography.ts';
import type { District } from '../../src/town-geography.ts';
import { townObserverScene } from '../../src/town-scene-registry.ts';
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

type Pose = 'idle' | 'study' | 'work' | 'greet' | 'listen';
type Staging = { point: Point; pose: Pose; facing: Facing };
type ViewState = Readonly<{
  selected: number; district: District; following: boolean; playing: boolean;
  speed: 1 | 2 | 4; screen: Screen; message: string; loading: boolean; present?: number;
  replay?: ReplayPanel;
}>;

function visibleStages(world: Town, district: District) {
  const geography = world.geography;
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
    kind: request.kind === 'all' ? undefined : request.kind,
    before: request.cutoff === cutoff ? request.before : undefined, limit: journalPageSize + 1 });
  const rows = found.slice(0, journalPageSize).map(({ id, event, placeId }) => {
    const knownPlace = placeId ? place(placeId) : undefined;
    return { ...describe(event, id), location: knownPlace ? {
      district: knownPlace.district, label: knownPlace.label, venue: knownPlace.venue,
      plate: knownPlace.district === 'campus' ? campus : riverside,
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
  const { district, selected, screen, following } = state;
  const person = world.people[selected];
  const profile = profileFor(world.model, selected);
  const geography = world.geography;
  const location = geography ? townObserverScene(geography, selected) : undefined;
  const clock = calendarAt(world.tick);
  const art = (id: number) => actorArt(id, world.model, world.config.castArtVersion);
  const stages = screen === 'town' ? visibleStages(world, district) : new Map<number, Staging>();
  const prior = previous && screen === 'town' ? visibleStages(previous, district) : undefined;
  const actors = Array.from(stages, ([id, stage]) => {
    const start = prior?.get(id);
    const points = start ? paintedRoute(district, start.point, stage.point, id === 6) : [];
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
  const roster = screen === 'residents' ? world.people.map(p => ({ id: p.id, name: p.name, age: p.age,
    role: profileFor(world.model, p.id)?.occupation ?? '', portrait: art(p.id).portrait })) : [];
  const recent = screen === 'town' ? queryChronicle(history, { view: 'observer', person: selected, limit: 3, until: world.tick }) : [];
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
    ...state, tick: world.tick, population: world.people.length, connected: Boolean(geography),
    date: calendarClock(world.tick), day: clock.dayIndex + 1, weekday: clock.weekdayName.slice(0, 3),
    light: daylightAt(world.tick),
    plate: district === 'campus' ? campus : riverside,
    actors, roster, seed: world.config.seed,
    journal: journal && request ? journalPage(history, selected, world.tick, request) : undefined,
    relationships: screen === 'relationships' ? relationshipPage(world, history, selected,
      relationship ?? { scope: 'public', cutoff: world.tick }, id => art(id).portrait) : undefined,
    perspective: screen === 'perspective' ? {
      aspiration: profile?.goal ?? '',
      pronouns: profile?.pronouns ?? '',
      memories: Object.entries(person.observations).sort((a, b) => b[1].seen - a[1].seen || Number(a[0]) - Number(b[0]))
        .slice(0, 4).map(([id, observation]) => ({
          name: world.people[Number(id)].name, portrait: art(Number(id)).portrait, date: calendarClock(observation.seen),
        })),
    } : undefined,
    recent: recent.map(row => describe(row.event, row.id)), ribbon,
    shared: shared && contact !== undefined ? {
      contact: world.people[contact].name, portrait: art(contact).portrait,
      records: queryChronicle(history, { view: 'observer', person: selected, counterpart: contact, limit: 3, until: world.tick })
        .map(row => describe(row.event, row.id)),
    } : undefined,
    resident: {
      name: person.name, age: person.age, role: profile?.occupation ?? '',
      art: art(selected), pose,
      activity: displayedActivity(person, own),
      location: geography ? publicLocation(geography, selected, own) : venues[person.venue],
    },
    followContext: following && location && location.kind !== 'scene' ? {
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
