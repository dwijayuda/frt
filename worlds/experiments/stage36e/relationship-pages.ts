import flowers from '../stage36a/board-flowers.webp?url';
import { rect } from '../town-presenter/contract.ts';
import type { Rect } from '../town-presenter/contract.ts';
import { controlPlate, divider, emblem, lettering, listWindow, panel, picture } from './kit.ts';
import type { Control, Illustrations } from './kit.ts';
import type { Action, Add, GuideState, GuideView } from './gallery.ts';

type Ink = CanvasRenderingContext2D;
type Relations = NonNullable<GuideView['relationships']>;
type Person = Relations['anchor'];
const at = (b: Rect, x: number, y: number, w: number, h: number) => rect(b.x + x, b.y + y, w, h);
export const graphPageSize = (width: number) => width <= 850 ? 4 : 6;

export function relationshipBounds(width: number, rows: readonly number[] = [], list = false) {
  const compact = width <= 850;
  const w = Math.min(1490, width - (compact ? 18 : 36));
  const page = rect((width - w) / 2, compact ? 69 : 82, w, 0);
  const gap = 12;
  const graphW = compact ? w - 24 : Math.round((w - 24 - gap) * .39);
  const hero = compact ? at(page, 12, 128, graphW, 137) :
    at(page, 12 + graphW + gap, 124, w - 24 - gap - graphW, 164);
  const graph = compact ? at(page, 12, 275, graphW, list ? 325 : 410) : at(page, 12, 124, graphW, 514);
  const timeline = rect(hero.x, (compact ? graph.y + graph.h : hero.y + hero.h) + gap, hero.w,
    Math.max(277, 167 + rows.reduce((sum, row) => sum + row, 0)));
  page.h = Math.max(graph.y + graph.h, timeline.y + timeline.h) - page.y + 13;
  return { compact, page, hero, graph, timeline, height: page.y + page.h + 12 };
}

function shapeNode(ink: Ink, b: Rect, person: Person, image: Illustrations, chosen: boolean, focus: boolean,
  edge = b.w >= 80 ? 63 : 52) {
  const medallion = at(b, (b.w - edge) / 2, 3, edge, edge);
  panel(ink, medallion, chosen ? 'sage' : 'ivory', 'panel');
  picture(ink, image(person.portrait), at(medallion, 3, 3, edge - 6, edge - 6), true, 8);
  if (focus || chosen) {
    ink.beginPath();
    ink.roundRect(medallion.x + 1, medallion.y + 1, medallion.w - 2, medallion.h - 2, 11);
    ink.strokeStyle = focus ? '#2b542b' : '#746543';
    ink.lineWidth = focus ? 2 : 1.5;
    ink.stroke();
  }
  lettering(ink, person.name, at(b, 1, edge + 4, b.w - 2, 26), edge > 52 ? 19 : 17, 'serif', undefined, true);
}

function network(ink: Ink, b: Rect, width: number, r: Relations, state: GuideState, image: Illustrations, add: Add) {
  const compact = width <= 850;
  const count = graphPageSize(width);
  const window = listWindow(r.nodes.length, count, state.networkOffset);
  const visible = r.nodes.slice(window.start, window.end);
  panel(ink, b, 'ivory', 'page');
  emblem(ink, 'network', b.x + 12, b.y + 14, 23);
  lettering(ink, 'Connection network', at(b, 44, 7, b.w - 55, 40), compact ? 26 : 34, 'serif');
  lettering(ink, r.nodes.length + ' recorded connection' + (r.nodes.length === 1 ? '' : 's'),
    at(b, 13, 54, b.w - 115, 35), compact ? 11 : 13, 'bold');
  add({ id: 'network-view', bounds: at(b, b.w - 99, 48, 88, 44), label: state.networkList ? 'Show network' : 'Show connection list',
    caption: state.networkList ? 'Network' : 'List view', action: { type: 'relationship-list' } });

  const controls: Control<Action>[] = [];
  if (!visible.length) {
    lettering(ink, 'No connections in this view through the cutoff.', at(b, 14, 126, b.w - 28, 75), 15);
  } else if (state.networkList) {
    const cols = 2;
    const rowW = (b.w - 30) / cols;
    visible.forEach((person, i) => {
      const bounds = at(b, 11 + i % cols * rowW, 111 + Math.floor(i / cols) * 77, rowW - 6, 67);
      const control: Control<Action> = { id: 'connection-' + person.id, bounds, label: 'Read records with ' + person.name,
        selected: person.id === r.counterpart?.id, action: { type: 'relationship-pair', person: person.id } };
      controls.push(control);
      controlPlate(ink, control, state, 'panel');
      const size = compact ? 32 : 50;
      picture(ink, image(person.portrait), at(bounds, 5, (bounds.h - size) / 2, size, size), true, 7);
      lettering(ink, person.name, at(bounds, size + 11, 21, bounds.w - size - 16, 28), compact ? 19 : 24, 'serif');
    });
  } else {
    const cx = b.x + b.w / 2, cy = b.y + (compact ? 220 : 266);
    const orbitX = Math.min(b.w / 2 - (compact ? 47 : 54), compact ? 116 : 189);
    const orbitY = compact ? 96 : 127;
    const nw = compact ? 66 : 83, nh = compact ? 76 : 88;
    visible.forEach((person, i) => {
      const angle = -(compact ? 3 : 2) * Math.PI / 4 + i * Math.PI * 2 / visible.length;
      const x = cx + Math.cos(angle) * orbitX, y = cy + Math.sin(angle) * orbitY;
      const dx = cx - x, dy = cy - y;
      const edge = 1 / Math.max(Math.abs(dx) / (nw / 2), Math.abs(dy) / (nh / 2));
      ink.beginPath();
      ink.moveTo(cx, cy);
      ink.lineTo(x + dx * edge, y + dy * edge);
      ink.lineWidth = 1.35;
      ink.strokeStyle = '#8f825c';
      ink.stroke();
      controls.push({ id: 'connection-' + person.id, bounds: rect(x - nw / 2, y - nh / 2, nw, nh),
        label: 'Read records with ' + person.name, selected: person.id === r.counterpart?.id,
        action: { type: 'relationship-pair', person: person.id } });
    });
    const center = rect(cx - 46, cy - 48, 92, 92);
    panel(ink, center, 'apricot');
    shapeNode(ink, center, r.anchor, image, true, false);
    for (const [i, control] of controls.entries()) {
      shapeNode(ink, control.bounds, visible[i], image, !!control.selected, state.focus === control.id);
    }
  }
  for (const control of controls) add(control, false);
  const y = b.h - 55;
  const buttonW = Math.min(116, (b.w - 30) / 2);
  add({ id: 'network-previous', bounds: at(b, 10, y, buttonW, 44), label: 'Earlier connection names', caption: '‹ Previous',
    disabled: !window.canRetreat, action: { type: 'relationship-network-page', by: -count } });
  add({ id: 'network-next', bounds: at(b, b.w - buttonW - 10, y, buttonW, 44), label: 'Later connection names', caption: 'More ›',
    disabled: !window.canAdvance, action: { type: 'relationship-network-page', by: count } });
  const centerW = b.w - 34 - 2 * buttonW;
  if (centerW >= 58 && visible.length) {
    lettering(ink, String(window.start + 1) + '–' + window.end + ' of ' + r.nodes.length,
      at(b, 17 + buttonW, y + 13, centerW, 20), 12, 'bold', undefined, true);
  }
}

function scopeButtons(b: Rect, compact: boolean, r: Relations, add: Add) {
  const w = compact ? (b.w - 36) / 3 : 151;
  const button = (id: string, i: number, label: string, caption: string, selected: boolean, owner?: number, disabled?: boolean) => {
    add({ id, bounds: at(b, 12 + i * (w + 6), compact ? 72 : 67, w, 44), label, caption, selected, disabled,
      action: { type: 'relationship-scope', owner } });
  };
  button('relationships-public', 0, 'Public record', compact ? 'Public' : 'Public record', r.scope === 'public');
  button('relationships-owner', 1, r.anchor.name + '’s view', compact ? r.anchor.name : r.anchor.name + '’s view',
    r.scope === 'resident', r.anchor.id);
  const other = r.counterpart;
  button('relationships-reverse', 2, other ? other.name + '’s view' : 'Other resident’s view',
    other ? (compact ? other.name : other.name + '’s view') : 'Other view', false, other?.id, !other);
}

function pair(ink: Ink, b: Rect, r: Relations, compact: boolean, image: Illustrations) {
  panel(ink, b, 'ivory', 'page');
  const spread = Math.min(b.w, 474);
  const zone = Math.min(compact ? 76 : 107, spread * .22);
  const side = (b.w - spread) / 2 + 11;
  if (!compact && side >= 85) {
    picture(ink, image(flowers), at(b, 16, b.h - 68, Math.min(122, side - 18), 61), false);
    picture(ink, image(flowers), at(b, b.w - Math.min(122, side - 18) - 16, b.h - 68, Math.min(122, side - 18), 61), false);
  }
  const edge = compact ? 52 : 84;
  shapeNode(ink, at(b, side, compact ? 16 : 19, zone, 112), r.anchor, image, true, false, edge);
  const right = b.w - zone - side;
  if (r.counterpart) shapeNode(ink, at(b, right, compact ? 16 : 19, zone, 112), r.counterpart, image, false, false, edge);
  const x = side + zone + 7, centerW = b.w - 2 * x;
  lettering(ink, r.scope === 'public' ? 'Public record' : r.anchor.name + '’s view',
    at(b, x, compact ? 28 : 26, centerW, 48), compact ? 23 : 36, 'serif', undefined, true);
  if (r.counterpart) {
    const connected = r.nodes.some(node => node.id === r.counterpart?.id);
    const center = b.x + b.w / 2;
    const span = Math.min(centerW / 2 - 3, compact ? 32 : 69);
    const y = b.y + (compact ? 75 : 88);
    if (connected) {
      ink.strokeStyle = '#605535';
      ink.lineWidth = 1.6;
      ink.beginPath();
      ink.moveTo(center - span, y);
      ink.lineTo(center + span, y);
      if (r.scope === 'resident') {
        ink.lineTo(center + span - 7, y - 5);
        ink.moveTo(center + span, y);
        ink.lineTo(center + span - 7, y + 5);
      }
      ink.stroke();
    }
    lettering(ink, !connected ? 'No shared entries' : r.scope === 'public' ? 'Shared public entries' : 'Known to ' + r.anchor.name,
      at(b, x, compact ? 89 : 103, centerW, 43), compact ? 10 : 13, 'bold', undefined, true);
  } else {
    lettering(ink, 'Choose a connection', at(b, x, compact ? 79 : 92, centerW, 37), 12, 'bold', undefined, true);
  }
}

function timeline(ink: Ink, b: Rect, r: Relations, view: GuideView, state: GuideState, rows: readonly number[], compact: boolean, add: Add) {
  panel(ink, b, 'ivory', 'page');
  emblem(ink, 'clock', b.x + 13, b.y + 15, 24);
  lettering(ink, 'Relationship history', at(b, 45, 7, b.w - 58, 41), compact ? 28 : 35, 'serif');
  const stamp = at(b, 11, 54, b.w - 22, 35);
  panel(ink, stamp, 'lilac', 'tab');
  const date = compact ? 'Day ' + view.day + ' · ' + view.date.split(' · ').at(-1) : view.date;
  lettering(ink, 'Cutoff · ' + date, at(stamp, 10, 8, stamp.w - 20, 20), compact ? 12 : 14, 'bold');
  let y = 106;
  if (rows.length > 1) {
    ink.beginPath();
    ink.moveTo(b.x + 20, b.y + y + 10);
    ink.lineTo(b.x + 20, b.y + y + 10 + rows.slice(0, -1).reduce((sum, height) => sum + height, 0));
    ink.lineWidth = 1;
    ink.strokeStyle = '#aa966d';
    ink.stroke();
  }
  if (!r.rows.length) lettering(ink, 'No recorded moments for this pair in this view.', at(b, 14, y, b.w - 28, 65), 14);
  for (const [i, row] of r.rows.entries()) {
    const height = rows[i];
    ink.fillStyle = '#77804e';
    ink.strokeStyle = '#4f5035';
    ink.lineWidth = 1;
    ink.beginPath();
    ink.arc(b.x + 20, b.y + y + 10, 4.5, 0, Math.PI * 2);
    ink.fill();
    ink.stroke();
    lettering(ink, 'Day ' + row.day + ' · ' + row.date.split(' · ').at(-1),
      at(b, 36, y, b.w - 47, 21), 12, 'bold');
    lettering(ink, row.text, at(b, 36, y + 21, b.w - 49, height - 27), compact ? 14 : 16);
    divider(ink, b.x + 36, b.y + y + height - 6, b.w - 49);
    y += height;
  }
  const w = Math.min(132, (b.w - 34) / 2);
  add({ id: 'relationship-newer', bounds: at(b, 11, b.h - 55, w, 44), label: 'Newer relationship entries',
    caption: '‹ Newer', disabled: state.relationshipPage === 1, action: { type: 'relationship-page', direction: -1 } });
  add({ id: 'relationship-older', bounds: at(b, b.w - w - 11, b.h - 55, w, 44), label: 'Older relationship entries',
    caption: 'Older ›', disabled: !r.next, action: { type: 'relationship-page', direction: 1 } });
  const centerW = b.w - 34 - 2 * w;
  if (centerW >= 45) lettering(ink, 'Page ' + state.relationshipPage,
    at(b, w + 17, b.h - 43, centerW, 22), 12, 'bold', undefined, true);
}

export function drawRelationships(ink: Ink, width: number, view: GuideView, state: GuideState,
  image: Illustrations, add: Add, rows: readonly number[]) {
  const r = view.relationships;
  if (!r) return undefined;
  const layout = relationshipBounds(width, rows, state.networkList);
  const { compact, page, hero, graph, timeline: records } = layout;
  panel(ink, page, 'ivory', 'page');
  emblem(ink, 'network', page.x + 13, page.y + 14, compact ? 23 : 31);
  lettering(ink, 'Relationships', at(page, compact ? 43 : 55, 4, page.w - (compact ? 97 : 58), 60), compact ? 33 : 48, 'serif');
  if (!compact) {
    picture(ink, image(flowers), at(page, 280, 6, 86, 44), false);
  }
  add({ id: 'relationship-back', bounds: compact ? at(page, page.w - 55, 10, 44, 44) : at(page, page.w - 132, 64, 119, 44),
    label: 'Back to resident overview', caption: compact ? '‹' : '‹ Overview',
    action: { type: 'route', page: 'perspective', focus: 'open-relationships' } });
  scopeButtons(page, compact, r, add);
  pair(ink, hero, r, compact, image);
  network(ink, graph, width, r, state, image, add);
  timeline(ink, records, r, view, state, rows, compact, add);
  return records;
}
