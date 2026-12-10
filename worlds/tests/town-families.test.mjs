import test from 'node:test';
import assert from 'node:assert/strict';
import { FAMILY_MODEL, advanceTownOwned, createTown, defaults, townRecord } from '../src/town.ts';
import { captureIn, inspectChronicle, loadChronicle, newChronicle, queryChronicle } from '../src/town-chronicle.ts';
import { childAge, eligibleGuardians, reassignCare, scheduleParenthood } from '../src/town-families.ts';
import { familyPlaces, homePlace, openAt, route, SLOT_BUDGET } from '../src/town-geography.ts';
import { townFollowScene } from '../src/town-scene-registry.ts';

const create = (seed = 73, familyPlan = 'independent') => createTown({ ...defaults, seed, familyPlan }, FAMILY_MODEL);

test('only eligible adults may assume care and a handoff requires consent and physical presence', () => {
  const w = create();
  const child = w.families.children[0];
  assert.equal(eligibleGuardians(w.people, [4, 6], 7), true);
  for (const bad of [[4, 4], [], ['sol'], [-1], [4, 6, 24]]) assert.equal(eligibleGuardians(w.people, bad, 7), false);
  assert.equal(eligibleGuardians(w.people.map(p => p.id === 6 ? { ...p, age: 17 } : p), [6], 7), false);
  assert.equal(eligibleGuardians(w.people, [4], w.people[4].age), false);
  assert.equal(reassignCare(child, w.people, w.geography, 4, 6, false, 1), false);
  w.geography.positions[6].at = homePlace(6);
  assert.equal(reassignCare(child, w.people, w.geography, 4, 6, true, 1), false);
  w.geography.positions[6].at = child.at;
  assert.equal(reassignCare(child, w.people, w.geography, 4, 6, true, 1), true);
  assert.equal(child.caregiver, 6);
  assert.equal(reassignCare(child, w.people, w.geography, 6, 24, true, 1), false);
});

test('supervised care uses real locations, constrained time and conserved shared resources', () => {
  const w = create();
  const history = newChronicle(w);
  const sites = new Set();
  let unmet = 0;
  let work = 0;
  for (let i = 0; i < 112; i++) {
    const before = w.families.children.map(child => child.at);
    advanceTownOwned(w, captureIn(history));
    for (const value of Object.values(w.families.time)) {
      assert.ok(value.travel + value.care + value.paidWork <= SLOT_BUDGET);
      assert.ok(value.travel >= 0 && value.care >= 1 && value.paidWork >= 0);
      work += value.paidWork;
    }
    for (const h of w.families.households) {
      assert.equal(h.funds + h.spent, h.contributions);
      assert.ok(h.funds >= 0 && h.funds <= 8);
    }
    for (const [index, child] of w.families.children.entries()) {
      assert.ok(childAge(child, w.tick) < 18);
      assert.ok(child.parents.every(id => w.people[id].age >= 18));
      if (child.coverage === 'unmet') {
        unmet++;
        assert.equal(child.at, before[index]);
        continue;
      }
      const actual = w.geography.positions[child.caregiver];
      assert.ok(child.guardians.includes(child.caregiver));
      assert.equal(child.at, actual.at);
      assert.ok(openAt(child.at, w.tick));
      const time = w.families.time[child.caregiver];
      const task = w.families.assignments[child.caregiver];
      assert.equal(time.travel, route(task.origin, child.at, true).duration);
      if (child.at !== before[index]) assert.equal(task.origin, before[index]);
      sites.add(child.at);
    }
  }
  assert.ok(unmet > 0 && work > 0);
  for (const site of [...Object.values(familyPlaces).map(p => p.id), 'riverside:clinic']) assert.ok(sites.has(site), site);
  assert.equal(w.people.length, 32);
  assert.ok(Object.values(w.ties).every(edge => w.people[edge.a].age >= 18 && w.people[edge.b].age >= 18));
  assert.ok(!Object.values(w.ties).some(edge => w.families.children.some(child => child.id === edge.a || child.id === edge.b)));
  const publicHistory = queryChronicle(history, { view: 'observer', until: w.tick, kindPrefix: 'family-' });
  assert.deepEqual(publicHistory, []);
  assert.ok(queryChronicle(history, { view: 'resident', resident: 4, until: 14, kind: 'family-clinic' }).length);
  assert.deepEqual(queryChronicle(history, { view: 'resident', resident: 0, until: w.tick, kindPrefix: 'family-' }), []);
});

test('private locations never resolve through public following; the quarter does on arrival', () => {
  const w = create();
  assert.equal(townFollowScene(w.geography, 4).kind, 'private');
  advanceTownOwned(w);
  assert.equal(w.geography.positions[4].at, familyPlaces.school.id);
  assert.equal(townFollowScene(w.geography, 4).kind, 'private');
  advanceTownOwned(w);
  advanceTownOwned(w);
  assert.equal(w.geography.positions[24].at, familyPlaces.quarter.id);
  assert.equal(townFollowScene(w.geography, 24).scene.id, 'quarter');
  advanceTownOwned(w);
  assert.notEqual(townFollowScene(w.geography, 24).scene?.id, 'quarter');
});

test('civil separation preserves parents, gives separate residences, and stops automatic joint trips', () => {
  const w = create(13);
  const history = newChronicle(w);
  while (w.tick < 42) advanceTownOwned(w, captureIn(history));
  assert.ok(queryChronicle(history, { view: 'resident', resident: 6, until: 42, kind: 'family-residence' }).length);
  const sol = w.families.children[0];
  assert.deepEqual(sol.parents, [4, 6]);
  assert.deepEqual(sol.guardians, [4, 6]);
  assert.deepEqual(w.families.households.find(h => h.home === sol.home).residents, [6]);
  for (let i = 0; i < 20; i++) {
    advanceTownOwned(w);
    assert.equal(w.families.assignments[4], undefined);
    if (sol.coverage === 'covered') assert.equal(sol.caregiver, 6);
  }
  const exact = loadChronicle(townRecord(w));
  assert.deepEqual(exact.world, w);
  assert.deepEqual(inspectChronicle(w, exact.history, 20).families.households[0].residents, [4, 6]);
});

test('parenthood alternatives are opt-in, age-eligible, scheduled and replayable', () => {
  const idle = create();
  assert.equal(scheduleParenthood(idle.families, idle.people[26], 'adoption', false, 1), false);
  assert.equal(scheduleParenthood(idle.families, { id: 26, age: 16 }, 'adoption', true, 1), false);
  for (const [familyPlan, due] of [['independent', null], ['adoption', 25], ['birth', 1121]]) {
    const w = create(13, familyPlan);
    while (w.tick < (due ?? 40)) advanceTownOwned(w);
    if (due !== null && !w.families.children.some(child => child.parents.includes(26))) {
      assert.equal(w.families.pending.due, due);
      while (w.families.pending && w.tick < due + 32) advanceTownOwned(w);
    }
    const child = w.families.children.find(row => row.parents.includes(26));
    if (due === null) assert.equal(child, undefined);
    else {
      assert.ok(child.since >= due);
      assert.equal(child.initialAge, 0);
      assert.deepEqual(child.parents, [26]);
      assert.deepEqual(child.guardians, [26]);
    }
    const record = townRecord(w);
    assert.deepEqual(loadChronicle(record).world, w);
    assert.throws(() => loadChronicle(record.replace('town-family-care-ledger-v1', 'unknown')), /Unsupported family version/);
  }
});
