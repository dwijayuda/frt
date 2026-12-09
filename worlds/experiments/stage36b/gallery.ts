import brand from '../stage36a/board-brand.webp?url';
import flowers from '../stage36a/board-flowers.webp?url';
import { SLOTS_PER_DAY } from '../../src/town-calendar.ts';
import { rect } from '../town-presenter/contract.ts';
import type { Command, Rect } from '../town-presenter/contract.ts';
import type { View, RecordRow } from '../town-presenter/projection.ts';
import { backdrop, button, controlPlate, dialogPanel, divider, emblem, lettering, listWindow, panel, picture } from './kit.ts';
import type { Control, Illustrations, Interaction } from './kit.ts';

export type GuideView = Readonly<Pick<View,
  'district' | 'tick' | 'day' | 'date' | 'present' | 'playing' | 'speed' | 'plate' | 'loading' | 'message'>> & {
    readonly rows: readonly Readonly<RecordRow>[];
    readonly resident: Readonly<Pick<View['resident'], 'name' | 'age' | 'role' | 'activity' | 'location'>> & {
      readonly portrait: string;
    };
  };

export function guideView(snapshot: View): GuideView {
  const { district, tick, day, date, present, playing, speed, plate, loading, message, rows, resident } = snapshot;
  const { name, age, role, activity, location } = resident;
  return {
    district, tick, day, date, present, playing, speed, plate, loading, message,
    rows, resident: { name, age, role, activity, location, portrait: resident.art.portrait },
  };
}

export type Action =
  | { type: 'command'; command: Command }
  | { type: 'route'; page: 'town' | 'events' }
  | { type: 'scroll'; by: number }
  | { type: 'entry'; id: string }
  | { type: 'replay' | 'close' | 'browse' };

export type GuideState = Interaction & {
  page: 'town' | 'events'; offset: number; entry: string; modal: boolean;
};
type Ink = CanvasRenderingContext2D;
type Add = (control: Control<Action>) => void;
const at = (b: Rect, x: number, y: number, w: number, h: number) => rect(b.x + x, b.y + y, w, h);
const townName = (view: GuideView) => view.district === 'campus' ? 'Hill Campus' : 'Riverside District';
const command = (value: Command): Action => ({ type: 'command', command: value });
const pageSize = (compact: boolean) => compact ? 3 : 4;

export function guideBounds(width: number) {
  const compact = width < 720;
  const margin = compact ? 9 : 18;
  const w = Math.min(width - margin * 2, 1490);
  const x = (width - w) / 2;
  const top = compact ? 69 : 82;
  const mapW = compact ? w : Math.round(w * .725) - 8;
  const mapH = compact ? Math.min(324, Math.round(w * .55)) : Math.max(336, Math.min(470, Math.round(mapW * .438)));
  const scene = rect(x, top, mapW, mapH + (compact ? 106 : 58));
  const resident = compact ? rect(x, scene.y + scene.h + 9, w, 167) :
    rect(x + mapW + 11, top, w - mapW - 11, scene.h);
  const ledger = rect(x, resident.y + resident.h + 13, w, compact ? 514 : 370);
  return { compact, scene, resident, ledger, rowsPerPage: pageSize(compact), height: ledger.y + ledger.h + 15 };
}

function header(ink: Ink, scene: Rect, total: number, local: GuideState, compact: boolean, image: Illustrations, add: Add) {
  const x = scene.x;
  picture(ink, image(brand), rect(x + 1, 9, compact ? 54 : 86, compact ? 50 : 60), false);
  const titleX = x + (compact ? 59 : 92);
  lettering(ink, 'FRT Worlds / Living Town', rect(titleX, compact ? 13 : 10, compact ? scene.w - 111 : 360, compact ? 36 : 45),
    compact ? 24 : 38, 'serif');
  lettering(ink, 'Riverside Field Guide', rect(titleX, compact ? 39 : 51, 175, 25), compact ? 11 : 14, 'bold', '#594630');
  const left = compact ? x + total - 44 : x + total - 348;
  if (!compact) {
    add({ id: 'town', bounds: rect(left, 18, 92, 44), label: 'Town',
      icon: 'town', selected: local.page === 'town', action: { type: 'route', page: 'town' } });
    add({ id: 'events', bounds: rect(left + 100, 18, 100, 44), label: 'Events',
      icon: 'events', selected: local.page === 'events', action: { type: 'route', page: 'events' } });
  }
  add({ id: 'replay', bounds: rect(compact ? left : left + 212, compact ? 12 : 18, compact ? 44 : 136, 44),
    label: 'Replay & history', caption: compact ? '' : 'Replay', icon: 'replay', action: { type: 'replay' } });
}

function sceneCard(ink: Ink, b: Rect, compact: boolean, view: GuideView, image: Illustrations, add: Add) {
  panel(ink, b);
  const photo = at(b, 4, compact ? 4 : 54, b.w - 8, b.h - (compact ? 104 : 58));
  picture(ink, image(view.plate), photo);
  const headline = at(b, 12, compact ? photo.h + 15 : 9, compact ? b.w - 24 : 216, 34);
  emblem(ink, 'pin', headline.x, headline.y + 5, 20);
  lettering(ink, townName(view), at(headline, 25, 0, headline.w - 25, 33), compact ? 26 : 31, 'serif');
  const y = compact ? b.y + b.h - 48 : b.y + 5;
  const controlW = 44;
  const right = b.x + b.w - 8;
  const buttonsW = 3 * controlW + 8;
  const left = right - buttonsW;
  const dateW = Math.min(230, left - b.x - (compact ? 16 : 220));
  const dateX = compact ? b.x + 8 : left - dateW - 8;
  const stamp = rect(dateX, y, dateW, 44);
  panel(ink, stamp, view.present === undefined ? 'apricot' : 'lilac', 'tab');
  const hasIcon = dateW > 153;
  if (hasIcon) emblem(ink, view.present === undefined ? 'sun' : 'clock', dateX + 8, y + 12, 18);
  const [weekday, , phase] = view.date.split(' · ');
  const date = (view.present === undefined ? 'Day ' : 'Past · Day ') + view.day + ' · ' +
    (dateW > 188 ? weekday.slice(0, 3) + ' · ' : '') + phase;
  lettering(ink, date, rect(dateX + (hasIcon ? 31 : 7), y + 13, dateW - (hasIcon ? 37 : 14), 31),
    dateW < 145 ? 12 : 13, 'bold');
  add({ id: 'play', bounds: rect(left, y, controlW, 44), label: view.playing ? 'Pause' : 'Play',
    caption: '', icon: view.playing ? 'pause' : 'play', selected: view.playing,
    disabled: view.present !== undefined || view.loading, action: command({ type: 'play' }) });
  add({ id: 'step', bounds: rect(left + 48, y, controlW, 44), label: 'Next moment',
    caption: '', icon: 'step', disabled: view.present !== undefined || view.loading, action: command({ type: 'step' }) });
  add({ id: 'speed', bounds: rect(left + 96, y, controlW, 44), label: 'Playback speed ' + view.speed + '×',
    caption: view.speed + '×', tone: 'apricot', action: command({ type: 'speed', speed: view.speed === 1 ? 2 : view.speed === 2 ? 4 : 1 }) });
}

function residentCard(ink: Ink, b: Rect, compact: boolean, view: GuideView, image: Illustrations) {
  panel(ink, b);
  const portrait = compact ? 78 : 112;
  const resident = view.resident;
  const face = at(b, 10, 8, portrait, portrait);
  panel(ink, face, 'apricot');
  picture(ink, image(resident.portrait), face);
  lettering(ink, resident.name, at(b, portrait + 21, compact ? 12 : 14, b.w - portrait - 28, 48),
    compact ? 31 : 42, 'serif');
  lettering(ink, [resident.age, resident.role].filter(Boolean).join(' · '),
    at(b, portrait + 21, compact ? 48 : 63, b.w - portrait - 28, 39), compact ? 12 : 14, 'bold');
  const activity = at(b, 8, portrait + 16, b.w - 16, compact ? 65 : 109);
  panel(ink, activity, 'ivory');
  emblem(ink, 'activity', activity.x + 9, activity.y + 7, 21);
  lettering(ink, 'Current activity', at(activity, 36, 6, activity.w - 44, 28), compact ? 21 : 26, 'serif');
  lettering(ink, resident.activity + (resident.location ? ' · ' + resident.location : ''),
    at(activity, 11, compact ? 30 : 42, activity.w - 22, compact ? 32 : 52), compact ? 13 : 16);
  if (compact) return;

  const recentY = activity.y + activity.h + 11;
  emblem(ink, 'clock', b.x + 13, recentY, 21);
  lettering(ink, 'Recent events', rect(b.x + 42, recentY - 4, b.w - 52, 34), 26, 'serif');
  const rowH = b.h < 440 ? 42 : 47;
  view.rows.slice(0, 3).forEach((row, i) => {
    const y = recentY + 29 + i * rowH;
    divider(ink, b.x + 10, y, b.w - 20);
    emblem(ink, 'leaf', b.x + 13, y + 10, 13);
    lettering(ink, row.text, rect(b.x + 34, y + 6, b.w - 47, rowH - 7), 13);
  });
  picture(ink, image(flowers), at(b, b.w - 122, b.h - 58, 120, 55), false);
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
  lettering(ink, 'Event timeline', at(b, 44, 8, b.w - 52, 38), compact ? 27 : 34, 'serif');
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

function replayDialog(ink: Ink, w: number, viewport: number, scroll: number, view: GuideView, image: Illustrations, add: Add) {
  const b = dialogPanel(ink, rect(0, scroll, w, viewport), 464, 266);
  picture(ink, image(flowers), at(b, b.w - 107, 4, 99, 48), false);
  emblem(ink, 'replay', b.x + 13, b.y + 18, 25);
  lettering(ink, 'Replay & history', at(b, 45, 10, b.w - 58, 45), 33, 'serif');
  lettering(ink, modalText(view), at(b, 14, 59, b.w - 28, 48), 14);
  const half = (b.w - 30) / 2;
  add({ id: 'load', label: view.loading ? 'Importing replay' : 'Open replay',
    bounds: at(b, 12, 112, half, 44), icon: 'replay', disabled: view.loading || view.present !== undefined,
    action: { type: 'browse' } });
  add({ id: 'save', label: 'Export replay', bounds: at(b, 18 + half, 112, half, 44),
    disabled: view.loading || view.present !== undefined, icon: 'journal', action: command({ type: 'export' }) });
  const history = view.present !== undefined;
  add({ id: 'history', label: history ? 'Return to present' : 'View yesterday',
    bounds: at(b, 12, 162, b.w - 24, 44), icon: 'clock', tone: 'lilac', disabled: view.loading || (!history && view.day < 2),
    action: history ? command({ type: 'present' }) : command({ type: 'inspect', tick: Math.max(0, view.tick - SLOTS_PER_DAY) }) });
  add({ id: 'close', label: view.loading ? 'Cancel import' : 'Close', bounds: at(b, 12, 212, b.w - 24, 44),
    tone: 'sage', action: view.loading ? command({ type: 'cancel' }) : { type: 'close' } });
  return b;
}

export function modalText(view: GuideView) {
  return view.message || (view.present === undefined ?
    'Open or save a Calendar replay, or read the town at an earlier moment.' :
    'Reading the historical record. Playback and replay files are paused here.');
}

export function drawGuide(ink: Ink, w: number, viewport: number, scroll: number, view: GuideView, state: GuideState, image: Illustrations) {
  const bounds = guideBounds(w);
  const { compact, resident, scene, ledger } = bounds;
  const controls: Control<Action>[] = [];
  const add: Add = control => {
    controls.push(control);
    if (control.action.type !== 'entry') button(ink, control, state);
  };
  backdrop(ink, w, Math.max(bounds.height, viewport));
  header(ink, scene, ledger.w, state, compact, image, add);
  sceneCard(ink, scene, compact, view, image, add);
  residentCard(ink, resident, compact, view, image);
  const list = ledgerCard(ink, ledger, compact, view, state, image, add);
  const modalControls: Control<Action>[] = [];
  const modal = state.modal ? replayDialog(ink, w, viewport, scroll, view, image, control => {
    modalControls.push(control);
    button(ink, control, state);
  }) : undefined;
  return { ...bounds, list, controls, modal, modalControls };
}
