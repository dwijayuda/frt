import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {test} from 'node:test';
import {advanceTown, createTown, defaults, evaluate, experiment, intervene, LEGACY_MODEL, MODEL,
  replayTown, townRecord} from '../src/town.ts';

function tick(world, n) {
  for (let i = 0; i < n; i++) world = advanceTown(world);
  return world;
}

test('default seed independently produces the whole lifecycle', () => {
  let world = createTown();
  assert.equal(world.people.length, 32);
  assert.equal(Object.keys(world.ties).length, 0);
  for (let i = 0; i < 160; i++) {
    const before = world;
    world = advanceTown(world);
    for (const p of world.people) {
      assert.ok(p.energy >= 0 && p.energy <= 10);
      assert.ok(p.money >= 0);
      assert.equal(p.money - before.people[p.id].money,
        p.activity === 'Working' ? 3 : p.activity.startsWith('Developing') ? -1 : 0);
      if (p.partner !== null) assert.equal(world.people[p.partner].partner, p.id);
    }
    for (const e of Object.values(world.ties)) {
      const prior = before.ties[e.a + ':' + e.b];
      if (e.phase === 'together') {
        assert.equal(world.people[e.a].partner, e.b);
        assert.ok(e.fromA.interest >= 2 && e.fromB.interest >= 2);
        assert.ok(!e.fromA.declined && !e.fromB.declined);
      }
      if (prior?.phase === 'ended') assert.equal(e.phase, 'ended');
      if (prior?.fromA.declined) assert.equal(e.fromB.interest, prior.fromB.interest);
      if (prior?.fromB.declined) assert.equal(e.fromA.interest, prior.fromA.interest);
    }
  }
  for (const event of ['meeting','friendship','growth','interest','mutual','refusal','formation','conflict','repair','separation']) {
    assert.ok(world.totals[event] > 0, 'Missing ' + event);
  }
  assert.ok(world.people.some(p => p.partner === null && p.recovery === 0));
  assert.deepEqual(world, tick(createTown(),160));
  assert.notDeepEqual(world.totals, tick(createTown({...defaults,seed:74}),160).totals);
});

test('only matched agents sharing a context and the configured cohort encounter each other', () => {
  let world = createTown({...defaults, access:'grouped'});
  for (let i = 0; i < 20; i++) {
    world = advanceTown(world);
    for (const event of world.events.filter(e => e.tick === world.tick && e.kind === 'meeting')) {
      const [a,b] = event.people.map(id => world.people[id]);
      assert.equal(a.venue, b.venue);
      assert.equal(a.group, b.group);
    }
  }
});

test('local evaluation abstains without memory and ignores a private change', () => {
  const initial = createTown();
  assert.equal(evaluate(initial.people[0], 1, 0, 0), null);
  const world = tick(initial,8);
  const a = world.people.find(p => Object.keys(p.observations).length);
  const b = Number(Object.keys(a.observations)[0]);
  const score = evaluate(a, b, 0, 0);
  const next = intervene(world, {at:world.tick, agent:b, kind:'set', trait:'status'});
  assert.notEqual(world.people[b].quality.status, next.people[b].quality.status);
  assert.deepEqual(world.people[a.id].observations[b], next.people[a.id].observations[b]);
  assert.equal(score, evaluate(next.people[a.id], b, 0, 0));
});

test('public training venues admit contacts while home and group boundaries exclude them', () => {
  function trainingSlot(trait, access, model = MODEL) {
    let world = tick(createTown({...defaults, seed:6, population:2, access}, model), 1);
    for (const agent of [0, 1]) {
      world = intervene(world, {at:world.tick, agent, kind:'encourage', trait});
    }
    world = advanceTown(world);
    assert.ok(world.people.every(p => p.activity === 'Developing ' + trait));
    return world;
  }
  for (const trait of ['fitness', 'education']) {
    const world = trainingSlot(trait, 'open');
    assert.equal(world.ties['0:1'].meetings, 1);
    assert.ok(world.people.every(p => p.observations[1 - p.id]?.seen === 2));
    assert.deepEqual(trainingSlot(trait, 'grouped').ties, {});
    assert.deepEqual(trainingSlot(trait, 'open', LEGACY_MODEL).ties, {});
  }
  assert.deepEqual(trainingSlot('income', 'open').ties, {});
});

test('legacy replay preserves the historical 48-slot state', () => {
  const record = JSON.stringify({model:LEGACY_MODEL, config:defaults, tick:48, interventions:[]});
  const {model, ...state} = replayTown(record);
  assert.equal(model, LEGACY_MODEL);
  assert.equal(townRecord({model, ...state}), record);
  // Captured from the v1 engine before the scheduling correction.
  assert.equal(createHash('sha256').update(JSON.stringify(state)).digest('hex'),
    '044941e2b080d6fbcfdc3fa2b4b51362222ce0869153b0aa36efa07b9b2062ae');
});

test('fork interventions replay without changing the reference history', () => {
  const reference = tick(createTown(),10);
  const baseline = townRecord(reference);
  let fork = intervene(reference, {at:10, agent:0, kind:'encourage', trait:'income'});
  fork = intervene(fork, {at:10, agent:0, kind:'opportunity', venue:5});
  fork = tick(fork,15);
  assert.deepEqual(fork, replayTown(townRecord(fork)));
  assert.equal(townRecord(reference),baseline);
  assert.notDeepEqual(tick(reference,15),fork);
  assert.throws(() => replayTown('{"model":"frt-town-v1","tick":2,"interventions":[]}'));
  assert.throws(() => replayTown(townRecord(fork).replace('"agent":0','"agent":404')));
  assert.throws(() => replayTown(townRecord(fork).replace('"at":10','"at":2001')));
  assert.throws(() => replayTown(townRecord(fork).replace(MODEL, 'frt-town-v0')));
});

test('matched seeds cancel under identical mechanisms and differ under changed rules', () => {
  const seeds = [73,74,75];
  const across = experiment(defaults, {}, seeds, 32);
  for (const {reference,alternate} of across) assert.deepEqual(reference,alternate);
  const rival = {policy:'upward',access:'grouped'};
  const difference = experiment(defaults, rival, seeds, 48);
  assert.ok(difference.some(({reference,alternate}) => reference.exposure.status[1] !== alternate.exposure.status[1]));
  assert.deepEqual(difference, experiment(defaults, rival, seeds, 48));
});
