import assert from 'node:assert/strict';
import test from 'node:test';
import {advanceLibrary, libraryComparison, libraryRecord, startLibrary} from '../src/library.ts';

const visit = (state, workshop) => advanceLibrary(state, {kind: 'visit', workshop});
const qualify = state => advanceLibrary(state, {kind: 'ask'});
const compare = state => advanceLibrary(state, {kind: 'compare'});
const rememberedRequest = state => libraryComparison(compare(state))
  .find(row => row.rule === 'request').remembered;

test('revising a request preserves the cue shortcut and separates the learned rule', () => {
  const unfamiliar = Object.fromEntries(libraryComparison(compare(visit(startLibrary(), 'newcomer')))
    .map(row => [row.rule, row.proposed]));
  const revised = Object.fromEntries(libraryComparison(compare(visit(startLibrary(), 'revision')))
    .map(row => [row.rule, row.proposed]));
  assert.equal(unfamiliar.cue, 'print');
  assert.equal(unfamiliar.request, 'print');
  assert.equal(revised.cue, 'print');
  assert.equal(revised.request, 'audio');
});

test('withdrawal blocks audio and leaves independent work available', () => {
  const blocked = visit(startLibrary(), 'withdrawal');
  assert.equal(libraryRecord(qualify(blocked)).clarified, null);
  const offered = advanceLibrary(blocked, {kind: 'offer', project: 'audio'});
  assert.deepEqual(libraryRecord(offered).action, {
    kind: 'proposal', project: 'audio', permitted: false,
  });
  assert.deepEqual(libraryRecord(advanceLibrary(offered, {kind: 'practice'})).action, {kind: 'practice'});
  const model = libraryComparison(compare(blocked)).find(row => row.rule === 'request');
  assert.deepEqual(model, {rule: 'request', remembered: 'audio', proposed: null});
});

test('a correction can be scoped only after clarification and reset clears it', () => {
  const start = visit(startLibrary(), 'annex');
  const record = correction => ({kind: 'remember', correction});
  assert.strictEqual(advanceLibrary(start, record('shared')), start);
  const known = qualify(start);
  assert.equal(libraryRecord(known).clarified, 'print');
  const local = advanceLibrary(known, record('local'));
  const shared = advanceLibrary(known, record('shared'));
  assert.equal(rememberedRequest(local), 'print');
  assert.equal(rememberedRequest(shared), 'print');
  assert.equal(rememberedRequest(visit(local, 'return')), 'audio');
  assert.equal(rememberedRequest(visit(shared, 'return')), 'print');
  assert.deepEqual(advanceLibrary(shared, {kind: 'restart'}), startLibrary());
});
