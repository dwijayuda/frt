import { queryChronicle } from '../../src/town-chronicle.ts';
import type { Chronicle } from '../../src/town-chronicle.ts';
import { calendarClock } from '../../src/town-lighting.ts';
import { GENERATIONS_MODEL } from '../../src/town-model-registry.ts';
import type { Town } from '../../src/town.ts';

// The Generations v1 illustration schedule is authored for seed 73. Its
// portraits and reactions never enter the simulation or the save record.
const rina = 0;
const pinStart = 13;
const pinEnd = 19;
const readings = new Map([
  [16, { tick: 13, text: 'I like the teal pin on Rina.' }],
  [6, { tick: 17, text: 'I prefer Rina’s usual look.' }],
]);

const applies = (world: Town) => world.model === GENERATIONS_MODEL && world.config.seed === 73;

export function wearsPilotPin(world: Town, resident: number) {
  return applies(world) && resident === rina && world.tick >= pinStart && world.tick <= pinEnd;
}

/** A resident notebook can illustrate recorded work and addressed encounters. */
export function characterPilot(world: Town, history: Chronicle, owner: number) {
  if (!applies(world)) return undefined;
  if (owner === rina) {
    const milestones = queryChronicle(history, {
      view: 'resident', resident: owner, person: owner,
      from: 1, until: Math.min(world.tick, pinEnd), kindPrefix: 'life-',
    });
    const finished = milestones.find(row => row.event.kind === 'life-independent-project');
    const lesson = milestones.find(row => row.event.kind === 'life-shared-practice');
    if (finished) return {
      art: 'print' as const, title: 'Independent print',
      caption: 'Finished after the shared lesson closed.',
      date: calendarClock(finished.event.tick),
    };
    if (lesson) return {
      art: 'proof' as const, title: 'Supervised practice',
      caption: 'Workshop proof with layout guides.',
      date: calendarClock(lesson.event.tick),
    };
    return undefined;
  }
  const reading = readings.get(owner);
  if (!reading || world.tick < reading.tick) return undefined;
  const encounter = queryChronicle(history, {
    view: 'resident', resident: owner, person: owner, counterpart: rina,
    from: reading.tick, until: reading.tick, kind: 'evidence',
  }).find(row => row.event.people[0] === owner && row.event.people[1] === rina && row.placeId === 'riverside:1');
  if (encounter) return {
    art: 'pin' as const, title: 'Impression of Rina',
    caption: reading.text, date: calendarClock(encounter.event.tick),
  };
}
