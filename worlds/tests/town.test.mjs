import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {test} from 'node:test';
import {advanceTown, createTown, defaults, evaluate, experiment, intervene, LEGACY_MODEL, MODEL,
  replayTown, townFeed, townRecord, VENUE_MODEL} from '../src/town.ts';
import {guardedEpisodeStep, idleLedger} from '../src/town-episodes.ts';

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
      if (prior?.phase === 'ended' && e.phase !== 'ended') {
        assert.deepEqual(e.episodes.history, prior.episodes.history);
        assert.ok(world.events.some(event => event.kind === 'reopened' && event.tick === world.tick &&
          event.people[0] === e.a && event.people[1] === e.b));
      }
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
  // Digests were captured before their respective mechanics changed.
  const snapshots = [
    [LEGACY_MODEL, '044941e2b080d6fbcfdc3fa2b4b51362222ce0869153b0aa36efa07b9b2062ae'],
    [VENUE_MODEL, 'fbb1ae680f4d454d607b6420573dd1f1cf40ce5f0b741c100f298a9420e3f5ca'],
  ];
  for (const [version, digest] of snapshots) {
    const record = JSON.stringify({model:version, config:defaults, tick:48, interventions:[]});
    const {model, ...state} = replayTown(record);
    assert.equal(model, version);
    assert.equal(townRecord({model, ...state}), record);
    assert.equal(createHash('sha256').update(JSON.stringify(state)).digest('hex'), digest);
  }
});

test('blocked scope, stale assent and one-sided approval cannot form a new episode', () => {
  let ledger = idleLedger(1);
  const apply = (event, left = true, right = true) => {
    ledger = guardedEpisodeStep(ledger, event, left, right);
  };
  apply({kind:'propose', id:2}, true, false);
  assert.equal(ledger.phase, 'idle');
  apply({kind:'propose', id:2});
  apply({kind:'approve', id:1, side:'left'});
  apply({kind:'approve', id:2, side:'right'});
  apply({kind:'form', id:2});
  assert.equal(ledger.phase, 'proposed');
  apply({kind:'approve', id:2, side:'left'});
  const fullyApproved = ledger;
  apply({kind:'form', id:2}, false, true);
  assert.deepEqual(ledger, idleLedger(2));
  apply({kind:'form', id:2});
  assert.deepEqual(ledger, idleLedger(2));
  ledger = fullyApproved;
  apply({kind:'close', id:2}, false, false);
  assert.deepEqual(ledger, idleLedger(2));
});

test('natural renewal requires two new choices and preserves the closed episode on replay', () => {
  const config = {...defaults, seed:74};
  const prior = tick(createTown(config), 157);
  const historical = {id:1, formedAt:62, endedAt:77};
  assert.equal(prior.ties['4:12'].phase, 'ended');
  assert.deepEqual(prior.ties['4:12'].episodes.history, [historical]);
  // Hold one resident's local eligibility false in the observed reopening slot.
  const withheld = structuredClone(prior);
  withheld.people[4].sameValues = true;
  assert.notEqual(withheld.people[4].value, withheld.people[12].value);
  assert.equal(advanceTown(withheld).ties['4:12'].phase, 'ended');
  const refused = structuredClone(prior);
  refused.ties['4:12'].fromA.declined = true;
  assert.equal(advanceTown(refused).ties['4:12'].phase, 'ended');
  const reopened = advanceTown(prior);
  const edge = reopened.ties['4:12'];
  assert.equal(edge.phase, 'open');
  assert.deepEqual(edge.episodes.ledger, idleLedger(1));
  assert.ok(edge.fromA.interest < 2 && edge.fromB.interest < 2);
  assert.equal(reopened.people[4].partner, null);
  assert.ok(townFeed(reopened, 'researcher', 4).some(event => event.kind === 'reopened' && event.tick === 158));
  assert.ok(!townFeed(reopened, 'resident', 4).some(event => event.kind === 'reopened'));
  assert.ok(!townFeed(reopened, 'resident', 12).some(event => event.kind === 'reopened'));
  const renewed = tick(reopened, 13);
  assert.equal(renewed.people[4].partner, 12);
  assert.equal(renewed.ties['4:12'].episodes.ledger.phase, 'active');
  assert.deepEqual(renewed.ties['4:12'].episodes.history, [historical, {id:2, formedAt:171}]);
  assert.deepEqual(replayTown(townRecord(renewed)), renewed);
  assert.equal(tick(createTown({...config, renewal:false}), 171).ties['4:12'].phase, 'ended');
});

test('a local exit can close an episode on a slot without scheduled maintenance', () => {
  const before = tick(createTown({...defaults, seed:74}), 76);
  const edge = before.ties['4:12'];
  assert.equal(edge.phase, 'together');
  assert.equal(before.tick % 4, 0); // The next slot is morning.
  edge.fromB.satisfaction = 10; // Lea's local exit condition is false.
  const after = advanceTown(before);
  assert.equal(after.people[4].partner, null);
  assert.equal(after.people[12].partner, null);
  assert.deepEqual(after.ties['4:12'].episodes.ledger, idleLedger(1));
  assert.ok(after.events.some(e => e.kind === 'separation' && e.tick === 77 &&
    e.text.startsWith('Dara ended the relationship.')));
});

test('a reciprocal evaluator can withdraw formation eligibility after a new bid', () => {
  const setup = model => {
    const world = tick(createTown({...defaults, seed:2, population:2}, model), 1);
    for (const actor of world.people) {
      const reciprocal = actor.id === 0;
      actor.quality = Object.fromEntries(Object.keys(actor.quality).map(key => [key, reciprocal ? 8 : 5]));
      Object.assign(actor, {policy:reciprocal ? 'reciprocal' : 'preference', autonomy:reciprocal ? 1/3 : 0,
        social:1, sameValues:false, money:0});
    }
    world.opportunities = {0:2, 1:2};
    const side = () => ({responses:0, interest:2, satisfaction:0, commitment:0, declined:false});
    world.ties['0:1'] = {a:0, b:1, meetings:1, friendship:0, trust:0, strain:0, phase:'open',
      fromA:side(), fromB:side(), lastShared:0, rounds:0, prior:0};
    if (model === MODEL) world.ties['0:1'].episodes = {ledger:idleLedger(), history:[]};
    return world;
  };
  const current = advanceTown(setup(MODEL));
  assert.equal(current.ties['0:1'].fromA.interest, 3);
  assert.equal(current.people[0].partner, null);
  assert.deepEqual(current.ties['0:1'].episodes.ledger, idleLedger());
  assert.equal(advanceTown(setup(VENUE_MODEL)).people[0].partner, 1);
});

test('public and following feeds retain visible events independently of the raw event cap', () => {
  let world = createTown({...defaults, seed:74});
  const publicEvents = [];
  for (let slot = 1; slot <= 60; slot++) {
    world = advanceTown(world);
    publicEvents.push(...world.events.filter(e => e.tick === slot && !e.private));
    assert.deepEqual(townFeed(world, 'observer'), publicEvents.slice(-12));
    for (const actor of world.people) {
      const expected = publicEvents.filter(e => e.people.includes(actor.id)).slice(-12);
      assert.deepEqual(townFeed(world, 'observer', actor.id), expected);
    }
    if (slot === 34) {
      assert.equal(townFeed(world, 'observer', 12).slice(-5).length, 5);
      assert.equal(world.events.filter(e => e.people.includes(12) && !e.private).length, 0);
    }
  }
  assert.deepEqual(replayTown(townRecord(world)).feeds, world.feeds);
});

test('private event subjects do not determine who learns about the event', () => {
  let world = createTown({...defaults, seed:74});
  const seen = new Set();
  for (let slot = 1; slot <= 70; slot++) {
    world = advanceTown(world);
    for (const event of world.events.filter(e => e.tick === slot && e.private)) {
      const [actor, other] = event.people;
      assert.ok(!townFeed(world, 'observer', actor).includes(event));
      assert.ok(townFeed(world, 'researcher').includes(event));
      const actorKnows = ['growth', 'interest', 'updated', 'refusal'].includes(event.kind);
      assert.equal(townFeed(world, 'resident', actor).includes(event), actorKnows);
      if (other !== undefined) {
        assert.equal(townFeed(world, 'resident', other).includes(event), event.kind === 'refusal');
      }
      seen.add(event.kind);
    }
  }
  for (const kind of ['growth','interest','updated','refusal','mutual']) assert.ok(seen.has(kind), kind);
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
