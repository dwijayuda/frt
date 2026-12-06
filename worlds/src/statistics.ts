import type { Bit, Config, Pair } from './domain.ts';
import { replay, divergence } from './runtime.ts';

export type Rational = readonly [bigint, bigint];
export type Letter = readonly ['one' | 'zero' | 'anchor', Bit];

export function rational(n: bigint, d: bigint): Rational {
  if (d <= 0n) throw RangeError('A probability denominator must be positive');
  let x = n < 0n ? -n : n;
  let y = d;
  while (y !== 0n) [x, y] = [y, x % y];
  return [n / x, d / x];
}

export function format([n, d]: Rational): string {
  return d === 1n ? String(n) : n + '/' + d;
}

export function percent([n, d]: Rational): string {
  return (Number(n) / Number(d) * 100).toLocaleString('en-US', {maximumFractionDigits: 2}) + '%';
}

/** Exact forced observation probability for either AH04 rival. */
export function traceProbability(word: readonly Letter[], calibration: Config['calibration']): Pair<Rational> {
  let truths: Pair<Bit> = [0, 0];
  let mass: Pair<bigint> = [1n, 1n];
  for (const [action, reported] of word) {
    const input = action === 'one' ? 1 : 0;
    const expected = action === 'anchor' ? truths : [input, input];
    const p = BigInt(action === 'anchor' ? calibration : 75);
    const increase = (i: 0 | 1) => mass[i] * (reported === expected[i] ? p : 100n - p);
    mass = [increase(0), increase(1)];
    if (action !== 'anchor') truths = [truths[0], input];
  }
  const scale = 100n ** BigInt(word.length);
  return [rational(mass[0], scale), rational(mass[1], scale)];
}

/** AH04 specialised optimal TV: best use sets one once then repeatedly reads.
 * Binomial tails give the equal-prior classification error. */
export function optimal(horizon: number, accuracy: Config['calibration'], enabled = true) {
  if (!Number.isInteger(horizon) || horizon < 0 || horizon > 8) throw RangeError('Exact horizon cap is eight');
  if (!enabled || horizon <= 1) return {tv: rational(0n,1n), error: rational(1n,2n)};
  const n = horizon - 1;
  const p = BigInt(accuracy);
  const q = 100n - p;
  let choose = 1n, error = 0n;
  for (let i = 0; i <= n; i++) {
    const mass = choose * p ** BigInt(i) * q ** BigInt(n - i);
    if (i * 2 <= n) error += i * 2 === n ? mass : mass * 2n;
    if (i < n) choose = choose * BigInt(n-i) / BigInt(i+1);
  }
  const total = 2n * 100n ** BigInt(n);
  return {error: rational(error, total), tv: rational(total - 2n * error, total)};
}

export function runBatch(config: Config, seeds: readonly number[], horizon: number, anchor: boolean) {
  if (seeds.length < 1 || seeds.length > 128 || !Number.isInteger(horizon) || horizon < 0 || horizon > 8) {
    throw RangeError('Batch supports 1–128 replicas and up to eight observations');
  }
  let separated = 0;
  const script = Array.from({length: horizon}, (_, i) => i === 0 || !anchor ? 'one' as const : 'anchor' as const);
  for (const seed of seeds) {
    const replayed = replay({...config, scene: 'signal', seed}, script);
    if (divergence(replayed) !== undefined) separated++;
  }
  return {separated, total: seeds.length, script};
}

export interface BatchSettings {
  calibration: Config['calibration'];
  horizon: number;
  seed: number;
  count: number;
  enabled: boolean;
}

export function validateBatch(input: unknown): BatchSettings {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw Error('Missing experiment settings');
  const v = input as Record<string, unknown>;
  if (Object.keys(v).length !== 5 || (v.calibration !== 50 && v.calibration !== 60 &&
      v.calibration !== 75 && v.calibration !== 100) || typeof v.enabled !== 'boolean' ||
      typeof v.horizon !== 'number' || !Number.isSafeInteger(v.horizon) || v.horizon < 0 || v.horizon > 8 ||
      typeof v.count !== 'number' || !Number.isSafeInteger(v.count) || v.count < 1 || v.count > 128 ||
      typeof v.seed !== 'number' || !Number.isSafeInteger(v.seed) || v.seed < 0 || v.seed > 4294967295) {
    throw Error('Batch settings are outside supported bounds');
  }
  return {calibration: v.calibration, horizon: v.horizon, seed: v.seed,
    count: v.count, enabled: v.enabled};
}

export function seedRange(settings: BatchSettings): number[] {
  return Array.from({length: settings.count}, (_,i) => (settings.seed + i) >>> 0);
}

export function batchRecord(settings: BatchSettings) {
  return JSON.stringify({version: 1, scope: 'researcher', kind: 'seeded-batch', config: settings}, null, 2);
}

export function readBatch(record: unknown): BatchSettings | undefined {
  if (!record || typeof record !== 'object' || !('kind' in record) || record.kind !== 'seeded-batch') {
    return undefined;
  }
  const wrapper = record as Record<string, unknown>;
  if (wrapper.scope !== 'researcher' || wrapper.version !== 1 || Object.keys(wrapper).length !== 4) {
    throw Error('The seeded batch record uses an unsupported version or scope');
  }
  return validateBatch(wrapper.config);
}
