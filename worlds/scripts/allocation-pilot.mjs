import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {advanceTown, createTown, defaults, policies} from '../src/town.ts';

const seeds = [73, 74, 75, 76, 77, 78, 79, 80];
const labels = policies.slice(1);
const strata = w => Array.from({length:6}, (_, s) =>
  w.people.filter(p => p.group === s % 3 && p.routine === s % 2));
const counts = w => Object.fromEntries(labels.map(policy => [
  policy, w.people.filter(p => p.policy === policy).length,
]));

function balanceWithinContext(world) {
  const originalCounts = counts(world);
  for (const [s, agents] of strata(world).entries()) {
    const ranked = agents.map(agent => ({
      agent, key:createHash('sha256').update(`allocation:${world.config.seed}:${agent.id}`).digest('hex'),
    })).sort((a, b) => a.key.localeCompare(b.key));
    for (const [i, {agent}] of ranked.entries()) agent.policy = labels[(i + s + 1) % 6];
  }
  assert.deepEqual(counts(world), originalCounts);
  return world;
}

const prior = createTown();
const diversified = balanceWithinContext(createTown());
const policiesPerStratum = world => strata(world).map(people => new Set(people.map(p => p.policy)).size);
console.log(JSON.stringify({originalPolicyCounts:counts(prior), balancedPolicyCounts:counts(diversified),
  originalPoliciesPerContext:policiesPerStratum(prior), balancedPoliciesPerContext:policiesPerStratum(diversified)}));

const arms = [];
for (const design of ['original', 'balanced']) {
  for (const access of ['open', 'grouped']) {
    let formations = 0;
    let separations = 0;
    for (const seed of seeds) {
      let world = createTown({...defaults, seed, access});
      if (design === 'balanced') balanceWithinContext(world);
      for (let i = 0; i < 120; i++) world = advanceTown(world);
      formations += world.totals.formation ?? 0;
      separations += world.totals.separation ?? 0;
    }
    arms.push({design, access, formations, separations});
  }
}
console.log(JSON.stringify(arms));
