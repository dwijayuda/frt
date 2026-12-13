import brand from '../stage36a/board-brand.webp?url';
import flowers from '../stage36a/board-flowers.webp?url';
import { SLOTS_PER_DAY } from '../../src/town-calendar.ts';
import { CALENDAR_MODEL } from '../../src/town-model-registry.ts';
import { rect } from '../town-presenter/contract.ts';
import type { Command, JournalFilter, Rect, RelationshipScope } from '../town-presenter/contract.ts';
import type { View, RecordRow } from '../town-presenter/projection.ts';
import { backdrop, button, controlPlate, dialogPanel, divider, emblem, lettering, listWindow, panel, picture } from './kit.ts';
import type { Control, Illustrations, Interaction } from './kit.ts';
import { drawNotebook } from './resident-pages.ts';
import { drawRelationships } from './relationship-pages.ts';
import { drawTimePage } from './time-pages.ts';
import type { TimeSelection } from './time-pages.ts';
import type { Study } from './study-links.ts';
import type { PublicStop } from '../town-presenter/contract.ts';
import { portraitPin } from './pilot-art.ts';

export type GuideView = Readonly<Pick<View,
  'district' | 'tick' | 'day' | 'date' | 'present' | 'playing' | 'speed' | 'plate' | 'loading' | 'message' | 'replay' | 'seed' |
  'following' | 'followContext' | 'light' | 'selected' | 'screen' | 'perspective' | 'journal' | 'roster' | 'relationships' |
  'model' | 'generations' | 'families' | 'commitments' | 'advanced' | 'placeTitle' | 'researcher'>> & {
    readonly rows: readonly Readonly<RecordRow>[];
    readonly ribbon: readonly Readonly<RecordRow>[];
    readonly recent: readonly Readonly<RecordRow>[];
    readonly resident: Readonly<Pick<View['resident'], 'name' | 'age' | 'role' | 'activity' | 'location' | 'pin'>> & {
      readonly portrait: string;
      readonly vignette?: { url: string; cell: number };
    };
  };

export function guideView(snapshot: View): GuideView {
  const { district, tick, day, date, present, playing, speed, plate, loading, message, rows, ribbon, recent,
    following, followContext, light, resident, selected, screen, perspective, journal, roster, relationships, replay, seed } = snapshot;
  const { name, age, role, activity, location, pin } = resident;
  const pose = snapshot.actors.find(actor => actor.id === snapshot.selected)?.pose;
  const url = resident.art.activities;
  const cell = pose ? ['study', 'work', 'greet', 'listen'].indexOf(pose) : -1;
  return {
    district, tick, day, date, present, playing, speed, plate, loading, message, following, followContext, light,
    rows, ribbon, recent, selected, screen, perspective, journal, roster, relationships, replay, seed,
    model: snapshot.model, generations: snapshot.generations, families: snapshot.families, commitments: snapshot.commitments, advanced: snapshot.advanced, placeTitle: snapshot.placeTitle, researcher: snapshot.researcher,
    resident: { name, age, role, activity, location, pin, portrait: resident.art.portrait,
      vignette: url && cell >= 0 ? { url, cell } : undefined },
  };
}

export type ResidentPage = 'residents' | 'perspective' | 'journal';
export type TimePage = 'calendar' | 'what-if' | 'research';
export type Page = 'town' | 'events' | ResidentPage | TimePage | 'relationships';
export const isTimePage = (page: string): page is TimePage => page === 'calendar' || page === 'what-if' || page === 'research';
export const timeTitles = { calendar: 'Town calendar', 'what-if': 'What-if replay', research: 'Research Desk' } as const;
export const isNotebook = (page: Page): page is ResidentPage => page === 'residents' || page === 'perspective' || page === 'journal';
export const hasOwnScope = (page: View['screen']) => page === 'perspective' || page === 'journal' || page === 'relationships';
export const hasQuestions = (page: Page) => hasOwnScope(page) || page === 'events' || page === 'town';
export type TownReplacement = Extract<Command, { type: 'model' }> | { type: 'restart' };
export type Action =
  | { type: 'command'; command: Command }
  | { type: 'route'; page: Page; resident?: number; focus?: string }
  | { type: 'scroll'; by: number }
  | { type: 'ribbon'; by: number }
  | { type: 'pan'; dy: number }
  | { type: 'entry'; id: string }
  | { type: 'journal-entry'; id: string }
  | { type: 'journal-filter'; filter: JournalFilter }
  | { type: 'journal-page'; direction: 1 | -1 }
  | { type: 'relationship-scope'; owner?: number }
  | { type: 'relationship-pair'; person: number }
  | { type: 'relationship-page'; direction: 1 | -1 }
  | { type: 'relationship-network-page'; by: number }
  | { type: 'relationship-list' }
  | { type: 'calendar-mode'; mode: TimeSelection['mode'] }
  | { type: 'calendar-month'; by: number }
  | { type: 'calendar-day'; day: number }
  | { type: 'calendar-phase'; phase: number }
  | { type: 'calendar-stop'; stop?: PublicStop }
  | { type: 'study'; id: Study }
  | { type: 'questions'; practice?: boolean }
  | { type: 'zoom' | 'replay' | 'close' | 'browse' | 'locate' | 'new-town' | 'confirm-restart' | 'replace-town' | 'inquiry' };

export type GuideState = Interaction & {
  page: Page; offset: number; ribbonOffset: number; entry: string; modal: boolean; zoomed: boolean;
  journalFilter: JournalFilter; journalEntry: string; journalPage: number;
  relationshipScope: RelationshipScope; relationshipOther?: number; relationshipPage: number;
  networkOffset: number; networkList: boolean;
  time: TimeSelection;
  replacement?: TownReplacement;
};
type Ink = CanvasRenderingContext2D;
export type Add = (control: Control<Action>, paint?: boolean) => void;
const at = (b: Rect, x: number, y: number, w: number, h: number) => rect(b.x + x, b.y + y, w, h);
const townName = (view: GuideView) => view.placeTitle ?? (view.district === 'campus' ? 'Hill Campus' : 'Riverside District');
const command = (value: Command): Action => ({ type: 'command', command: value });
const pageSize = (compact: boolean) => compact ? 3 : 4;
export const ribbonPage = (width: number) => width <= 850 ? 2 : width < 1024 ? 3 : 5;

export const hasResidentInquiry = (page: Page, view: GuideView) =>
  page === 'town' && view.model === CALENDAR_MODEL && view.present === undefined && view.resident.age >= 18;

export function guideBounds(width: number, inquiry = false) {
  const compact = width <= 850;
  const margin = compact ? 9 : 18;
  const w = Math.min(width - margin * 2, 1490);
  const x = (width - w) / 2;
  const top = compact ? 69 : 82;
  const mapW = compact ? w : Math.round(w * .725) - 8;
  const mapH = compact ? Math.round((mapW - 8) * 2 / 3) : Math.max(336, Math.min(490, Math.round(mapW * .46)));
  const scene = rect(x, top, mapW, mapH + (compact ? 106 : 58));
  const resident = compact ? rect(x, scene.y + scene.h + 9, w, inquiry ? 266 : 214) :
    rect(x + mapW + 11, top, w - mapW - 11, scene.h);
  const ribbon = rect(x, resident.y + resident.h + 9, w, compact ? 94 : 66);
  const ledger = rect(x, ribbon.y + ribbon.h + 12, w, compact ? 514 : 370);
  return { compact, scene, resident, ribbon, ledger, rowsPerPage: pageSize(compact), height: ledger.y + ledger.h + 15 };
}

function header(ink: Ink, scene: Rect, total: number, local: GuideState, compact: boolean, image: Illustrations, add: Add) {
  const x = scene.x;
  const sections = [
    { id: 'town', label: 'Town', icon: 'town', w: 74 },
    { id: 'residents', label: 'Residents', icon: 'residents', w: 105 },
    { id: 'relationships', label: 'Relationships', icon: 'network', w: 128 },
    { id: 'events', label: 'Events', icon: 'events', w: 78 },
    { id: 'replay', label: 'Replay', icon: 'replay', w: 78 },
  ] as const;
  const shown = compact ? sections.filter(item => item.id !== 'town' && item.id !== 'events') : total >= 1090 ?
    [...sections.slice(0, -1), { id: 'research', label: 'Research Desk', icon: 'journal', w: 146 } as const, sections.at(-1)!] : sections;
  let left = x + total - shown.reduce((w, item) => w + (compact ? 44 : item.w) + 5, -5);
  const shortBrand = compact || total < 900;
  picture(ink, image(brand), rect(x + 1, 9, compact ? 54 : 86, compact ? 50 : 60), false);
  const titleX = x + (compact ? 59 : 92);
  const titleW = Math.min(358, left - titleX - 8);
  lettering(ink, shortBrand ? 'FRT Worlds' : 'FRT Worlds / Living Town',
    rect(titleX, compact ? 11 : 10, titleW, 45), compact ? (total < 344 ? 21 : 26) : total < 990 ? 33 : 38, 'serif');
  lettering(ink, shortBrand ? 'Living Town' : 'A watercolor social simulation',
    rect(titleX, compact ? 40 : 51, Math.min(250, titleW), 25), compact ? 12 : 14, 'bold', '#594630');
  for (const item of shown) {
    const itemW = compact ? 44 : item.w;
    add({ id: item.id, bounds: rect(left, compact ? 12 : 18, itemW, 44),
      label: item.id === 'replay' ? 'Town options' : item.label, caption: compact ? '' : item.label, icon: item.icon,
      selected: item.id === 'replay' ? undefined : local.page === item.id || (item.id === 'residents' && isNotebook(local.page)),
      action: item.id === 'replay' ? { type: 'replay' } : { type: 'route', page: item.id } });
    left += itemW + 5;
  }
}

function sceneCard(ink: Ink, b: Rect, compact: boolean, view: GuideView, local: GuideState, add: Add) {
  panel(ink, b);
  const map = at(b, 4, compact ? 4 : 54, b.w - 8, b.h - (compact ? 106 : 58));
  // The transparent opening keeps the cached chrome and map in one visible canvas.
  ink.save();
  ink.beginPath();
  ink.roundRect(map.x, map.y, map.w, map.h, 9);
  ink.clip();
  ink.clearRect(map.x, map.y, map.w, map.h);
  ink.restore();
  const y = compact ? b.y + b.h - 48 : b.y + 5;
  const controlW = 44;
  const right = b.x + b.w - 8;
  const buttonsW = 3 * controlW + 8;
  const left = right - buttonsW;
  const districtY = compact ? map.y + map.h + 4 : y;
  const districtW = compact ? b.w - 66 : Math.min(204, Math.max(152, left - b.x - 151));
  add({ id: 'district', bounds: rect(b.x + 8, districtY, districtW, 44),
    label: townName(view) + '. Switch to ' + (view.district === 'riverside' ? 'Hill Campus' : 'Riverside District'),
    caption: townName(view) + ' ▾', tone: 'sage', icon: 'pin',
    action: command({ type: 'district', district: view.district === 'riverside' ? 'campus' : 'riverside' }) });
  add({ id: 'zoom', bounds: rect(b.x + 13 + districtW, districtY, 44, 44),
    label: local.zoomed ? 'Reset map zoom' : 'Zoom map', caption: '', icon: 'search',
    selected: local.zoomed, action: { type: 'zoom' } });
  const dateW = Math.min(230, left - b.x - (compact ? 16 : districtW + 66));
  const dateX = compact ? b.x + 8 : left - dateW - 8;
  const stamp = rect(dateX, y, dateW, 44);
  panel(ink, stamp, view.present === undefined ? 'apricot' : 'lilac', 'tab');
  const hasIcon = dateW > 153;
  if (hasIcon) emblem(ink, view.present !== undefined ? 'clock' : view.light === 'night' ? 'moon' : 'sun', dateX + 8, y + 12, 18);
  const [weekday, , phase] = view.date.split(' · ');
  const date = (view.present === undefined ? 'Day ' : 'Past · Day ') + view.day + ' · ' +
    (dateW > 188 ? weekday.slice(0, 3) + ' · ' : '') + phase;
  lettering(ink, date, rect(dateX + (hasIcon ? 31 : 7), y + (dateW < 125 ? 5 : 12), dateW - (hasIcon ? 37 : 14), 33),
    dateW < 145 ? 12 : 13, 'bold');
  const calendarControl: Control<Action> = { id: 'open-calendar', bounds: stamp, label: date + ' · Open Town calendar',
    action: { type: 'route', page: 'calendar' } };
  if (local.focus === calendarControl.id || local.hover === calendarControl.id) {
    ink.strokeStyle = '#53623a';
    ink.lineWidth = 2;
    ink.beginPath();
    ink.roundRect(stamp.x + 3, stamp.y + 3, stamp.w - 6, stamp.h - 6, 8);
    ink.stroke();
  }
  add(calendarControl, false);
  add({ id: 'play', bounds: rect(left, y, controlW, 44), label: view.playing ? 'Pause' : 'Play',
    caption: '', icon: view.playing ? 'pause' : 'play', selected: view.playing,
    disabled: view.present !== undefined || view.loading, action: command({ type: 'play' }) });
  add({ id: 'step', bounds: rect(left + 48, y, controlW, 44), label: 'Next moment',
    caption: '', icon: 'step', disabled: view.present !== undefined || view.loading, action: command({ type: 'step' }) });
  add({ id: 'speed', bounds: rect(left + 96, y, controlW, 44), label: 'Playback speed ' + view.speed + '×',
    caption: view.speed + '×', tone: 'apricot', action: command({ type: 'speed', speed: view.speed === 1 ? 2 : view.speed === 2 ? 4 : 1 }) });
  if (local.zoomed && !view.following) {
    add({ id: 'pan-up', bounds: at(map, map.w - 49, map.h - 95, 44, 44), label: 'Pan map up',
      caption: '↑', action: { type: 'pan', dy: -56 } });
    add({ id: 'pan-down', bounds: at(map, map.w - 49, map.h - 48, 44, 44), label: 'Pan map down',
      caption: '↓', action: { type: 'pan', dy: 56 } });
  }
  return map;
}

function residentCard(ink: Ink, b: Rect, compact: boolean, view: GuideView, image: Illustrations, add: Add, inquiry: boolean) {
  panel(ink, b);
  const portrait = compact || b.w < 295 ? 78 : 112;
  const resident = view.resident;
  const face = at(b, 10, 8, portrait, portrait);
  panel(ink, face, 'apricot');
  const residentImage = image(resident.portrait);
  picture(ink, residentImage, face);
  if (residentImage && resident.pin) portraitPin(ink, face);
  const actionW = (b.w - 27) / 2;
  const follow = compact ? at(b, b.w - 52, 9, 44, 44) : at(b, 10, b.h - 55, actionW, 44);
  add({ id: 'follow', bounds: follow, label: view.following ? 'Stop following ' + resident.name : 'Follow ' + resident.name,
    caption: compact ? '' : view.following ? 'Following' : 'Follow', icon: 'pin', selected: view.following,
    action: command({ type: 'follow' }) });
  add({ id: 'open-resident', bounds: compact ? at(b, 8, b.h - 49, b.w - 16, 44) : at(b, 17 + actionW, b.h - 55, actionW, 44),
    label: 'Open ' + resident.name + '’s perspective', caption: 'Perspective', icon: compact || actionW > 118 ? 'residents' : undefined,
    action: { type: 'route', page: 'perspective' } });
  const inquiryTop = b.h - (compact ? 101 : 107);
  if (inquiry) {
    const label = 'Who might ' + resident.name + ' meet?';
    add({ id: 'meeting-inquiry', label, caption: label, tone: 'sage', disabled: view.loading,
      bounds: at(b, 8, inquiryTop, b.w - 16, 44), action: { type: 'inquiry' } });
  }
  lettering(ink, resident.name, at(b, portrait + 21, compact ? 12 : 14, b.w - portrait - (compact ? 76 : 29), 48),
    portrait < 100 ? 31 : 42, 'serif');
  lettering(ink, [resident.age, resident.role].filter(Boolean).join(' · '),
    at(b, portrait + 21, compact ? 48 : 63, b.w - portrait - 27, 39), compact ? 12 : 14, 'bold');
  const activity = at(b, 8, portrait + 16, b.w - 16, compact ? 65 : 109);
  panel(ink, activity, 'ivory');
  emblem(ink, 'activity', activity.x + 9, activity.y + 7, 21);
  lettering(ink, 'Current activity', at(activity, 36, 6, activity.w - 44, 28), compact ? 21 : 26, 'serif');
  const vignette = !compact && resident.vignette ? image(resident.vignette.url) : undefined;
  const textX = vignette ? 75 : 11;
  if (vignette && resident.vignette) {
    const art = at(activity, 9, 34, 59, 66);
    panel(ink, art, 'apricot');
    const cellW = vignette.naturalWidth / 4;
    picture(ink, vignette, art, false, 9, rect(cellW * resident.vignette.cell, 0, cellW, vignette.naturalHeight));
  }
  const activityText = view.followContext ? view.followContext + ' · ' + resident.activity :
    resident.activity + (resident.location ? ' · ' + resident.location : '');
  lettering(ink, activityText,
    at(activity, textX, compact ? 30 : 42, activity.w - textX - 11, compact ? 32 : 59), compact ? 13 : 15);
  if (compact) return;

  const recentY = activity.y + activity.h + 11;
  const rowH = b.h < 440 ? 42 : 47;
  const count = Math.max(inquiry ? 0 : 1, Math.floor(((inquiry ? b.y + inquiryTop : follow.y) - recentY - 35) / rowH));
  if (!count) return;
  emblem(ink, 'clock', b.x + 13, recentY, 21);
  lettering(ink, 'Recent events', rect(b.x + 42, recentY - 4, b.w - 52, 34), 26, 'serif');
  view.recent.slice(0, count).forEach((row, i) => {
    const y = recentY + 29 + i * rowH;
    divider(ink, b.x + 10, y, b.w - 20);
    emblem(ink, 'leaf', b.x + 13, y + 10, 13);
    lettering(ink, row.text, rect(b.x + 34, y + 6, b.w - 47, rowH - 7), 13);
  });
  if (!inquiry) picture(ink, image(flowers), at(b, b.w - 122, b.h - 98, 120, 39), false);
}

function eventRibbon(ink: Ink, b: Rect, compact: boolean, view: GuideView, local: GuideState, width: number, add: Add) {
  panel(ink, b);
  const count = ribbonPage(width), page = listWindow(view.ribbon.length, count, local.ribbonOffset);
  const stem = compact ? 7 : 139;
  const y = b.y + (compact ? 36 : 8);
  emblem(ink, 'events', b.x + 11, b.y + (compact ? 8 : 18), 21);
  lettering(ink, 'Event timeline', at(b, 38, compact ? 4 : 15, compact ? 155 : 99, 28), compact ? 23 : 19, 'serif');
  add({ id: 'ribbon-latest', bounds: rect(b.x + stem, y, 44, 44), label: 'More recent days', caption: '‹',
    disabled: !page.canRetreat, action: { type: 'ribbon', by: -count } });
  add({ id: 'ribbon-older', bounds: rect(b.x + b.w - 51, y, 44, 44), label: 'Earlier days', caption: '›',
    disabled: !page.canAdvance, action: { type: 'ribbon', by: count } });
  const first = b.x + stem + 48, available = b.x + b.w - 56 - first;
  const w = available / count;
  view.ribbon.slice(page.start, page.end).forEach((row, i) => {
    const card = rect(first + i * w, y, w - 4, 48);
    panel(ink, card, row.day === view.day ? 'lilac' : 'ivory', 'tab');
    lettering(ink, 'Day ' + row.day, at(card, 8, 4, card.w - 16, 15), 11, 'bold');
    lettering(ink, row.text, at(card, 8, 18, card.w - 16, 29), 11);
  });
  return view.ribbon.slice(page.start, page.end);
}

function ledgerPage(ink: Ink, b: Rect, compact: boolean, row: Readonly<RecordRow> | undefined, view: GuideView, image: Illustrations) {
  panel(ink, b, 'ivory', 'page');
  for (let y = b.y + 67; y < b.y + b.h - 12; y += 23) divider(ink, b.x + 14, y, b.w - 28, '#ad8a4e3c');
  const ornamentW = compact ? 90 : 185;
  picture(ink, image(flowers), at(b, b.w - ornamentW - 6, b.h - ornamentW * .48 - 6, ornamentW, ornamentW * .48), false);
  emblem(ink, 'journal', b.x + 13, b.y + 12, 22);
  const title = row ? 'Day ' + row.day + ' · ' + row.kind.replaceAll('-', ' ') : 'No public events yet';
  lettering(ink, title, at(b, 44, 9, b.w - 57, 38), compact ? 24 : 31, 'serif');
  const photoW = compact ? 106 : Math.min(250, b.w * .36);
  const photo = at(b, b.w - photoW - 12, compact ? b.h - 87 : 51, photoW, compact ? 78 : 164);
  panel(ink, photo, 'ivory', 'page');
  picture(ink, image(view.plate), at(photo, 5, 5, photo.w - 10, photo.h - 24), true, 4);
  lettering(ink, townName(view), at(photo, 4, photo.h - 17, photo.w - 8, 17), compact ? 11 : 14, 'hand', '#513920', true);
  if (row) {
    lettering(ink, row.date, at(b, 15, 45, b.w - 30, 19), 12, 'bold');
    lettering(ink, row.text, at(b, 15, 72, compact ? b.w - 30 : b.w - photoW - 35, compact ? 75 : 120), compact ? 22 : 29, 'hand');
  }
}

function ledgerCard(ink: Ink, b: Rect, compact: boolean, view: GuideView, local: GuideState, image: Illustrations, add: Add) {
  panel(ink, b, 'ivory', 'page');
  emblem(ink, 'events', b.x + 13, b.y + 13, 23);
  lettering(ink, 'Public events', at(b, 44, 8, b.w - 52, 38), compact ? 27 : 34, 'serif');
  const prev = compact ? b.x + 10 : b.x + b.w - 226;
  const prevY = b.y + (compact ? 49 : 7);
  const navWidth = compact ? (b.w - 25) / 2 : 103;
  const window = listWindow(view.rows.length, pageSize(compact), local.offset);
  add({ id: 'earlier', bounds: rect(prev, prevY, navWidth, 44), label: 'Newer records', caption: '‹ Newer',
    disabled: !window.canRetreat, action: { type: 'scroll', by: -pageSize(compact) } });
  add({ id: 'later', bounds: rect(prev + navWidth + 5, prevY, navWidth, 44), label: 'Older records', caption: 'Older ›',
    disabled: !window.canAdvance, action: { type: 'scroll', by: pageSize(compact) } });
  const iWidth = compact ? b.w - 20 : Math.round(b.w * .34) - 15;
  const iTop = compact ? 100 : 62;
  const rows = view.rows.slice(window.start, window.end);
  const selected = rows.find(row => row.id === local.entry) ?? rows[0];
  rows.forEach((row, index) => {
    const item = at(b, 10, iTop + index * 59, iWidth, 54);
    const rowControl: Control<Action> = { id: 'record-' + row.id, bounds: item,
      label: row.date + ' · ' + row.text, selected: selected?.id === row.id, action: { type: 'entry', id: row.id } };
    add(rowControl);
    controlPlate(ink, rowControl, local, 'panel');
    emblem(ink, 'leaf', item.x + 8, item.y + 17, 19);
    lettering(ink, row.date, at(item, 35, 6, item.w - 42, 18), 12, 'bold');
    lettering(ink, row.text, at(item, 35, 23, item.w - 44, 26), 13);
  });
  const page = compact ? at(b, 10, 288, b.w - 20, b.h - 298) : at(b, iWidth + 26, 62, b.w - iWidth - 36, b.h - 73);
  ledgerPage(ink, page, compact, selected, view, image);
  return at(b, 10, iTop, iWidth, compact ? 175 : 235);
}

export const replacementTitle = (replacement: TownReplacement) => replacement.type === 'restart' ? 'Restart Town' :
  'Start ' + ({ calendar: 'Calendar', autonomy: 'Autonomous Life', agreements: 'Commitments',
    families: 'Families', generations: 'Generations' })[replacement.variant] + ' town';

function replayDialog(ink: Ink, w: number, viewport: number, scroll: number, view: GuideView, state: GuideState, image: Illustrations, add: Add) {
  const { replacement } = state;
  const branches = view.replay?.branches;
  const short = viewport < 320 && !replacement;
  const b = dialogPanel(ink, rect(0, scroll, w, viewport), 464, replacement ? branches ? 264 : 216 : short ? 216 : 310);
  if (!short) picture(ink, image(flowers), at(b, b.w - 107, 4, 99, 48), false);
  emblem(ink, 'replay', b.x + 13, b.y + (short ? 10 : 18), short ? 20 : 25);
  lettering(ink, replacement ? replacementTitle(replacement) : 'Town options', at(b, short ? 38 : 45, short ? 3 : 10, b.w - 58, 45), short ? 28 : 33, 'serif');
  const description = short && !view.message ? view.present === undefined ? 'Open, save, or revisit a replay.' :
    'Recorded history is read-only.' : modalText(view, replacement);
  lettering(ink, description, at(b, 14, short ? 38 : 59, b.w - 28, short ? 32 : 60), short ? 12 : 14);
  const cols = short ? 3 : 2;
  const column = (b.w - 24 - (cols - 1) * 6) / cols;
  const slot = (i: number) => at(b, 12 + (i % cols) * (column + 6), (short ? 71 : 112) + Math.floor(i / cols) * 48, column, 44);
  if (replacement) {
    const replace = replacement.type === 'restart' ? 'Restart from same seed' : 'Replace with new town';
    const actionsY = branches ? 208 : 160;
    add({ id: 'close', label: 'Keep current town', bounds: at(b, 12, actionsY, column, 44), action: { type: 'close' } });
    add({ id: replacement.type === 'restart' ? 'restart-same-seed' : 'replace-town', label: replace,
      bounds: at(b, 18 + column, actionsY, column, 44), action: { type: 'replace-town' }, tone: 'apricot' });
    const exports = branches ? ([['original', 'Export original replay'], ['alternate', 'Export alternate replay']] as const) :
      ([[undefined, 'Export current replay']] as const);
    for (const [index, [branch, label]] of exports.entries()) {
      add({ id: 'export-before-replace-' + (branch ?? 'current'), label,
        bounds: at(b, 12, 112 + index * 48, b.w - 24, 44), action: command({ type: 'export', branch }) });
    }
    return b;
  }
  add({ id: 'load', label: view.loading ? 'Importing replay' : 'Open replay',
    bounds: slot(0), caption: short ? 'Open' : undefined, icon: short ? undefined : 'replay', disabled: view.loading || view.present !== undefined,
    action: { type: 'browse' } });
  add({ id: 'save', label: 'Export replay', bounds: slot(1), caption: short ? 'Export' : undefined,
    disabled: view.loading || view.present !== undefined, icon: short ? undefined : 'journal', action: command({ type: 'export' }) });
  const history = view.present !== undefined;
  add({ id: 'history', label: history ? 'Return to present' : 'View yesterday',
    bounds: slot(2), caption: short ? history ? 'Present' : 'Yesterday' : history && b.w < 375 ? 'Present' : undefined,
    icon: short ? undefined : 'clock', tone: 'lilac', disabled: view.loading || (!history && view.day < 2),
    action: history ? command({ type: 'present' }) : command({ type: 'inspect', tick: Math.max(0, view.tick - SLOTS_PER_DAY) }) });
  add({ id: 'go-calendar', label: 'Town calendar', bounds: slot(3), caption: short ? 'Calendar' : undefined, action: { type: 'route', page: 'calendar' } });
  add({ id: 'go-what-if', label: 'What-if replay', bounds: slot(4), caption: short ? 'What-if' : undefined, action: { type: 'route', page: 'what-if' } });
  add({ id: 'new-town', label: 'New town', bounds: slot(5), disabled: history || view.loading, action: { type: 'new-town' } });
  add({ id: 'ask-restart', label: 'Restart Town', bounds: slot(6), caption: short ? 'Restart' : undefined, action: { type: 'confirm-restart' },
    disabled: history || view.loading });
  const canCancel = view.replay?.operation === 'import';
  add({ id: 'close', label: canCancel ? 'Cancel import' : 'Close', bounds: slot(7), caption: short && canCancel ? 'Cancel' : undefined,
    tone: 'sage', action: canCancel ? command({ type: 'cancel' }) : { type: 'close' } });
  return b;
}

export function modalText(view: GuideView, replacement?: TownReplacement) {
  return replacement ? view.replay?.branches ? 'Replacement discards both branches. Each export reconstructs one fictional timeline.' :
    'Replacement discards the current run. An export can reconstruct the fictional timeline.' : view.message || (view.present === undefined ?
    'Open or export a replay, read history, or start another town.' :
    'Reading the historical record. Playback and replay files are paused here.');
}

export function drawGuide(ink: Ink, w: number, height: number, viewport: number, scroll: number,
  view: GuideView, state: GuideState, image: Illustrations, bodyHeight: number, relationshipRows: readonly number[]) {
  const inquiry = hasResidentInquiry(state.page, view);
  const bounds = guideBounds(w, inquiry);
  const { compact, resident, scene, ledger, ribbon } = bounds;
  const controls: Control<Action>[] = [];
  const add: Add = (control, paint = true) => {
    controls.push(control);
    if (paint && control.action.type !== 'entry') button(ink, control, state);
  };
  backdrop(ink, w, height);
  header(ink, scene, ledger.w, state, compact, image, add);
  let map: Rect | undefined;
  let list: Rect | undefined;
  let journalEntry: NonNullable<GuideView['journal']>['rows'][number] | undefined;
  let ribbonRows: readonly Readonly<RecordRow>[] = [];
  if (state.page === 'relationships') {
    list = drawRelationships(ink, w, view, state, image, add, relationshipRows);
  } else if (isNotebook(state.page)) {
    const notebook = drawNotebook(ink, w, state.page, view, state, image, add, bodyHeight);
    list = notebook?.list;
    journalEntry = notebook?.journalEntry;
  } else if (isTimePage(state.page)) {
    drawTimePage(ink, w, state.page, view, state, image, add);
  } else {
    map = sceneCard(ink, scene, compact, view, state, add);
    residentCard(ink, resident, compact, view, image, add, inquiry);
    ribbonRows = eventRibbon(ink, ribbon, compact, view, state, w, add);
    list = ledgerCard(ink, ledger, compact, view, state, image, add);
  }
  if (hasQuestions(state.page)) {
    const practice = state.page === 'perspective' && view.resident.age >= 18;
    const available = Math.min(ledger.w, 570);
    const width = practice ? (available - 8) / 2 : available;
    const left = (w - available) / 2;
    add({ id: 'related-questions', label: 'Related questions', bounds: rect(left, height - 58, width, 44),
      disabled: view.loading, action: { type: 'questions' } });
    if (practice) add({ id: 'resident-practice', label: 'Practice as ' + view.resident.name,
      bounds: rect(left + width + 8, height - 58, width, 44), disabled: view.loading,
      action: { type: 'questions', practice: true } });
  }
  const modalControls: Control<Action>[] = [];
  const modal = state.modal ? replayDialog(ink, w, viewport, scroll, view, state, image, control => {
    modalControls.push(control);
    button(ink, control, state);
  }) : undefined;
  return { ...bounds, map, list, journalEntry, controls, modal, modalControls, ribbonRows };
}
