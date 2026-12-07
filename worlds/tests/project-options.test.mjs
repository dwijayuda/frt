import assert from 'node:assert/strict';
import test from 'node:test';
import {projectOptions} from '../scripts/project-options.mjs';

test('individual project options need not fit in the same window', () => {
  assert.deepEqual(projectOptions([{credit: 1, audioAuthorized: true}]), ['00', '10', '01']);
  assert.deepEqual(projectOptions([{credit: 2, audioAuthorized: true}]), ['00', '10', '01', '11']);
});

test('independent renewed windows can make both projects attainable', () => {
  const oneWindow = {credit: 1, audioAuthorized: true};
  assert.deepEqual(projectOptions([oneWindow, oneWindow]), ['00', '10', '01', '11']);
});

test('extra time cannot open a refused scope', () => {
  assert.deepEqual(projectOptions([{credit: 2, audioAuthorized: false}]), ['00', '01']);
  assert.deepEqual(projectOptions([{credit: 0, audioAuthorized: true}]), ['00']);
  assert.deepEqual(projectOptions([]), ['00']);
});

function byDirectAssignment(windows) {
  const audioWindows = windows.filter(w => w.credit > 0 && w.audioAuthorized);
  const printWindows = windows.filter(w => w.credit > 0);
  const together = windows.some((w, i) => w.credit > 0 && w.audioAuthorized &&
    (w.credit >= 2 || windows.some((other, j) => i !== j && other.credit > 0)));
  return ['00', ...(audioWindows.length ? ['10'] : []), ...(printWindows.length ? ['01'] : []),
    ...(together ? ['11'] : [])];
}

test('matches direct assignment across all window histories of length up to three', () => {
  const catalog = [0, 1, 2].flatMap(credit =>
    [false, true].map(audioAuthorized => ({credit, audioAuthorized})));
  let histories = [[]];
  for (let horizon = 0; horizon <= 3; horizon++) {
    for (const windows of histories) {
      assert.deepEqual(projectOptions(windows), byDirectAssignment(windows), JSON.stringify(windows));
    }
    histories = histories.flatMap(history => catalog.map(window => [...history, window]));
  }
});
