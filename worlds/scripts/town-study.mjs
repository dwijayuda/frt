import {performance} from 'node:perf_hooks';
import {advanceTown, createTown, defaults, experiment, LEGACY_MODEL, MODEL, policies, townFeed, VENUE_MODEL} from '../src/town.ts';

const model = process.argv.includes('--legacy') ? LEGACY_MODEL : MODEL;
const seeds = Array.from({length: 8}, (_, i) => 73 + i);

function run(config, version, horizon) {
  let world = createTown(config, version);
  for (let i = 0; i < horizon; i++) world = advanceTown(world);
  return world;
}

if (process.argv.includes('--benchmark')) {
  const horizon = 160;
  for (const population of [32, 100, 200]) {
    const start = performance.now();
    const world = run({...defaults, population}, model, horizon);
    console.log(JSON.stringify({model, population, horizon, elapsedMs: Math.round(performance.now() - start),
      encounteredPairs: Object.keys(world.ties).length, totals: world.totals}));
  }
} else if (process.argv.includes('--venue-audit')) {
  const horizons = [48, 160];
  const comparisons = horizons.map(horizon => ({horizon, results: seeds.map(seed => ({
    seed,
    versions: [LEGACY_MODEL, VENUE_MODEL].map(version => {
      const world = run({...defaults, seed}, version, horizon);
      return {model:version, encounters:Object.values(world.ties).reduce((sum, tie) => sum + tie.meetings, 0),
        uniquePairs:Object.keys(world.ties).length, growthEvents:world.totals.growth ?? 0,
        formations:world.totals.formation ?? 0, separations:world.totals.separation ?? 0};
    }),
  }))}));
  console.log(JSON.stringify({config:defaults, comparisons}, null, 2));
} else if (process.argv.includes('--episode-audit')) {
  const horizon = 240;
  const results = seeds.map(seed => ({
    seed,
    arms: [false, true].map(renewal => {
      const world = run({...defaults, seed, renewal}, MODEL, horizon);
      return {renewal, formations:world.totals.formation ?? 0, separations:world.totals.separation ?? 0,
        reopened:world.totals.reopened ?? 0, renewed:world.totals.renewal ?? 0};
    }),
  }));
  console.log(JSON.stringify({model:MODEL, config:defaults, horizon, results}, null, 2));
} else if (process.argv.includes('--observation-audit')) {
  const seed = 74;
  const horizon = 220;
  let world = createTown({...defaults, seed}, MODEL);
  const reference = world.people.map(() => []);
  let missingFromSharedCap = 0;
  let missingFromAudienceCap = 0;
  for (let i = 0; i < horizon; i++) {
    world = advanceTown(world);
    const publiclyRetained = world.events.filter(event => !event.private);
    for (const event of publiclyRetained.filter(event => event.tick === world.tick)) {
      for (const id of event.people) reference[id].push(event);
    }
    for (const {id} of world.people) {
      const expected = reference[id].slice(-5);
      const shared = publiclyRetained.filter(event => event.people.includes(id)).slice(-5);
      if (JSON.stringify(shared) !== JSON.stringify(expected)) missingFromSharedCap++;
      const projected = townFeed(world, 'observer', id).slice(-5);
      if (JSON.stringify(projected) !== JSON.stringify(expected)) missingFromAudienceCap++;
    }
  }
  console.log(JSON.stringify({model:MODEL, seed, horizon, residentSlots:horizon * world.people.length,
    missingFromSharedCap, missingFromAudienceCap}, null, 2));
} else {
  const horizon = 48;
  const rivals = [...policies.filter(policy => policy !== 'mixed').map(policy => ({policy})),
    {access:'grouped'}, {adaptation:false}];
  console.log(JSON.stringify({model, config:defaults, seeds, horizon,
    comparisons:rivals.map(rival => ({rival, results:experiment(defaults,rival,seeds,horizon,model)}))},null,2));
}
