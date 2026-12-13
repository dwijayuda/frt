import assert from 'node:assert/strict';
import test from 'node:test';
import { CALENDAR_MODEL, createTown, defaults, intervene, townLimit, townRecord } from '../src/town.ts';
import { captureIn, newChronicle, runChronicle } from '../src/town-chronicle.ts';
import { comparePublicMeetings, publicFirstMeetings } from '../src/town-inquiry.ts';
import { compareTownBranches } from '../src/features/town/branches.ts';

const at = tick => runChronicle(createTown({ ...defaults, seed: 73 }, CALENDAR_MODEL), { tick }).world;
const compare = (world, offer, resident = 0) => comparePublicMeetings({ world, offer, resident });
const meeting = (tick, who, where = 'Riverside café') => ({ tick, text: 'Rina met ' + who + ' at ' + where + '.' });

test('Calendar seed 73 shows differences that a town-level count misses', () => {
  const cut42 = at(42);
  const expected42 = [meeting(47, 'Uma'), meeting(54, 'Taro')];
  assert.deepEqual(compare(cut42, 'community'), {
    from: 43, until: 66, window: 'complete', current: expected42,
    alternate: [meeting(54, 'Bram', 'Community hall')],
  });
  assert.deepEqual(compare(cut42, 'square').alternate, expected42);
  assert.deepEqual(compare(cut42, 'unchanged').alternate, expected42);

  const cut51 = at(51);
  const square = intervene(cut51, { at: 51, agent: 0, kind: 'opportunity', venue: 4 });
  const scorecard = compareTownBranches([cut51, square]);
  assert.equal(scorecard.kind, 'executed');
  assert.deepEqual(scorecard.counts[0], scorecard.counts[1]);
  assert.deepEqual(compare(cut51, 'square'), {
    from: 52, until: 75, window: 'complete', current: [meeting(54, 'Taro')],
    alternate: [meeting(54, 'Taro'), meeting(75, 'Nico')],
  });
});

test('both committed branches retain the same replay and world after disposable comparisons', () => {
  const current = at(42);
  const alternate = intervene(current, { at: 42, agent: 25, kind: 'opportunity', venue: 2 });
  for (const world of [current, alternate]) {
    const bytes = townRecord(world);
    const before = structuredClone(world);
    const result = compare(world, 'unchanged', 25);
    assert.deepEqual(result.current, result.alternate);
    compare(world, 'square');
    assert.equal(townRecord(world), bytes);
    assert.deepEqual(world, before);
  }
});

test('public meeting projection is independent of private entries and hidden ordinals', () => {
  function timeline(extraPrivate) {
    const history = newChronicle();
    const record = captureIn(history);
    const { tick, text } = meeting(47, 'Uma');
    if (extraPrivate) record({ tick, text: 'Private first meeting and hidden offer', kind: 'meeting', people: [0, 2], private: true }, [0, 2], 'riverside:0');
    record({ tick, text, kind: 'meeting', people: [0, 1], private: false }, 'public', 'riverside:0');
    record({ tick, text: 'Unwitnessed location', kind: 'meeting', people: [0, 3], private: false }, 'public');
    return history;
  }
  const visible = publicFirstMeetings(timeline(false), 0, 43, 66);
  assert.deepEqual(visible, [meeting(47, 'Uma')]);
  assert.deepEqual(publicFirstMeetings(timeline(true), 0, 43, 66), visible);
});

test('the comparison handles a truncated window and a finished replay', () => {
  const world = at(42);
  const limit = townLimit(world.model);
  world.tick = limit - 1;
  const short = compare(world, 'unchanged');
  assert.equal(short.window, 'truncated');
  assert.equal(short.from, limit);
  assert.equal(short.until, limit);
  world.tick = limit;
  assert.deepEqual(compare(world, 'square'), {
    from: limit, until: limit, window: 'ended', current: [], alternate: [],
  });
});
