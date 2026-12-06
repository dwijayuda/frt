import { available, initial, project, transition } from './models.ts';
import { defaultConfig } from './domain.ts';
import type { Action, Config, Frame, SceneId } from './domain.ts';

export const VERSION = 1;
export const FRAME_LIMIT = 120;
const BRANCH_LIMIT = 12;

export interface Branch {
  id: number;
  frames: Frame[];
}

export interface Session {
  config: Config;
  branches: Branch[];
  active: number;
  cursor: number;
}

const scenes: SceneId[] = ['signal', 'knowledge', 'communication', 'order',
  'provenance', 'priorities', 'circle'];

export function validateConfig(input: unknown): Config {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw Error('Missing scenario configuration');
  const v = input as Record<string, unknown>;
  if (Object.keys(v).length !== 5 ||
      typeof v.scene !== 'string' || !scenes.includes(v.scene as SceneId) ||
      typeof v.seed !== 'number' || !Number.isSafeInteger(v.seed) || v.seed < 0 || v.seed > 4294967295 ||
      (v.calibration !== 50 && v.calibration !== 60 && v.calibration !== 75 && v.calibration !== 100) ||
      (v.population !== 2 && v.population !== 3 && v.population !== 5) ||
      (v.policy !== 'steady' && v.policy !== 'explore' && v.policy !== 'reciprocal')) {
    throw Error('Scenario configuration is outside the supported range');
  }
  return {scene: v.scene as SceneId, seed: v.seed, calibration: v.calibration,
    population: v.population, policy: v.policy};
}

export function start(config = defaultConfig): Session {
  config = validateConfig(config);
  const state = initial(config);
  const count = ['signal', 'order', 'communication', 'priorities'].includes(state.kind) ? 2 : 1;
  const empty = Array.from({length: count}, () => []);
  return {config, branches: [{id: 1, frames: [{tick: 0, random: config.seed || 0x9e3779b9,
    state, events: empty, logs: empty}]}], active: 1, cursor: 0};
}

export const branch = (s: Session) => s.branches.find(b => b.id === s.active)!;
export const current = (s: Session) => branch(s).frames[s.cursor];
export const actions = (s: Session) => branch(s).frames.slice(1, s.cursor + 1).map(f => f.action!);

function generator(seed: number) {
  let state = seed;
  return {
    draw(max: number) {
      if (!Number.isInteger(max) || max < 1 || max > 1000) throw Error('Invalid sampling range');
      const limit = Math.floor(0xffffffff / max) * max;
      let value: number;
      do {
        state ^= state << 13;
        state ^= state >>> 17;
        state ^= state << 5;
        state >>>= 0;
        value = state - 1;
      } while (value >= limit);
      return value % max;
    },
    state: () => state,
  };
}

export function position(s: Session, tick: number): Session {
  if (!Number.isSafeInteger(tick)) return s;
  return {...s, cursor: Math.max(0, Math.min(tick, branch(s).frames.length - 1))};
}

export function switchBranch(s: Session, id: number): Session {
  const next = s.branches.find(b => b.id === id);
  return next ? {...s, active: id, cursor: next.frames.length - 1} : s;
}

export function fork(s: Session): Session {
  if (s.branches.length >= BRANCH_LIMIT) throw Error('Branch limit reached. Reset this local experiment to start over.');
  const id = s.branches.at(-1)!.id + 1;
  return {...s, active: id, branches: [...s.branches, {id, frames: branch(s).frames.slice(0, s.cursor + 1)}]};
}

export function step(s: Session, action: Action): Session {
  if (s.cursor >= FRAME_LIMIT) throw Error('Timeline limit reached. Start a fresh experiment to record more turns.');
  const base = s.cursor < branch(s).frames.length - 1 ? fork(s) : s;
  const frame = current(base);
  const source = generator(frame.random);
  const [state, events] = transition(frame.state, action, base.config, source.draw);
  const next: Frame = {
    tick: frame.tick + 1, random: source.state(), action, state, events,
    logs: frame.logs.map((log, i) => [...log, ...events[i]]),
  };
  return {...base, cursor: next.tick, branches: base.branches.map(b =>
    b.id === base.active ? {...b, frames: [...b.frames, next]} : b)};
}

export function suggested(frame: Frame): Action | undefined {
  const legal = available(frame.state);
  if (frame.state.kind === 'signal') return frame.tick === 0 ? 'one' : 'anchor';
  if (frame.state.kind === 'circle') return legal.includes('tick') ? 'tick' : undefined;
  if (frame.state.kind === 'order') return frame.tick % 2 === 0 ? 'one' : 'zero';
  if (frame.state.kind === 'provenance') return frame.tick % 2 === 0 ? 'mirror' : 'independent';
  if (frame.state.kind === 'priorities') return frame.tick % 2 === 0 ? 'shift' : 'guarantee';
  return legal[0];
}

export function replay(config: Config, inputs: Action[]): Session {
  if (!Array.isArray(inputs) || inputs.length > FRAME_LIMIT) throw Error('An experiment supports at most 120 recorded steps');
  return inputs.reduce(step, start(config));
}

export function divergence(s: Session): number | undefined {
  return branch(s).frames.slice(0, s.cursor + 1).find(frame =>
    frame.events.length === 2 && JSON.stringify(frame.events[0]) !== JSON.stringify(frame.events[1]))?.tick;
}

export function exportRecord(s: Session, visibility: 'researcher' | 'observer'): string {
  if (visibility === 'observer') {
    return JSON.stringify({version: VERSION, scope: visibility, scenario: s.config.scene,
      turns: branch(s).frames.slice(1, s.cursor + 1).map(frame =>
        ({tick: frame.tick, cards: project(frame, 'observer')}))}, null, 2);
  }
  return JSON.stringify({version: VERSION, scope: visibility, config: s.config, actions: actions(s)}, null, 2);
}

export function importExperiment(content: string): Session {
  if (content.length > 65536) throw Error('Experiment files are limited to 64 KiB');
  let record: Record<string, unknown>;
  try { record = JSON.parse(content); } catch { throw Error('The experiment must be a valid JSON document'); }
  if (!record || typeof record !== 'object' || Array.isArray(record) || Object.keys(record).length !== 4 ||
      record.version !== VERSION || record.scope !== 'researcher' || !Array.isArray(record.actions) ||
      !record.actions.every(action => typeof action === 'string')) {
    throw Error('Use a compatible researcher experiment export to replay this timeline');
  }
  return replay(validateConfig(record.config), record.actions as Action[]);
}

export function latentDivergence(s: Session): number | undefined {
  return branch(s).frames.slice(0, s.cursor + 1).find(frame =>
    frame.state.kind === 'signal' && frame.state.truth[0] !== frame.state.truth[1])?.tick;
}
