import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-700.css';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import './style.css';
import { openRenderer } from '../stage36a/native.ts';
import type { Renderer } from '../stage36a/render.ts';
import { actorPosition, boundedPan, cameraTransform, centerPan, drawScene, pickActor, releaseSceneCache, sceneCacheEvidence } from '../stage36a/scene.ts';
import type { Point } from '../../src/riverside-paths.ts';
import { releasePaperCache, surface } from '../stage36a/paper.ts';
import { inside } from '../town-presenter/contract.ts';
import { createSession } from '../town-presenter/session.ts';
import { drawGuide, guideBounds, guideView, hasOwnScope, hasQuestions, hasResidentInquiry, isNotebook, isTimePage, modalText, replacementTitle, ribbonPage, timeTitles } from './gallery.ts';
import type { Action, GuideState, Page, TownReplacement } from './gallery.ts';
import { letteringHeight, listWindow, releaseBorderBrushCache } from './kit.ts';
import type { Control } from './kit.ts';
import { notebookBounds } from './resident-pages.ts';
import { graphPageSize, relationshipBounds } from './relationship-pages.ts';
import { selectCalendar, shiftCalendar, timePageBounds, timeReading } from './time-pages.ts';
import { createMeetingInquiry } from './meeting-inquiry.ts';
import { createTownChooser } from './new-town.ts';
import { createRelatedQuestions } from './related-questions.ts';

const root = document.querySelector<HTMLElement>('#guide')!;
const canvas = root.querySelector('canvas')!;
const status = root.querySelector<HTMLElement>('.graphics-status')!;
const reading = root.querySelector<HTMLElement>('.reading')!;
const viewHeading = root.querySelector<HTMLElement>('.view-heading')!;
const summary = root.querySelector<HTMLElement>('.summary')!;
const perspectiveDetails = root.querySelector<HTMLElement>('.perspective-details')!;
const navigation = root.querySelector<HTMLElement>('nav')!;
const cast = root.querySelector<HTMLElement>('.scene-cast')!;
const records = root.querySelector<HTMLOListElement>('.records')!;
const ribbon = root.querySelector<HTMLOListElement>('.days')!;
const dialog = root.querySelector<HTMLElement>('.dialog')!;
const dialogSummary = root.querySelector<HTMLElement>('.dialog-summary')!;
const dialogControls = root.querySelector<HTMLElement>('.dialog-controls')!;
const announcement = root.querySelector<HTMLElement>('.announcement')!;
const file = root.querySelector<HTMLInputElement>('input')!;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const metrics = surface(1, 1).getContext('2d')!;

const images = new Map<string, HTMLImageElement>();
const buttons = new Map<string, HTMLButtonElement>();
const local: GuideState = { page: 'town', offset: 0, ribbonOffset: 0, entry: '', modal: false, zoomed: false,
  journalFilter: 'all', journalPage: 1, journalEntry: '',
  relationshipScope: 'public', relationshipPage: 1, networkOffset: 0, networkList: false, time: selectCalendar(1),
  focus: '', hover: '', pressed: '' };
const session = createSession(update);
let inquiryScroll = 0;
const meetingInquiry = createMeetingInquiry(root.querySelector<HTMLDialogElement>('.meeting-inquiry')!, session, () => {
  buttons.get('meeting-inquiry')?.focus({ preventScroll: true });
  window.scrollTo(0, inquiryScroll);
});
const townChooser = createTownChooser(root, choice => {
  confirmReplacement(choice);
  semanticDirty = true;
  requestPaint();
}, () => {
  nextFocus = 'new-town';
  semanticDirty = true;
  requestPaint();
});
let notesSource = '';
let notesScroll = 0;
let noticeTimer: number | undefined;
const relatedQuestions = createRelatedQuestions(root, () => {
  buttons.get(notesSource)?.focus({ preventScroll: true });
  window.scrollTo(0, notesScroll);
});
let snapshot = session.view(false);
let view = guideView(snapshot);
let frame: ReturnType<typeof drawGuide> | undefined;
let scene: ReturnType<typeof drawScene> | undefined;
let driver: Renderer | undefined;
let brush: HTMLCanvasElement | undefined;
let logicalWidth = 0, logicalHeight = 0, viewportHeight = 0, dpr = 0, pending = 0;
let semanticDirty = true, chromeDirty = true, lost = false;
let disposed = false;
let sceneEpoch = 0, pan: Point = [0, 0];
let locatePending = false;
let visibleCamera = { zoom: 1, pan };
let restoreFocus = '';
let nextFocus = '';
let press: { id: number; control: string; x: number; y: number } | undefined;
let drag: { id: number; x: number; y: number; pan: Point; moved: boolean } | undefined;
let paintedFrames = 0;
let bodyHeight = 0, scrollToEvents = false, scrollToRelationship = false, lastJournalWheel = -Infinity;
let relationshipRows: number[] = [];
const journalCursors: (string | undefined)[] = [undefined];
const relationshipCursors: (string | undefined)[] = [undefined];

function queueFrame() {
  if (!disposed && !pending && !document.hidden) pending = requestAnimationFrame(draw);
}

function requestPaint() {
  chromeDirty = true;
  queueFrame();
}

function image(url?: string) {
  if (!url) return;
  let asset = images.get(url);
  if (!asset) {
    asset = new Image();
    asset.onload = requestPaint;
    asset.onerror = () => { announcement.textContent = 'An illustration could not be loaded.'; };
    asset.src = url;
    images.set(url, asset);
    if (images.size > 96) images.delete(images.keys().next().value!);
  }
  return asset.complete && asset.naturalWidth > 0 ? asset : undefined;
}

function update(animate: boolean) {
  const next = session.view(animate && !reducedMotion.matches, {
    cutoff: snapshot.tick, kind: local.journalFilter, before: journalCursors.at(-1),
  }, {
    scope: local.relationshipScope, counterpart: local.relationshipOther, cutoff: snapshot.tick,
    before: relationshipCursors.at(-1),
  });
  const prior = snapshot.relationships;
  const relationshipChanged = prior && (prior.scope !== next.relationships?.scope ||
    prior.counterpart?.id !== next.relationships?.counterpart?.id);
  if (hasOwnScope(snapshot.screen) && (relationshipChanged || next.screen !== snapshot.screen ||
      next.selected !== snapshot.selected || next.tick < snapshot.tick)) {
    clearScope();
  }
  if (next.tick !== snapshot.tick || next.selected !== snapshot.selected) {
    resetJournalPage();
    resetRelationshipPage();
  }
  if (next.tick !== snapshot.tick) {
    local.offset = 0;
    local.ribbonOffset = 0;
    local.entry = '';
    scene = undefined;
  }
  const busy = next.replay?.operation, priorOperation = snapshot.replay?.operation;
  if (busy !== priorOperation) {
    const focused = document.activeElement instanceof HTMLButtonElement ? document.activeElement.dataset.control : undefined;
    if (local.page === 'calendar' && (focused === 'calendar-submit' || focused === 'cancel-advance')) {
      nextFocus = busy === 'advance' ? 'cancel-advance' : '@heading';
    }
  }
  if (next.district !== snapshot.district) {
    pan = [0, 0];
    drag = undefined;
    scene = undefined;
  } else if (!animate && !reducedMotion.matches && next.tick === snapshot.tick) {
    const previous = new Map(snapshot.actors.map(actor => [actor.id, actor]));
    for (const actor of next.actors) {
      const last = previous.get(actor.id);
      if (last?.point[0] === actor.point[0] && last.point[1] === actor.point[1]) actor.motion = last.motion;
    }
  }
  if (animate) sceneEpoch = performance.now();
  snapshot = next;
  view = guideView(next);
  boundNetwork(0);
  semanticDirty = true;
  requestPaint();
}

function clearScope() {
  // Drop old owner text and hit targets before painting the next scope.
  summary.textContent = '';
  perspectiveDetails.replaceChildren();
  records.replaceChildren();
  navigation.replaceChildren();
  for (const button of buttons.values()) button.textContent = '';
  if (driver) {
    const ink = canvas.getContext('2d')!;
    ink.save();
    ink.resetTransform();
    ink.clearRect(0, 0, canvas.width, canvas.height);
    ink.restore();
  }
  const buffer = brush?.getContext('2d');
  if (buffer && brush) {
    buffer.save();
    buffer.resetTransform();
    buffer.clearRect(0, 0, brush.width, brush.height);
    buffer.restore();
  }
  frame = undefined;
  scene = undefined;
  press = drag = undefined;
  local.focus = local.hover = local.pressed = '';
}

function resetJournalPage() {
  journalCursors.length = 1;
  local.journalPage = 1;
  local.journalEntry = '';
}

function turnJournalPage(direction: 1 | -1) {
  if (local.page !== 'journal') return;
  if (direction === 1) {
    if (!view.journal?.next) return;
    journalCursors.push(view.journal.next);
  } else {
    if (journalCursors.length === 1) return;
    journalCursors.pop();
  }
  local.journalPage = journalCursors.length;
  local.journalEntry = '';
  update(false);
}

function resetRelationshipPage() {
  relationshipCursors.length = 1;
  local.relationshipPage = 1;
}

function turnRelationshipPage(direction: 1 | -1) {
  const relation = view.relationships;
  if (!relation) return;
  if (direction === 1) {
    if (!relation.next) return;
    relationshipCursors.push(relation.next);
  } else {
    if (relationshipCursors.length === 1) return;
    relationshipCursors.pop();
  }
  local.relationshipPage = relationshipCursors.length;
  update(false);
}

function boundNetwork(by: number) {
  const total = view.relationships?.nodes.length ?? 0;
  const page = listWindow(total, graphPageSize(logicalWidth), local.networkOffset + by);
  local.networkOffset = page.start;
  return page;
}

function readRelationshipScope(owner: number | undefined) {
  const relation = view.relationships;
  if (!relation) return;
  const scope = owner === undefined ? 'public' : 'resident';
  if (scope === relation.scope && (owner === undefined || owner === relation.anchor.id)) return;
  if (owner !== undefined && owner !== relation.anchor.id && owner !== relation.counterpart?.id) return;
  const reverse = owner !== undefined && owner !== relation.anchor.id;
  local.relationshipScope = scope;
  local.networkOffset = 0;
  resetRelationshipPage();
  nextFocus = scope === 'public' ? 'relationships-public' : 'relationships-owner';
  if (reverse) {
    local.relationshipOther = relation.anchor.id;
    history.replaceState(null, '', '#relationships/' + owner);
    session.dispatch({ type: 'screen', screen: 'relationships', resident: owner });
  } else {
    update(false);
  }
}

function navigate(page: Page, resident?: number, focus?: string, record = true) {
  const priorPage = local.page;
  const owner = resident ?? snapshot.selected;
  const scoped = page === 'journal' || page === 'perspective' || page === 'relationships';
  const same = page === priorPage && (!scoped || owner === snapshot.selected);
  if (!same) {
    local.page = page;
    local.journalFilter = 'all';
    resetJournalPage();
    local.relationshipScope = 'public';
    local.relationshipOther = undefined;
    local.networkOffset = 0;
    resetRelationshipPage();
    if (page === 'calendar') {
      const past = view.present !== undefined;
      local.time = selectCalendar(past ? view.tick : Math.min(view.tick + 1, view.replay!.limit), past ? 'inspect' : 'advance');
    }
    if (record) {
      const fragment = '#' + page + (scoped ? '/' + owner : '');
      if (location.hash !== fragment) history.pushState(null, '', fragment);
    }
    const townFocus = priorPage === 'residents' ? 'residents' : 'open-resident';
    nextFocus = focus ?? (scoped || page === 'residents' || isTimePage(page) ? '@heading' :
      priorPage === 'relationships' ? 'relationships' : priorPage === 'calendar' ? 'open-calendar' :
        isTimePage(priorPage) ? 'replay' : isNotebook(priorPage) ? townFocus : '');
    session.dispatch({ type: 'screen', screen: isNotebook(page) || page === 'relationships' || isTimePage(page) ? page : 'town', resident });
  }
  scrollToEvents = page === 'events';
  if (!scrollToEvents) window.scrollTo(0, 0);
  requestPaint();
}

function syncLocation(initial = false) {
  const value = location.hash.slice(1);
  const match = /^(journal|perspective|relationships)\/([0-9]{1,2})$/.exec(value);
  const resident = match ? Number(match[2]) : undefined;
  const page: Page | undefined = match && resident !== undefined && resident < snapshot.population ? match[1] as Page :
    value === 'residents' || value === 'events' || isTimePage(value) ? value : value === '' || value === 'town' ? 'town' : undefined;
  if (!page) {
    const notice = root.querySelector<HTMLElement>('.route-notice')!;
    notice.textContent = initial ? 'This town page has moved. Try Town options or a resident’s notebook.' :
      'This town page is unavailable. Your current view is still open.';
    notice.hidden = false;
    window.clearTimeout(noticeTimer);
    noticeTimer = window.setTimeout(() => { notice.hidden = true; }, 7000);
    return;
  }
  meetingInquiry.close(false);
  townChooser.close();
  relatedQuestions.close(false);
  if (local.modal) closeDialog();
  const focus = page === 'residents' && isNotebook(local.page) ? 'resident-' + snapshot.selected :
    page === 'perspective' && local.page === 'journal' ? 'open-journal' :
    page === 'perspective' && local.page === 'relationships' ? 'open-relationships' : undefined;
  navigate(page, match && page === match[1] ? resident : undefined, focus, false);
}

function boundedOffset(offset: number) {
  return listWindow(view.rows.length, guideBounds(logicalWidth).rowsPerPage, offset).start;
}

function shift(by: number) {
  const offset = boundedOffset(local.offset + by);
  if (offset === local.offset) return false;
  local.offset = offset;
  local.entry = '';
  return true;
}

function shiftRibbon(by: number) {
  const page = listWindow(view.ribbon.length, ribbonPage(logicalWidth), local.ribbonOffset + by);
  local.ribbonOffset = page.start;
  return page;
}

function moveCamera(dx: number, dy: number, origin = pan) {
  if (!frame?.map || !local.zoomed || view.following) return;
  pan = boundedPan(frame.map, { zoom: 1.8, pan: [origin[0] + dx, origin[1] + dy] });
  queueFrame();
}

function controls() {
  if (!frame) return [];
  return local.modal ? frame.modalControls : frame.controls;
}

function confirmReplacement(replacement: TownReplacement, source?: string) {
  if (view.playing) session.dispatch({ type: 'play' });
  if (source) restoreFocus = source;
  local.modal = true;
  local.replacement = replacement;
  nextFocus = 'close';
}

function activate(control: Control<Action>, semantic = false) {
  if (disposed || control.disabled || !semantic && (lost || !driver)) return;
  const action = control.action;
  switch (action.type) {
    case 'questions': {
      if (view.loading) break;
      if (view.playing) session.dispatch({ type: 'play' });
      notesSource = control.id;
      notesScroll = window.scrollY;
      const selectedRow = frame?.controls.find(item => item.id.startsWith('record-') && item.selected);
      const row = local.page === 'journal' ? frame?.journalEntry : local.page === 'relationships' ?
        view.relationships?.rows.find(row => row.kind === 'meeting') ?? view.relationships?.rows[0] :
        local.page === 'events' ? view.rows.find(row => 'record-' + row.id === selectedRow?.id) : undefined;
      const pilot = view.perspective?.pilot;
      relatedQuestions.open({
        date: view.date, row, project: pilot?.art === 'proof' || pilot?.art === 'print',
        location: local.page === 'town' ? view.placeTitle || (view.district === 'campus' ? 'Hill Campus' : 'Riverside District') : undefined,
        practice: local.page === 'perspective' && view.resident.age >= 18 ? { id: view.selected, name: view.resident.name } : undefined,
      }, action.practice);
      break;
    }
    case 'new-town':
      if (view.present !== undefined || view.loading) break;
      if (view.playing) session.dispatch({ type: 'play' });
      townChooser.open(view.date, view.generations ? 'Generations' : view.families ? 'Families' :
        view.commitments ? 'Commitments' : view.advanced ? 'Autonomous Life' : 'Calendar', Boolean(view.replay?.branches));
      break;
    case 'inquiry':
      inquiryScroll = window.scrollY;
      meetingInquiry.open();
      break;
    case 'route':
      if (local.modal) closeDialog();
      navigate(action.page, action.resident, action.focus);
      break;
    case 'command':
      if (action.command.type === 'model') {
        confirmReplacement(action.command, control.id);
        break;
      }
      session.dispatch(action.command);
      if (action.command.type === 'inspect' || action.command.type === 'present') {
        pan = [0, 0];
        if (local.modal) closeDialog();
      }
      break;
    case 'confirm-restart':
      confirmReplacement({ type: 'restart' });
      break;
    case 'replace-town':
      if (!local.replacement) break;
      session.dispatch(local.replacement);
      closeDialog();
      navigate('town', undefined, 'replay');
      break;
    case 'locate':
      navigate('town', undefined, 'open-resident');
      session.dispatch({ type: 'locate' });
      locatePending = snapshot.actors.some(actor => actor.id === snapshot.selected);
      if (locatePending) local.zoomed = true;
      break;
    case 'calendar-month':
      local.time = shiftCalendar(local.time, action.by, view.replay!.limit);
      break;
    case 'calendar-day':
      local.time.day = action.day;
      break;
    case 'calendar-phase':
      local.time.phase = action.phase;
      break;
    case 'calendar-mode':
      local.time = { ...local.time, mode: action.mode };
      break;
    case 'calendar-stop':
      local.time.stop = action.stop;
      break;
    case 'zoom':
      local.zoomed = !local.zoomed;
      pan = [0, 0];
      break;
    case 'pan':
      moveCamera(0, action.dy);
      break;
    case 'scroll':
      shift(action.by);
      if (document.activeElement === buttons.get(control.id)) {
        nextFocus = 'record-' + view.rows[local.offset]?.id;
      }
      break;
    case 'entry':
      local.entry = action.id;
      break;
    case 'journal-entry':
      local.journalEntry = action.id;
      if (frame?.compact) window.scrollTo(0, (frame.list?.y ?? 0) + 428);
      break;
    case 'journal-filter':
      if (action.filter === local.journalFilter) break;
      local.journalFilter = action.filter;
      resetJournalPage();
      update(false);
      break;
    case 'journal-page': {
      const keyboard = document.activeElement === buttons.get(control.id);
      turnJournalPage(action.direction);
      if (keyboard && view.journal?.rows[0]) nextFocus = 'journal-entry-' + view.journal.rows[0].id;
      break;
    }
    case 'relationship-scope':
      readRelationshipScope(action.owner);
      break;
    case 'relationship-pair':
      local.relationshipOther = action.person;
      resetRelationshipPage();
      if (frame?.compact) scrollToRelationship = true;
      nextFocus = frame?.compact ? '@records' : control.id;
      update(false);
      break;
    case 'relationship-page': {
      const keyboard = document.activeElement === buttons.get(control.id);
      turnRelationshipPage(action.direction);
      if (keyboard) nextFocus = '@records';
      if (frame?.compact) scrollToRelationship = true;
      break;
    }
    case 'relationship-network-page': {
      const result = boundNetwork(action.by);
      if (document.activeElement === buttons.get(control.id) &&
          (action.by > 0 ? !result.canAdvance : !result.canRetreat)) {
        nextFocus = 'connection-' + view.relationships?.nodes[result.start]?.id;
      }
      break;
    }
    case 'relationship-list':
      local.networkList = !local.networkList;
      break;
    case 'ribbon': {
      const page = shiftRibbon(action.by);
      const atEnd = action.by > 0 ? !page.canAdvance : !page.canRetreat;
      if (atEnd && document.activeElement === buttons.get(control.id)) {
        nextFocus = action.by > 0 ? 'ribbon-latest' : 'ribbon-older';
      }
      break;
    }
    case 'replay':
      restoreFocus = control.id;
      local.modal = true;
      nextFocus = 'close';
      break;
    case 'close':
      closeDialog();
      break;
    case 'browse':
      file.click();
      break;
  }
  semanticDirty = true;
  requestPaint();
}

function closeDialog() {
  if (view.replay?.operation === 'import') session.dispatch({ type: 'cancel' });
  local.modal = false;
  local.replacement = undefined;
  nextFocus = restoreFocus;
  restoreFocus = '';
  semanticDirty = true;
  requestPaint();
}

function reconcile(parent: HTMLElement, items: readonly Control<Action>[]) {
  items.forEach((control, index) => {
    let element = buttons.get(control.id);
    if (!element) {
      element = document.createElement('button');
      element.type = 'button';
      element.dataset.control = control.id;
      buttons.set(control.id, element);
    }
    if (parent.children[index] !== element) parent.insertBefore(element, parent.children[index] ?? null);
    if (element.textContent !== control.label) element.textContent = control.label;
    element.disabled = !!control.disabled;
    if (control.selected !== undefined) element.setAttribute('aria-pressed', String(control.selected));
    else element.removeAttribute('aria-pressed');
    if (control.action.type === 'replay') element.setAttribute('aria-haspopup', 'dialog');
    if (control.id === 'zoom') element.setAttribute('aria-description', local.zoomed && !view.following ?
      'Use the arrow keys to pan. On a touch screen drag sideways or use the vertical pan buttons.' :
      'Shows a closer view of the district.');
    if (control.id === 'follow') element.setAttribute('aria-description', 'Follow the resident when their location is public.');
    if (control.id === 'step') element.setAttribute('aria-description', 'Advance one slot and review any new public records.');
    element.onclick = () => activate(control, true);
  });
}

function syncSemantics() {
  if (!frame) return;
  const map = frame.map;
  const actorControls: Control<Action>[] = map ? [...snapshot.actors].sort((a, b) => a.id - b.id).map(actor => ({
    id: 'actor-' + actor.id, bounds: map, label: 'Select ' + actor.name,
    selected: actor.id === snapshot.selected, action: { type: 'command', command: { type: 'select', id: actor.id } },
  })) : [];
  const alive = new Set([...frame.controls, ...frame.modalControls, ...actorControls].map(control => control.id));
  const previous = document.activeElement;
  for (const [id, button] of buttons) {
    if (!alive.has(id)) {
      button.remove();
      buttons.delete(id);
    }
  }
  reading.inert = local.modal;
  dialog.hidden = !local.modal;
  reconcile(navigation, frame.controls);
  reconcile(cast, actorControls);
  reconcile(dialogControls, frame.modalControls);
  viewHeading.textContent = local.page === 'residents' ? 'Town residents' :
    local.page === 'perspective' ? view.resident.name + '’s Perspective' :
      local.page === 'journal' ? view.resident.name + '’s Journal' : local.page === 'relationships' ?
        'Relationships' : isTimePage(local.page) ? timeTitles[local.page] : 'FRT Worlds / Living Town';
  const relation = view.relationships;
  if (isTimePage(local.page)) {
    summary.textContent = timeReading(local.page, view, local.time);
  } else if (local.page === 'journal') {
    summary.textContent = 'Known to ' + view.resident.name + ' · Through ' + view.date + ' · Page ' + local.journalPage;
  } else if (local.page === 'residents') {
    summary.textContent = view.roster.length + ' residents';
  } else if (relation) {
    summary.textContent = [relation.scope === 'public' ? 'Public record' : 'Known to ' + relation.anchor.name,
      relation.counterpart ? relation.anchor.name + ' and ' + relation.counterpart.name : relation.anchor.name,
      'Through ' + view.date, 'Page ' + local.relationshipPage].join(' · ');
  } else {
    summary.textContent = [local.page === 'perspective' ? 'Viewing as ' + view.resident.name :
      view.placeTitle ?? (view.district === 'campus' ? 'Hill Campus' : 'Riverside District'),
    view.date, view.resident.name, view.resident.activity, view.followContext || view.resident.location,
    view.resident.pin && local.page === 'town' ? 'Wearing a teal enamel pin' : '',
    view.present === undefined ? '' : 'Historical record'].filter(Boolean).join(' · ');
  }
  perspectiveDetails.replaceChildren();
  if (view.perspective) {
    const goals = view.perspective?.goals;
    const aspiration = view.perspective?.aspiration;
    const family = view.perspective?.family;
    const child = family?.child;
    const pilot = view.perspective?.pilot;
    const lines = [view.resident.role, aspiration ? 'Aspiration · ' + aspiration : '',
      view.perspective && view.resident.pin ? 'Wearing a teal enamel pin' : '',
      ...(pilot ? [pilot.title, pilot.caption, pilot.date] : []),
      ...(goals ? [`${goals.progress} goal sessions · Energy ${goals.energy} of 10 · Funds ${goals.money} of 16`, goals.scope,
        goals.booking ? 'Clinic booking · ' + goals.booking : ''] : []),
      ...(view.perspective?.life?.lines ?? []),
      ...(family ? ['Household and family · ' + family.dwelling + ' · ' + family.members.join(', '),
        family.funds === undefined ? '' : 'Shared funds · ' + family.funds,
        family.pending ?? '', family.scene?.title ?? '',
        ...(child ? ['Parentage · ' + child.parents.join(' and '), child.name + ' · Age ' + child.age,
          child.coverage + (child.caregiver ? ' · ' + child.caregiver : ''),
          child.transition?.label ?? '',
          `${child.learning} school · ${child.play} play · ${child.visits} clinic sessions`] :
          family.pending ? [] : ['Independent household · no child care responsibilities'])] : []),
      ...(view.perspective?.memories ?? []).map(memory => [memory.name, memory.impression, memory.context, memory.date].filter(Boolean).join(' · '))];
    for (const line of lines.filter(Boolean)) {
      const p = document.createElement('p');
      p.textContent = line;
      perspectiveDetails.append(p);
    }
  }
  dialog.querySelector('h2')!.textContent = local.replacement ? replacementTitle(local.replacement) : 'Town options';
  dialogSummary.textContent = modalText(view, local.replacement);
  if (announcement.textContent !== view.message) announcement.textContent = view.message;
  const selected = frame.controls.find(control => control.id.startsWith('record-') && control.selected);
  const row = frame.journalEntry ?? view.rows.find(record => 'record-' + record.id === selected?.id);
  const activeRows = relation?.rows ?? (row ? [row] : []);
  records.setAttribute('aria-label', relation ? 'Relationship history' : local.page === 'journal' ? 'Selected journal entry' : 'Public event record');
  records.replaceChildren(...activeRows.map(entry => {
    const item = document.createElement('li');
    item.textContent = entry.date + ' · ' + entry.text;
    return item;
  }));
  ribbon.replaceChildren(...frame.ribbonRows.map(record => {
    const item = document.createElement('li');
    item.textContent = 'Day ' + record.day + ' · ' + record.text;
    return item;
  }));
  const focus = nextFocus === '@heading' ? viewHeading : nextFocus === '@records' ? records :
    nextFocus ? buttons.get(nextFocus) : undefined;
  nextFocus = '';
  if (focus && !(focus instanceof HTMLButtonElement && focus.disabled)) focus.focus({ preventScroll: true });
  else if (previous instanceof HTMLButtonElement && !previous.isConnected && previous.dataset.control?.startsWith('actor-')) {
    buttons.get('follow')?.focus({ preventScroll: true });
  }
  else if (previous instanceof HTMLButtonElement && previous.isConnected && !previous.disabled &&
      !previous.closest('[inert], [hidden]') && document.activeElement !== previous) previous.focus({ preventScroll: true });
}

function draw(now: number) {
  pending = 0;
  resize();
  if (!brush) return;
  const chromeChanged = chromeDirty || !frame;
  if (chromeDirty || !frame) {
    const ink = brush.getContext('2d')!;
    ink.setTransform(dpr, 0, 0, dpr, 0, 0);
    frame = drawGuide(ink, logicalWidth, logicalHeight, viewportHeight, window.scrollY, view, local, image, bodyHeight, relationshipRows);
    chromeDirty = false;
  }
  if (scrollToEvents) {
    window.scrollTo(0, frame.ledger.y);
    scrollToEvents = false;
  }
  if (scrollToRelationship) {
    if (local.page === 'relationships' && frame.list) window.scrollTo(0, frame.list.y - 10);
    scrollToRelationship = false;
  }
  if (semanticDirty) {
    semanticDirty = false;
    syncSemantics();
  }
  if (driver && !lost) {
    const elapsed = reducedMotion.matches ? Infinity : Math.max(0, now - sceneEpoch);
    const zoom = local.zoomed ? 1.8 : 1;
    if ((view.following || locatePending) && frame.map) {
      const selected = snapshot.actors.find(actor => actor.id === snapshot.selected);
      if (selected) pan = boundedPan(frame.map, { zoom, pan: centerPan(frame.map, zoom, actorPosition(selected, elapsed)) });
      locatePending = false;
    }
    visibleCamera = { zoom, pan };
    const focus = local.focus.startsWith('actor-') ? Number(local.focus.slice(6)) : undefined;
    scene = drawScene(snapshot, frame.map, visibleCamera, elapsed, image, focus);
    driver.draw({ chrome: brush, map: frame.map, pictures: scene.pictures, chromeChanged });
    paintedFrames++;
    if (scene.moving) queueFrame();
  }
}

function resize() {
  const w = document.documentElement.clientWidth;
  const v = window.innerHeight;
  bodyHeight = 0;
  if (local.page === 'journal' && w <= 850) {
    for (const entry of view.journal?.rows ?? []) {
      bodyHeight = Math.max(bodyHeight, letteringHeight(metrics, entry.text, w - 80, 21, 'hand'));
    }
  }
  relationshipRows = [];
  if (local.page === 'relationships') {
    const bounds = relationshipBounds(w);
    const font = bounds.compact ? 14 : 16;
    relationshipRows = (view.relationships?.rows ?? []).map(row => Math.max(48,
      letteringHeight(metrics, row.text, bounds.timeline.w - 49, font, 'body') + 31));
  }
  const content = local.page === 'relationships' ? relationshipBounds(w, relationshipRows, local.networkList) :
    isNotebook(local.page) ? notebookBounds(w, local.page, view.roster.length, bodyHeight, view.advanced, view.perspective) :
      isTimePage(local.page) ? timePageBounds(w, local.page) :
        guideBounds(w, hasResidentInquiry(local.page, view));
  const h = Math.max(v, content.height + (hasQuestions(local.page) ? 58 : 0));
  const scale = Math.min(2, window.devicePixelRatio || 1);
  if (w === logicalWidth && h === logicalHeight && v === viewportHeight && dpr === scale) return;
  logicalWidth = w;
  logicalHeight = h;
  viewportHeight = v;
  dpr = scale;
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
  brush = surface(Math.round(w * scale), Math.round(h * scale));
  local.offset = boundedOffset(local.offset);
  shiftRibbon(0);
  boundNetwork(0);
  driver?.resize(w, h, scale);
  semanticDirty = chromeDirty = true;
}

function coordinates(event: PointerEvent | WheelEvent): [number, number] {
  const b = canvas.getBoundingClientRect();
  return [(event.clientX - b.left) * logicalWidth / b.width, (event.clientY - b.top) * logicalHeight / b.height];
}

function controlAt(x: number, y: number) {
  return controls().findLast(candidate => !candidate.disabled && inside(candidate.bounds, x, y));
}

function cancelPress() {
  press = undefined;
  drag = undefined;
  local.pressed = '';
  requestPaint();
}

canvas.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || lost) return;
  const [x, y] = coordinates(event);
  const control = controlAt(x, y);
  if (control) {
    press = { id: event.pointerId, control: control.id, x, y };
    local.pressed = control.id;
    requestPaint();
  } else if (frame?.map && !local.modal && inside(frame.map, x, y)) {
    drag = { id: event.pointerId, x, y, pan, moved: false };
  } else return;
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove', event => {
  const [x, y] = coordinates(event);
  if (press && Math.hypot(x - press.x, y - press.y) > 8) cancelPress();
  if (drag?.id === event.pointerId && (drag.moved || Math.hypot(x - drag.x, y - drag.y) > 8)) {
    drag.moved = true;
    moveCamera(drag.x - x, drag.y - y, drag.pan);
  }
  if (event.pointerType !== 'mouse') return;
  const hover = controlAt(x, y)?.id ?? '';
  if (hover === local.hover) return;
  local.hover = hover;
  canvas.style.cursor = hover ? 'pointer' : '';
  requestPaint();
});
canvas.addEventListener('pointerup', event => {
  if (press?.id === event.pointerId) {
    const control = controlAt(...coordinates(event));
    const activateId = press.control;
    cancelPress();
    if (control?.id === activateId) activate(control);
  } else if (drag?.id === event.pointerId) {
    const moved = drag.moved;
    drag = undefined;
    if (moved || local.modal || !frame?.map || !scene) return;
    const at = coordinates(event);
    const hit = pickActor(scene.hits, view.district, frame.map, visibleCamera, ...at, Boolean(snapshot.institution));
    if (hit) session.dispatch({ type: 'select', id: hit.id });
  }
});
canvas.addEventListener('pointerleave', () => { local.hover = ''; requestPaint(); });
canvas.addEventListener('pointercancel', cancelPress);
canvas.addEventListener('lostpointercapture', cancelPress);
canvas.addEventListener('wheel', event => {
  if (event.ctrlKey || local.modal || !frame?.list || !inside(frame.list, ...coordinates(event))) return;
  if (local.page === 'relationships') return;
  if (local.page === 'journal') {
    if (frame.compact || !event.deltaY) return;
    const direction = event.deltaY > 0 ? 1 : -1;
    if (direction === 1 ? !view.journal?.next : local.journalPage === 1) return;
    event.preventDefault();
    if (performance.now() - lastJournalWheel >= 240) {
      lastJournalWheel = performance.now();
      turnJournalPage(direction);
    }
    return;
  }
  if (!shift(Math.sign(event.deltaY))) return;
  event.preventDefault();
  semanticDirty = true;
  requestPaint();
}, { passive: false });

root.addEventListener('focusin', event => {
  local.focus = (event.target as HTMLElement).dataset.control ?? '';
  const actor = local.focus.startsWith('actor-') ? snapshot.actors.find(actor => 'actor-' + actor.id === local.focus) : undefined;
  if (actor && frame?.map && !view.following) {
    const { map } = frame;
    const { s, x, y } = cameraTransform(map, visibleCamera);
    if (!inside(map, x + actor.point[0] * s, y + actor.point[1] * s)) {
      const zoom = visibleCamera.zoom;
      pan = boundedPan(map, { zoom, pan: centerPan(map, zoom, actor.point) });
    }
  }
  const target = actor ? frame?.map : controls().find(control => control.id === local.focus)?.bounds;
  if (!local.modal && target && (target.y < scrollY || target.y + target.h > scrollY + innerHeight)) {
    window.scrollTo(0, target.y - 40);
  }
  requestPaint();
});
root.addEventListener('focusout', () => { local.focus = ''; requestPaint(); });
document.addEventListener('keydown', event => {
  if (root.querySelector('dialog[open]')) return;
  if (!local.modal) {
    if (local.focus !== 'zoom' || !local.zoomed || view.following) return;
    const shifts: Record<string, Point> = { ArrowLeft: [-50, 0], ArrowRight: [50, 0], ArrowUp: [0, -50], ArrowDown: [0, 50] };
    const shift = shifts[event.key];
    if (shift) {
      event.preventDefault();
      moveCamera(...shift);
    }
    return;
  }
  if (event.key === 'Escape') {
    event.preventDefault();
    closeDialog();
  } else if (event.key === 'Tab') {
    const options = [...dialogControls.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
    const index = options.indexOf(document.activeElement as HTMLButtonElement);
    if (event.shiftKey ? index <= 0 : index < 0 || index === options.length - 1) {
      event.preventDefault();
      options[event.shiftKey ? options.length - 1 : 0]?.focus({ preventScroll: true });
    }
  }
});
file.addEventListener('change', () => {
  const replay = file.files?.[0];
  if (replay) {
    if (isNotebook(local.page) || local.page === 'relationships') {
      navigate('town');
      restoreFocus = 'replay';
    }
    session.dispatch({ type: 'import', file: replay });
    nextFocus = 'close';
    requestPaint();
  }
  file.value = '';
});

function setGraphics(available: boolean, message: string) {
  status.hidden = available;
  status.textContent = message;
  semanticDirty = true;
  requestPaint();
}
canvas.addEventListener('contextlost', () => {
  // Canvas 2D restores itself unless the contextlost event is canceled.
  lost = true;
  if (view.playing) session.dispatch({ type: 'play' });
  setGraphics(false, 'Graphics interrupted. Waiting for Living Town to recover.');
});
canvas.addEventListener('contextrestored', () => {
  // The visible context can recover after the cached backing stores have been lost.
  releaseSceneCache();
  releasePaperCache();
  releaseBorderBrushCache();
  if (brush) brush = surface(brush.width, brush.height);
  lost = false;
  setGraphics(true, '');
});
window.addEventListener('resize', requestPaint);
window.addEventListener('popstate', () => syncLocation());
window.addEventListener('hashchange', () => syncLocation());
window.addEventListener('scroll', () => { if (local.modal) requestPaint(); }, { passive: true });
document.addEventListener('visibilitychange', requestPaint);
reducedMotion.addEventListener('change', () => update(false));
window.addEventListener('pagehide', event => {
  if (event.persisted) return;
  disposed = true;
  session.dispose();
  driver?.dispose();
  cancelAnimationFrame(pending);
  for (const asset of images.values()) asset.onload = asset.onerror = null;
  images.clear();
  releaseSceneCache();
  scene = undefined;
  if (brush) brush.width = brush.height = 0;
  canvas.width = canvas.height = 0;
});

Object.defineProperty(window, 'fieldGuideEvidence', { value: () => ({
  model: view.model, tick: view.tick, historical: view.present !== undefined, playing: view.playing,
  calendar: local.page === 'calendar' ? { ...local.time } : undefined, replay: view.replay,
  page: local.page, roster: view.roster.map(({ id, name, role, portrait }) => ({ id, name, role,
    portrait: portrait.startsWith('data:') ? 'embedded' : portrait.split('/').at(-1) })),
  journal: view.journal ? { cutoff: view.tick, owner: view.selected, page: local.journalPage, filter: local.journalFilter,
    rows: view.journal.rows.map(({ id, tick, text, kind, location }) => ({ id, tick, text, kind,
      ...(location ? { place: location.label } : {}) })),
    selected: frame?.journalEntry?.id } : undefined,
  relationship: view.relationships ? {
    scope: view.relationships.scope, cutoff: view.tick, owner: view.relationships.anchor.id,
    counterpart: view.relationships.counterpart?.id, page: local.relationshipPage, list: local.networkList,
    network: view.relationships.nodes.map(node => node.id), rows: view.relationships.rows.map(({ id, tick, kind, text }) => ({ id, tick, kind, text })),
  } : undefined,
  controls: controls().map(({ id, bounds, disabled, selected }) => ({ id, bounds, disabled, selected })),
  layout: frame?.compact ? 'phone' : 'desktop',
  offset: local.offset, records: view.rows.map(({ id, tick, text }) => ({ id, tick, text })),
  district: view.district, placeTitle: view.placeTitle, light: view.light, selected: snapshot.selected, resident: view.resident.name,
  lightingOverlay: scene?.pictures.some(picture => picture.id === 'light'),
  following: view.following, fallback: view.followContext, map: frame?.map, camera: visibleCamera,
  actors: scene?.hits, moving: scene?.moving,
  ribbon: frame?.ribbonRows.map(({ id, day, tick, text }) => ({ id, day, tick, text })),
  painting: paintedFrames, pressed: local.pressed, lost,
  decodedImageBytes: [...images.values()].reduce((sum, image) => sum + image.naturalWidth * image.naturalHeight * 4, 0),
  sceneCache: sceneCacheEvidence(),
}) });

syncLocation(true);
resize();
try {
  await Promise.all([
    document.fonts.load('400 26px "Instrument Serif"'), document.fonts.load('italic 400 22px "Instrument Serif"'),
    document.fonts.load('400 14px "DM Sans"'), document.fonts.load('700 14px "DM Sans"'),
  ]);
  driver = await openRenderer(canvas);
  driver.resize(logicalWidth, logicalHeight, dpr);
  setGraphics(true, '');
} catch (error) {
  setGraphics(false, 'Illustrated graphics unavailable. ' + String(error));
}
