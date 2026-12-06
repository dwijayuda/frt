import {performance} from 'node:perf_hooks';
import {advanceTown, createTown, defaults, experiment, LEGACY_MODEL, MODEL, policies} from '../src/town.ts';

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
    versions: [LEGACY_MODEL, MODEL].map(version => {
      const world = run({...defaults, seed}, version, horizon);
      return {model:version, encounters:Object.values(world.ties).reduce((sum, tie) => sum + tie.meetings, 0),
        uniquePairs:Object.keys(world.ties).length, growthEvents:world.totals.growth ?? 0,
        formations:world.totals.formation ?? 0, separations:world.totals.separation ?? 0};
    }),
  }))}));
  console.log(JSON.stringify({config:defaults, comparisons}, null, 2));
} else {
  const horizon = 48;
  const rivals = [...policies.filter(policy => policy !== 'mixed').map(policy => ({policy})),
    {access:'grouped'}, {adaptation:false}];
  console.log(JSON.stringify({model, config:defaults, seeds, horizon,
    comparisons:rivals.map(rival => ({rival, results:experiment(defaults,rival,seeds,horizon,model)}))},null,2));
}
