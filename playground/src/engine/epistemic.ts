export type Agent = 0 | 1;
export type Feelings = readonly [boolean, boolean];
export type Evidence = 'private' | 'disclosed' | 'forgotten';
export type Frame = Readonly<{
  worlds: readonly Feelings[];
  admissible: readonly number[];
  record: (agent: Agent, world: number) => string;
}>;

export const fourWorlds: readonly Feelings[] = [[true, true], [true, false], [false, true], [false, false]];
export const mutual = (world: Feelings) => world[0] && world[1];

export function attractionFrame(evidence: Evidence = 'private'): Frame {
  return {
    worlds: fourWorlds, admissible: [0, 1, 2, 3],
    record(agent, world) {
      const feelings = fourWorlds[world];
      if (evidence === 'disclosed') return feelings.join('/');
      if (evidence === 'forgotten') return 'no record';
      return String(feelings[agent]);
    },
  };
}

export const identicalFrame: Frame = {
  worlds: [[true, false], [false, false]], admissible: [0, 1], record: () => 'one message',
};

export const nestedFrame: Frame = {
  worlds: [[true, true], [true, true], [false, false]], admissible: [0, 1, 2],
  record: (agent, world) => String(agent === 0 ? world === 2 : world === 0),
};

export function cell(frame: Frame, agent: Agent, world: number): number[] {
  return frame.admissible.filter(candidate => frame.record(agent, candidate) === frame.record(agent, world));
}

export function knows(frame: Frame, agent: Agent, world: number, fact: (world: number) => boolean) {
  return cell(frame, agent, world).every(fact);
}

export function everyone(frame: Frame, world: number, fact: (world: number) => boolean) {
  return ([0, 1] as const).every(agent => knows(frame, agent, world, fact));
}

export function hasDecoder(frame: Frame, agent: Agent, target: (world: number) => boolean) {
  return frame.admissible.every(world => cell(frame, agent, world).every(other => target(world) === target(other)));
}

export function beliefExample(actual: number) {
  return { alternatives: [0], believed: true, trueAtActual: actual === 0 };
}
