import assert from 'node:assert/strict';
import test from 'node:test';
import {controllers, replay, route} from '../scripts/agency-intervention.mjs';

const opportunities = Array.from({length: 8}, (_, bits) => ({
  requestPrint: Boolean(bits & 4),
  allowAudio: Boolean(bits & 2),
  allowPrint: Boolean(bits & 1),
}));

function* histories(length) {
  if (length === 0) {
    yield [];
    return;
  }
  for (const tail of histories(length - 1)) {
    for (const input of opportunities) yield [input, ...tail];
  }
}

// Count the successful releases so far. Audio releases flip the next
// convention, while print releases retain it. Rejected acts affect neither.
function oracle(inputs, start, rule) {
  const completed = [];
  const entries = inputs.map(input => {
    const flip = (start + completed.filter(act => act === 'A').length) % 2;
    const requested = input.requestPrint ? 'P' : 'A';
    const proposed = flip ? (requested === 'P' ? 'A' : 'P') : requested;
    const replacement = rule === 'force-audio' ? 'A' : rule === 'enforce-nominal' ? proposed : null;
    const candidate = replacement ?? proposed;
    const enabled = [];
    if (input.allowAudio) enabled.push('A');
    if (input.allowPrint) enabled.push('P');
    const performed = enabled.includes(candidate) ? candidate : null;
    if (performed !== null) completed.push(performed);
    return {proposed, replacement, performed};
  });
  return {entries, final: start + completed.flatMap(act => act === 'A' ? [act] : [act, act]).length};
}

test('agency histories agree with completed-release oracle', () => {
  let comparisons = 0;
  for (const start of [0, 1]) {
    for (const length of [0, 1, 2, 3]) {
      for (const inputs of histories(length)) {
        for (const [rule, control] of Object.entries(controllers)) {
          assert.deepEqual(replay(control, start, inputs), oracle(inputs, start, rule));
          comparisons++;
        }
      }
    }
  }
  assert.equal(comparisons, 4680);
});

test('rival proposals collapse at fixed opportunities while grants remain binding', () => {
  for (const start of [0, 1]) {
    for (const input of opportunities) {
      const open = replay(controllers.open, start, [input]).entries[0];
      for (const proposal of ['A', 'P']) {
        const entry = route(controllers.dormant, start, input, proposal);
        const enforced = route(controllers['enforce-nominal'], start, input, proposal);
        assert.equal(entry.performed, open.performed);
        assert.equal(entry.replacement, proposal === open.proposed ? null : open.proposed);
        assert.equal(enforced.performed, open.performed);
        assert.equal(enforced.replacement, open.proposed);
      }
    }
  }
});
