import { advanceCircle, createCircle, leave } from './circle.ts';
import { agents } from './domain.ts';
import type { Action, AgentId, Bit, Card, Config, Event, Frame, Model, Pair, Perspective } from './domain.ts';

export function initial(config: Config): Model {
  switch (config.scene) {
    case 'signal': return {kind: 'signal', truth: [0, 0]};
    case 'knowledge': return {kind: 'knowledge', truth: [1, 1], shared: [false, false]};
    case 'communication': return {kind: 'communication', shift: false, moment: false, lastReply: false, scope: true};
    case 'order': return {kind: 'order', evidence: [1n, 1n], evaluator: [1n, 0n], trace: []};
    case 'provenance': return {kind: 'provenance', copies: []};
    case 'priorities': return {kind: 'priorities', shift: false, guaranteed: false};
    case 'circle': return createCircle(config);
  }
}

export function signalTransition(truth: Pair<Bit>, action: 'one' | 'zero' | 'anchor',
  roll: number, calibration: Config['calibration']): {truth: Pair<Bit>; reports: Pair<Bit>} {
  const ordinary: Bit = action === 'one' ? 1 : 0;
  const accuracy = action === 'anchor' ? calibration : 75;
  const sensor = (bit: Bit): Bit => roll < (bit === 1 ? accuracy : 100 - accuracy) ? 1 : 0;
  return action === 'anchor' ? {truth, reports: [sensor(truth[0]), sensor(truth[1])]} :
    {truth: [truth[0], ordinary], reports: [sensor(ordinary), sensor(ordinary)]};
}

function inputMessage(bit: Bit): Event {
  return {from: 'mira', to: 'sol', kind: 'signal', bit, text: 'Mira sends input ' + bit + '.'};
}
function reportMessage(bit: Bit, anchor: boolean): Event {
  return {from: 'sol', to: 'mira', kind: anchor ? 'anchor' : 'reply',
    bit, text: (anchor ? 'Calibrated reading' : 'Ordinary report') + ' · ' + bit};
}

export function available(state: Model): Action[] {
  switch (state.kind) {
    case 'signal': return ['one', 'zero', 'anchor'];
    case 'knowledge': return [
      ...(state.shared[0] ? [] : ['share-mira'] as const),
      ...(state.shared[1] ? [] : ['share-sol'] as const), 'pass'];
    case 'communication': return ['reply', 'disclose', 'boundary', 'withhold', ...(state.lastReply ? ['clarify'] as const : [])];
    case 'order': return ['one', 'zero'];
    case 'provenance': return ['mirror', 'independent', 'conflict'];
    case 'priorities': return ['shift', 'guarantee'];
    case 'circle': {
      const active = state.people.filter(person => person.active);
      return [...(active.length < 2 ? [] : ['tick'] as const),
        ...active.map(person => 'leave-' + person.id as Action)];
    }
  }
}

export function transition(state: Model, action: Action, config: Config,
  draw: (max: number) => number): [Model, Event[][]] {
  if (!available(state).includes(action)) throw new RangeError('Action is unavailable at this step');
  switch (state.kind) {
    case 'signal': {
      if (action !== 'one' && action !== 'zero' && action !== 'anchor') throw Error('Invalid signal action');
      const next = signalTransition(state.truth, action, draw(100), config.calibration);
      return [{kind: 'signal', truth: next.truth},
        next.reports.map(bit => action === 'anchor' ? [reportMessage(bit, true)] :
          [inputMessage(action === 'one' ? 1 : 0), reportMessage(bit, false)])];
    }
    case 'knowledge': {
      if (action === 'pass') return [state, [[{from: 'mira', kind: 'decline', text: 'No disclosure. The information stays private.'}]]];
      const mira = action === 'share-mira';
      return [{...state, shared: mira ? [true, state.shared[1]] : [state.shared[0], true]},
        [[{from: mira ? 'mira' : 'sol', to: mira ? 'sol' : 'mira', kind: 'share',
          bit: state.truth[mira ? 0 : 1], text: (mira ? 'Mira' : 'Sol') + ' independently shares their own bit.'}]]];
    }
    case 'communication': {
      if (action === 'boundary') {
        const event: Event = {from:'sol',kind: 'choice',
          text: state.scope ? 'Sol closes this disclosure scope.' : 'Sol opens this disclosure scope.'};
        return [{...state, scope: !state.scope}, [[event],[{...event}]]];
      }
      const reply = action !== 'withhold';
      const event: Event = action === 'disclose' && !state.scope ?
        {from:'sol',kind:'decline',text:'The scope is closed. Sol shares no detail.'} :
        action === 'disclose' ?
        {from: 'sol', to: 'mira', kind: 'share', text: 'Sol chooses to share the approved workshop detail.'} :
        action === 'clarify' ? {from: 'mira', to: 'sol', kind: 'link', text: 'Mira asks a follow-up about the previous reply.'} :
          reply ? {from: 'sol', to: 'mira', kind: 'reply', text: 'A delayed reply appears in both records.'} :
            {from: 'sol', kind: 'decline', text: 'No reply or disclosure appears in the public record.'};
      return [{...state, shift: !state.shift, moment: !state.moment,
        lastReply: reply && (action !== 'disclose' || state.scope)},
        [[event], [{...event}]]];
    }
    case 'order': {
      const bit: Bit = action === 'one' ? 1 : 0;
      const [a,b] = state.evidence;
      const [c,d] = state.evaluator;
      const next = {kind: 'order' as const, evidence: [a*(bit ? 3n : 1n), b*(bit ? 1n : 3n)] as const,
        evaluator: [c+(bit ? c+d : 0n), d+(bit ? 0n : c+d)] as const, trace: [...state.trace, bit]};
      const event = inputMessage(bit);
      return [next, [[event], [{...event}]]];
    }
    case 'provenance': {
      const copies: Extract<Model, {kind: 'provenance'}>['copies'] = [
        {origin: 0, bit: 1}, {origin: action === 'independent' ? 1 : 0, bit: action === 'conflict' ? 0 : 1}];
      return [{kind: 'provenance', copies}, [[
        {from: 'mira', to: 'sol', kind: 'signal', bit: 1, text: 'The first channel delivers a positive report.'},
        {from: 'ren', to: 'sol', kind: 'signal', bit: copies[1].bit,
          text: copies[1].bit ? 'The second channel delivers a positive report.' : 'The second channel delivers a negative report.'},
      ]]];
    }
    case 'priorities': {
      const shift = action === 'shift' ? !state.shift : state.shift;
      const guaranteed = action === 'guarantee' ? !state.guaranteed : state.guaranteed;
      const choice = (first: number): Event => ({from: 'sol', to: 'mira', kind: 'choice',
        text: 'Sol selects bundle ' + (first > 3 ? 'A' : 'B') + '.'});
      const increased = shift ? 2 : 1;
      return [{kind: 'priorities', shift, guaranteed},
        [[choice(2 * increased)], [choice(2 * (guaranteed ? 1 : increased))]]];
    }
    case 'circle': {
      const result = action === 'tick' ? advanceCircle(state, config.policy, draw) :
        leave(state, action.slice('leave-'.length) as AgentId);
      return [result[0], [result[1]]];
    }
  }
}

const bitText = (value: Bit) => 'Bit ' + value;
const fraction = (mass: Pair<bigint>) => String(mass[0]) + '/' + String(mass[0] + mass[1]);

export function project(frame: Frame, perspective: Perspective): Card[] {
  const state = frame.state;
  const reveal = perspective === 'researcher';
  const panel = (title: string, i: number, left: string, right: string, description: string,
    people: AgentId[] = ['mira', 'sol']): Card => ({
    title, people, events: frame.events[i] ?? [], left, right, description,
  });
  switch (state.kind) {
    case 'signal': return state.truth.map((value, i) => panel(i ? 'World B' : 'World A', i,
      reveal ? (i ? 'Changes to input' : 'Fixed task state') : 'Signal station',
      reveal || perspective === 'sol' ? bitText(value) : 'Task bit hidden',
      frame.logs[i].length ? frame.logs[i].at(-1)!.text : 'Awaiting a signal'));
    case 'knowledge': return [panel('Shared room', 0,
      reveal || perspective === 'mira' || state.shared[0] ? bitText(state.truth[0]) : 'Private bit',
      reveal || perspective === 'sol' || state.shared[1] ? bitText(state.truth[1]) : 'Private bit',
      state.shared.every(Boolean) ? 'Both bits are in the public record' :
        state.shared.some(Boolean) ? 'Only one bit is public' : 'Neither bit is public')];
    case 'communication': return [0, 1].map(i => panel(i ? 'World B' : 'World A', i,
      'Transcript', !reveal ? 'Private state hidden' : i ?
        (state.moment ? 'Available, hesitant' : 'Busy, comfortable') :
        (state.shift ? 'Changing inclination: high' : 'Changing inclination: low'),
      frame.logs[i].at(-1)?.text ?? 'Awaiting a conversation turn'));
    case 'order': return [
      panel('Bayesian learner', 0, 'Fixed evaluator', 'Belief ' + fraction(state.evidence), 'Evidence is accumulated'),
      panel('Changing evaluator', 1, 'Copy or retain', 'Positive mass ' + fraction(state.evaluator), 'Recent input can change the state'),
    ];
    case 'provenance': {
      const bit = state.copies[1]?.bit === 0 ? 'Conflicting copies · abstain' :
        state.copies.length ? state.copies[0].origin === state.copies[1].origin ? 'One origin · 3/4' :
          'Independent origins · 9/10' : 'Awaiting reports';
      return [panel('Evidence desk', 0, 'Channel 1', 'Receiver', bit, ['mira', 'sol', 'ren'])];
    }
    case 'priorities': return [0, 1].map(i => panel(i ? 'World B' : 'World A', i,
      state.guaranteed ? 'Guaranteed delivery' : 'Ordinary menu',
      reveal ? i ? 'Delivery gain: ' + (state.shift && !state.guaranteed ? '2' : '1') :
        'Space weight: ' + (state.shift ? '2' : '1') : 'Mechanism hidden',
      frame.logs[i].at(-1)?.text ?? 'Awaiting a menu'));
    case 'circle': return [{
      ...panel('The workshop', 0, 'Rotating opportunities', 'Local participation',
        frame.logs[0].at(-1)?.text ?? 'Ready for the next offer', state.people.map(person => person.id)),
      inactive: state.people.filter(person => !person.active).map(person => person.id),
    }];
  }
}

export function inspect(state: Model, id: AgentId, view: Perspective): string[] {
  if (state.kind === 'circle') {
    const person = state.people.find(row => row.id === id);
    if (!person) return [];
    const info = [person.active ? 'Available for an offer' : 'Has withdrawn'];
    const count = Object.entries(state.meetings).filter(([key]) => key.split(':').includes(id))
      .reduce((total, [, times]) => total + times, 0);
    info.push(count + ' completed joint tasks in the public history');
    if (view === id || view === 'researcher') {
      info.push('Own task preference: ' + person.preference);
      for (const [peer, activity] of Object.entries(person.known)) {
        info.push('Last task with ' + agents[peer as AgentId].name + ': ' + activity);
      }
    }
    return info;
  }
  if (state.kind === 'knowledge') {
    const i = id === 'mira' ? 0 : 1;
    return [view === id || view === 'researcher' || state.shared[i] ?
      'Own stipulated interest: ' + state.truth[i] : 'Own bit is private',
    state.shared[1 - i] || view === 'researcher' ?
      'Other person’s bit: ' + state.truth[1 - i] : 'Other person’s bit has not been disclosed'];
  }
  if (state.kind === 'signal') {
    return id === 'sol' && (view === 'sol' || view === 'researcher') ?
      ['Local task bits: A = ' + state.truth[0] + ', B = ' + state.truth[1],
       'The ordinary reporting channel reads the input.'] :
      [id === 'mira' ? 'Sends inputs and observes the public reports.' : 'Sends task-channel reports.'];
  }
  return ['Participates in the current fictional task.', 'Inspect the public event history for recorded evidence.'];
}
