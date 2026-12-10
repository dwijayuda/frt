import assert from 'node:assert/strict';
import test from 'node:test';
import { agreementLedger, completeCivic, decideAgreement } from '../src/town-agreements.ts';
import { advanceTownOwned, AGREEMENT_MODEL, createTown, defaults, townRecord } from '../src/town.ts';
import { captureIn, inspectChronicle, loadChronicle, newChronicle, queryChronicle } from '../src/town-chronicle.ts';
import { institutionPlaces, openAt } from '../src/town-geography.ts';

function setup() {
  const ledger = agreementLedger();
  const events = [];
  const emit = (kind, people, text, audience, place) => events.push({ kind, people, text, audience, place });
  return {
    ledger, events,
    decide: (tick, actor, other, decision, loyalty) => decideAgreement(ledger, tick, actor, other, decision, emit, loyalty),
    attend: (tick, ...people) => completeCivic(ledger, tick, new Set(people), emit),
  };
}
const propose = (kind, terms) => ({ type: 'propose', kind, terms });
const assent = version => ({ type: 'assent', version });
const act = type => ({ type });
const issue = (type, id = 1) => ({ type, issue: id });

test('only current unexpired assent from the other adult activates terms', () => {
  const { ledger, decide } = setup();
  assert.equal(decide(1, 0, 0, propose('agreement', 'exclusive')), false);
  assert.equal(decide(1, 0, 1, propose('agreement', 'exclusive')), true);
  assert.equal(decide(2, 0, 1, assent(1)), false);
  assert.equal(decide(2, 0, 1, propose('agreement', 'shared-time')), true);
  assert.equal(decide(3, 1, 0, assent(1)), false);
  assert.equal(decide(3, 1, 0, { type: 'refuse', version: 2 }), true);
  assert.equal(decide(4, 1, 0, assent(2)), false);
  assert.equal(decide(4, 1, 0, propose('agreement', 'shared-funds')), true);
  assert.equal(decide(17, 0, 1, assent(3)), false);
  assert.equal(ledger.pairs['0:1'].agreement, undefined);
  assert.equal(decide(17, 0, 1, propose('agreement', 'shared-time')), true);
  assert.equal(decide(18, 1, 0, assent(4)), true);
  assert.equal(ledger.pairs['0:1'].agreement, 'shared-time');
  assert.equal(decide(19, 0, 1, propose('agreement', 'shared-funds')), true);
  assert.equal(ledger.pairs['0:1'].agreement, 'shared-time');
  assert.equal(decide(20, 1, 0, assent(5)), true);
  assert.equal(ledger.pairs['0:1'].agreement, 'shared-funds');
});

test('registration requires compatible assent plus both arrivals; separation needs only the filer', () => {
  const { ledger, events, decide, attend } = setup();
  for (const other of [1, 2]) {
    assert.equal(decide(1, 0, other, propose('marriage')), true);
    assert.equal(decide(2, other, 0, assent(1)), true);
  }
  attend(2, 0);
  assert.ok(Object.values(ledger.pairs).every(pair => !pair.married));
  attend(3, 0, 1, 2);
  assert.equal(ledger.pairs['0:1'].married, true);
  assert.equal(ledger.pairs['0:2'].married, false);
  assert.deepEqual(events.find(e => e.kind === 'agreement-marriage').audience, [0, 1]);
  decide(4, 0, 1, propose('ceremony'));
  decide(5, 1, 0, { type: 'refuse', version: 2 });
  attend(6, 0, 1);
  assert.ok(!events.some(e => e.kind === 'agreement-ceremony'));
  decide(7, 0, 1, propose('ceremony'));
  decide(8, 1, 0, assent(3));
  attend(9, 0, 1);
  assert.equal(events.find(e => e.kind === 'agreement-ceremony').audience, 'public');
  assert.equal(decide(10, 1, 0, act('exit')), true);
  attend(10, 0);
  assert.equal(ledger.pairs['0:1'].married, true);
  attend(11, 1);
  assert.equal(ledger.pairs['0:1'].married, false);
  assert.deepEqual(events.at(-1).audience, [0, 1]);
});

test('either party can revoke civic assent before an appointment without ending a separate agreement', () => {
  for (const person of [0, 1]) {
    const { ledger, decide, attend } = setup();
    decide(1, 0, 1, propose('agreement', 'shared-time'));
    decide(2, 1, 0, assent(1));
    decide(3, 0, 1, propose('marriage'));
    decide(4, 1, 0, assent(2));
    assert.equal(decide(5, person, 1 - person, { type: 'withdraw-assent', version: 1 }), false);
    assert.equal(decide(5, person, 1 - person, { type: 'withdraw-assent', version: 2 }), true);
    attend(6, 0, 1);
    assert.equal(ledger.pairs['0:1'].married, false);
    assert.equal(ledger.pairs['0:1'].agreement, 'shared-time');
  }
});

test('suspicions and attraction establish no breach; disclosure, repair, recurrence and exit stay distinct', () => {
  const { ledger, events, decide } = setup();
  decide(1, 0, 1, propose('agreement', 'shared-funds'));
  decide(2, 1, 0, assent(1));
  decide(3, 1, 0, act('suspicion'));
  decide(3, 0, 1, act('attraction'));
  const pair = ledger.pairs['0:1'];
  assert.equal(pair.issues.length, 0);
  assert.deepEqual(events.slice(-2).map(event => event.audience), [[1], [0]]);
  assert.equal(decide(4, 0, 1, { type: 'competing-action', terms: 'exclusive' }), false);
  const spending = { type: 'competing-action', terms: 'shared-funds' };
  assert.equal(decide(4, 0, 1, spending, 'enforced'), true);
  assert.equal(pair.issues.length, 0);
  assert.equal(decide(5, 0, 1, spending), true);
  assert.equal(decide(5, 1, 0, issue('forgive')), false);
  assert.deepEqual(events.at(-1).audience, [0]);
  assert.equal(decide(6, 0, 1, issue('disclose')), true);
  assert.equal(decide(6, 0, 1, issue('apologize')), true);
  assert.equal(decide(7, 1, 0, issue('forgive')), true);
  assert.equal(pair.issues[0].restored, false);
  assert.equal(decide(7, 0, 1, issue('restore')), false);
  assert.equal(decide(8, 1, 0, issue('restore')), true);
  assert.equal(decide(9, 0, 1, propose('reconciliation')), true);
  assert.equal(decide(10, 1, 0, { type: 'refuse', version: 2 }), true);
  assert.equal(decide(11, 0, 1, spending), true);
  assert.deepEqual(pair.issues.map(i => [i.id, i.restored]), [[1, true], [2, false]]);
  assert.equal(decide(12, 1, 0, act('exit')), true);
  assert.equal(decide(13, 0, 1, spending), false);
});

test('town replay preserves addressed commitments and civic milestones on actual dates', () => {
  const w = createTown({ ...defaults, seed: 13 }, AGREEMENT_MODEL);
  const history = newChronicle(w);
  const civic = institutionPlaces.civic.id;
  const found = new Set();
  for (let i = 0; i < 35; i++) {
    const capture = captureIn(history);
    advanceTownOwned(w, (event, audience, site) => {
      capture(event, audience, site);
      if (['agreement-marriage', 'agreement-ceremony', 'agreement-divorce'].includes(event.kind)) {
        assert.equal(site, civic);
        assert.ok(openAt(civic, event.tick));
        if (event.kind === 'agreement-divorce') assert.equal(w.geography.positions[4].at, civic);
        else assert.ok(event.people.every(id => w.geography.positions[id].at === civic));
        found.add(event.kind);
      }
    });
  }
  assert.deepEqual([...found].sort(), ['agreement-ceremony', 'agreement-divorce', 'agreement-marriage']);
  const observer = queryChronicle(history, { view: 'observer', until: w.tick, kindPrefix: 'agreement-' });
  assert.deepEqual(observer.map(entry => entry.event.kind), ['agreement-ceremony']);
  const recipient = until => queryChronicle(history, { view: 'resident', resident: 10, until, kindPrefix: 'agreement-' });
  assert.ok(recipient(6).some(row => row.event.kind === 'agreement-suspicion'));
  assert.ok(!recipient(6).some(row => row.event.kind === 'agreement-breach'));
  assert.ok(recipient(7).some(row => row.event.kind === 'agreement-disclosure'));
  assert.ok(!queryChronicle(history, { view: 'resident', resident: 7, until: w.tick, kindPrefix: 'agreement-' }).length);
  const record = townRecord(w);
  const replay = loadChronicle(record);
  assert.deepEqual(replay.world, w);
  assert.deepEqual(replay.history.events, history.events);
  assert.equal(inspectChronicle(replay.world, replay.history, 1).agreements.pairs['8:10'].agreement, undefined);
  assert.throws(() => loadChronicle(record.replace('town-agreement-ledger-v1', 'unknown')), /Unsupported agreement version/);
});
