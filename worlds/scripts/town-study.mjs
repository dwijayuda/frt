import {performance} from 'node:perf_hooks';
import {advanceTown, createTown, defaults, experiment, MODEL, policies} from '../src/town.ts';

if (process.argv.includes('--benchmark')) {
  const horizon = 160;
  for (const population of [32, 100, 200]) {
    let world = createTown({...defaults, population});
    const start = performance.now();
    for (let i = 0; i < horizon; i++) world = advanceTown(world);
    console.log(JSON.stringify({population, horizon, elapsedMs: Math.round(performance.now() - start),
      encounteredPairs: Object.keys(world.ties).length, totals: world.totals}));
  }
} else {
  const seeds = Array.from({length: 8}, (_, i) => 73 + i);
  const horizon = 48;
  const rivals = [...policies.filter(policy => policy !== 'mixed').map(policy => ({policy})),
    {access:'grouped'}, {adaptation:false}];
  console.log(JSON.stringify({model:MODEL, config:defaults, seeds, horizon,
    comparisons:rivals.map(rival => ({rival, results:experiment(defaults,rival,seeds,horizon)}))},null,2));
}
