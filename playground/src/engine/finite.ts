export type PathAction = 'set' | 'toggle';

export function pathStep(state: boolean, action: PathAction) {
  return action === 'toggle' ? !state : true;
}

export function pathHistory(actions: readonly PathAction[]) {
  return actions.reduce<boolean[]>((states, action) => [...states, pathStep(states.at(-1)!, action)], [false]);
}

export function bounds(reported: number, budget: number, total = 10) {
  if (![reported, budget, total].every(Number.isSafeInteger) || total <= 0 || reported < 0 || budget < 0) {
    throw new Error('Enter nonnegative weights and a positive total.');
  }
  if (reported > total) return null;
  return {low: Math.max(0, reported - budget), high: Math.min(total, reported + budget)};
}
