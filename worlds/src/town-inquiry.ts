import { advanceTownOwned, CALENDAR_MODEL, intervene, townLimit } from './town.ts';
import type { Town } from './town.ts';
import { SLOTS_PER_DAY } from './town-calendar.ts';
import { captureIn, newChronicle, queryChronicle } from './town-chronicle.ts';
import type { Chronicle } from './town-chronicle.ts';

export const inquirySettings = [
  { offer: 'community', label: 'Community', venue: 2 },
  { offer: 'recreation', label: 'Recreation', venue: 3 },
  { offer: 'square', label: 'Public Square', venue: 4 },
  { offer: 'online', label: 'Online App', venue: 5 },
  { offer: 'clear', label: 'Remove the setting offer', venue: null },
  { offer: 'unchanged', label: 'Keep the same setting', venue: null },
] as const;
export type InquiryOffer = typeof inquirySettings[number]['offer'];
export type PublicMeeting = Readonly<{ tick: number; text: string }>;
export type InquiryResult = Readonly<{
  from: number;
  until: number;
  window: 'complete' | 'truncated' | 'ended';
  current: readonly PublicMeeting[];
  alternate: readonly PublicMeeting[];
}>;
export type InquiryRequest = { world: Town; resident: number; offer: InquiryOffer };
export type InquiryReply = { result: InquiryResult } | { failed: true };

export function publicFirstMeetings(history: Chronicle, resident: number, from: number, until: number): PublicMeeting[] {
  return queryChronicle(history, {
    view: 'observer', person: resident, kind: 'meeting', from, until, limit: Infinity,
  }).filter(row => row.placeId !== undefined)
    .map(({ event: { tick, text } }) => ({ tick, text }))
    .sort((a, b) => a.tick - b.tick || (a.text < b.text ? -1 : a.text > b.text ? 1 : 0));
}

export function comparePublicMeetings({ world, resident, offer }: InquiryRequest): InquiryResult {
  const setting = inquirySettings.find(setting => setting.offer === offer);
  if (world.model !== CALENDAR_MODEL || !Number.isInteger(resident) || !(world.people[resident]?.age >= 18) || !setting) {
    throw Error('Invalid public meeting inquiry');
  }
  const start = world.tick;
  const requested = start + 6 * SLOTS_PER_DAY;
  const until = Math.min(requested, townLimit(world.model));
  if (until <= start) return { from: start, until: start, window: 'ended', current: [], alternate: [] };

  const from = start + 1;
  const meetings = (copy: Town) => {
    const history = newChronicle();
    const capture = captureIn(history);
    while (copy.tick < until) advanceTownOwned(copy, capture);
    return publicFirstMeetings(history, resident, from, until);
  };
  const alternate = setting.offer === 'unchanged' ? structuredClone(world) :
    intervene(world, { at: start, agent: resident, kind: 'opportunity', venue: setting.venue });
  return {
    from, until, window: until === requested ? 'complete' : 'truncated',
    current: meetings(structuredClone(world)), alternate: meetings(alternate),
  };
}
