import {advanceTown, townLimit} from '../../town.ts';
import type {Town} from '../../town.ts';
import {CALENDAR_MODEL} from '../../town-cast.ts';
import {calendarClock} from '../../town-lighting.ts';
import {escape} from '../../shared/markup.ts';

const measures = [
  {kind:'formation', label:'Relationships begun'},
  {kind:'separation', label:'Separations'},
  {kind:'growth', label:'Development gains'},
] as const;

export function compareTownBranches(branches: readonly [Town, Town], advance = advanceTown) {
  const baseline = Math.max(...branches.map(branch => branch.tick));
  const until = Math.min(baseline + 24, ...branches.map(branch => townLimit(branch.model)));
  if (until <= baseline) return {kind:'ended'} as const;

  const counts = branches.map(branch => {
    let sample = branch;
    while (sample.tick < baseline) sample = advance(sample);
    const before = measures.map(({kind}) => sample.totals[kind] ?? 0);
    while (sample.tick < until) sample = advance(sample);
    return measures.map(({kind}, index) => (sample.totals[kind] ?? 0) - before[index]);
  });
  return {kind:'executed', from:baseline + 1, until, counts} as const;
}

export type BranchComparison = ReturnType<typeof compareTownBranches>;

const moment = (world: Town, tick = world.tick) =>
  world.model === CALENDAR_MODEL ? calendarClock(tick) : 'Slot ' + tick;

export function branchCards(world: Town, alternate?: Town, original?: 'active' | 'alternate', present?: Town, forkTick?: number) {
  const current = present ?? world;
  const card = (name: string, branch: Town, active: boolean) => `<div class="town-trajectory">
    <h4>${name}</h4><p>${escape(moment(branch))}</p>${active ? '<small>Current simulation</small>' : '<small>Saved trajectory</small>'}</div>`;
  const historical = present ? `<p class="town-replay-history"><strong>Recorded history</strong> · ${escape(moment(world))}. Use the history controls to return or branch.</p>` : '';
  if (!alternate) return historical + `<p><strong>Current simulation</strong> · ${escape(moment(current))}</p><p>Fork the town to keep an original trajectory and try a change on the alternate.</p>`;
  const originalActive = original === 'active';
  return historical + `<p>Forked at ${escape(moment(world, forkTick))}.</p><div class="town-trajectory-pair">` +
    card('Original trajectory', originalActive ? current : alternate, originalActive) +
    card('Alternate trajectory', originalActive ? alternate : current, !originalActive) + '</div>';
}

export function comparisonMarkup(result: BranchComparison, originalActive: boolean) {
  if (result.kind === 'ended') return '<p>The trajectories have reached the end of the playable calendar.</p>';
  const [active, other] = result.counts;
  const [original, alternate] = originalActive ? [active, other] : [other, active];
  const card = (branch: string, counts: readonly number[]) => `<div class="town-trajectory" role="group" aria-label="${branch} results">
    <h5>${branch}</h5><dl>${measures.map(({label}, index) => `<div><dt>${label}</dt><dd>${counts[index]}</dd></div>`).join('')}</dl></div>`;
  return `<h4>Executed comparison</h4><p>Simulated slots ${result.from}–${result.until}</p>
    <div class="town-trajectory-pair">${card('Original', original)}${card('Alternate', alternate)}</div>`;
}
