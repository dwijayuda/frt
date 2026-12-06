export const mechanisms = ['discovery', 'transformation', 'reporting shift'] as const;
export type Mechanism = typeof mechanisms[number];
export type Policy = 'positive' | 'feedback';
export type PublicRound = Readonly<{action: boolean; report: boolean; anchor?: boolean}>;
export type DyadConfig = Readonly<{version: 1; seed: number; flip: number; anchor: boolean; policy: Policy}>;
export type Choice = boolean | 'policy';
export type Row = Readonly<{state: boolean; public: readonly PublicRound[]}>;
export type Run = Record<Mechanism, Row>;
export const dyadDefault: DyadConfig = {version: 1, seed: 31, flip: 1, anchor: false, policy: 'feedback'};

export function validateConfig(value: unknown): DyadConfig {
  const c = value as Partial<DyadConfig> | null;
  if (!c || c.version !== 1 || !Number.isInteger(c.seed) || c.seed! < 0 || c.seed! > 0xffffffff ||
      !Number.isInteger(c.flip) || c.flip! < 0 || c.flip! > 10 || typeof c.anchor !== 'boolean' ||
      (c.policy !== 'positive' && c.policy !== 'feedback')) {
    throw new Error('Choose a whole seed from 0 to 4,294,967,295 and a flip weight from 0 to 10.');
  }
  return {...c} as DyadConfig;
}

/** Mulberry32. The random generator is local to one replay. */
export function random(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t ^= t + Math.imul(t ^ t >>> 7, 61 | t);
    return ((t ^ t >>> 14) >>> 0) / 2 ** 32;
  };
}

export function transition(kind: Mechanism, current: boolean, action: boolean) {
  const next = kind === 'transformation' ? action : current;
  return {next, expected: kind === 'reporting shift' ? action : next};
}

export function actionWeight(policy: Policy, publicHistory: readonly PublicRound[], action: boolean): number {
  if (policy === 'positive') return Number(action);
  const lastSignal = publicHistory.at(-1)?.report ?? false;
  return action === lastSignal ? 2 : 1;
}

export function replay(config: DyadConfig, choices: readonly Choice[]): Run {
  const c = validateConfig(config);
  if (choices.length > 80 || choices.some(a => a !== 'policy' && typeof a !== 'boolean')) throw new Error('Unsupported action history.');
  const rng = random(c.seed);
  const entry = rng() >= 0.5;
  // All three scenarios share an entry bit, an action draw, and a reporting draw per round.
  const draws = choices.map(() => [rng(), rng()] as const);
  const run = (kind: Mechanism): Row => choices.reduce<Row>((row, choice, index) => {
    const [a, r] = draws[index];
    const total = c.policy === 'positive' ? 1 : 3;
    const action = choice === 'policy' ? a * total < actionWeight(c.policy, row.public, true) : choice;
    const {next, expected} = transition(kind, row.state, action);
    const report = r * 10 < c.flip ? !expected : expected;
    const observation = c.anchor ? {action, report, anchor: next} : {action, report};
    return {state: next, public: [...row.public, observation]};
  }, {state: entry, public: []});
  return {discovery: run('discovery'), transformation: run('transformation'), 'reporting shift': run('reporting shift')};
}

export type Law = { masses: Map<string, bigint>; total: bigint };
export const encode = (h: readonly PublicRound[]) => h.map(r =>
  `${Number(r.action)}${Number(r.report)}${r.anchor === undefined ? '' : Number(r.anchor)}`).join('/');

export function exactLaw(kind: Mechanism, horizon: number, flip: number, policy: Policy, anchor = false): Law {
  if (!Number.isInteger(horizon) || horizon < 0 || horizon > 4) throw new Error('Choose an exact horizon from 0 to 4.');
  if (!Number.isInteger(flip) || flip < 0 || flip > 10) throw new Error('Choose a flip weight from 0 to 10.');
  let paths = [false, true].map(state => ({ state, path: [] as PublicRound[], weight: 1n }));
  for (let step = 0; step < horizon; step++) {
    paths = paths.flatMap(node => [false, true].flatMap(action => {
      const weight = actionWeight(policy, node.path, action);
      const {next, expected} = transition(kind, node.state, action);
      return [false, true].flatMap(report => {
        const numerator = node.weight * BigInt(weight * (report === expected ? 10 - flip : flip));
        if (numerator === 0n) return [];
        const record = anchor ? {action, report, anchor: next} : {action, report};
        return [{state: next, path: [...node.path, record], weight: numerator}];
      });
    }));
  }
  const masses = new Map<string, bigint>();
  paths.forEach(row => {
    const key = encode(row.path);
    masses.set(key, (masses.get(key) ?? 0n) + row.weight);
  });
  return {masses, total: 2n * BigInt(policy === 'feedback' ? 30 : 10) ** BigInt(horizon)};
}

export function equalLaws(a: Law, b: Law) {
  return a.masses.size === b.masses.size &&
    [...a.masses].every(([k, n]) => n * b.total === (b.masses.get(k) ?? 0n) * a.total);
}

export function marginalPositive(law: Law) {
  return [...law.masses].filter(([k]) => k.split('/').at(-1)?.[1] === '1')
    .reduce((sum, [, n]) => sum + n, 0n);
}

export function decodeReplay(data: unknown): {config: DyadConfig; choices: Choice[]} {
  const parsed = data as {config?: unknown; choices?: unknown} | null;
  const config = validateConfig(parsed?.config);
  if (!Array.isArray(parsed?.choices) || parsed.choices.length > 80 ||
      parsed.choices.some(a => a !== 'policy' && typeof a !== 'boolean')) throw new Error('Unsupported action history.');
  return {config, choices: parsed.choices.slice() as Choice[]};
}

export function seedAwareCounterexample(): readonly [number, number] {
  const entry = [false, true];
  const event = (emits: (seed: boolean) => boolean) =>
    entry.filter(seed => seed && emits(seed)).length;
  return [event(seed => seed), event(seed => !seed)];
}
