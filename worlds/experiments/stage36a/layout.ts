import type { View, RecordRow } from './projection.ts';
import type { Command, Screen } from './session.ts';
import { backdrop, colors, emblem, font, frame, paragraph, rect, text } from './paper.ts';
import type { Emblem, Ink, Rect } from './paper.ts';

export type Action = Command | { type: 'zoom' | 'accessible' } |
  { type: 'scroll'; by: number } | { type: 'choose-file' } | { type: 'cutoff'; offset: number };
export type Control = { id: string; label: string; bounds: Rect; action: Action; active?: boolean; disabled?: boolean };
type Layout = { map?: Rect; records?: Rect; controls: Control[]; chrome: HTMLCanvasElement };
export type Images = (url?: string) => HTMLImageElement | undefined;
export const controlsHeight = 44;
const screens: { id: Screen; label: string }[] = [
  { id: 'town', label: 'Town' }, { id: 'residents', label: 'Residents' },
  { id: 'journal', label: 'Journal' }, { id: 'events', label: 'Events' },
  { id: 'replay', label: 'Replay' },
];

export function compose(chrome: HTMLCanvasElement, width: number, height: number, scale: number,
  view: View, images: Images, offset: number, zoom: number, focused: string, mode: string): Layout {
  const ctx = chrome.getContext('2d')!;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, width, height);
  backdrop(ctx, width, height);
  const phone = width <= 850;
  const pad = phone ? 10 : 17;
  const whole = width - 2 * pad;
  const controls: Control[] = [];
  let map: Rect | undefined;
  let records: Rect | undefined;
  const button = (id: string, label: string, bounds: Rect, action: Action,
    options: { caption?: string; icon?: Emblem; active?: boolean; disabled?: boolean; tab?: boolean } = {}) => {
    controls.push({ id, label, bounds, action, active: options.active, disabled: options.disabled });
    if (options.disabled) ctx.globalAlpha = 0.62;
    frame(ctx, bounds, options.active);
    const { x, y, w, h } = bounds;
    const caption = options.caption ?? label;
    const size = options.tab && phone ? 11 : 13;
    font(ctx, size, false, true);
    const length = ctx.measureText(caption).width;
    if (options.icon && (options.tab && phone || !caption)) {
      emblem(ctx, options.icon, x + (w - 20) / 2, y + (caption ? 4 : (h - 20) / 2), 20);
      text(ctx, caption, x + (w - length) / 2, y + h - 17, size, false, true);
    } else {
      const icon = options.icon ? 22 : 0;
      const left = x + Math.max(6, (w - length - icon) / 2);
      if (options.icon) emblem(ctx, options.icon, left, y + (h - 18) / 2, 18);
      paragraph(ctx, caption, rect(left + icon, y + (h - 16) / 2, w - (left - x) - icon - 4, 18), size, false, true);
    }
    ctx.globalAlpha = 1;
    if (id === focused) {
      ctx.strokeStyle = '#69422d';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
    }
  };
  const drawImage = (url: string | undefined, b: Rect, frameIndex?: number) => {
    const image = images(url);
    if (!image) return;
    if (frameIndex === undefined) ctx.drawImage(image, b.x, b.y, b.w, b.h);
    else ctx.drawImage(image, image.width / 4 * frameIndex, 0, image.width / 4, image.height, b.x, b.y, b.w, b.h);
  };
  const renderRows = (rows: RecordRow[], b: Rect, horizontal: boolean) => {
    records = b;
    const count = horizontal ? Math.max(1, Math.floor((b.w - 95) / 220)) : Math.max(1, Math.floor(b.h / 70));
    const visible = rows.slice(Math.min(Math.max(0, rows.length - count), offset), offset + count);
    if (!rows.length) text(ctx, 'No records at this cutoff.', b.x + 8, b.y + 12);
    visible.forEach((row, index) => {
      const card = horizontal ? rect(b.x + 47 + index * ((b.w - 94) / count), b.y, (b.w - 94) / count - 3, b.h) :
        rect(b.x, b.y + index * 70, b.w, 66);
      frame(ctx, card, row.kind === 'meeting');
      if (horizontal) emblem(ctx, 'leaf', card.x + 8, card.y + 7, 16);
      paragraph(ctx, row.date, rect(card.x + (horizontal ? 29 : 12), card.y + 8, card.w - (horizontal ? 35 : 23), 16), 11, false, true);
      paragraph(ctx, row.text, rect(card.x + 12, card.y + 25, card.w - 24, card.h - 27), 13);
    });
    if (horizontal) {
      button('newer', 'Newer events', rect(b.x, b.y + 4, 44, 44), { type: 'scroll', by: -count }, { caption: '‹', disabled: offset === 0 });
      button('older', 'Older events', rect(b.x + b.w - 44, b.y + 4, 44, 44), { type: 'scroll', by: count }, { caption: '›', disabled: offset + count >= rows.length });
    } else {
      button('newer', 'Newer records', rect(b.x, b.y + b.h + 4, Math.min(158, b.w / 2 - 3), 44), { type: 'scroll', by: -count }, { disabled: offset === 0 });
      button('older', 'Older records', rect(b.x + b.w - Math.min(158, b.w / 2 - 3), b.y + b.h + 4, Math.min(158, b.w / 2 - 3), 44), { type: 'scroll', by: count }, { disabled: offset + count >= rows.length });
    }
  };

  emblem(ctx, 'town', pad + 2, 14, phone ? 33 : 42);
  const phoneTitle = width < 361 && view.present !== undefined && view.screen !== 'replay' ? 24 : 33;
  text(ctx, phone ? 'Living Town' : 'FRT Worlds / Living Town', pad + (phone ? 43 : 54), phone ? 9 : 10, phone ? phoneTitle : 36, true);
  if (!phone) text(ctx, 'A social world shaped by the lives of its residents', pad + 57, 48, 12);
  button('accessible', mode === 'canvas' ? 'Readable controls' : 'Illustrated controls',
    rect(width - pad - (phone ? 91 : 152), 10, phone ? 91 : 152, 44), { type: 'accessible' },
    { caption: mode === 'canvas' ? (phone ? 'Text mode' : 'Text mode') : 'Illustrated view' });
  const navY = phone ? height - 57 : 15;
  const navX = phone ? pad : Math.max(pad + 356, width / 2 - 238);
  const tabWidth = phone ? whole / screens.length : Math.min(112, (width - navX - 180) / screens.length);
  screens.forEach(({id, label}, index) => button(id, label,
    rect(navX + index * tabWidth, navY, tabWidth - 3, phone ? 49 : 44),
    { type: 'screen', screen: id }, { icon: id, active: view.screen === id, tab: true }));

  const top = phone ? 64 : 70;
  if (view.screen === 'town') {
    const mapWidth = phone ? whole : Math.min(whole - 260, Math.round(whole * .718));
    const mapY = top + 50;
    map = rect(pad, mapY, mapWidth, Math.round(mapWidth * 2 / 3));
    const sidebar = phone ? rect(pad, map.y + map.h + 58, whole, 218) :
      rect(pad + mapWidth + 10, top, whole - mapWidth - 10, map.h + 50);
    const districtName = view.district === 'riverside' ? 'Riverside District' : 'Hill Campus';
    const districtWidth = phone ? Math.min(174, whole - 141) : 218;
    button('district', 'Switch to ' + (view.district === 'riverside' ? 'Hill Campus' : 'Riverside'),
      rect(pad, top, districtWidth, 44), { type: 'district', district: view.district === 'riverside' ? 'campus' : 'riverside' },
      { disabled: !view.connected, icon: 'leaf', active: true, caption: districtName + ' ▾' });
    button('zoom', zoom === 1 ? 'Zoom map' : 'Reset zoom', rect(pad + districtWidth + 4, top, 52, 44), { type: 'zoom' },
      { caption: zoom === 1 ? 'Zoom' : '1×' });
    if (!phone) paragraph(ctx, view.date,
      rect(pad + districtWidth + 65, top + 3, Math.max(70, mapWidth - districtWidth - 303), 40), 13, false, true);
    else {
      const [, date, phase] = view.date.split(' · ');
      if (date && phase) {
        text(ctx, date, pad + districtWidth + 62, top + 5, 11, false, true);
        text(ctx, phase, pad + districtWidth + 62, top + 21, 12);
      } else paragraph(ctx, view.date, rect(pad + districtWidth + 62, top + 1, whole - districtWidth - 62, 39), 12, false, true);
    }
    frame(ctx, rect(map.x - 2, map.y - 2, map.w + 4, map.h + 4));
    ctx.clearRect(map.x, map.y, map.w, map.h);

    const right = map.x + map.w;
    const transportX = phone ? pad : right - 232;
    const transportY = phone ? map.y + map.h + 6 : top;
    const locked = view.present !== undefined || view.loading;
    button('play', view.playing ? 'Pause' : 'Play', rect(transportX, transportY, 44, 44), { type: 'play' },
      { caption: '', icon: view.playing ? 'pause' : 'play', active: view.playing, disabled: locked });
    button('step', 'Advance one slot', rect(transportX + 46, transportY, 44, 44), { type: 'step' },
      { caption: '', icon: 'step', disabled: locked });
    for (const [i, speed] of ([1, 2, 4] as const).entries()) {
      button('speed' + speed, 'Speed ' + speed + '×', rect(transportX + 93 + i * 46, transportY, 44, 44),
        { type: 'speed', speed }, { active: view.speed === speed, caption: speed + '×', disabled: locked });
    }
    if (phone && whole >= 293) {
      paragraph(ctx, view.present !== undefined ? 'History' : view.playing ? 'Live' : 'Paused',
        rect(transportX + 235, transportY + 13, whole - 235, 20), 13);
    }

    frame(ctx, sidebar);
    const inset = sidebar.x + 13;
    const portraitSize = phone ? 61 : 81;
    frame(ctx, rect(inset, sidebar.y + 13, portraitSize, portraitSize));
    drawImage(view.resident.art.portrait, rect(inset + 3, sidebar.y + 16, portraitSize - 6, portraitSize - 6));
    text(ctx, view.resident.name, inset + portraitSize + 10, sidebar.y + 12, phone ? 30 : 37, true);
    paragraph(ctx, view.resident.role, rect(inset + portraitSize + 11, sidebar.y + (phone ? 46 : 55),
      sidebar.w - portraitSize - 37, 42), 13);
    const activityY = sidebar.y + (phone ? 83 : 114);
    text(ctx, 'Current activity', inset, activityY, 24, true);
    const poses = { study: 0, work: 1, greet: 2, listen: 3 };
    const pose = view.resident.pose;
    drawImage(pose ? view.resident.art.activities : view.resident.art.atlas, rect(inset + 1, activityY + 26, 34, 49), pose ? poses[pose] : 0);
    paragraph(ctx, view.resident.activity, rect(inset + 45, activityY + 26, sidebar.w - 73, 36), 14, false, true);
    paragraph(ctx, view.followContext || view.resident.location,
      rect(inset + 45, activityY + 46, sidebar.w - 73, 34), 12);
    const actions = sidebar.y + (phone ? 162 : 204);
    const half = (sidebar.w - 30) / 2;
    button('follow', view.following ? 'Stop following' : 'Follow ' + view.resident.name, rect(inset, actions, half, 44),
      { type: 'follow' }, { caption: view.following ? 'Following' : 'Follow', active: view.following, disabled: !view.connected });
    button('open-journal', 'Open ' + view.resident.name + '’s journal', rect(inset + half + 4, actions, half, 44),
      { type: 'screen', screen: 'journal' }, { caption: 'Journal', icon: 'journal' });
    if (!phone && sidebar.h > 460) {
      const recent = sidebar.y + 270;
      text(ctx, 'Recent public events', inset, recent, 25, true);
      view.rows.slice(0, 3).forEach((row, index) => {
        emblem(ctx, 'leaf', inset, recent + 37 + index * 65, 17);
        paragraph(ctx, row.text, rect(inset + 24, recent + 35 + index * 65, sidebar.w - 52, 52), 13);
      });
    }
    const timelineY = phone ? sidebar.y + sidebar.h + 9 : map.y + map.h + 8;
    text(ctx, view.following ? 'Public events for ' + view.resident.name : 'Event timeline',
      pad + 26, timelineY, 24, true);
    emblem(ctx, 'events', pad + 2, timelineY + 3, 18);
    renderRows(view.rows, rect(pad, timelineY + 27, whole, 63), true);
  } else {
    const paper = rect(pad, top + 5, whole, height - top - (phone ? 75 : 24));
    frame(ctx, paper);
    const inner = rect(paper.x + 15, paper.y + 17, paper.w - 30, paper.h - 34);
    if (view.screen === 'residents') {
      text(ctx, 'Town residents', inner.x, inner.y, 34, true);
      const columns = Math.max(1, Math.floor((inner.w + 4) / 170));
      const rows = Math.max(1, Math.floor((inner.h - 100) / 67));
      const page = columns * rows;
      const start = Math.min(Math.max(0, view.roster.length - page), offset);
      view.roster.slice(start, start + page).forEach((resident, index) => {
        const w = inner.w / columns - 6;
        const b = rect(inner.x + (index % columns) * (w + 6), inner.y + 47 + Math.floor(index / columns) * 67, w, 62);
        button('resident-' + resident.id, resident.name, b, { type: 'select', id: resident.id },
          { caption: '', active: view.selected === resident.id });
        drawImage(resident.portrait, rect(b.x + 6, b.y + 6, 50, 50));
        paragraph(ctx, resident.name, rect(b.x + 66, b.y + 22, b.w - 72, 30), 15, false, true);
      });
      records = rect(inner.x, inner.y + 47, inner.w, rows * 67);
      button('newer', 'Previous residents', rect(inner.x, records.y + records.h + 4, 134, 44),
        { type: 'scroll', by: -page }, { disabled: offset === 0 });
      button('older', 'More residents', rect(inner.x + inner.w - 132, records.y + records.h + 4, 132, 44),
        { type: 'scroll', by: page }, { disabled: offset + page >= view.roster.length });
    } else if (view.screen === 'journal' || view.screen === 'events') {
      const journal = view.screen === 'journal';
      text(ctx, journal ? view.resident.name + '’s journal' : 'Public event records', inner.x, inner.y, 34, true);
      if (journal) drawImage(view.resident.art.portrait, rect(inner.x + inner.w - 60, inner.y, 55, 55));
      paragraph(ctx, (journal ? 'Known to ' + view.resident.name : view.following ? 'Public events for ' + view.resident.name : 'Town-wide public events') +
        ' · Through ' + view.date, rect(inner.x, inner.y + 42, inner.w - (journal ? 65 : 0), 48), 14);
      renderRows(view.rows, rect(inner.x, inner.y + 93, inner.w, Math.max(70, inner.h - 151)), false);
    } else {
      text(ctx, 'Replay & history', inner.x, inner.y, 34, true);
      paragraph(ctx, view.date, rect(inner.x, inner.y + 45, inner.w, 28), 15);
      const box = (y: number) => rect(inner.x, inner.y + y, Math.min(252, inner.w), 44);
      button('import', 'Import replay', box(83), { type: 'choose-file' }, { disabled: view.present !== undefined });
      button('export', 'Export replay', box(131), { type: 'export' }, { disabled: view.present !== undefined || view.loading });
      if (view.loading) button('cancel', 'Cancel import', box(179), { type: 'cancel' });
      else if (view.present !== undefined) button('return', 'Return to present', box(179), { type: 'present' });
      else if (view.calendar) {
        button('cutoff-one', 'Inspect previous slot', box(179), { type: 'cutoff', offset: 1 }, { disabled: view.tick < 1 });
        button('cutoff-day', 'Inspect four slots earlier', box(227), { type: 'cutoff', offset: 4 }, { disabled: view.tick < 4 });
      }
      paragraph(ctx, view.present !== undefined ? 'Read-only view · through ' + view.date : view.message,
        rect(inner.x, inner.y + 291, inner.w, 70), 15);
    }
  }
  if (view.present !== undefined && view.screen !== 'replay') {
    const y = phone ? 10 : height - 54;
    button('return', 'Return to present', rect(phone ? width - pad - 163 : pad, y, phone ? 68 : 156, 44),
      { type: 'present' }, { caption: phone ? 'Present' : 'Return to present', active: true });
  }
  return { map, records, controls, chrome };
}
