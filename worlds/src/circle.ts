import { agents } from './domain.ts';
import type { Activity, AgentId, Circle, Config, Event, Pair } from './domain.ts';

export function createCircle(config: Config): Circle {
  const ids: AgentId[] = ['mira', 'sol', 'ren', 'ika', 'jo'];
  return {
    kind: 'circle', cursor: 0, meetings: {},
    people: ids.slice(0, config.population).map((id, i) =>
      ({id, active: true, preference: i % 2 ? 'build' : 'map', known: {}})),
  };
}

function candidates(people: Circle['people']): Pair<AgentId>[] {
  return people.flatMap((left, i) => people.slice(i + 1).map(right =>
    [left.id, right.id] as const));
}

export function leave(state: Circle, who: AgentId): [Circle, Event[]] {
  if (!state.people.some(person => person.id === who && person.active)) return [state, []];
  return [{...state, offer: undefined, people: state.people.map(person =>
    person.id === who ? {...person, active: false} : person)},
    [{from: who, kind: 'leave', text: agents[who].name + ' leaves the workshop.'}]];
}

/** Public pair rotation supplies an offer. Endpoints decide independently.
 * Availability, preference, and the exploration rule are evaluated locally. */
export function advanceCircle(
  state: Circle, policy: Config['policy'], draw: (max: number) => number,
): [Circle, Event[]] {
  const active = state.people.filter(person => person.active);
  const pairs = candidates(active);
  if (!pairs.length) return [state, []];
  const pair = pairs[state.cursor % pairs.length];
  const from = active.find(person => person.id === pair[0])!;
  const to = active.find(person => person.id === pair[1])!;
  const activity: Activity = draw(2) === 0 ? 'map' : 'build';
  const decide = (preference: Activity) => {
    const available = draw(4) !== 0;
    const open = draw(4) === 0;
    return available && (preference === activity || (policy !== 'steady' && open));
  };
  const accepted: Pair<boolean> = [decide(from.preference), decide(to.preference)];
  const event: Event = {
    from: from.id, to: to.id, kind: accepted.every(Boolean) ? 'joint' : 'decline',
    text: accepted.every(Boolean)
      ? agents[from.id].name + ' and ' + agents[to.id].name + ' both accept the ' + activity + ' task.'
      : agents[from.id].name + ' ' + (accepted[0] ? 'accepts' : 'passes') + ' and ' +
        agents[to.id].name + ' ' + (accepted[1] ? 'accepts' : 'passes') + '. No joint task.',
  };
  const next = {...state, cursor: state.cursor + 1, offer: {from: from.id, to: to.id, activity, accepted}};
  if (!accepted.every(Boolean)) return [next, [event]];
  const key = from.id + ':' + to.id;
  const observe = (own: typeof from, partner: typeof from) => ({
    ...own,
    known: {...own.known, [partner.id]: activity},
    preference: policy === 'reciprocal' && draw(2) === 0 ? activity : own.preference,
  });
  return [{...next, meetings: {...state.meetings, [key]: (state.meetings[key] ?? 0) + 1},
    people: state.people.map(person => person.id === from.id ? observe(from, to) :
      person.id === to.id ? observe(to, from) : person)}, [event]];
}
