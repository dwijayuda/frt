import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advanceTownOwned, AUTONOMY_MODEL, createTown, defaults, direction, intervene, townRecord } from '../src/town.ts';
import { authorized, captureIn, inspectChronicle, loadChronicle, newChronicle, queryChronicle, runChronicle } from '../src/town-chronicle.ts';
import { estimate, rememberReport } from '../src/town-evidence.ts';
import { institutionPlaces, occupancy, openAt, publicLocation, route } from '../src/town-geography.ts';
import { townFollowScene } from '../src/town-scene-registry.ts';

test('directed evidence keeps conflicting reports and ages without consulting a target', () => {
  const belief = { reports: [] };
  rememberReport(belief, { tick: 3, cue: 'communication', favorable: true, source: 'in-person' });
  rememberReport(belief, { tick: 5, cue: 'communication', favorable: false, source: 'online' });
  assert.equal(estimate(belief, 'communication', 2, 16), undefined);
  assert.equal(estimate(belief, 'reliability', 5, 16), undefined);
  const now = estimate(belief, 'communication', 5, 16);
  const later = estimate(belief, 'communication', 37, 16);
  assert.ok(now.contradicted && later.contradicted);
  assert.ok(later.support < now.support && Math.abs(later.score - 5) < Math.abs(now.score - 5));
  assert.equal(belief.reports[0].tick, 3);
});

test('changing hidden income and status cannot guide partial-knowledge contact or consent', () => {
  const a = createTown(defaults, AUTONOMY_MODEL), b = createTown(defaults, AUTONOMY_MODEL);
  for (const p of b.people) { p.quality.income = 10 - p.quality.income; p.quality.status = 10 - p.quality.status; }
  for (let i = 0; i < 144; i++) {
    advanceTownOwned(a);
    advanceTownOwned(b);
  }
  assert.deepEqual(a.ties, b.ties);
  assert.deepEqual(a.plans, b.plans);
  assert.deepEqual(a.events, b.events);
  assert.ok(a.totals.evidence > 0 && a.totals.formation > 0);
  assert.ok(a.people.every(person => Object.keys(person.observations).length === 0));
});

test('adult destinations are feasible and clinical and spiritual details have addressed audiences', () => {
  const initial = createTown(defaults, AUTONOMY_MODEL);
  const world = structuredClone(initial), archive = newChronicle(world), capture = captureIn(archive);
  const recorded = new Set();
  for (let i = 0; i < 112; i++) {
    const previous = world.geography.positions.map(p => p.at);
    const before = archive.events.length;
    advanceTownOwned(world, capture);
    for (const site of Object.values(institutionPlaces)) assert.ok(occupancy(world.geography, site.id) <= site.capacity);
    for (const position of world.geography.positions) assert.equal(Boolean(position.trip), position.at === null);
    assert.ok(world.people.every(p => p.energy >= 0 && p.energy <= 10 && p.money >= 0 && p.money <= 16));
    for (const person of world.people) if (!world.plans[person.id].welcomesRomance) assert.equal(person.partner, null);
    for (const row of archive.events.slice(before)) {
      const { event, placeId } = row;
      const id = event.people[0];
      if (event.kind === 'clinic-visit' || event.kind === 'civic-service' || event.kind === 'quiet-visit') {
        assert.equal(world.geography.positions[id].at, placeId);
        assert.equal(openAt(placeId, world.tick), true);
        assert.equal(authorized(row, 'observer'), false);
        assert.equal(authorized(row, 'resident', id), true);
        assert.equal(authorized(row, 'resident', (id + 1) % 32), false);
        assert.equal(authorized(row, 'researcher'), true);
        if (event.kind === 'clinic-visit') {
          assert.equal(townFollowScene(world.geography, id).kind, 'private');
          assert.equal(publicLocation(world.geography, id), 'Private context');
          assert.ok(!world.geography.contacts.some(contact => contact.people.includes(id)));
        } else {
          const scene = townFollowScene(world.geography, id);
          assert.equal(scene.kind, 'scene');
          assert.equal(scene.scene.id, event.kind === 'civic-service' ? 'civic' : 'commons');
        }
        if (event.kind === 'quiet-visit') recorded.add(event.text);
        recorded.add(event.kind);
      }
    }
    for (const [id, position] of world.geography.positions.entries()) {
      if (!position.at || !previous[id] || previous[id] === position.at) continue;
      assert.ok(route(previous[id], position.at, id === 6).duration <= 4);
    }
  }
  for (const label of ['clinic-visit', 'civic-service', 'quiet-visit', 'Taking a quiet secular break.', 'Taking time for spiritual reflection.']) {
    assert.ok(recorded.has(label), label);
  }
  assert.ok(world.plans.some(p => p.quiet === 'none' && p.progress > 0));
  const saved = loadChronicle(townRecord(world));
  assert.deepEqual(saved.world, world);
  assert.deepEqual(saved.history.events, archive.events);
  const clinical = archive.events.find(row => row.event.kind === 'clinic-visit');
  assert.equal(queryChronicle(archive, { view: 'resident', resident: clinical.event.people[0], kind: 'clinic-visit',
    until: clinical.event.tick, limit: 1 })[0].placeId, institutionPlaces.clinic.id);
  assert.equal(queryChronicle(archive, { view: 'observer', kind: 'clinic-visit', until: world.tick }).length, 0);
  assert.equal(inspectChronicle(world, saved.history, 5).tick, 5);
});

test('refusal and withdrawal do not require strain or a consenting counterpart', () => {
  const initial = createTown(defaults, AUTONOMY_MODEL);
  const { world, history } = runChronicle(initial, { tick: 6 });
  const active = Object.values(world.ties).find(edge => edge.phase === 'together' && edge.strain === 0);
  assert.ok(active, 'fixture must form an unstrained relationship');
  const choice = { at: world.tick, agent: active.b, counterpart: active.a, kind: 'withdraw' };
  const withdrawn = intervene(world, choice, captureIn(history));
  assert.equal(withdrawn.people[active.a].partner, null);
  assert.equal(withdrawn.people[active.b].partner, null);
  assert.equal(withdrawn.ties[`${active.a}:${active.b}`].episodes.ledger.phase, 'idle');
  assert.throws(() => intervene(withdrawn, choice), /No current relationship scope/);
  const open = Object.values(withdrawn.ties).find(edge => edge.phase === 'open' && !edge.fromA.declined);
  const refusal = intervene(withdrawn, { at: withdrawn.tick, agent: open.a, counterpart: open.b, kind: 'refuse' }, captureIn(history));
  assert.equal(direction(refusal.ties[`${open.a}:${open.b}`], open.a).declined, true);
  const loaded = loadChronicle(townRecord(refusal));
  assert.deepEqual(loaded.world, refusal);
  assert.deepEqual(loaded.history.events, history.events);
  const later = runChronicle(refusal, { tick: 168 }).world;
  assert.equal(later.ties[`${active.a}:${active.b}`].phase, 'ended');
  assert.equal(later.ties[`${open.a}:${open.b}`].phase, 'open');
});
