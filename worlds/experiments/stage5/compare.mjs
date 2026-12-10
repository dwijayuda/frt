import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { AGREEMENT_MODEL, advanceTownOwned, createTown, defaults, townRecord } from '../../src/town.ts';
import { captureIn, loadChronicle, newChronicle } from '../../src/town-chronicle.ts';

const seeds = [1, 13, 42, 73, 91, 111, 173, 401];
const horizon = 112;
const outcomes = ['kept', 'prevented', 'breach', 'suspicion', 'disclosure', 'apology', 'forgiveness', 'trust',
  'marriage', 'ceremony', 'divorce', 'exit'];
const conditions = [];
for (const loyalty of ['chosen', 'enforced']) {
  for (const observation of ['partial', 'perfect']) {
    const rows = [];
    for (const seed of seeds) {
      const w = createTown({ ...defaults, seed, loyalty, observation }, AGREEMENT_MODEL);
      const history = newChronicle(w);
      for (let tick = 0; tick < horizon; tick++) advanceTownOwned(w, captureIn(history));
      const replay = loadChronicle(townRecord(w));
      assert.deepEqual(replay.world, w);
      assert.deepEqual(replay.history.events, history.events);
      const counts = Object.fromEntries(outcomes.map(outcome => [outcome, w.totals['agreement-' + outcome] ?? 0]));
      if (loyalty === 'enforced') assert.equal(counts.breach, 0);
      if (observation === 'perfect') assert.equal(counts.suspicion, 0);
      rows.push({ seed, ...counts });
    }
    const sum = Object.fromEntries(outcomes.map(outcome => [outcome, rows.reduce((total, row) => total + row[outcome], 0)]));
    conditions.push({ loyalty, observation, sum, rows });
  }
}
assert.ok(conditions[0].sum.breach > 0 && conditions[0].sum.trust > 0 && conditions[0].sum.exit > 0);
const output = resolve(process.argv[2] ?? '../stage36g/evidence/stage5');
await mkdir(output, { recursive: true });
await writeFile(resolve(output, 'matched-seeds.json'), JSON.stringify({ seeds, horizon, conditions }, null, 2) + '\n');
for (const [seed, slot] of [[73, 12], [13, 21]]) {
  const w = createTown({ ...defaults, seed }, AGREEMENT_MODEL);
  while (w.tick < slot) advanceTownOwned(w);
  await writeFile(resolve(output, `replay-seed-${seed}-slot-${slot}.json`), townRecord(w));
}
console.log(conditions.map(({ loyalty, observation, sum }) => ({ loyalty, observation, ...sum })));
