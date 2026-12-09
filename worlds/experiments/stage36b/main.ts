import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-700.css';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import './style.css';
import { openRenderer } from '../stage36a/native.ts';
import type { Renderer } from '../stage36a/render.ts';
import { surface } from '../stage36a/paper.ts';
import { CALENDAR_MODEL } from '../../src/town.ts';
import { inside } from '../town-presenter/contract.ts';
import { createSession } from '../town-presenter/session.ts';
import { drawGuide, guideBounds, guideView, modalText } from './gallery.ts';
import type { Action, GuideState } from './gallery.ts';
import { listWindow } from './kit.ts';
import type { Control } from './kit.ts';

const root = document.querySelector<HTMLElement>('#guide')!;
const canvas = root.querySelector('canvas')!;
const status = root.querySelector<HTMLElement>('.graphics-status')!;
const reading = root.querySelector<HTMLElement>('.reading')!;
const summary = root.querySelector<HTMLElement>('.summary')!;
const navigation = root.querySelector<HTMLElement>('nav')!;
const records = root.querySelector<HTMLOListElement>('ol')!;
const dialog = root.querySelector<HTMLElement>('.dialog')!;
const dialogSummary = root.querySelector<HTMLElement>('.dialog-summary')!;
const dialogControls = root.querySelector<HTMLElement>('.dialog-controls')!;
const announcement = root.querySelector<HTMLElement>('.announcement')!;
const file = root.querySelector<HTMLInputElement>('input')!;

const images = new Map<string, HTMLImageElement>();
const buttons = new Map<string, HTMLButtonElement>();
const local: GuideState = { page: 'town', offset: 0, entry: '', modal: false, focus: '', hover: '', pressed: '' };
const session = createSession(update);
let view = guideView(session.view(false));
let frame: ReturnType<typeof drawGuide> | undefined;
let driver: Renderer | undefined;
let brush: HTMLCanvasElement | undefined;
let logicalWidth = 0, logicalHeight = 0, viewportHeight = 0, dpr = 0, pending = 0;
let semanticDirty = true, lost = false;
let restoreFocus = '';
let nextFocus = '';
let press: { id: number; control: string; x: number; y: number } | undefined;
let paintedFrames = 0;

function requestPaint() {
  if (!pending && !document.hidden) pending = requestAnimationFrame(draw);
}

function image(url: string) {
  let asset = images.get(url);
  if (!asset) {
    asset = new Image();
    asset.onload = requestPaint;
    asset.onerror = () => { announcement.textContent = 'An illustration could not be loaded.'; };
    asset.src = url;
    images.set(url, asset);
    if (images.size > 16) images.delete(images.keys().next().value!);
  }
  return asset.complete && asset.naturalWidth > 0 ? asset : undefined;
}

function update() {
  const next = guideView(session.view(false));
  if (next.tick !== view.tick) {
    local.offset = 0;
    local.entry = '';
  }
  view = next;
  semanticDirty = true;
  requestPaint();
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

function controls() {
  if (!frame) return [];
  return local.modal ? frame.modalControls : frame.controls;
}

function activate(control: Control<Action>) {
  if (control.disabled || lost || !driver) return;
  const action = control.action;
  switch (action.type) {
    case 'route':
      local.page = action.page;
      window.scrollTo(0, action.page === 'events' ? frame?.ledger.y ?? 0 : 0);
      break;
    case 'command':
      session.dispatch(action.command);
      if (action.command.type === 'inspect' || action.command.type === 'present') closeDialog();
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
  if (view.loading) session.dispatch({ type: 'cancel' });
  local.modal = false;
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
    element.disabled = !!control.disabled || lost || !driver;
    if (control.selected !== undefined) element.setAttribute('aria-pressed', String(control.selected));
    else element.removeAttribute('aria-pressed');
    if (control.action.type === 'replay') element.setAttribute('aria-haspopup', 'dialog');
    element.onclick = () => activate(control);
  });
}

function syncSemantics() {
  if (!frame) return;
  const alive = new Set([...frame.controls, ...frame.modalControls].map(control => control.id));
  for (const [id, button] of buttons) {
    if (!alive.has(id)) {
      button.remove();
      buttons.delete(id);
    }
  }
  const previous = document.activeElement;
  reading.inert = local.modal;
  dialog.hidden = !local.modal;
  reconcile(navigation, frame.controls);
  reconcile(dialogControls, frame.modalControls);
  summary.textContent = [view.date, view.resident.name, view.resident.activity,
    view.present === undefined ? '' : 'Historical record'].filter(Boolean).join(' · ');
  dialogSummary.textContent = modalText(view);
  if (announcement.textContent !== view.message) announcement.textContent = view.message;
  const selected = frame.controls.find(control => control.id.startsWith('record-') && control.selected);
  const row = view.rows.find(record => 'record-' + record.id === selected?.id);
  const item = row ? document.createElement('li') : undefined;
  if (item && row) item.textContent = row.date + ' · ' + row.text;
  records.replaceChildren(...(item ? [item] : []));
  const focus = nextFocus ? buttons.get(nextFocus) : undefined;
  nextFocus = '';
  if (focus && !focus.disabled) focus.focus({ preventScroll: true });
  else if (previous instanceof HTMLButtonElement && previous.isConnected && !previous.disabled &&
      !previous.closest('[inert], [hidden]') && document.activeElement !== previous) previous.focus({ preventScroll: true });
}

function draw() {
  pending = 0;
  resize();
  if (!brush) return;
  const ink = brush.getContext('2d')!;
  ink.setTransform(dpr, 0, 0, dpr, 0, 0);
  frame = drawGuide(ink, logicalWidth, viewportHeight, window.scrollY, view, local, image);
  if (semanticDirty) {
    semanticDirty = false;
    syncSemantics();
  }
  if (driver && !lost) {
    driver.draw({ chrome: brush, pictures: [] });
    paintedFrames++;
  }
}

function resize() {
  const w = document.documentElement.clientWidth;
  const v = window.innerHeight;
  const h = Math.max(v, guideBounds(w).height);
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
  driver?.resize(w, h, scale);
  semanticDirty = true;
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
  local.pressed = '';
  requestPaint();
}

canvas.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || lost) return;
  const [x, y] = coordinates(event);
  const control = controlAt(x, y);
  if (!control) return;
  press = { id: event.pointerId, control: control.id, x, y };
  local.pressed = control.id;
  canvas.setPointerCapture(event.pointerId);
  requestPaint();
});
canvas.addEventListener('pointermove', event => {
  const [x, y] = coordinates(event);
  if (press && Math.hypot(x - press.x, y - press.y) > 8) cancelPress();
  if (event.pointerType !== 'mouse') return;
  const hover = controlAt(x, y)?.id ?? '';
  if (hover === local.hover) return;
  local.hover = hover;
  canvas.style.cursor = hover ? 'pointer' : '';
  requestPaint();
});
canvas.addEventListener('pointerup', event => {
  if (!press || press.id !== event.pointerId) return;
  const control = controlAt(...coordinates(event));
  const activateId = press.control;
  cancelPress();
  if (control?.id === activateId) activate(control);
});
canvas.addEventListener('pointerleave', () => { local.hover = ''; requestPaint(); });
canvas.addEventListener('pointercancel', cancelPress);
canvas.addEventListener('lostpointercapture', cancelPress);
canvas.addEventListener('wheel', event => {
  if (event.ctrlKey || local.modal || !frame || !inside(frame.list, ...coordinates(event))) return;
  if (!shift(Math.sign(event.deltaY))) return;
  event.preventDefault();
  semanticDirty = true;
  requestPaint();
}, { passive: false });

root.addEventListener('focusin', event => {
  local.focus = (event.target as HTMLElement).dataset.control ?? '';
  const target = controls().find(control => control.id === local.focus)?.bounds;
  if (!local.modal && target && (target.y < scrollY || target.y + target.h > scrollY + innerHeight)) {
    window.scrollTo(0, target.y - 40);
  }
  requestPaint();
});
root.addEventListener('focusout', () => { local.focus = ''; requestPaint(); });
document.addEventListener('keydown', event => {
  if (!local.modal) return;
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
canvas.addEventListener('contextlost', event => {
  event.preventDefault();
  lost = true;
  if (view.playing) session.dispatch({ type: 'play' });
  setGraphics(false, 'Graphics interrupted. Waiting for Riverside to recover.');
});
canvas.addEventListener('contextrestored', () => {
  lost = false;
  setGraphics(true, '');
});
window.addEventListener('resize', requestPaint);
window.addEventListener('scroll', () => { if (local.modal) requestPaint(); }, { passive: true });
document.addEventListener('visibilitychange', requestPaint);
window.addEventListener('pagehide', event => {
  if (event.persisted) return;
  session.dispose();
  driver?.dispose();
  cancelAnimationFrame(pending);
});

Object.defineProperty(window, 'fieldGuideEvidence', { value: () => ({
  model: CALENDAR_MODEL, tick: view.tick, historical: view.present !== undefined, playing: view.playing,
  controls: controls().map(({ id, bounds, disabled, selected }) => ({ id, bounds, disabled, selected })),
  layout: frame?.compact ? 'phone' : 'desktop',
  offset: local.offset, records: view.rows.map(({ id, tick, text }) => ({ id, tick, text })),
  painting: paintedFrames, pressed: local.pressed, lost,
}) });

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
