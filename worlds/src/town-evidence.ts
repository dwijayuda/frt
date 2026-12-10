/** Directed records in the synthetic town. A report is evidence, never permission. */
export const evidenceTraits = ['communication', 'reliability'] as const;
export type EvidenceTrait = typeof evidenceTraits[number];
export type Report = Readonly<{ tick: number; cue: EvidenceTrait; favorable: boolean; source: 'in-person' | 'online' }>;
export type Belief = { reports: Report[]; disclosure?: { value: number; tick: number } };

export function rememberReport(belief: Belief, report: Report) {
  belief.reports.push(report);
  if (belief.reports.length > 8) belief.reports.shift();
}

export function estimate(belief: Belief, cue: EvidenceTrait, tick: number, retention: number) {
  let yes = 0, no = 0;
  for (const report of belief.reports) {
    if (report.cue !== cue || report.tick > tick) continue;
    const weight = (report.source === 'online' ? .55 : 1) * 2 ** (-(tick - report.tick) / retention);
    if (report.favorable) yes += weight;
    else no += weight;
  }
  const total = yes + no;
  if (!total) return undefined;
  return { score: 10 * (1 + yes) / (2 + total), support: total / (2 + total), contradicted: yes > 0 && no > 0 };
}

export const cueText = (row: Report) => row.cue === 'communication'
  ? row.favorable ? 'The exchange felt responsive.' : 'The exchange felt hard to read.'
  : row.favorable ? 'The other resident followed through in this exchange.' : 'Follow-through was unclear in this exchange.';
