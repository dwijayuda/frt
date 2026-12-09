import riverside from '../../art/maps/production/riverside-circulation.webp?url';
import legacy from '../../art/maps/production/riverside.webp?url';
import campus from '../../art/maps/production/hill-campus-circulation.webp?url';
import { actorArt } from '../../src/town-art.ts';
import { profileFor } from '../../src/town-cast.ts';
import { calendarClock, daylightAt } from '../../src/town-lighting.ts';
import { publicLocation, seatFor } from '../../src/town-geography.ts';
import type { District } from '../../src/town-geography.ts';
import { townObserverScene } from '../../src/town-scene-registry.ts';
import { queryChronicle } from '../../src/town-chronicle.ts';
import type { Chronicle } from '../../src/town-chronicle.ts';
import { displayedActivity } from '../../src/features/town/actors.ts';
import { riversideStaging, riversideTask, riversideWaiting } from '../../src/riverside-staging.ts';
import { campusStaging } from '../../src/campus-staging.ts';
import { paintedRoute } from '../../src/painted-walkways.ts';
import { isRiversideVenue, length, riversideFacings, riversideKeyframes, riversideRoute } from '../../src/riverside-paths.ts';
import type { Facing, Point } from '../../src/riverside-paths.ts';
import { CALENDAR_MODEL, townFeed, venues } from '../../src/town.ts';
import type { Event, Town } from '../../src/town.ts';
import { townDate } from '../../src/town-screens.ts';
import type { Screen } from './session.ts';

type Pose = 'idle' | 'study' | 'work' | 'greet' | 'listen';
type Staging = { point: Point; pose: Pose; facing: Facing };
type ViewState = Readonly<{
  selected: number; district: District; following: boolean; playing: boolean;
  speed: 1 | 2 | 4; screen: Screen; message: string; loading: boolean; present?: number;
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

const describe = (row: Event, calendar: boolean, id: string) => ({
  id, tick: row.tick, kind: row.kind, text: row.text,
  date: calendar ? calendarClock(row.tick) : townDate(row.tick),
});
export type RecordRow = ReturnType<typeof describe>;

function eventRows(world: Town, history: Chronicle | undefined, owner: number | undefined, limit: number, followed?: number) {
  const view = owner === undefined ? 'observer' : 'resident';
  if (history) {
    return queryChronicle(history, { view, resident: owner, person: followed, limit, until: world.tick })
      .map(row => describe(row.event, true, row.id));
  }
  return townFeed(world, view, owner ?? followed).slice(-limit).reverse()
    .map((row, index) => describe(row, false, `${row.tick}.${index}`));
}

export function project(world: Town, previous: Town | undefined, history: Chronicle | undefined, state: ViewState) {
  const { district, selected, screen, following } = state;
  const person = world.people[selected];
  const profile = profileFor(world.model, selected);
  const geography = world.geography;
  const location = geography ? townObserverScene(geography, selected) : undefined;
  const calendar = world.model === CALENDAR_MODEL;
  const art = (id: number) => actorArt(id, world.model, world.config.castArtVersion);
  const stages = screen === 'town' ? visibleStages(world, district) : new Map<number, Staging>();
  const prior = previous && screen === 'town' ? visibleStages(previous, district) : undefined;
  const actors = Array.from(stages, ([id, stage]) => {
    const start = prior?.get(id);
    const points = start && geography ? paintedRoute(district, start.point, stage.point, id === 6) :
      start && previous ? [start.point, ...riversideRoute(previous.people[id].venue, world.people[id].venue), stage.point] : [];
    const frames = riversideKeyframes(points);
    const distance = points.slice(1).reduce((sum, point, i) => sum + length(points[i], point), 0);
    const motion = frames.length > 1 ? {
      frames, turns: riversideFacings(frames, start?.facing ?? stage.facing),
      duration: Math.min((state.playing ? 2150 : 3100) / state.speed, Math.max(280, distance * 3.7)),
    } : undefined;
    return { id, name: world.people[id].name, art: art(id), ...stage, motion };
  });
  const pose = geography ? seatFor(geography, selected)?.task : riversideTask(person);
  const journal = screen === 'journal';
  const roster = screen === 'residents' ? world.people.map(p => ({ id: p.id, name: p.name, portrait: art(p.id).portrait })) : [];
  return {
    ...state, tick: world.tick, calendar, connected: Boolean(geography),
    date: calendar ? calendarClock(world.tick) : townDate(world.tick),
    light: calendar ? daylightAt(world.tick) : 'afternoon' as const,
    plate: district === 'campus' ? campus : geography ? riverside : legacy,
    actors, roster,
    resident: {
      name: person.name, role: profile?.occupation ?? '',
      art: art(selected), pose,
      activity: displayedActivity(person, journal),
      location: geography ? publicLocation(geography, selected, journal) : venues[person.venue],
    },
    followContext: following && location && location.kind !== 'scene' ? {
      travel: 'In transit · waiting for public arrival',
      private: 'Private context',
      online: 'Online App',
      'off-map': 'Off map',
      unavailable: 'Location unavailable',
    }[location.kind] : '',
    rows: journal ? eventRows(world, history, selected, 80) :
      screen === 'town' || screen === 'events' ?
        eventRows(world, history, undefined, screen === 'town' ? 12 : 80, following ? selected : undefined) : [],
  };
}

export type View = ReturnType<typeof project>;
