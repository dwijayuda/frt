import brand from './board-brand.webp?url';
import type { View, RecordRow } from '../town-presenter/projection.ts';
import type { Command, Screen } from '../town-presenter/contract.ts';
import { backdrop, emblem, font, frame, paragraph, rect, text } from './paper.ts';
import type { Emblem, Rect } from './paper.ts';
import { compactBoard, drawTown } from './town-board.ts';

export type Action = Command | { type: 'zoom' } |
  { type: 'scroll'; by: number } | { type: 'entry'; index: number } | { type: 'choose-file' } | { type: 'cutoff'; offset: number };
export type Control = { id: string; label: string; bounds: Rect; action: Action; active?: boolean; disabled?: boolean };
type Layout = { map?: Rect; records?: Rect; controls: Control[]; chrome: HTMLCanvasElement };
export type Images = (url?: string) => HTMLImageElement | undefined;
type ButtonStyle = { caption?: string; icon?: Emblem; active?: boolean; disabled?: boolean; tab?: boolean;
  flat?: boolean; pill?: boolean; serif?: boolean };
export type Button = (id: string, label: string, bounds: Rect, action: Action, options?: ButtonStyle) => void;
export type DrawAsset = (url: string | undefined, bounds: Rect, options?: { index?: number; crop?: boolean; low?: boolean }) => void;
const screens: { id: Screen; label: string; icon: Emblem }[] = [
  { id: 'town', label: 'Town', icon: 'town' }, { id: 'residents', label: 'Residents', icon: 'residents' },
  { id: 'journal', label: 'Journal', icon: 'journal' }, { id: 'events', label: 'Events', icon: 'events' },
  { id: 'replay', label: 'Research Desk', icon: 'replay' },
];

export function compose(chrome: HTMLCanvasElement, width: number, height: number, scale: number,
  view: View, images: Images, offset: number, entry: number, zoom: number, focused: string): Layout {
  const ctx = chrome.getContext('2d')!;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, width, height);
  backdrop(ctx, width, height);
  const phone = compactBoard(width);
  const pad = phone ? 8 : 9;
  const whole = width - 2 * pad;
  const controls: Control[] = [];
  let map: Rect | undefined;
  let records: Rect | undefined;
  const button: Button = (id, label, bounds, action, options = {}) => {
    controls.push({ id, label, bounds, action, active: options.active, disabled: options.disabled });
    if (options.disabled) ctx.globalAlpha = 0.52;
    const { x, y, w, h } = bounds;
    if (!options.flat || options.active) {
      frame(ctx, options.pill ? rect(x + 3, y + 8, w - 6, h - 16) : rect(x + 1, y + 2, w - 2, h - 4),
        options.active, undefined, options.pill ? 14 : 9);
    }
    const caption = options.caption ?? label;
    const serif = !!options.serif;
    const size = options.tab && phone ? 11 : !options.icon && caption.length === 1 ? 23 : serif ? 15 : 13;
    font(ctx, size, serif, true);
    const length = ctx.measureText(caption).width;
    if (options.icon && (options.tab && phone || !caption)) {
      emblem(ctx, options.icon, x + (w - 21) / 2, y + (caption ? 4 : (h - 21) / 2), 21);
      if (caption) text(ctx, caption, x + (w - length) / 2, y + h - 18, size, serif, true);
    } else {
      const icon = options.icon ? 23 : 0;
      const left = x + Math.max(4, (w - length - icon) / 2);
      if (options.icon) emblem(ctx, options.icon, left, y + (h - 19) / 2, 19);
      paragraph(ctx, caption, rect(left + icon, y + (h - size * 1.16) / 2, w - (left - x) - icon - 2, size + 8),
        size, serif, true);
    }
    ctx.globalAlpha = 1;
    if (id === focused) {
      ctx.beginPath(); ctx.roundRect(x + 2, y + 2, w - 4, h - 4, 8);
      ctx.strokeStyle = '#5d3b26'; ctx.lineWidth = 2; ctx.stroke();
    }
  };
  const asset: DrawAsset = (url, b, options) => {
    const image = images(url);
    if (!image) return;
    const sn = options?.index === undefined ? image.naturalWidth : image.naturalWidth / 4;
    const sh = image.naturalHeight;
    const sx = options?.index === undefined ? 0 : Math.floor(sn * options.index);
    const ratio = options?.crop ? Math.max(b.w / sn, b.h / sh) : Math.min(b.w / sn, b.h / sh);
    const dx = b.x + (b.w - sn * ratio) / 2;
    const dy = b.y + (b.h - sh * ratio) * (options?.low === false ? 0 : .5);
    ctx.save();
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 7); ctx.clip();
    ctx.drawImage(image, sx, 0, sn, sh, dx, dy, sn * ratio, sh * ratio);
    ctx.restore();
  };
  const brandBounds = rect(pad - 1, 5, phone ? 75 : 79, 45);
  if (images(brand)) asset(brand, brandBounds);
  else emblem(ctx, 'town', brandBounds.x + 19, 9, 36);
  const brandX = pad + (phone ? 77 : 82);
  const wideBrand = width >= 1130;
  text(ctx, phone || !wideBrand ? 'FRT Worlds' : 'FRT Worlds / Living Town', brandX, 5, phone ? 23 : wideBrand ? 26 : 23, true);
  text(ctx, phone || !wideBrand ? 'Living Town' : 'A watercolor social simulation', brandX + 1, 33, 12);
  const navX = phone ? pad : wideBrand ? Math.min(452, Math.round(width * .316)) : 242;
  const tab = phone ? whole / 4 : Math.min(147, (width - navX - pad - 2) / screens.length);
  for (const [i, screen] of screens.entries()) {
    if (phone && screen.id === 'replay') {
      button('replay', screen.label, rect(width - pad - 44, 4, 44, 44),
        { type: 'screen', screen: 'replay' }, { flat: true, icon: 'replay', caption: '', active: view.screen === 'replay' });
      continue;
    }
    button(screen.id, screen.label, rect(navX + i * tab, phone ? height - 56 : 4, tab - 3, phone ? 48 : 44),
      { type: 'screen', screen: screen.id }, { icon: screen.icon, active: view.screen === screen.id, flat: true,
        serif: !phone, tab: true, caption: !phone && tab < 108 && screen.id === 'replay' ? 'Replay' : screen.label });
  }
  if (view.screen === 'town') {
    ({ map, records } = drawTown(ctx, width, height, view, asset, button, offset, zoom));
  } else {
    const paper = rect(pad, 58, whole, height - (phone ? 123 : 72));
    frame(ctx, paper);
    const inner = rect(paper.x + 14, paper.y + 15, paper.w - 28, paper.h - 30);
    if (view.screen === 'residents') {
      emblem(ctx, 'residents', inner.x, inner.y + 4, 27);
      text(ctx, 'Town Residents', inner.x + 35, inner.y, 30, true);
      const columns = Math.max(1, Math.floor((inner.w + 4) / 160));
      const rows = Math.max(1, Math.floor((inner.h - 105) / 84));
      const page = columns * rows;
      const start = Math.min(Math.max(0, view.roster.length - page), offset);
      view.roster.slice(start, start + page).forEach((resident, index) => {
        const w = inner.w / columns - 5;
        const b = rect(inner.x + (index % columns) * (w + 5), inner.y + 48 + Math.floor(index / columns) * 84, w, 78);
        button('resident-' + resident.id, resident.name, b, { type: 'select', id: resident.id },
          { caption: '', active: view.selected === resident.id });
        asset(resident.portrait, rect(b.x + 7, b.y + 5, 61, 68), { crop: true, low: false });
        paragraph(ctx, resident.name, rect(b.x + 73, b.y + 26, b.w - 77, 32), 16, true);
      });
      records = rect(inner.x, inner.y + 48, inner.w, rows * 84);
      button('newer', 'Previous residents', rect(inner.x, records.y + records.h + 4, 134, 44),
        { type: 'scroll', by: -page }, { disabled: offset === 0 });
      button('older', 'More residents', rect(inner.x + inner.w - 132, records.y + records.h + 4, 132, 44),
        { type: 'scroll', by: page }, { disabled: offset + page >= view.roster.length });
    } else if (view.screen === 'journal' || view.screen === 'events') {
      const journal = view.screen === 'journal';
      const title = journal ? view.resident.name + '’s Journal' : 'Public Event Records';
      if (journal) asset(view.resident.art.portrait, rect(inner.x + inner.w - 67, inner.y, 65, 72), { crop: true, low: false });
      emblem(ctx, journal ? 'journal' : 'events', inner.x, inner.y + 5, 25);
      paragraph(ctx, title, rect(inner.x + 32, inner.y, inner.w - (journal ? 105 : 36), 40), phone ? 23 : 30, true);
      paragraph(ctx, (journal ? 'Known to ' + view.resident.name : view.following ? 'Public events for ' + view.resident.name : 'Town-wide public events') +
        ' · Through ' + view.date, rect(inner.x, inner.y + 45, inner.w - (journal ? 75 : 0), 37), 13);
      const spread = journal && !phone;
      const spreadY = inner.y + 93;
      const spreadH = Math.max(70, inner.h - 151);
      const left = spread ? Math.min(387, Math.round(inner.w * .32)) : inner.w;
      records = rect(inner.x, spreadY, left, spreadH);
      const count = Math.max(1, Math.floor(records.h / 64));
      const start = Math.min(offset, Math.max(0, view.rows.length - count));
      const selected = entry >= start && entry < start + count ? entry : start;
      view.rows.slice(start, start + count).forEach((row: RecordRow, i) => {
        const y = records!.y + i * 64;
        const item = rect(records!.x, y, records!.w, 59);
        if (spread) button('entry-' + (start + i), row.date + ' · ' + row.text, item,
          { type: 'entry', index: start + i }, { caption: '', active: selected === start + i });
        else frame(ctx, item, false, i % 2 ? '#f7efdd' : '#fffaf0');
        emblem(ctx, journal ? 'journal' : 'events', records!.x + 9, y + 14, 23);
        text(ctx, 'Day ' + row.day, records!.x + 42, y + 7, 12, false, true);
        paragraph(ctx, row.text, rect(records!.x + 42, y + 25, records!.w - 53, 31), 12);
      });
      if (spread) {
        const page = rect(inner.x + left + 15, spreadY, inner.w - left - 15, spreadH);
        frame(ctx, page, false, '#fffbed', 13);
        ctx.strokeStyle = '#e5d8bd';
        for (let y = page.y + 109; y < page.y + page.h - 30; y += 29) {
          ctx.beginPath(); ctx.moveTo(page.x + 28, y); ctx.lineTo(page.x + page.w - 25, y); ctx.stroke();
        }
        const row = view.rows[selected];
        if (row) {
          emblem(ctx, 'events', page.x + 26, page.y + 24, 23);
          text(ctx, 'Day ' + row.day, page.x + 59, page.y + 24, 25, true);
          text(ctx, row.date, page.x + 28, page.y + 68, 13);
          paragraph(ctx, row.text, rect(page.x + 28, page.y + 115, page.w * .55, 70), 20, true);
          const sameDay = view.rows.filter(other => other.day === row.day && other.id !== row.id);
          if (sameDay.length && spreadH > 290) {
            text(ctx, 'Also recorded that day', page.x + 28, page.y + 206, 17, true);
            sameDay.slice(0, Math.min(5, Math.floor((spreadH - 255) / 58))).forEach((other, i) => {
              const y = page.y + 238 + i * 58;
              const phase = other.date.split(' · ').at(-1) ?? '';
              text(ctx, phase, page.x + 28, y, 11, false, true);
              paragraph(ctx, other.text, rect(page.x + 28, y + 19, page.w * .54, 34), 13);
            });
          }
        }
        const photoW = Math.min(280, Math.round(page.w * .36));
        const photoX = page.x + page.w - photoW - 18;
        const photoY = page.y + 99;
        frame(ctx, rect(photoX, photoY, photoW, 168), false, '#fffaf0', 5);
        asset(view.plate, rect(photoX + 7, photoY + 7, photoW - 14, 154), { crop: true, low: false });
        asset(view.resident.art.portrait, rect(photoX + photoW - 58, photoY + 109, 57, 66), { crop: true });
      }
      if (!view.rows.length) text(ctx, 'No records at this cutoff.', inner.x + 4, inner.y + 104, 14);
      const y = records.y + records.h + 4;
      button('newer', 'Newer records', rect(inner.x, y, 136, 44), { type: 'scroll', by: -count }, { disabled: start === 0 });
      button('older', 'Older records', rect(inner.x + left - 136, y, 136, 44),
        { type: 'scroll', by: count }, { disabled: start + count >= view.rows.length });
    } else {
      emblem(ctx, 'replay', inner.x, inner.y + 4, 27);
      text(ctx, 'Research Desk', inner.x + 35, inner.y, 30, true);
      paragraph(ctx, view.date, rect(inner.x, inner.y + 44, inner.w, 27), 14);
      const box = (y: number) => rect(inner.x, inner.y + y, Math.min(252, inner.w), 44);
      button('import', 'Import replay', box(81), { type: 'choose-file' }, { disabled: view.present !== undefined, icon: 'replay' });
      button('export', 'Export replay', box(129), { type: 'export' }, { disabled: view.present !== undefined || view.loading });
      if (view.loading) button('cancel', 'Cancel import', box(177), { type: 'cancel' });
      else if (view.present !== undefined) button('return', 'Return to present', box(177), { type: 'present' });
      else {
        button('cutoff-one', 'Inspect previous slot', box(177), { type: 'cutoff', offset: 1 }, { disabled: view.tick < 1 });
        button('cutoff-day', 'Inspect four slots earlier', box(225), { type: 'cutoff', offset: 4 }, { disabled: view.tick < 4 });
      }
      paragraph(ctx, view.present !== undefined ? 'Read-only view · through ' + view.date : view.message,
        rect(inner.x, inner.y + 282, inner.w, 70), 14);
      if (!phone && inner.w > 660) asset(view.plate, rect(inner.x + 270, inner.y + 78, inner.w - 270, Math.min(362, inner.h - 80)), { crop: true });
    }
  }
  if (view.present !== undefined && view.screen !== 'replay') {
    const w = phone ? 72 : 151;
    button('return', 'Return to present', rect(phone ? width - pad - w - 47 : width - pad - w, phone ? 4 : height - 49, w, 44),
      { type: 'present' }, { caption: phone ? 'Present' : 'Return to present', active: true });
  }
  return { map, records, controls, chrome };
}
