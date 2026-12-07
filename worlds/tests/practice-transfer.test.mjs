import assert from 'node:assert/strict';
import test from 'node:test';
import {transferCases} from '../scripts/practice-transfer.mjs';
import {practiceResponse} from '../src/practice-transfer.ts';

test('novel people can preserve a cue shortcut, while a revised request separates it', () => {
  const cases = Object.fromEntries(transferCases());
  assert.deepEqual(cases.rehearsal, ['print', 'print', 'print', 'print']);
  assert.deepEqual(cases.unfamiliar, [null, 'print', null, 'print']);
  assert.deepEqual(cases['revised-request'], [null, 'print', null, 'audio']);
  assert.deepEqual(cases['familiar-new-cue'], ['print', null, null, 'audio']);
});

test('permission is current and does not reroute an audio proposal to print', () => {
  const cases = Object.fromEntries(transferCases());
  assert.deepEqual(cases['scoped-withdrawal'], [null, 'print', null, null]);
  assert.deepEqual(cases['missing-clarification'], cases['revised-request']);
});

test('pooling contrary conventions causes negative transfer back to the old context', () => {
  const cases = Object.fromEntries(transferCases());
  assert.deepEqual(cases['conflicting-clarification'], ['print', 'print', null, 'print']);
  assert.deepEqual(cases['old-convention-after-pooling'], ['print', 'print', 'print', 'print']);
});

function oracle(rule, lessons, encounter) {
  const relevant = lesson => {
    if (lesson.confirmed === null) return false;
    if (rule === 'credit') return encounter.credited && lesson.encounter.credited;
    return lesson.encounter[rule] === encounter[rule];
  };
  return lessons.findLast(relevant)?.confirmed ?? null;
}

test('the response agrees with an independent backward scan on all small histories', () => {
  const initial = {recipient: 0, cue: 0, request: 0, credited: true};
  const contexts = [initial, {...initial, recipient: 1, request: 1, credited: false},
    {...initial, cue: 1, request: 1}];
  const labels = [null, 'audio', 'print'];
  const catalog = contexts.flatMap(encounter => labels.map(confirmed => ({encounter, confirmed})));
  let histories = [[]];
  for (let length = 0; length <= 3; length++) {
    for (const lessons of histories) {
      for (const encounter of contexts) {
        for (const rule of ['recipient', 'cue', 'credit', 'request']) {
          const expected = oracle(rule, lessons, encounter);
          assert.equal(practiceResponse(rule, lessons, encounter, () => true), expected);
          assert.equal(practiceResponse(rule, lessons, encounter, p => p === 'print'),
            expected === 'print' ? expected : null);
        }
      }
    }
    histories = histories.flatMap(history => catalog.map(lesson => [...history, lesson]));
  }
});
