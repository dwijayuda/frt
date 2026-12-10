import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-700.css';
import './style.css';
import { openRenderer } from './renderer-entry.ts';
import { createSession } from '../town-presenter/session.ts';
import type { Screen } from '../town-presenter/contract.ts';
import { compose } from './layout.ts';
import type { Action, Control } from './layout.ts';
import { cameraTransform, drawScene } from './scene.ts';
import { inside, surface } from './paper.ts';
import type { View } from '../town-presenter/projection.ts';
import type { Renderer } from './render.ts';
import { boardHeight } from './town-board.ts';

declare const __RENDERER__: 'canvas' | 'pixi';

const root = document.querySelector<HTMLElement>('#town')!;
root.innerHTML = `<canvas aria-hidden="true"></canvas>
  <p class="graphics-notice" role="status">Painting Living Town…</p>
  <section class="game-text visually-hidden" aria-label="Living Town controls">
    <h1>FRT Worlds / Living Town</h1>
    <nav class="game-controls" aria-label="Town controls"></nav>
    <h2 id="reading" tabindex="-1"></h2>
    <p class="game-summary"></p>
    <p class="game-status" aria-live="polite"></p>
    <ul class="game-records" aria-label="Recorded events"></ul>
    <ol class="game-ribbon" aria-label="Daily event timeline"></ol>
  </section>
  <input type="file" hidden aria-label="Town replay file" accept="application/json,.json">`;
const canvas = root.querySelector('canvas')!;
const notice = root.querySelector<HTMLElement>('.graphics-notice')!;
const group = root.querySelector<HTMLElement>('.game-controls')!;
const heading = root.querySelector<HTMLElement>('#reading')!;
const summary = root.querySelector<HTMLElement>('.game-summary')!;
const status = root.querySelector<HTMLElement>('.game-status')!;
const records = root.querySelector<HTMLElement>('.game-records')!;
const ribbon = root.querySelector<HTMLElement>('.game-ribbon')!;
const file = root.querySelector<HTMLInputElement>('input')!;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let driver: Renderer | undefined;
let loss = false;
let error = '';
let animation = 0, epoch = 0, paintedFrames = 0, walking = 0, layoutDirty = true, semanticsDirty = true;
let animateView = false;
let offset = 0;
let entry = -1;
let focused = '';
let zoom = 1;
let pan: [number, number] = [0, 0];
let width = 0, height = 0, dpr = 1;
let layout: ReturnType<typeof compose> | undefined;
let latestScene: ReturnType<typeof drawScene> | undefined;
let drag: { id: number; at: [number, number]; origin: [number, number]; moved: boolean } | undefined;
let view: View;
const images = new Map<string, HTMLImageElement>();
const mirrored = new Map<string, HTMLButtonElement>();

function image(url?: string) {
  if (!url) return;
  let entry = images.get(url);
  if (!entry) {
    const img = new Image();
    img.onload = () => { layoutDirty = true; requestFrame(); };
    img.onerror = () => { status.textContent = 'An illustration could not be loaded.'; };
    img.src = url;
    images.set(url, img);
    entry = img;
    if (images.size > 112) images.delete(images.keys().next().value!);
  }
  return entry.complete && entry.naturalWidth > 0 ? entry : undefined;
}

const session = createSession(update);

function update(animate: boolean) {
  const next = session.view(animate && !reducedMotion.matches);
  if (view?.screen === 'journal' &&
      (next.screen !== 'journal' || next.selected !== view.selected || next.tick < view.tick)) {
    records.replaceChildren();
    summary.textContent = '';
  }
  if (view?.screen !== next.screen || view.selected !== next.selected || view.tick !== next.tick) {
    offset = 0;
    entry = -1;
  }
  if (view?.district !== next.district) pan = [0, 0];
  if (view && view.tick === next.tick && view.screen === next.screen && view.district === next.district && !animate) {
    const motions = new Map(view.actors.map(actor => [actor.id, actor.motion]));
    next.actors.forEach(actor => actor.motion = motions.get(actor.id));
  } else {
    epoch = performance.now();
    animateView = animate && !reducedMotion.matches;
  }
  view = next;
  layoutDirty = semanticsDirty = true;
  requestFrame();
}

function go(action: Action, buttonId?: string) {
  switch (action.type) {
    case 'zoom':
      zoom = zoom === 1 ? 1.8 : 1;
      canvas.style.touchAction = zoom === 1 ? '' : 'pinch-zoom';
      pan = [0, 0];
      layoutDirty = semanticsDirty = true;
      requestFrame();
      break;
    case 'scroll': {
      const count = view.screen === 'residents' ? view.roster.length : view.screen === 'town' ? view.ribbon.length : view.rows.length;
      offset = Math.min(Math.max(0, count - 1), Math.max(0, offset + action.by));
      layoutDirty = semanticsDirty = true;
      requestFrame();
      break;
    }
    case 'entry':
      entry = action.index;
      layoutDirty = semanticsDirty = true;
      requestFrame();
      break;
    case 'cutoff':
      session.dispatch({ type: 'inspect', tick: view.tick - action.offset });
      break;
    case 'choose-file':
      file.click();
      break;
    case 'screen':
      if (route() !== action.screen) {
        history.pushState(null, '', '#' + action.screen);
      }
      session.dispatch(action);
      window.scrollTo(0, 0);
      requestAnimationFrame(() => heading.focus({ preventScroll: true }));
      break;
    case 'select':
      session.dispatch(action);
      if (view.screen === 'residents') go({ type: 'screen', screen: 'town' });
      break;
    default:
      session.dispatch(action);
  }
  if (buttonId === 'return') requestAnimationFrame(() => mirrored.get('play')?.focus({ preventScroll: true }));
}

function route(): Screen {
  const hash = location.hash.slice(1);
  return hash === 'journal' || hash === 'events' || hash === 'replay' || hash === 'residents' ? hash : 'town';
}
const onRoute = () => session.dispatch({ type: 'screen', screen: route() });
window.addEventListener('popstate', onRoute);
window.addEventListener('hashchange', onRoute);

function setSurface() {
  canvas.hidden = !driver;
  notice.hidden = !!driver && !loss;
  notice.textContent = loss ? 'Graphics interrupted. Waiting for the illustrated town to recover.' :
    error || 'Painting Living Town…';
  layoutDirty = semanticsDirty = true;
  resize();
}

function requestFrame() {
  if (!animation && !document.hidden) animation = requestAnimationFrame(paint);
}

function resize() {
  const w = document.documentElement.clientWidth;
  const h = Math.ceil(Math.max(window.innerHeight, boardHeight(w)));
  const scale = Math.min(2, window.devicePixelRatio || 1);
  if (width !== w || height !== h || dpr !== scale) {
    width = w;
    height = h;
    dpr = scale;
    canvas.style.height = height + 'px';
    canvas.style.width = width + 'px';
    driver?.resize(width, height, dpr);
  }
  layoutDirty = true;
  requestFrame();
}
new ResizeObserver(resize).observe(document.documentElement);
window.addEventListener('resize', resize);
reducedMotion.addEventListener('change', () => {
  animateView = false;
  update(false);
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) requestFrame();
});

function semanticControls(controls: Control[]) {
  const before = document.activeElement;
  const wanted = new Set(controls.map(c => c.id));
  for (const [id, button] of mirrored) {
    if (wanted.has(id)) continue;
    button.remove();
    mirrored.delete(id);
  }
  for (const [index, control] of controls.entries()) {
    let button = mirrored.get(control.id);
    if (!button) {
      button = document.createElement('button');
      button.type = 'button';
      button.dataset.control = control.id;
      mirrored.set(control.id, button);
    }
    if (group.children[index] !== button) group.insertBefore(button, group.children[index] ?? null);
    if (button.textContent !== control.label) button.textContent = control.label;
    if (control.id === 'zoom' && zoom > 1 && !view.following) {
      button.setAttribute('aria-description', 'Use arrow keys to pan the map.');
    } else {
      button.removeAttribute('aria-description');
    }
    button.disabled = !!control.disabled || !driver || loss;
    if (control.action.type === 'screen' && control.id === control.action.screen) {
      if (control.active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    } else if (control.active !== undefined) {
      button.setAttribute('aria-pressed', String(control.active));
    }
    button.onclick = () => go(control.action, control.id);
  }
  if (before instanceof HTMLButtonElement && before.isConnected && !before.disabled && document.activeElement !== before) {
    before.focus({ preventScroll: true });
  }
  heading.textContent = ({
    town: view.district === 'campus' ? 'Hill Campus' : 'Riverside District',
    residents: 'Town residents', replay: 'Replay & history',
    journal: view.resident.name + '’s journal', perspective: view.resident.name + '’s perspective', events: 'Public event records',
    relationships: 'Relationship records',
    calendar: 'Calendar',
    'what-if': 'What-if replay',
    research: 'Research Desk',
  })[view.screen];
  summary.textContent = [
    view.date, view.present !== undefined ? 'Read-only history' : view.playing ? 'Live simulation' : 'Paused',
    view.screen === 'journal' ? 'Known to ' + view.resident.name : view.screen === 'town' ?
      [view.resident.name, view.resident.role, view.resident.activity, view.followContext || view.resident.location].filter(Boolean).join(' · ') :
      view.screen === 'events' && view.following ? 'Public events for ' + view.resident.name : '',
  ].filter(Boolean).join(' · ');
  const feedback = loss ? '' : view.message;
  if (status.textContent !== feedback) status.textContent = feedback;
  records.hidden = !view.rows.length;
  records.replaceChildren(...view.rows.map(row => {
    const item = document.createElement('li');
    item.dataset.record = row.id;
    item.dataset.tick = String(row.tick);
    item.textContent = row.date + ' · ' + row.text;
    return item;
  }));
  ribbon.hidden = !view.ribbon.length;
  ribbon.replaceChildren(...view.ribbon.map(row => {
    const item = document.createElement('li');
    item.dataset.day = String(row.day);
    item.textContent = 'Day ' + row.day + ' · ' + row.text;
    return item;
  }));
}

function paint(now: number) {
  animation = 0;
  if (!width || !height) return;
  if (layoutDirty || !layout) {
    layout = compose(surface(Math.round(width * dpr), Math.round(height * dpr)),
      width, height, dpr, view, image, offset, entry, zoom, focused);
    layoutDirty = false;
    if (semanticsDirty) semanticControls(layout.controls);
    semanticsDirty = false;
  }
  if (!driver || loss) return;
  const elapsed = animateView ? Math.max(0, now - epoch) : Infinity;
  if (view.following && layout.map) {
    const selected = view.actors.find(actor => actor.id === view.selected);
    if (selected) {
      const point = selected.point;
      const { s } = cameraTransform(layout.map, { zoom, pan });
      const hiddenY = 1024 * s - layout.map.h;
      pan = [(point[0] - 768) * s, point[1] * s - layout.map.h / 2 - hiddenY * .38];
    }
  }
  latestScene = drawScene(view, layout.map, { zoom, pan }, elapsed, image);
  walking = latestScene.moving;
  driver.draw({ map: layout.map, pictures: latestScene.pictures, chrome: layout.chrome });
  paintedFrames++;
  if (walking) requestFrame();
}

root.addEventListener('focusin', event => {
  focused = (event.target as HTMLElement).dataset.control ?? '';
  const b = layout?.controls.find(control => control.id === focused)?.bounds;
  if (b && (b.y < window.scrollY || b.y + b.h > window.scrollY + innerHeight)) {
    window.scrollTo(0, Math.max(0, b.y - 50));
  }
  layoutDirty = true;
  requestFrame();
});
root.addEventListener('focusout', () => {
  focused = '';
  layoutDirty = true;
  requestFrame();
});
group.addEventListener('keydown', event => {
  if ((event.target as HTMLElement).dataset.control !== 'zoom' || zoom === 1 || view.following) return;
  const step = 45;
  const shifts: Record<string, [number, number]> = {
    ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step],
  };
  const shift = shifts[event.key];
  if (!shift) return;
  event.preventDefault();
  pan = [pan[0] + shift[0], pan[1] + shift[1]];
  requestFrame();
});
file.addEventListener('change', () => {
  const selected = file.files?.[0];
  if (selected) session.dispatch({ type: 'import', file: selected });
  file.value = '';
});

function pointer(event: PointerEvent | WheelEvent): [number, number] {
  const b = canvas.getBoundingClientRect();
  return [(event.clientX - b.left) * width / b.width, (event.clientY - b.top) * height / b.height];
}
canvas.addEventListener('pointerdown', event => {
  const at = pointer(event);
  if (!layout?.map || !inside(layout.map, ...at) || zoom === 1 || view.following || !event.isPrimary) return;
  drag = { id: event.pointerId, at, origin: [...pan], moved: false };
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove', event => {
  if (!drag || drag.id !== event.pointerId) return;
  const at = pointer(event);
  const dx = at[0] - drag.at[0], dy = at[1] - drag.at[1];
  if (Math.hypot(dx, dy) < 5 && !drag.moved) return;
  drag.moved = true;
  pan = [drag.origin[0] - dx, drag.origin[1] - dy];
  requestFrame();
});
canvas.addEventListener('pointerup', event => {
  if (!event.isPrimary || event.button !== 0) return;
  const at = pointer(event);
  const moved = drag?.moved;
  drag = undefined;
  if (moved) return;
  const button = layout?.controls.findLast(candidate => !candidate.disabled && inside(candidate.bounds, ...at));
  if (button) {
    go(button.action, button.id);
    return;
  }
  if (layout?.map && inside(layout.map, ...at)) {
    const hit = latestScene?.hits.find(actor => inside(actor.bounds, ...at));
    if (hit) go({ type: 'select', id: hit.id });
  }
});
for (const name of ['pointercancel', 'lostpointercapture']) canvas.addEventListener(name, () => { drag = undefined; });
canvas.addEventListener('wheel', event => {
  if (event.ctrlKey || !layout?.records || !inside(layout.records, ...pointer(event))) return;
  event.preventDefault();
  go({ type: 'scroll', by: Math.sign(event.deltaY || event.deltaX) });
}, { passive: false });

function contextChanged(event: Event) {
  if (event.type.endsWith('lost')) {
    if (event.type === 'webglcontextlost') event.preventDefault();
    loss = true;
    if (view.playing) session.dispatch({ type: 'play' });
    setSurface();
  } else {
    loss = false;
    setSurface();
  }
}
for (const event of ['contextlost', 'contextrestored', 'webglcontextlost', 'webglcontextrestored']) {
  canvas.addEventListener(event, contextChanged);
}

// A public, presentation-only probe for artifact tests and measurements.
Object.defineProperty(window, 'townRenderEvidence', {
  value: () => ({
    renderer: __RENDERER__, tick: view.tick, district: view.district, screen: view.screen,
    loss, error, paintedFrames, walking, map: layout?.map,
    controls: layout?.controls.map(({ id, bounds, disabled }) => ({ id, bounds, disabled })),
    decodedImageBytes: [...images.values()].reduce((bytes, img) => bytes + img.naturalWidth * img.naturalHeight * 4, 0),
    resident: view.resident.name, actorCount: view.actors.length, actors: latestScene?.hits,
  }),
});

update(false);
onRoute();
setSurface();
try {
  await Promise.all([document.fonts.load('400 14px "DM Sans"'), document.fonts.load('700 14px "DM Sans"')]);
  driver = await openRenderer(canvas);
  driver.resize(width, height, dpr);
} catch (failure) {
  error = 'Illustrated graphics unavailable. ' + String(failure);
} finally {
  setSurface();
}
window.addEventListener('pagehide', event => {
  if (event.persisted) return;
  session.dispose();
  driver?.dispose();
});
