import flowers from '../stage36a/board-flowers.webp?url';
import { calendarAt, calendarTick, daysInMonth } from '../../src/town-calendar.ts';
import { calendarClock } from '../../src/town-lighting.ts';
import { venues } from '../../src/town.ts';
import { publicStops, rect } from '../town-presenter/contract.ts';
import type { Command, PublicStop, Rect } from '../town-presenter/contract.ts';
import { controlPlate, divider, emblem, lettering, panel, picture } from './kit.ts';
import type { Illustrations } from './kit.ts';
import type { Action, Add, GuideState, GuideView } from './gallery.ts';
import { studyDestinations } from './study-links.ts';

type Ink = CanvasRenderingContext2D;
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const phases = ['Morning', 'Afternoon', 'Evening', 'Night'];
const stopLabels = ['Target date', 'Public birthday', 'Public first meeting', 'Public relationship begins', 'Public relationship ends'];
const measures = ['Relationships begun', 'Separations', 'Development gains'];
const at = (b: Rect, x: number, y: number, w: number, h: number) => rect(b.x + x, b.y + y, w, h);
const command = (command: Command): Action => ({ type: 'command', command });

export type TimeSelection = { mode: 'advance' | 'inspect'; year: number; month: number; day: number; phase: number; stop?: PublicStop };

export function selectCalendar(tick: number, mode: TimeSelection['mode'] = 'advance'): TimeSelection {
  const { date, slot } = calendarAt(tick);
  return { mode, ...date, phase: slot };
}

export function monthNumber(year: number, month: number) {
  return year * 12 + month - 1;
}

export function shiftCalendar(selection: TimeSelection, by: number, limit: number): TimeSelection {
  const first = calendarAt(1).date, last = calendarAt(limit).date;
  const index = Math.min(monthNumber(last.year, last.month), Math.max(monthNumber(first.year, first.month),
    monthNumber(selection.year, selection.month) + by));
  const year = Math.floor(index / 12), month = index % 12 + 1;
  return { ...selection, year, month, day: Math.min(selection.day, daysInMonth(year, month)) };
}

export function timePageBounds(width: number, page: 'calendar' | 'what-if' | 'research', advanced = false, trace = false) {
  const compact = width <= 850;
  const w = Math.min(1110, width - (compact ? 18 : 36));
  const h = page === 'calendar' ? compact ? 1082 : 641 : page === 'what-if' ? compact ? 1020 : 662 :
    (compact ? 718 : 548) + (advanced ? 63 : 0) + 270 + (trace ? (compact ? 324 : 255) : 0) +
    Math.max(0, Math.ceil(studyDestinations.length / (compact ? 1 : 2)) - (compact ? 9 : 5)) * 54;
  const sheet = rect((width - w) / 2, compact ? 69 : 82, w, h);
  return { compact, sheet, height: sheet.y + sheet.h + 12 };
}

function entry(add: Add, bounds: Rect, id: string, label: string, action: Action, selected?: boolean, disabled?: boolean, caption?: string) {
  add({ id, bounds, label, action, selected, disabled, caption });
}

function headline(ink: Ink, b: Rect, compact: boolean, title: string, glyph: 'events' | 'replay' | 'journal', image: Illustrations, add: Add) {
  panel(ink, b, 'ivory', 'page');
  emblem(ink, glyph, b.x + 13, b.y + 14, 26);
  lettering(ink, title, at(b, 47, 8, b.w - 111, 45), compact ? 31 : 45, 'serif');
  if (!compact) picture(ink, image(flowers), at(b, b.w - 242, 4, 109, 45), false);
  entry(add, at(b, b.w - (compact ? 54 : 105), 9, compact ? 44 : 94, 44), 'return-town', 'Return to Town',
    { type: 'route', page: 'town' }, undefined, false, compact ? '⌂' : '‹ Town');
}

const tickFor = (time: TimeSelection) => { try { return calendarTick(time, time.phase); } catch { return undefined; } };

export function timeReading(page: 'calendar' | 'what-if' | 'research', view: GuideView, time: TimeSelection) {
  if (page === 'research') return view.researcher ? 'Researcher trace for ' + view.resident.name :
    view.generations ? 'Generations · synthetic research model' : view.families ? 'Families · synthetic research model' : view.commitments ? 'Commitments · synthetic research model' : view.advanced ? 'Autonomous Life · synthetic research model' : 'Explore the Autonomous Life model and other research exercises.';
  if (page === 'calendar') {
    const tick = tickFor(time);
    return [time.mode === 'inspect' ? 'Recorded history' : 'Advance Town',
      tick === undefined ? 'Choose an available date' : 'Selected ' + calendarClock(tick),
      view.present === undefined ? 'Town ' + view.date : 'Read-only at ' + view.date + ' · Present ' + calendarClock(view.present),
      view.message].filter(Boolean).join(' · ');
  }
  const replay = view.replay!;
  const result = replay.comparison;
  const counts = (branch: 'original' | 'alternate', values: readonly number[]) => branch + ' · ' +
    measures.map((measure, i) => measure + ' ' + values[i]).join(', ');
  return ['Seed ' + view.seed, 'Active ' + replay.active, 'Opportunity for ' + view.resident.name,
    result ? ['Executed slots ' + result.from + '–' + result.until, counts('original', result.original),
      counts('alternate', result.alternate)].join(' · ') : view.message].filter(Boolean).join(' · ');
}

function month(ink: Ink, b: Rect, time: TimeSelection, compact: boolean, limit: number, add: Add) {
  panel(ink, b, 'ivory', 'panel');
  const step = (by: number, id: string, name: string, caption: string, x: number) => {
    const next = shiftCalendar(time, by, limit);
    entry(add, at(b, x, 11, 44, 44), id, name, { type: 'calendar-month', by }, undefined,
      next.year === time.year && next.month === time.month, caption);
  };
  step(-12, 'previous-year', 'Previous year', '«', 9);
  step(-1, 'previous-month', 'Previous month', '‹', 57);
  step(1, 'next-month', 'Next month', '›', b.w - 101);
  step(12, 'next-year', 'Next year', '»', b.w - 53);
  const label = (compact ? months[time.month - 1].slice(0, 3) : months[time.month - 1]) + ' ' + time.year;
  lettering(ink, label, at(b, 105, 21, b.w - 210, 31), compact ? 22 : 27, 'serif', undefined, true);
  const count = compact ? 5 : 7, columns = (b.w - 16) / count;
  const firstDay = new Date(Date.UTC(time.year, time.month - 1, 1)).getUTCDay();
  if (!compact) for (const [i, name] of ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].entries()) {
    lettering(ink, name, at(b, 8 + columns * i, 62, columns, 19), 12, 'bold', undefined, true);
  }
  for (let day = 1; day <= daysInMonth(time.year, time.month); day++) {
    const i = day - 1 + (compact ? 0 : firstDay);
    const tick = tickFor({ ...time, day });
    entry(add, at(b, 8 + i % count * columns, (compact ? 65 : 86) + Math.floor(i / count) * 47, columns - 3, 44),
      'date-' + day, months[time.month - 1] + ' ' + day + ', ' + time.year, { type: 'calendar-day', day },
      day === time.day, tick === undefined || tick > limit, String(day));
  }
}

function calendar(ink: Ink, b: Rect, view: GuideView, time: TimeSelection, compact: boolean, add: Add) {
  const replay = view.replay!;
  const content = compact ? b.w - 20 : Math.min(490, (b.w - 30) * .49);
  const right = compact ? at(b, 10, 530, content, 535) : at(b, 20 + content, 116, b.w - content - 30, 513);
  const modeW = Math.min(170, (b.w - 25) / 2);
  entry(add, at(b, 10, 61, modeW, 44), 'calendar-advance-mode', 'Advance Town', { type: 'calendar-mode', mode: 'advance' }, time.mode === 'advance');
  entry(add, at(b, 15 + modeW, 61, modeW, 44), 'calendar-inspect-mode', 'Recorded history',
    { type: 'calendar-mode', mode: 'inspect' }, time.mode === 'inspect');
  month(ink, at(b, 10, 116, content, compact ? 404 : 381), time, compact, replay.limit, add);
  panel(ink, right, 'ivory', 'panel');
  const past = view.present !== undefined;
  const reading = time.mode === 'inspect';
  const moment = tickFor(time);
  const canSubmit = !view.loading && moment !== undefined && (reading ? moment <= (view.present ?? view.tick) : !past && moment > view.tick);
  lettering(ink, reading ? 'Read an earlier moment' : 'Set the next stop', at(right, 12, 8, right.w - 24, 35), 27, 'serif');
  lettering(ink, moment === undefined ? 'Choose an available date.' : calendarClock(moment), at(right, 12, 44, right.w - 24, 35), 13, 'bold');
  const w = (right.w - 29) / 2;
  for (const [phase, label] of phases.entries()) add({ id: 'daypart-' + phase,
    bounds: at(right, 12 + (phase % 2) * (w + 5), 78 + Math.floor(phase / 2) * 48, w, 44), label,
    icon: phase < 2 ? 'sun' : phase === 3 ? 'moon' : 'clock', selected: phase === time.phase,
    action: { type: 'calendar-phase', phase } });
  if (!reading) {
    lettering(ink, 'Stop early at', at(right, 12, 177, right.w - 24, 23), 14, 'bold');
    const captions = ['Date only', 'Birthday', 'First meeting', 'Relationship starts', 'Relationship ends'];
    for (const [i, stop] of [undefined, ...publicStops].entries()) {
      const bounds = at(right, 12 + (i % 2) * (w + 5), 204 + Math.floor(i / 2) * 48, w, 44);
      entry(add, bounds, 'stop-' + (stop ?? 'date'), stopLabels[i], { type: 'calendar-stop', stop }, time.stop === stop,
        view.loading, compact && i >= 3 ? i === 3 ? 'New relationship' : 'Separation' : captions[i]);
    }
  } else {
    lettering(ink, past ? 'Read-only · Present at ' + calendarClock(view.present!) : 'Read the town without advancing the simulation.',
      at(right, 12, 180, right.w - 24, 64), 14);
  }
  const action = reading ? command({ type: 'inspect', tick: moment ?? 0 }) : command({ type: 'advance', tick: moment ?? 0, stop: time.stop });
  const submitY = reading ? 249 : 350;
  add({ id: replay.operation === 'advance' ? 'cancel-advance' : 'calendar-submit', bounds: at(right, 12, submitY, right.w - 24, 44),
    label: replay.operation === 'advance' ? 'Cancel advance' : reading ? 'Inspect date' : 'Advance to date', tone: 'sage',
    disabled: replay.operation !== 'advance' && !canSubmit, action: replay.operation === 'advance' ? command({ type: 'cancel' }) : action });
  if (past) {
    entry(add, at(right, 12, submitY + 51, w, 44), 'return-present', 'Return to present', command({ type: 'present' }), undefined, view.loading, 'Present');
    entry(add, at(right, 17 + w, submitY + 51, w, 44), 'branch-date', 'Branch from this date', command({ type: 'fork' }), undefined,
      view.loading || !!replay.branches && replay.active === 'original', 'Branch here');
  } else {
    lettering(ink, 'Town · ' + view.date, at(right, 12, submitY + 57, right.w - 24, 35), 13, 'bold');
  }
  lettering(ink, view.message || (canSubmit ? '' : reading ? 'Choose a moment within the recorded history.' :
    'Choose a future slot from the present.'), at(right, 12, submitY + 104, right.w - 24, 59), 14);
}

function trajectory(ink: Ink, b: Rect, name: 'original' | 'alternate', view: GuideView, image: Illustrations) {
  const replay = view.replay!;
  const ticks = replay.branches?.[name];
  const results = replay.comparison?.[name];
  panel(ink, b, name === 'original' ? 'sage' : 'apricot', 'page');
  lettering(ink, name === 'original' ? 'A · Original' : 'B · Alternate', at(b, 13, 8, b.w - 26, 37), 29, 'serif');
  if (replay.active === name) {
    const stamp = at(b, b.w - 76, 10, 64, 26);
    panel(ink, stamp, 'ivory', 'tab');
    lettering(ink, 'Active', at(stamp, 2, 6, stamp.w - 4, 17), 12, 'bold', undefined, true);
  }
  lettering(ink, ticks === undefined ? name === 'original' ? view.date : 'Awaiting a fork' : calendarClock(ticks),
    at(b, 13, 46, b.w - 26, 23), 13, 'bold');
  picture(ink, image(view.plate), at(b, 11, 74, b.w - 22, 83));
  if (results) {
    for (const [i, label] of measures.entries()) {
      const y = 170 + i * 24;
      lettering(ink, label, at(b, 13, y, b.w - 62, 22), 14);
      lettering(ink, String(results[i]), at(b, b.w - 51, y, 37, 22), 14, 'bold', undefined, true);
    }
  } else lettering(ink, replay.active === name ? 'Active trajectory' : ticks === undefined ? 'Branch to try a different opportunity.' : 'Saved trajectory',
    at(b, 13, 171, b.w - 26, 62), 14);
}

function whatIf(ink: Ink, b: Rect, view: GuideView, compact: boolean, image: Illustrations, add: Add) {
  const replay = view.replay!;
  const w = compact ? b.w - 20 : (b.w - 30) / 2;
  const y = compact ? 655 : 400;
  const past = view.present !== undefined;
  const pairReady = !!replay.branches;
  lettering(ink, 'Seed ' + view.seed + (replay.branches ? ' · Forked at ' + calendarClock(replay.branches.fork) : ''),
    at(b, 12, 66, b.w - 24, 42), 14, 'bold');
  trajectory(ink, at(b, 10, 122, w, 245), 'original', view, image);
  trajectory(ink, at(b, compact ? 10 : 20 + w, compact ? 377 : 122, w, 245), 'alternate', view, image);
  const width = (b.w - 25) / 2;
  entry(add, at(b, 10, y, width, 44), 'fork', past ? 'Branch from this date' : 'Fork current town', command({ type: 'fork' }),
    undefined, view.loading || pairReady && (!past || replay.active === 'original'), past ? 'Branch here' : 'Fork town');
  entry(add, at(b, 15 + width, y, width, 44), 'swap', 'Switch branch', command({ type: 'swap' }), undefined, !pairReady || view.loading || past);
  add({ id: replay.operation === 'compare' ? 'cancel-comparison' : 'compare', bounds: at(b, 10, y + 50, b.w - 20, 44),
    label: replay.operation === 'compare' ? 'Cancel comparison' : 'Compare next 24 slots', tone: 'sage',
    action: command({ type: replay.operation === 'compare' ? 'cancel' : 'compare' }),
    disabled: replay.operation !== 'compare' && (!pairReady || view.loading || past) });
  const summary = replay.comparison ? 'Executed slots ' + replay.comparison.from + '–' + replay.comparison.until : view.message ||
    (past ? 'Read-only history' : 'The comparison runs both trajectories from the same slot.');
  lettering(ink, summary, at(b, 12, y + 104, b.w - 24, 40), 14, 'bold');
  divider(ink, b.x + 12, b.y + y + 144, b.w - 24);
  lettering(ink, 'Offer an opportunity to ' + view.resident.name, at(b, 12, y + 153, b.w - 24, 29), 24, 'serif');
  const choices = [null, 2, 3, 4, 5];
  const cols = compact ? 2 : 5;
  const option = (b.w - 16) / cols;
  for (const [i, venue] of choices.entries()) {
    const label = venue === null ? 'Usual options' : venues[venue];
    entry(add, at(b, 8 + (i % cols) * option, y + 188 + Math.floor(i / cols) * 49, option - 5, 44),
      'opportunity-' + (venue ?? 'usual'), 'Offer ' + label + ' to ' + view.resident.name, command({ type: 'opportunity', venue }),
      (replay.opportunity ?? null) === venue, replay.active !== 'alternate' || view.loading || past, label);
  }
}

function research(ink: Ink, b: Rect, compact: boolean, view: GuideView, state: GuideState, add: Add) {
  lettering(ink, view.generations ? 'Generations · work, journeys and family histories' : view.families ? 'Families · households and caregiving' : view.commitments ? 'Commitments · agreements and civil choices' : view.advanced ? 'Autonomous Life · synthetic model' : 'Autonomous Life · goals and partial knowledge', at(b, 13, 63, b.w - 26, 36), 15, 'bold');
  entry(add, at(b, 10, 106, b.w - 20, 44), 'model-start',
    view.advanced ? 'Start a new Calendar & Life History playthrough' : 'Start a new Autonomous Life playthrough',
    command({ type: 'model', variant: view.advanced ? 'calendar' : 'autonomy' }), false, view.loading || view.present !== undefined,
    view.advanced ? 'Start new Calendar town' : 'Start new Autonomous Life town');
  if (view.advanced) entry(add, at(b, 10, 160, b.w - 20, 44), 'research-trace',
    view.researcher ? 'Close researcher trace' : 'Open researcher trace for ' + view.resident.name,
    command({ type: 'trace' }), Boolean(view.researcher), false, view.researcher ? 'Close researcher trace' : 'Researcher trace · ' + view.resident.name);
  const commitmentsTop = view.advanced ? 214 : 160;
  entry(add, at(b, 10, commitmentsTop, b.w - 20, 44), 'commitments-start',
    view.commitments && !view.families ? 'Start new Autonomous Life town' : 'Start new Commitments town',
    command({ type: 'model', variant: view.commitments && !view.families ? 'autonomy' : 'agreements' }),
    false, view.loading || view.present !== undefined);
  const familyOptions = [
    ['independent', 'Start Families town'],
    ['adoption', 'Start Families with an adoption plan'],
    ['birth', 'Start Families with a birth plan'],
  ] as const;
  for (const [i, [familyPlan, label]] of familyOptions.entries()) {
    entry(add, at(b, 10, commitmentsTop + 54 * (i + 1), b.w - 20, 44), 'families-' + familyPlan, label,
      command({ type: 'model', variant: 'families', familyPlan }), false, view.loading || view.present !== undefined);
  }
  entry(add, at(b, 10, commitmentsTop + 216, b.w - 20, 44), 'generations-start', 'Start Generations town',
    command({ type: 'model', variant: 'generations' }), false, view.loading || view.present !== undefined);
  const traceHeight = view.researcher ? (compact ? 324 : 255) : 0;
  const linkTop = view.advanced ? 490 + traceHeight : 436;
  const cols = compact ? 1 : 2;
  const w = (b.w - 20) / cols;
  studyDestinations.forEach(({ id, title, icon }, i) => {
    const bounds = at(b, 10 + (i % cols) * w, linkTop + Math.floor(i / cols) * 54, w - 6, 47);
    const item = { id: 'study-' + id, bounds, label: title + ' · opens in a new tab', action: { type: 'study', id } } as const;
    const lift = controlPlate(ink, item, state, 'panel');
    const emblemPlate = at(bounds, 8, 6 + lift, 35, 35);
    panel(ink, emblemPlate, ['sage', 'lilac', 'apricot'][i % 3] as 'sage' | 'lilac' | 'apricot');
    emblem(ink, icon, emblemPlate.x + 6, emblemPlate.y + 5, 23);
    lettering(ink, title, at(bounds, 52, 9 + lift, bounds.w - 91, 28), compact ? 22 : 24, 'serif');
    lettering(ink, '↗', at(bounds, bounds.w - 33, 12 + lift, 24, 24), 16, 'bold', undefined, true);
    add(item, false);
  });
  const footer = linkTop + Math.ceil(studyDestinations.length / cols) * 54;
  entry(add, at(b, 10, footer, Math.min(b.w - 20, 200), 44), 'desk-compare', 'What-if replay',
    { type: 'route', page: 'what-if' });
  if (view.researcher) {
    const card = at(b, 10, 490, b.w - 20, compact ? 310 : 245);
    panel(ink, card, 'lilac', 'page');
    lettering(ink, view.resident.name + ' · Researcher trace', at(card, 12, 8, card.w - 24, 41), 26, 'serif');
    const lines = [view.researcher.goal, view.researcher.activity, view.researcher.budget,
      'Model quantities · ' + view.researcher.truth, ...view.researcher.choices];
    for (const [i, line] of lines.entries()) lettering(ink, line,
      at(card, 12, 51 + i * (compact ? 35 : 26), card.w - 24, compact ? 33 : 25), 13, i === 0 ? 'bold' : 'body');
  }
}

export function drawTimePage(ink: Ink, width: number, page: 'calendar' | 'what-if' | 'research', view: GuideView,
  state: GuideState, image: Illustrations, add: Add) {
  const { sheet, compact } = timePageBounds(width, page, view.advanced, Boolean(view.researcher));
  if (page === 'calendar') {
    headline(ink, sheet, compact, 'Town calendar', 'events', image, add);
    calendar(ink, sheet, view, state.time, compact, add);
  } else if (page === 'what-if') {
    headline(ink, sheet, compact, 'What-if replay', 'replay', image, add);
    whatIf(ink, sheet, view, compact, image, add);
  } else {
    headline(ink, sheet, compact, 'Research Desk', 'journal', image, add);
    research(ink, sheet, compact, view, state, add);
  }
}
