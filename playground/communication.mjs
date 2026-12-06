export const worlds = [
  [true, false, false, true],
  [false, true, true, false],
];

export function communicationEvidence(bits, {topic, parent, channel, sent, reply, share, inScope}) {
  const [attraction, friendliness, available, comfortable] = bits;
  if (!sent || !reply || !(attraction || friendliness)) return null;
  return {topic, parent, channel, delayed: !(available && comfortable), disclosed: share && inScope};
}

export function advanceCommunication(bits, mechanism) {
  const [a, f, v, c] = bits;
  if (mechanism === 0) return [(a || f) && !a, a || f, v, c];
  return [a, f, c, v];
}

export function traceCommunication(turns, mechanism, initial = worlds[mechanism]) {
  let state = initial;
  const events = turns.map(turn => {
    const event = communicationEvidence(state, turn);
    state = advanceCommunication(state, mechanism);
    return event;
  });
  return {events, state};
}

export function sameCommunicationEvidence(expected, actual) {
  if (expected === null || actual === null) return expected === actual;
  return expected.topic === actual.topic && expected.parent === actual.parent &&
    expected.channel === actual.channel && expected.delayed === actual.delayed &&
    expected.disclosed === actual.disclosed;
}

export function consistentCommunicationWorlds(turns, observed) {
  if (turns.length !== observed.length) return 0;
  let count = 0;
  for (let mask = 0; mask < 16; mask++) {
    const bits = [0, 1, 2, 3].map(i => Boolean(mask & (1 << i)));
    for (let mechanism = 0; mechanism < 2; mechanism++) {
      const {events} = traceCommunication(turns, mechanism, bits);
      if (events.every((event, i) => sameCommunicationEvidence(observed[i], event))) count++;
    }
  }
  return count;
}
