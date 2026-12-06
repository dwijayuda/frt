import { random } from './dyad.ts';

export type SandboxAction = 'share' | 'reflect' | 'wait' | 'refuse' | 'exit';
export type Rule = 'open' | 'quiet' | 'avoid';
export type SandboxConfig = Readonly<{version: 1; count: number; seed: number; reliability: number}>;
export type Actor = Readonly<{id: number; active: boolean; prefersPair: boolean; rule: Rule}>;
export type SandboxCommand =
  | Readonly<{kind: 'resize'; change: -1 | 1}>
  | Readonly<{kind: 'rule'; id: number; rule: Rule}>
  | Readonly<{kind: 'turn'; id: number; action: SandboxAction}>;
export type Message = Readonly<{sender: number; receiver: number; content: boolean}>;
export type Network = Readonly<{actors: readonly Actor[]; messages: readonly Message[]; log: readonly string[]}>;

export const sandboxDefault: SandboxConfig = {version: 1, count: 4, seed: 42, reliability: 8};
export const actorName = (id: number) => ['Mira', 'Jules', 'Noor', 'Sasha', 'Inez', 'Remy'][id % 6];
export const activeRules: readonly Rule[] = ['open','quiet','avoid'];

export function preferredAction(rule: Rule): SandboxAction {
  switch (rule) {
    case 'open': return 'share';
    case 'quiet': return 'wait';
    case 'avoid': return 'refuse';
  }
}

function actor(id: number, seed: number): Actor {
  return { id, active: true, prefersPair: random((seed + id) >>> 0)() > 0.5, rule: id % 3 ? 'open' : 'quiet'};
}

export function sandboxReplay(c: SandboxConfig, commands: readonly SandboxCommand[]): Network {
  if (c.version !== 1 || !Number.isInteger(c.count) || c.count < 2 || c.count > 6 ||
      !Number.isInteger(c.seed) || c.seed < 0 || c.seed > 0xffffffff ||
      !Number.isInteger(c.reliability) || c.reliability < 0 || c.reliability > 10 ||
      commands.length > 200) throw new Error('Use two to six agents, a whole seed, and reliability from 0 to 10.');
  const initial: Network = {actors: Array.from({length:c.count},(_,i)=>actor(i,c.seed)), messages:[], log:[]};
  return commands.reduce<Network>((state, command, index) => {
    if (command.kind === 'resize') {
      if (command.change > 0 && state.actors.length < 6) {
        const added = actor(state.actors.length,c.seed);
        return {...state, actors:[...state.actors,added], log:[...state.log,`${actorName(added.id)} entered.`]};
      }
      if (command.change < 0 && state.actors.length > 2) {
        const removed = state.actors.length - 1;
        return {...state, actors:state.actors.slice(0,-1),
          messages:state.messages.filter(m => m.receiver !== removed && m.sender !== removed),
          log:[...state.log,`${actorName(removed)} was removed.`]};
      }
      return state;
    }
    const active = state.actors[command.id];
    if (!active) return state;
    if (command.kind === 'rule') return {...state, actors:state.actors.map(x => x.id === active.id ? {...x,rule:command.rule} : x),
      log:[...state.log,`${actorName(active.id)} switched to ${command.rule}.`]};
    if (!active.active) return state;
    const title = actorName(active.id);
    const set = (patch: Partial<Actor>, line: string): Network => ({...state,
      actors:state.actors.map(p => p.id === active.id ? {...p,...patch} : p), log:[...state.log,line]});
    if (command.action === 'reflect') return set({prefersPair:!active.prefersPair},`${title} reconsidered their activity ranking.`);
    if (command.action === 'exit') return set({active:false},`${title} left the network.`);
    if (command.action === 'wait' || command.action === 'refuse') return {...state,log:[...state.log,
      command.action === 'wait' ? `${title} waited.` : `${title} declined to interact.`]};
    const receiver = state.actors.find(x => x.active && x.id !== active.id && x.id > active.id) ??
      state.actors.find(x => x.active && x.id !== active.id);
    if (!receiver) return {...state,log:[...state.log,`${title} has no available recipient.`]};
    if (receiver.rule === 'avoid') return {...state,log:[...state.log,`${actorName(receiver.id)} declined ${title}’s invitation.`]};
    const correct = random((c.seed + index * 17) >>> 0)() * 10 < c.reliability;
    const content = correct ? active.prefersPair : !active.prefersPair;
    return {...state,messages:[...state.messages,{sender:active.id,receiver:receiver.id,content}],
      log:[...state.log,`${title} sent ${actorName(receiver.id)} a private activity signal.`]};
  },initial);
}
