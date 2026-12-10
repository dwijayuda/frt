import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { AUTONOMY_MODEL, CALENDAR_MODEL, advanceTownOwned, createTown, defaults, replayTown, townLimit, townRecord } from '../../src/town.ts';

const output = resolve(process.argv[2] ?? '../stage36g/evidence/stage4');
await mkdir(output, { recursive: true });
const seeds = [4, 5, 19, 31, 61, 73, 103, 157];
const slots = 448;
const variants = [
  ['accepted-calendar', CALENDAR_MODEL, {}],
  ['perfect-baseline', AUTONOMY_MODEL, { observation: 'perfect', decision: 'baseline' }],
  ['partial-baseline', AUTONOMY_MODEL, { decision: 'baseline' }],
  ['perfect-goals', AUTONOMY_MODEL, { observation: 'perfect' }],
  ['partial-goals', AUTONOMY_MODEL, {}],
  ['short-memory', AUTONOMY_MODEL, { evidenceRetention: 4 }],
  ['long-memory', AUTONOMY_MODEL, { evidenceRetention: 64 }],
  ['lower-goal-weight', AUTONOMY_MODEL, { goalBias: .65 }],
  ['higher-goal-weight', AUTONOMY_MODEL, { goalBias: 1.35 }],
];
const eventKinds = ['meeting', 'friendship', 'formation', 'separation', 'voluntary-care', 'clinic-booking', 'clinic-visit',
  'clinic-missed', 'civic-service', 'quiet-visit', 'evidence', 'disclosure', 'group'];
const rows = [];
for (const seed of seeds) for (const [variant, model, options] of variants) {
  const world = createTown({ ...defaults, ...options, seed }, model);
  const contacts = new Map();
  let secular = 0, spiritual = 0, workSlots = 0, restSlots = 0;
  for (let i = 0; i < slots; i++) {
    advanceTownOwned(world, event => {
      if (event.kind !== 'quiet-visit') return;
      if (event.text.includes('secular')) secular++;
      else spiritual++;
    });
    for (const contact of world.geography.contacts) {
      const key = [...contact.people].sort((a, b) => a - b).join(':');
      contacts.set(key, (contacts.get(key) ?? 0) + 1);
    }
    workSlots += world.people.filter(p => p.activity === 'Working').length;
    restSlots += world.people.filter(p => p.activity === 'Resting').length;
  }
  rows.push({ seed, variant, ...Object.fromEntries(eventKinds.map(key => [key, world.totals[key] ?? 0])),
    repeatContacts: [...contacts.values()].reduce((sum, n) => sum + n - 1, 0),
    goalSessions: world.plans?.reduce((sum, resident) => sum + resident.progress, 0) ?? 0, secular, spiritual, workSlots, restSlots });
}
await writeFile(resolve(output, 'matched-seeds.json'), JSON.stringify({ seeds, slots, rows }, null, 2) + '\n');
for (const [variant] of variants) {
  const runs = rows.filter(row => row.variant === variant);
  const means = Object.fromEntries(['formation', 'friendship', 'repeatContacts', 'goalSessions', 'clinic-visit', 'civic-service', 'secular', 'spiritual', 'voluntary-care']
    .map(key => [key, +(runs.reduce((sum, row) => sum + row[key], 0) / runs.length).toFixed(2)]));
  console.log(variant, JSON.stringify(means));
}

const world = createTown(defaults, AUTONOMY_MODEL);
const target = townLimit(world.model);
const runHash = createHash('sha256'), replayHash = createHash('sha256');
let events = 0;
const update = (hash, event, audience, place) => hash.update(JSON.stringify([event, audience, place]) + '\n');
for (let i = 0; i < target; i++) advanceTownOwned(world, (event, audience, place) => {
  events++;
  update(runHash, event, audience, place);
});
const rebuilt = replayTown(townRecord(world), (event, audience, place) => update(replayHash, event, audience, place));
const digest = state => createHash('sha256').update(JSON.stringify(state)).digest('hex');
const recorded = runHash.digest('hex');
assert.equal(replayHash.digest('hex'), recorded);
assert.equal(digest(rebuilt), digest(world));
const parity = { model: world.model, slots: target, events, eventSha256: recorded, stateSha256: digest(world) };
await writeFile(resolve(output, 'long-replay.json'), JSON.stringify(parity, null, 2) + '\n');
console.log('Replay parity:', parity);
