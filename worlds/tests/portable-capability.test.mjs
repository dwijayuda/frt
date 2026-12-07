import assert from 'node:assert/strict';
import test from 'node:test';
import {minimumCost, runnable} from '../scripts/portable-capability.mjs';

const skills = ['edit', 'sound', 'layout', 'recorder'];
const prices = new Map(skills.map((skill, index) => [skill, [2, 1, 1, 2][index]]));
const subsets = Array.from({length: 2 ** skills.length}, (_, bits) =>
  new Set(skills.filter((_, index) => (bits & (1 << index)) !== 0)));
const families = [
  [], [[]], [['edit', 'sound']], [['edit', 'layout']], [['edit', 'sound'], ['recorder']],
  [['sound'], ['layout', 'recorder']],
];

// Enumerate training plans rather than project method selections. Check every
// project against the resulting owned set and compare the least valid price.
function literalPracticeOracle(projects, possessed, offered) {
  let cost = Infinity;
  for (const selected of subsets) {
    const plan = [...selected];
    if (plan.some(skill => !offered.has(skill))) continue;
    const acquired = new Set([...possessed, ...plan]);
    const works = projects.every(methods => methods.some(method =>
      method.every(skill => acquired.has(skill))));
    if (!works) continue;
    cost = Math.min(cost, plan.reduce((total, skill) => total + prices.get(skill), 0));
  }
  return cost;
}

test('method selection gives the same minimum as literal finite training plans', () => {
  let comparisons = 0;
  for (const left of families) {
    for (const right of families) {
      for (const possessed of subsets) {
        for (const offered of subsets) {
          assert.equal(minimumCost([left, right], prices, possessed, offered),
            literalPracticeOracle([left, right], possessed, offered));
          comparisons++;
        }
      }
    }
  }
  assert.equal(comparisons, 9216);
});

test('unlisted missing skills, free training, and empty project families differ', () => {
  const free = new Map([['edit', 0]]);
  const empty = new Set();
  const offered = new Set(['edit', 'sound']);
  assert.equal(minimumCost([[['sound']]], free, empty, offered), Infinity);
  assert.equal(minimumCost([[['sound']]], free, new Set(['sound']), offered), 0);
  assert.equal(minimumCost([[['edit']]], free, empty, offered), 0);
  assert.equal(minimumCost([[]], free, empty, offered), Infinity);
  assert.equal(minimumCost([], free, empty, offered), 0);
});

test('scoped withdrawal affects only routes requiring the withdrawing participant and scope', () => {
  const people = ['learner', 'mentor'];
  const routes = [[], [people[0]], [people[1]], people];
  const scopes = ['audio', 'print'];
  const all = () => true;
  const owned = new Set(['sound']);
  for (const participants of routes) {
    for (const scope of scopes) {
      for (const requirements of [[], ['sound'], ['layout']]) {
        const route = {participants, scope, skills: requirements};
        const base = runnable(route, all, all, owned);
        for (const former of people) {
          assert.equal(runnable(route, person => person !== former, all, owned),
            base && !participants.includes(former));
          for (const revoked of scopes) {
            const remaining = (person, key) => person !== former || key !== revoked;
            assert.equal(runnable(route, all, remaining, owned),
              base && !(participants.includes(former) && scope === revoked));
          }
        }
      }
    }
  }
});
