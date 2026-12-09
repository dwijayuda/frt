import flowers from './board-flowers.webp?url';
import type { RecordRow, View } from '../town-presenter/projection.ts';
import type { Button, DrawAsset } from './layout.ts';
import { colors, emblem, frame, paragraph, rect, text } from './paper.ts';
import type { Emblem, Ink, Rect } from './paper.ts';

const horizontalRatio = .462;
const compactRatio = .66;
const mapTop = 95;
export const compactBoard = (width: number) => width <= 850;
const theaterWidth = (width: number) => width - 16;
const desktopMapWidth = (width: number) => Math.round(theaterWidth(width) * .734);
export const boardHeight = (width: number) => compactBoard(width) ?
  Math.ceil(theaterWidth(width) * compactRatio + 436) :
  Math.ceil(desktopMapWidth(width) * horizontalRatio + 411);

const lightName = { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', night: 'Night' } as const;
const poses = { study: 0, work: 1, greet: 2, listen: 3 };
const dress = ['#f2efd4', '#efe2ee', '#f6ecd9', '#e6ecdb'] as const;

function heading(ctx: Ink, icon: Emblem, label: string, x: number, y: number, size = 18) {
  emblem(ctx, icon, x, y, size);
  text(ctx, label, x + size + 7, y, size, true);
}

function divider(ctx: Ink, x: number, y: number, width: number) {
  ctx.strokeStyle = '#d9cbb5';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x, y + .5); ctx.lineTo(x + width, y + .5); ctx.stroke();
}

function eventIcon(row: RecordRow): Emblem {
  return /talk|meet|chat|conversation|greet/i.test(row.kind + ' ' + row.text) ? 'talk' :
    /study|learn|read|library/i.test(row.text) ? 'journal' :
      /work|project/i.test(row.text) ? 'activity' : 'leaf';
}

function spark(ctx: Ink, x: number, y: number) {
  ctx.beginPath();
  ctx.moveTo(x + 1, y + 14); ctx.lineTo(x + 7, y + 17);
  ctx.moveTo(x + 5, y + 4); ctx.lineTo(x + 10, y + 10);
  ctx.moveTo(x + 15, y); ctx.lineTo(x + 17, y + 7);
  ctx.strokeStyle = '#d98a35';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function drawTown(ctx: Ink, width: number, height: number, view: View, asset: DrawAsset, button: Button, offset: number, zoom: number) {
  const compact = compactBoard(width);
  const x = 8, total = theaterWidth(width);
  const mw = compact ? total : desktopMapWidth(width);
  const mh = Math.round(mw * (compact ? compactRatio : horizontalRatio));
  const map = rect(x, compact ? 59 : mapTop, mw, mh);
  const bottom = map.y + mh;
  const district = view.district === 'riverside' ? 'Riverside District' : 'Hill Campus';
  const subtitle = view.district === 'riverside' ? 'Life along the river, from the garden terrace to the café.' : 'A hillside home for study, work, and everyday encounters.';
  const stamp = 'Day ' + view.day + '  ·  ' + view.weekday + '  ·  ' + lightName[view.light];
  const controlsY = compact ? bottom + 46 : 51;
  const districtY = compact ? bottom + 3 : controlsY;
  const districtW = compact ? total - 46 : Math.min(232, mw * .29);
  button('district', 'Switch to ' + (view.district === 'riverside' ? 'Hill Campus' : 'Riverside'),
    rect(x, districtY, districtW, 44), { type: 'district', district: view.district === 'riverside' ? 'campus' : 'riverside' },
    { icon: 'pin', caption: district + '  ▾', serif: true, flat: !compact });
  button('zoom', zoom === 1 ? 'Zoom map' : 'Reset zoom', rect(x + districtW + 2, districtY, 44, 44), { type: 'zoom' },
    { icon: 'search', caption: '', active: zoom > 1, flat: !compact });
  const transportW = 222;
  const transportX = compact ? x + total - transportW : x + mw - transportW;
  const stampW = compact ? total - transportW - 4 : Math.min(196, mw - districtW - transportW - 52);
  const stampX = transportX - stampW - 3;
  const stamps = compact && stampW < 155;
  frame(ctx, rect(stampX, controlsY + 5, stampW, 34), false, undefined, 17);
  if (!stamps) emblem(ctx, view.light === 'night' ? 'moon' : 'sun', stampX + 8, controlsY + 12, 20);
  paragraph(ctx, stamps ? 'Day ' + view.day + ' · ' + lightName[view.light] : stamp,
    rect(stampX + (stamps ? 5 : 33), controlsY + 14, stampW - (stamps ? 8 : 37), 19), stamps ? 10 : 12, false, true);
  const descriptionW = stampX - (x + districtW + 54) - 6;
  if (!compact && descriptionW >= 155) paragraph(ctx, subtitle, rect(x + districtW + 54, controlsY + 7, descriptionW, 34), 12);
  frame(ctx, rect(transportX, controlsY + 5, 87, 34), false, undefined, 17);
  frame(ctx, rect(transportX + 88, controlsY + 5, 134, 34), false, undefined, 17);
  const locked = view.present !== undefined || view.loading;
  button('play', view.playing ? 'Pause' : 'Play', rect(transportX, controlsY, 44, 44), { type: 'play' },
    { caption: '', icon: view.playing ? 'pause' : 'play', flat: true, disabled: locked });
  button('step', 'Advance one slot', rect(transportX + 44, controlsY, 44, 44), { type: 'step' },
    { caption: '', icon: 'step', flat: true, disabled: locked });
  ([1, 2, 4] as const).forEach((speed, i) => button('speed' + speed, 'Speed ' + speed + '×',
    rect(transportX + 89 + i * 44, controlsY, 44, 44), { type: 'speed', speed },
    { active: view.speed === speed, caption: '×' + speed, flat: true, pill: true, disabled: locked }));

  ctx.save();
  ctx.beginPath(); ctx.roundRect(map.x, map.y, map.w, map.h, 13); ctx.clip();
  ctx.clearRect(map.x, map.y, map.w, map.h);
  ctx.restore();

  const side = compact ? rect(x, controlsY + 49, total, 102) :
    rect(x + mw + 9, 54, total - mw - 9, bottom - 104);
  frame(ctx, side);
  const portrait = rect(side.x + 8, side.y + 5, compact ? 76 : 101, compact ? 91 : 103);
  asset(view.resident.art.portrait, portrait, { crop: true, low: false });
  spark(ctx, portrait.x + 2, portrait.y + 4);
  const labelX = portrait.x + portrait.w + 10;
  const labelW = side.x + side.w - labelX - 9;
  text(ctx, view.resident.name, labelX, side.y + (compact ? 11 : 14), compact ? 19 : 31, true);
  paragraph(ctx, view.resident.role, rect(labelX, side.y + (compact ? 37 : 54), labelW, 17), 12);
  if (compact) {
    paragraph(ctx, view.followContext || view.resident.activity, rect(labelX, side.y + 55, labelW - 52, 36), 12, false, true);
    button('follow', view.following ? 'Stop following' : 'Follow ' + view.resident.name, rect(side.x + side.w - 95, side.y + 52, 44, 44),
      { type: 'follow' }, { caption: '', icon: 'pin', flat: true, active: view.following });
    button('open-journal', 'Open ' + view.resident.name + '’s journal', rect(side.x + side.w - 49, side.y + 29, 44, 44),
      { type: 'screen', screen: 'journal' }, { caption: '›', flat: true, serif: true });
  } else {
    text(ctx, 'Age ' + view.resident.age, labelX, side.y + 75, 12);
    const inner = side.x + 10, contentW = side.w - 20;
    const activity = rect(inner, side.y + 108, contentW, 135);
    frame(ctx, activity, false, '#fffaf1');
    heading(ctx, 'activity', 'Current Activity', inner + 10, activity.y + 10);
    const vignette = rect(inner + 10, activity.y + 39, Math.min(128, contentW * .42), 85);
    frame(ctx, vignette, false, '#f3e8cd', 9);
    const pose = view.resident.pose;
    asset(pose ? view.resident.art.activities : view.resident.art.portrait,
      rect(vignette.x + 6, vignette.y + 2, vignette.w - 12, vignette.h - 4),
      { index: pose ? poses[pose] : undefined, crop: true, low: false });
    const activityX = vignette.x + vignette.w + 10;
    const activityW = inner + contentW - activityX - 8;
    paragraph(ctx, view.resident.activity, rect(activityX, vignette.y + 9, activityW, 43), 14, false, true);
    paragraph(ctx, view.followContext || view.resident.location, rect(activityX, vignette.y + 50, activityW, 34), 11);
    const recentY = activity.y + activity.h + 7;
    const recent = rect(inner, recentY, contentW, Math.min(159, side.y + side.h - recentY - 53));
    if (recent.h >= 76) {
      frame(ctx, recent);
      heading(ctx, 'clock', 'Recent Events', inner + 10, recentY + 9, 17);
      if (!view.recent.length) paragraph(ctx, 'No public events for ' + view.resident.name + ' yet.',
        rect(inner + 11, recentY + 39, contentW - 22, 34), 12);
      view.recent.slice(0, Math.floor((recent.h - 35) / 38)).forEach((row, i) => {
        const y = recentY + 36 + i * 38;
        divider(ctx, inner + 9, y - 2, contentW - 18);
        text(ctx, 'Day ' + row.day, inner + 10, y + 5, 11, false, true);
        paragraph(ctx, row.text, rect(inner + 55, y + 4, contentW - 64, 33), 12);
      });
    }
    const bottomButtons = side.y + side.h - 48;
    button('follow', view.following ? 'Stop following' : 'Follow ' + view.resident.name,
      rect(inner, bottomButtons, (contentW - 4) * .37, 44), { type: 'follow' },
      { icon: 'pin', caption: view.following ? 'Following' : 'Follow', active: view.following });
    button('open-journal', 'Open ' + view.resident.name + '’s journal',
      rect(inner + (contentW - 4) * .37 + 4, bottomButtons, (contentW - 4) * .63, 44),
      { type: 'screen', screen: 'journal' }, { caption: 'Perspective', icon: 'journal' });
    const florals = Math.min(side.w, 237);
    asset(flowers, rect(side.x + side.w - florals, bottom - 49, florals, 51));
  }

  const y = (compact ? side.y + side.h : bottom) + 8;
  const labelWidth = compact ? 0 : 177;
  if (!compact) {
    frame(ctx, rect(x, y, labelWidth - 5, 57));
    heading(ctx, 'events', 'Event Timeline', x + 12, y + 18);
  } else heading(ctx, 'events', 'Event Timeline', x + 5, y + 3, 16);
  const ribbonY = y + (compact ? 25 : 0);
  const records = rect(x + labelWidth, ribbonY, total - labelWidth, 57);
  const count = compact ? 1 : Math.max(2, Math.floor((records.w - 88) / 170));
  const start = Math.min(offset, Math.max(0, view.ribbon.length - count));
  const col = (records.w - 88) / count;
  view.ribbon.slice(start, start + count).reverse().forEach((row, i) => {
    const left = records.x + 44 + i * col;
    frame(ctx, rect(left, ribbonY, col - 4, 57), false, dress[i % dress.length]);
    emblem(ctx, eventIcon(row), left + 9, ribbonY + 15, 20);
    text(ctx, 'Day ' + row.day, left + 35, ribbonY + 7, 12, false, true);
    paragraph(ctx, row.text, rect(left + 35, ribbonY + 24, col - 45, 31), 11);
  });
  if (!view.ribbon.length) text(ctx, 'No events at this cutoff.', records.x + 48, ribbonY + 18, 13);
  button('newer', 'Newer events', rect(records.x + records.w - 44, ribbonY + 6, 44, 44), { type: 'scroll', by: -count },
    { caption: '›', flat: true, serif: true, disabled: start === 0 });
  button('older', 'Older events', rect(records.x, ribbonY + 6, 44, 44), { type: 'scroll', by: count },
    { caption: '‹', flat: true, serif: true, disabled: start + count >= view.ribbon.length });
  if (!compact) drawStudies(ctx, x, ribbonY + 65, total, view, asset, button);
  else if (view.recent.length && height - (ribbonY + 66) >= 181) {
    const top = ribbonY + 66;
    const room = Math.min(144, height - top - 66);
    frame(ctx, rect(x, top, total, room));
    heading(ctx, 'clock', 'Recent Events', x + 11, top + 10, 17);
    view.recent.slice(0, Math.min(3, Math.floor((room - 34) / 34))).forEach((row, i) => {
      const y = top + 35 + i * 34;
      divider(ctx, x + 10, y, total - 20);
      text(ctx, 'Day ' + row.day, x + 11, y + 7, 11, false, true);
      paragraph(ctx, row.text, rect(x + 59, y + 6, total - 70, 28), 11);
    });
  }
  return { map, records };
}

function drawStudies(ctx: Ink, x: number, y: number, width: number, view: View, asset: DrawAsset, button: Button) {
  const w = (width - 16) / 3;
  for (let i = 0; i < 3; i++) frame(ctx, rect(x + i * (w + 8), y, w, 237));
  const a = x + 11, b = x + w + 19, c = x + 2 * w + 27;
  const headSize = w < 365 ? 16 : 19;
  heading(ctx, 'residents', 'Resident Perspective', a, y + 12, headSize);
  heading(ctx, 'people', 'Relationship History', b, y + 12, headSize);
  heading(ctx, 'replay', 'Research Desk', c, y + 12, headSize);
  const portraitW = Math.min(123, w * .32);
  asset(view.resident.art.portrait, rect(a, y + 42, portraitW, 114), { crop: true, low: false });
  spark(ctx, a + 6, y + 46);
  text(ctx, view.resident.name, a + portraitW + 13, y + 52, 23, true);
  paragraph(ctx, view.resident.role, rect(a + portraitW + 13, y + 84, w - portraitW - 35, 26), 12);
  paragraph(ctx, view.followContext || view.resident.activity, rect(a + portraitW + 13, y + 111, w - portraitW - 35, 40), 13);
  divider(ctx, a, y + 165, w - 22);
  button('study-journal', 'Open resident journal', rect(a, y + 176, w - 22, 44),
    { type: 'screen', screen: 'journal' }, { caption: 'Open journal', icon: 'journal', active: true });

  const shared = view.shared;
  if (shared) {
    asset(view.resident.art.portrait, rect(b, y + 39, 72, 75));
    asset(shared.portrait, rect(b + 83, y + 39, 72, 75));
    shared.records.slice(0, 2).forEach((record, i) => {
      const rowY = y + 45 + i * 52;
      text(ctx, 'Day ' + record.day, b + 163, rowY, 11, false, true);
      paragraph(ctx, record.text, rect(b + 163, rowY + 16, w - 185, 34), 12);
    });
    paragraph(ctx, view.resident.name + ' & ' + shared.contact, rect(b, y + 123, w - 22, 33), 13, false, true);
  } else {
    paragraph(ctx, 'Public encounters involving ' + view.resident.name + ' appear here as the town unfolds.', rect(b, y + 48, w - 24, 90), 14);
  }
  divider(ctx, b, y + 165, w - 22);
  button('study-events', 'Open public event records', rect(b, y + 176, w - 22, 44),
    { type: 'screen', screen: 'events' }, { caption: 'Public event records', icon: 'events' });

  asset(view.plate, rect(c, y + 42, w - 22, 93), { crop: true, low: false });
  frame(ctx, rect(c + 6, y + 47, Math.min(w - 36, 126), 27), true);
  text(ctx, 'Seed ' + view.seed, c + 17, y + 53, 12, false, true);
  paragraph(ctx, 'Inspect an earlier day or save this town.', rect(c, y + 142, w - 22, 30), 13);
  button('study-replay', 'Open replay desk', rect(c, y + 176, w - 22, 44),
    { type: 'screen', screen: 'replay' }, { caption: 'Replay & history', icon: 'replay' });
}
