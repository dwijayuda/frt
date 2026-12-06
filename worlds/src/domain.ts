export type Bit = 0 | 1;
export type AgentId = 'mira' | 'sol' | 'ren' | 'ika' | 'jo';
export type SceneId = 'signal' | 'knowledge' | 'communication' | 'order' | 'provenance' | 'priorities' | 'circle';
export type Action = 'one' | 'zero' | 'anchor' | 'share-mira' | 'share-sol' | 'pass'
  | 'reply' | 'disclose' | 'boundary' | 'withhold' | 'clarify' | 'mirror' | 'independent' | 'conflict'
  | 'shift' | 'guarantee' | 'tick' | `leave-${AgentId}`;
export type Perspective = 'observer' | 'researcher' | AgentId;

export interface Config {
  scene: SceneId;
  seed: number;
  calibration: 50 | 60 | 75 | 100;
  population: 2 | 3 | 5;
  policy: 'steady' | 'explore' | 'reciprocal';
}

export const defaultConfig: Config = {
  scene: 'signal', seed: 73, calibration: 100, population: 5, policy: 'steady',
};

export const agents = {
  mira: {name: 'Mira', mark: 'M', tint: 'mint', symbol: 'circle'},
  sol: {name: 'Sol', mark: 'S', tint: 'peach', symbol: 'diamond'},
  ren: {name: 'Ren', mark: 'R', tint: 'blue', symbol: 'triangle'},
  ika: {name: 'Ika', mark: 'I', tint: 'lavender', symbol: 'square'},
  jo: {name: 'Jo', mark: 'J', tint: 'gold', symbol: 'cross'},
} as const;

export interface Event {
  from: AgentId;
  to?: AgentId;
  kind: 'signal' | 'anchor' | 'share' | 'decline' | 'reply' | 'link' | 'joint' | 'leave' | 'choice';
  text: string;
  bit?: Bit;
}

export type Pair<T> = readonly [T, T];
export type Activity = 'map' | 'build';

export interface CircleAgent {
  id: AgentId;
  active: boolean;
  preference: Activity;
  known: Record<string, Activity>;
}

export interface Circle {
  kind: 'circle';
  people: CircleAgent[];
  meetings: Record<string, number>;
  cursor: number;
  offer?: {from: AgentId; to: AgentId; activity: Activity; accepted: Pair<boolean>};
}

export type Model =
  | {kind: 'signal'; truth: Pair<Bit>}
  | {kind: 'knowledge'; truth: Pair<Bit>; shared: Pair<boolean>}
  | {kind: 'communication'; shift: boolean; moment: boolean; lastReply: boolean; scope: boolean}
  | {kind: 'order'; evidence: Pair<bigint>; evaluator: Pair<bigint>; trace: Bit[]}
  | {kind: 'provenance'; copies: {origin: 0 | 1; bit: Bit}[]}
  | {kind: 'priorities'; shift: boolean; guaranteed: boolean}
  | Circle;

export interface Frame {
  tick: number;
  random: number;
  state: Model;
  events: readonly (readonly Event[])[];
  logs: readonly (readonly Event[])[];
  action?: Action;
}

export interface Card {
  title: string;
  people: AgentId[];
  events: readonly Event[];
  left: string;
  right: string;
  description: string;
  inactive?: AgentId[];
}
