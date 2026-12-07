import assert from 'node:assert/strict';
import test from 'node:test';
import {runLibrary} from '../scripts/library-study.mjs';

test('ordinary activity and episode traces hide the source of aid motivation', () => {
  const recipientGain = runLibrary({policy: 'recipient-gain'});
  assert.equal(recipientGain[0].audioTask, 'help with print access');
  assert.deepEqual(recipientGain, runLibrary({policy: 'public-credit'}));
  assert.deepEqual(recipientGain, runLibrary({policy: 'private-return'}));
});

test('removing public credit separates only the specified public-credit rival', () => {
  const settings = {publicCredit: false};
  const recipientGain = runLibrary({...settings, policy: 'recipient-gain'});
  const publicCredit = runLibrary({...settings, policy: 'public-credit'});
  const privateReturn = runLibrary({...settings, policy: 'private-return'});
  assert.equal(recipientGain[0].printTask, 'receive requested help');
  assert.equal(publicCredit[0].printTask, 'prepare print materials');
  assert.equal(publicCredit[0].audioTask, 'practice audio repair');
  assert.deepEqual(recipientGain, privateReturn);
});

test('care can be withdrawn during an active episode and independent practice can survive closure', () => {
  const policy = 'recipient-gain';
  const access = runLibrary({policy});
  const closed = runLibrary({policy, postClosureAccess: false});
  assert.equal(access[1].relationship, 'active');
  assert.equal(access[1].audioTask, 'practice audio repair');
  assert.deepEqual(access.slice(0, 2), closed.slice(0, 2));
  assert.deepEqual(access[2], {
    relationship: 'idle', closedThrough: 1, audioTask: 'practice audio repair', printTask: 'prepare print materials',
  });
  assert.deepEqual(closed[2], {...access[2], audioTask: 'rest'});
});
