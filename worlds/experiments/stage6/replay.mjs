import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { FAMILY_MODEL, advanceTownOwned, createTown, defaults, replayTown, townLimit, townRecord } from '../../src/town.ts';

const output = resolve(process.argv[2] ?? '../stage36g/evidence/stage6');
await mkdir(output, { recursive: true });

function fingerprint() {
  const hash = createHash('sha256');
  let events = 0;
  return {
    capture(event, audience, place) {
      events++;
      hash.update(JSON.stringify([event, audience, place]) + '\n');
    },
    finish: () => ({ events, sha256: hash.digest('hex') }),
  };
}

const results = [];
for (const [seed, familyPlan, tick] of [
  [73, 'independent', townLimit(FAMILY_MODEL)], [13, 'adoption', 42], [13, 'birth', 1152],
]) {
  const world = createTown({ ...defaults, seed, familyPlan }, FAMILY_MODEL);
  const direct = fingerprint();
  while (world.tick < tick) advanceTownOwned(world, direct.capture);
  const source = townRecord(world);
  const replay = fingerprint();
  assert.deepEqual(replayTown(source, replay.capture), world);
  const receipt = direct.finish();
  assert.deepEqual(replay.finish(), receipt);
  const newChild = world.families.children.find(child => child.parents.includes(26));
  assert.equal(Boolean(newChild), familyPlan !== 'independent');
  results.push({ seed, familyPlan, tick, ...receipt,
    newCareStart: newChild?.since, children: world.families.children.map(({ name, learning, play, missed, visits }) =>
      ({ name, learning, play, missed, visits })) });
  if (familyPlan !== 'independent') await writeFile(resolve(output, `replay-${familyPlan}-${tick}.json`), source);
}
const review = createTown({ ...defaults, seed: 73, familyPlan: 'independent' }, FAMILY_MODEL);
for (const tick of [1, 2, 3, 14]) {
  while (review.tick < tick) advanceTownOwned(review);
  await writeFile(resolve(output, `replay-seed-73-slot-${tick}.json`), townRecord(review));
}
await writeFile(resolve(output, 'replay-results.json'), JSON.stringify(results, null, 2) + '\n');
console.log(JSON.stringify(results));
