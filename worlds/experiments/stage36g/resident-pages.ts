import flowers from '../stage36a/board-flowers.webp?url';
import riverside from '../../art/maps/production/riverside-layout.json';
import campus from '../../art/maps/production/hill-campus-layout.json';
import { rect } from '../town-presenter/contract.ts';
import type { JournalFilter, Rect } from '../town-presenter/contract.ts';
import { controlPlate, divider, emblem, lettering, panel, picture } from './kit.ts';
import type { Illustrations } from './kit.ts';
import type { Add, GuideState, GuideView, ResidentPage } from './gallery.ts';
import { enamelPin, portraitPin, printIllustration } from './pilot-art.ts';

type Ink = CanvasRenderingContext2D;
type JournalRow = NonNullable<GuideView['journal']>['rows'][number];
const at = (b: Rect, x: number, y: number, w: number, h: number) => rect(b.x + x, b.y + y, w, h);
const standardFilters: readonly { key: JournalFilter; title: string }[] = [
  { key: 'all', title: 'All entries' }, { key: 'activity', title: 'Activities' },
  { key: 'meeting', title: 'Meetings' }, { key: 'arrival', title: 'Arrivals' },
];
const names: Readonly<Record<string, string>> = {
  meeting: 'Encounter', activity: 'Daily activity', arrival: 'Arrival', departure: 'Departure', group: 'Group session',
  friendship: 'Friendship', appointment: 'Scheduled appointment',
  'appointment-revision': 'Appointment change', birthday: 'Birthday',
  'agreement-marriage': 'Civil registration', 'agreement-ceremony': 'Optional ceremony',
  'agreement-divorce': 'Civil dissolution', 'agreement-suspicion': 'Unconfirmed suspicion',
  'agreement-breach': 'Agreement breach', 'agreement-trust': 'Trust decision',
  'family-school': 'School', 'family-childcare': 'Childcare', 'family-clinic': 'Routine family appointment',
  'family-quarter': 'Supervised play', 'family-handoff': 'Care handoff', 'family-unmet': 'Care unmet',
  'family-parenthood': 'Parenthood', 'family-residence': 'Residence change',
};
const label = (kind: string) => names[kind] ?? kind.replaceAll('-', ' ');
const tones = ['sage', 'apricot', 'lilac', 'ivory'] as const;

const pilotHeight = 154;
const transitionHeight = 116;

export function notebookBounds(width: number, screen: ResidentPage, residents: number, bodyHeight = 0,
  advanced = false, perspective?: GuideView['perspective']) {
  const compact = width <= 850;
  const w = Math.min(1490, width - (compact ? 18 : 36));
  const columns = width >= 1100 ? 4 : width > 660 ? 3 : 2;
  const row = compact ? 146 : 128;
  const entries = Math.ceil(residents / columns);
  const height = screen === 'residents' ? 114 + entries * row :
    screen === 'perspective' ? (compact ? 1035 : 703) + (advanced ? (compact ? 270 : 212) : 0) +
      (compact && perspective?.room ? 170 : 0) + (perspective?.family ? (compact ? 420 : 327) : 0) +
      (perspective?.life ? 234 : 0) + (perspective?.pilot ? pilotHeight : 0) +
      (perspective?.family?.child?.transition ? transitionHeight : 0) :
      (compact ? 653 + Math.max(371, bodyHeight + 258) + 16 : 773);
  const page = rect((width - w) / 2, compact ? 69 : 82, w, height);
  return { page, compact, columns, row, height: page.y + height + 12 };
}

function title(ink: Ink, b: Rect, name: string, icon: 'residents' | 'journal', compact: boolean) {
  emblem(ink, icon, b.x + 14, b.y + 12, compact ? 23 : 31);
  lettering(ink, name, at(b, compact ? 43 : 54, compact ? 5 : 1,
    b.w - (compact ? 53 : 68), compact ? 57 : 60), compact ? 34 : 49, 'serif');
}

function directory(ink: Ink, b: Rect, compact: boolean, columns: number, row: number, view: GuideView, state: GuideState,
  image: Illustrations, add: Add) {
  title(ink, b, 'Town residents', 'residents', compact);
  lettering(ink, view.roster.length + ' residents', at(b, 16, 56, 145, 24), 13, 'bold');
  add({ id: 'notebook-back', bounds: at(b, b.w - 123, 51, 110, 44), label: 'Back to Town', caption: '‹ Town',
    action: { type: 'route', page: 'town', focus: 'residents' } });
  const width = (b.w - 24 - (columns - 1) * 9) / columns;
  view.roster.forEach((person, index) => {
    const cell = at(b, 12 + (index % columns) * (width + 9), 104 + Math.floor(index / columns) * row, width, row - 8);
    const control = { id: 'resident-' + person.id, bounds: cell, label: person.name + ' · ' + person.role,
      action: { type: 'route', page: 'perspective', resident: person.id } } as const;
    add(control, false);
    const lift = controlPlate(ink, control, state, 'panel');
    const img = image(person.portrait);
    const tint = tones[person.id % tones.length];
    const size = compact ? 64 : 89;
    const portrait = compact ? at(cell, (cell.w - size) / 2, 6 + lift, size, size) : at(cell, 8, 10 + lift, size, size);
    panel(ink, portrait, tint);
    picture(ink, img, portrait);
    const left = compact ? 7 : 109;
    const wide = cell.w - left - (compact ? 7 : 13);
    lettering(ink, person.name, at(cell, left, (compact ? 72 : 20) + lift, wide, 34),
      compact ? 25 : 31, 'serif', undefined, compact);
    lettering(ink, person.role, at(cell, left, (compact ? 103 : 61) + lift, wide, 30),
      compact ? 11 : 13, 'bold', undefined, compact);
  });
}

function pageTabs(b: Rect, view: GuideView, add: Add) {
  const w = (b.w - 39) / 2;
  add({ id: 'open-perspective', bounds: at(b, 16, 108, w, 44), label: 'Overview', icon: 'residents',
    selected: view.screen === 'perspective', action: { type: 'route', page: 'perspective' } });
  add({ id: 'open-journal', bounds: at(b, 23 + w, 108, w, 44), label: 'Journal', icon: 'journal', tone: 'lilac',
    selected: view.screen === 'journal', action: { type: 'route', page: 'journal' } });
}

function notebookHeader(ink: Ink, b: Rect, compact: boolean, view: GuideView, add: Add) {
  const journal = view.screen === 'journal';
  title(ink, b, view.resident.name + (journal ? '’s Journal' : '’s Perspective'), journal ? 'journal' : 'residents', compact);
  const scope = journal ? 'Known to ' + view.resident.name + ' · Through ' + view.date :
    'Viewing as ' + view.resident.name + ' · ' + view.date;
  if (compact) {
    const width = b.w - 146;
    lettering(ink, (journal ? 'Known to ' : 'Viewing as ') + view.resident.name, at(b, 16, 53, width, 21), 12, 'bold');
    lettering(ink, (journal ? 'Through ' : '') + 'Day ' + view.day + ' · ' + view.date.split(' · ').at(-1),
      at(b, 16, 74, width, 24), 11, 'bold');
  } else {
    lettering(ink, scope, at(b, 16, 54, b.w - 172, 43), 14, 'bold');
  }
  add({ id: 'notebook-back', bounds: at(b, b.w - 124, 53, 110, 44),
    label: journal ? 'Back to overview' : 'Back to residents', caption: journal ? '‹ Overview' : '‹ Residents',
    action: journal ? { type: 'route', page: 'perspective', focus: 'open-journal' } :
      { type: 'route', page: 'residents', focus: 'resident-' + view.selected } });
  pageTabs(b, view, add);
}

function perspective(ink: Ink, b: Rect, compact: boolean, view: GuideView, image: Illustrations, add: Add) {
  notebookHeader(ink, b, compact, view, add);
  const profile = view.perspective;
  if (!profile) return;
  const w = b.w - 32, inner = at(b, 16, 164, w, 0);
  const heroW = compact ? w : Math.round(w * .40);
  const heroH = compact ? 218 : 280;
  const hero = at(inner, 0, 0, heroW, heroH);
  const resident = view.resident;
  panel(ink, hero, 'sage', 'page');
  const portraitSize = compact ? 133 : 215;
  const face = at(hero, 8, heroH - portraitSize - 7, portraitSize, portraitSize);
  const residentImage = image(resident.portrait);
  picture(ink, residentImage, face, false);
  if (residentImage && resident.pin) portraitPin(ink, face);
  picture(ink, image(flowers), at(hero, heroW - 106, heroH - 54, 101, 49), false);
  const nameX = portraitSize + 16;
  lettering(ink, resident.name, at(hero, nameX, compact ? 28 : 36, heroW - nameX - 11, 55),
    compact ? 36 : 46, 'serif');
  lettering(ink, [resident.role, 'Age ' + resident.age, profile.pronouns].filter(Boolean).join(' · '),
    at(hero, nameX, compact ? 82 : 105, heroW - nameX - 11, 93), compact ? 13 : 16, 'bold');
  if (resident.pin) lettering(ink, 'Teal enamel pin', at(hero, nameX, compact ? 155 : 177, heroW - nameX - 11, 32), 13, 'bold');

  const notes = compact ? at(inner, 0, heroH + 8, w, 253) : at(inner, heroW + 12, 0, w - heroW - 12, heroH);
  panel(ink, notes, 'ivory', 'page');
  emblem(ink, 'activity', notes.x + 14, notes.y + 16, 24);
  lettering(ink, 'Current focus', at(notes, 45, 10, notes.w - 60, 43), compact ? 29 : 34, 'serif');
  lettering(ink, resident.activity, at(notes, 15, 54, notes.w - 30, 52), compact ? 18 : 22, 'bold');
  lettering(ink, resident.location, at(notes, 15, 105, notes.w - 30, 43), compact ? 14 : 16);
  if (profile.aspiration) {
    const ruleY = compact ? 152 : 164;
    divider(ink, notes.x + 14, notes.y + ruleY, notes.w - 28);
    emblem(ink, 'leaf', notes.x + 14, notes.y + ruleY + 13, 22);
    lettering(ink, 'Aspiration', at(notes, 45, ruleY + 8, notes.w - 60, 38), compact ? 26 : 30, 'serif');
    lettering(ink, profile.aspiration, at(notes, 15, ruleY + 43, notes.w - 30, 54), compact ? 20 : 24, 'hand');
  }

  const pilot = profile.pilot;
  const pilotY = notes.y + notes.h - b.y + 13;
  if (pilot) {
    const card = at(b, 16, pilotY, w, pilotHeight - 12);
    panel(ink, card, 'ivory', 'page');
    const art = at(card, 12, 10, 96, 120);
    if (pilot.art === 'pin') enamelPin(ink, art.x + art.w / 2, art.y + art.h / 2, 58);
    else printIllustration(ink, art, pilot.art === 'print');
    lettering(ink, pilot.title, at(card, 113, 11, w - 128, 42), compact ? 23 : 31, 'serif');
    lettering(ink, pilot.caption, at(card, 113, 53, w - 128, 44), 14);
    lettering(ink, pilot.date, at(card, 113, 97, w - 128, 35), 12, 'bold');
  }
  const detailY = pilotY + (pilot ? pilotHeight : 0);
  const goals = profile.goals;
  const room = profile.room;
  const detailHeight = compact ? room ? 340 : 170 : 163;
  if (goals) {
    const detail = at(b, 16, detailY, w, detailHeight);
    panel(ink, detail, 'apricot', 'page');
    const imageW = room ? (compact ? detail.w - 16 : 342) : 0;
    const textW = detail.w - 25 - (!compact && imageW ? imageW + 11 : 0);
    lettering(ink, 'Goals and resources', at(detail, 12, 9, textW, 37), compact ? 26 : 31, 'serif');
    lettering(ink, goals.progress + ' goal sessions · Energy ' + goals.energy + '/10 · Funds ' + goals.money + '/16',
      at(detail, 12, 49, textW, 46), compact ? 13 : 16, 'bold');
    lettering(ink, goals.scope + (goals.booking ? ' · Clinic booking ' + goals.booking : ''),
      at(detail, 12, 98, textW, 56), compact ? 13 : 16);
    if (room) {
      const scene = at(detail, detail.w - imageW - 8, compact ? 158 : 8, imageW, compact ? 174 : detail.h - 16);
      picture(ink, image(room.plate), scene, true, 5);
      const actor = room.atlas ? image(room.atlas) : undefined;
      if (actor) {
        const cell = actor.naturalWidth / 4;
        const height = scene.h * .32;
        const width = height * cell / actor.naturalHeight;
        picture(ink, actor, at(scene, scene.w * .59 - width / 2, scene.h * .83 - height, width, height), false, 0,
          rect(0, 0, cell, actor.naturalHeight));
      }
    }
  }
  const extra = goals ? detailHeight + 13 : 0;
  const lifeHeight = profile.life ? 234 : 0;
  if (profile.life) {
    const life = at(b, 16, detailY + extra, w, lifeHeight - 12);
    panel(ink, life, 'lilac', 'page');
    lettering(ink, profile.life.title, at(life, 15, 6, w - 30, 44), compact ? 25 : 32, 'serif');
    const portrait = profile.life.portrait;
    if (portrait) picture(ink, image(portrait), at(life, 16, 55, 63, 63), true, 8);
    const left = portrait ? 91 : 16;
    profile.life.lines.forEach((line, i) => lettering(ink, line, at(life, left, 53 + i * 32, w - left - 10, 33), compact ? 12 : 15));
  }
  const familyY = detailY + extra + lifeHeight;
  const familyHeight = profile.family ? (compact ? 390 : 298) + (profile.family.child?.transition ? transitionHeight : 0) : 0;
  if (profile.family) drawFamily(ink, at(b, 16, familyY, w, familyHeight), compact, profile.family, image);
  const memories = at(b, 16, familyY + (familyHeight ? familyHeight + 13 : 0), w, compact ? (goals ? 448 : 366) : (goals ? 266 : 232));
  panel(ink, memories, 'ivory', 'page');
  emblem(ink, 'heart', memories.x + 13, memories.y + 13, 24);
  lettering(ink, 'Remembered impressions', at(memories, 46, 7, w - 56, 44), compact ? 27 : 34, 'serif');
  if (!profile.memories.length) {
    lettering(ink, 'No firsthand encounters recorded yet.', at(memories, 16, 57, w - 32, 51), 15);
  }
  const cols = compact ? 1 : 2;
  const colW = (w - 26) / cols;
  profile.memories.forEach((memory, i) => {
    const stride = goals ? 82 : 65;
    const cell = at(memories, 13 + (i % cols) * colW, 52 + Math.floor(i / cols) * stride, colW - 6, stride - 6);
    panel(ink, cell);
    picture(ink, image(memory.portrait), at(cell, 4, 4, 50, 50), true, 7);
    lettering(ink, memory.name, at(cell, 63, 5, cell.w - 72, 28), compact ? 22 : 26, 'serif');
    lettering(ink, memory.impression ?? 'Last observed · ' + memory.date, at(cell, 63, 30, cell.w - 72, 26), compact ? 10 : 12);
    if (memory.context) lettering(ink, memory.context, at(cell, 63, 56, cell.w - 72, 16), 10, 'bold');
  });
  const actionW = Math.min(173, (memories.w - 35) / 2);
  add({ id: 'perspective-town', bounds: at(memories, 14, memories.h - 52, actionW, 44),
    label: 'Return to Town with ' + resident.name + ' selected', caption: 'Show in Town', icon: actionW >= 145 ? 'town' : undefined,
    action: { type: 'locate' } });
  add({ id: 'open-relationships', bounds: at(memories, 21 + actionW, memories.h - 52, actionW, 44),
    label: 'Open ' + resident.name + '’s relationship records', caption: 'Connections', icon: actionW >= 145 ? 'people' : undefined,
    action: { type: 'route', page: 'relationships' } });
}

function drawFamily(ink: Ink, box: Rect, compact: boolean, family: NonNullable<NonNullable<GuideView['perspective']>['family']>,
  image: Illustrations) {
  panel(ink, box, 'sage', 'page');
  lettering(ink, 'Household and family', at(box, 15, 9, box.w - 30, 42), compact ? 26 : 34, 'serif');
  const home = family.dwelling + ' · ' + family.members.join(', ') + (family.funds === undefined ? '' : ' · Shared funds ' + family.funds);
  lettering(ink, home, at(box, 16, 53, box.w - 32, 44), 13);
  if (family.pending) lettering(ink, family.pending, at(box, 16, 101, box.w - 32, 49), 16, 'bold');
  const child = family.child;
  if (!child) {
    if (!family.pending) lettering(ink, 'Independent household · no child care responsibilities', at(box, 16, 105, box.w - 32, 68), 16);
    return;
  }
  const imageW = family.scene?.plate && !compact ? Math.min(285, box.w * .31) : 0;
  const detailW = box.w - 32 - (imageW ? imageW + 17 : 0);
  lettering(ink, 'Parentage · ' + child.parents.join(' and '), at(box, 16, 98, detailW, 31), 14, 'bold');
  divider(ink, box.x + 30, box.y + 131, box.w - 60);
  const transition = child.transition;
  if (transition) {
    lettering(ink, child.name + ' · Age ' + child.age, at(box, 16, 135, detailW, 39), 25, 'serif');
    const portraitY = 180;
    if (transition.earlier) {
      picture(ink, image(transition.earlier), at(box, 16, portraitY, 94, 94), false);
      lettering(ink, 'Childhood', at(box, 16, 276, 94, 24), 12, 'bold', undefined, true);
    }
    const x = transition.earlier ? 126 : 16;
    picture(ink, image(child.portrait), at(box, x, portraitY, 94, 94), false);
    lettering(ink, transition.earlier ? 'Adulthood' : 'Childhood', at(box, x, 276, 94, 24), 12, 'bold', undefined, true);
    lettering(ink, child.coverage + (child.caregiver ? ' · ' + child.caregiver : ''),
      at(box, 16, 296, detailW, 28), 13, 'bold');
    lettering(ink, transition.label, at(box, 16, 320, detailW, 24), 12);
  } else {
    picture(ink, image(child.portrait), at(box, 16, 145, 76, 76), false);
    lettering(ink, child.name + ' · Age ' + child.age, at(box, 102, 144, detailW - 86, 39), 25, 'serif');
    lettering(ink, child.coverage + (child.caregiver ? ' · ' + child.caregiver : ''),
      at(box, 102, 184, detailW - 86, 38), 13, 'bold');
  }
  const shift = transition ? transitionHeight : 0;
  lettering(ink, child.learning + ' school · ' + child.play + ' play · ' + child.visits + ' clinic sessions',
    at(box, 16, 227 + shift, detailW, 40), 13);
  if (family.scene?.plate) {
    const room = compact ? at(box, 16, 272 + shift, box.w - 32, 98) : at(box, box.w - imageW - 16, 145, imageW, 132);
    picture(ink, image(family.scene.plate), room, true, 4);
    const caption = at(room, 5, room.h - 33, room.w - 10, 28);
    panel(ink, caption, 'ivory');
    lettering(ink, family.scene.title, at(caption, 5, 1, caption.w - 10, 26), 13, 'bold');
  }
}

function journalPhoto(ink: Ink, b: Rect, row: JournalRow, view: GuideView, image: Illustrations) {
  panel(ink, b, 'ivory', 'page');
  const location = row.location;
  let caption = view.resident.name + ' · portrait';
  if (location) {
    const plate = image(location.plate);
    const regions = location.district === 'campus' ? campus.regions : riverside.regions;
    const region = regions.find(region => region.venue === location.venue);
    if (plate && location.room) {
      picture(ink, plate, at(b, 6, 6, b.w - 12, b.h - 33), true, 4);
    } else if (plate && region) {
      const left = Math.max(0, region.x - .045);
      const top = Math.max(0, region.y - .065);
      const right = Math.min(1, region.x + region.width + .055);
      const bottom = Math.min(1, region.y + region.height + .08);
      const crop = rect(left * plate.naturalWidth, top * plate.naturalHeight,
        (right - left) * plate.naturalWidth, (bottom - top) * plate.naturalHeight);
      picture(ink, plate, at(b, 6, 6, b.w - 12, b.h - 33), true, 4, crop);
    }
    caption = b.w < 210 ? location.label : location.label + ' · location study';
  } else {
    panel(ink, at(b, 7, 7, b.w - 14, b.h - 33), 'sage');
    picture(ink, image(view.resident.portrait), at(b, 8, 7, b.w - 16, b.h - 33), false, 4);
  }
  lettering(ink, caption, at(b, 7, b.h - 24, b.w - 14, 22), 12, 'bold', '#534537', true);
  // A small ink-and-brass paper clip binds the floating picture to its page.
  ink.save();
  ink.translate(b.x + b.w * .75, b.y - 5);
  ink.rotate(.17);
  ink.lineWidth = 1.7;
  ink.lineCap = 'round';
  ink.strokeStyle = '#a4743c';
  ink.beginPath();
  ink.moveTo(3, 11);
  ink.lineTo(3, 1);
  ink.bezierCurveTo(3, -6, 12, -6, 12, 1);
  ink.lineTo(12, 19);
  ink.bezierCurveTo(12, 24, 7, 24, 7, 19);
  ink.lineTo(7, 2);
  ink.stroke();
  ink.restore();
}

function journal(ink: Ink, b: Rect, compact: boolean, view: GuideView, state: GuideState, image: Illustrations, add: Add, bodyHeight: number) {
  notebookHeader(ink, b, compact, view, add);
  const rows = view.journal?.rows ?? [];
  const selected = rows.find(row => row.id === state.journalEntry) ?? rows[0];
  const filters = view.generations ? [...standardFilters, { key: 'family' as const, title: 'Family' }, { key: 'life' as const, title: 'Life' }] :
    view.families ? [...standardFilters, { key: 'family' as const, title: 'Family' }] :
    view.commitments ? [...standardFilters, { key: 'agreements' as const, title: 'Agreements' }] : standardFilters;
  const available = b.w - 32 - (filters.length - 1) * 2;
  const firstW = compact ? 44 : Math.min(158, available / filters.length);
  const filterW = compact ? (available - firstW) / (filters.length - 1) : firstW;
  filters.forEach(({ key, title }, i) => add({ id: 'journal-filter-' + key,
    bounds: at(b, i === 0 ? 16 : 18 + firstW + (i - 1) * (filterW + 2), 160, i === 0 ? firstW : filterW, 44), label: title,
    caption: compact && key === 'all' ? 'All' : compact && key === 'activity' ? 'Activity' : compact && key === 'agreements' ? 'Terms' : title,
    selected: state.journalFilter === key, action: { type: 'journal-filter', filter: key } }));
  const spine = compact ? b.w - 32 : Math.min(438, Math.round(b.w * .36));
  const index = at(b, 16, 218, spine, compact ? 424 : 522);
  if (!compact) panel(ink, at(b, 10, 213, b.w - 20, 533), 'apricot', 'page');
  panel(ink, index, 'ivory', 'page');
  lettering(ink, 'Entries', at(index, 13, 5, index.w - 20, 38), 29, 'serif');
  if (!rows.length) lettering(ink, 'No matching entries through this date.', at(index, 14, 62, index.w - 28, 65), 15);
  rows.forEach((row, i) => {
    const cell = at(index, 8, 46 + i * 60, index.w - 16, 55);
    const control = { id: 'journal-entry-' + row.id, bounds: cell, selected: selected?.id === row.id,
      label: 'Day ' + row.day + ' · ' + row.text, action: { type: 'journal-entry', id: row.id } } as const;
    add(control, false);
    const lift = controlPlate(ink, control, state, 'panel');
    emblem(ink, row.location ? 'pin' : 'leaf', cell.x + 8, cell.y + 17 + lift, 18);
    lettering(ink, 'Day ' + row.day + ' · ' + label(row.kind), at(cell, 34, 5 + lift, cell.w - 41, 20), 12, 'bold');
    lettering(ink, row.text, at(cell, 34, 22 + lift, cell.w - 43, 30), 12);
  });
  const arrow = (index.w - 23) / 2;
  const pagingY = index.h - 69;
  add({ id: 'journal-newer', bounds: at(index, 9, pagingY, arrow, 44), label: 'Newer entries', caption: '‹ Newer',
    disabled: state.journalPage === 1, action: { type: 'journal-page', direction: -1 } });
  add({ id: 'journal-older', bounds: at(index, 14 + arrow, pagingY, arrow, 44), label: 'Older entries', caption: 'Older ›',
    disabled: !view.journal?.next, action: { type: 'journal-page', direction: 1 } });
  lettering(ink, 'Page ' + state.journalPage, at(index, 10, pagingY + 48, index.w - 20, 20), 12, 'bold', undefined, true);
  const spread = compact ? at(b, 16, 653, b.w - 32, b.h - 669) : at(b, spine + 29, 218, b.w - spine - 45, 522);
  panel(ink, spread, 'ivory', 'page');
  for (let y = spread.y + 78; y < spread.y + spread.h - 14; y += 24) divider(ink, spread.x + 16, y, spread.w - 32);
  if (selected) {
    lettering(ink, 'Day ' + selected.day + ' · ' + label(selected.kind), at(spread, 14, 10, spread.w - 28, 59),
      compact ? 27 : 40, 'serif');
    lettering(ink, selected.date, at(spread, 15, 63, spread.w - 30, 22), compact ? 11 : 13, 'bold');
    const photoW = compact ? Math.min(190, spread.w - 28) : Math.min(286, Math.round(spread.w * .43));
    const photo = at(spread, spread.w - photoW - 14, compact ? Math.max(209, bodyHeight + 104) : 101, photoW, compact ? 140 : 207);
    picture(ink, image(flowers), at(spread, 12, spread.h - 73, Math.min(178, spread.w / 2), 67), false);
    journalPhoto(ink, photo, selected, view, image);
    lettering(ink, selected.text, at(spread, 15, 90, compact ? spread.w - 30 : spread.w - photoW - 44,
      compact ? Math.max(111, bodyHeight) : spread.h - 170), compact ? 21 : 30, 'hand');
  } else {
    lettering(ink, 'No entry selected', at(spread, 15, 12, spread.w - 30, 52), 31, 'serif');
    picture(ink, image(flowers), at(spread, spread.w - 155, spread.h - 82, 143, 70), false);
  }
  return { list: index, journalEntry: selected };
}

export function drawNotebook(ink: Ink, width: number, screen: ResidentPage, view: GuideView, state: GuideState,
  image: Illustrations, add: Add, bodyHeight: number) {
  const { page, compact, columns, row } = notebookBounds(width, screen, view.roster.length, bodyHeight,
    view.advanced, view.perspective);
  panel(ink, page, 'ivory', 'page');
  if (screen === 'residents') directory(ink, page, compact, columns, row, view, state, image, add);
  else if (screen === 'perspective') perspective(ink, page, compact, view, image, add);
  else return journal(ink, page, compact, view, state, image, add, bodyHeight);
  return undefined;
}
