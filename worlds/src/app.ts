import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-500.css';
import '@fontsource/dm-sans/latin-600.css';
import '@fontsource/dm-sans/latin-700.css';
import '@fontsource/instrument-serif/latin-400.css';
import './style.css';
import {leaveTown, mountTown, showTownSection, townPage} from './town-ui.ts';
import {appFooter} from './app-shell.ts';
import {resolveRoute} from './app-routing.ts';
import type {createResearchRoutes} from './features/research/routes.ts';

const root = document.querySelector<HTMLElement>('#app')!;
let request = 0;
let requestedKey = '';
let mountedRequest = 0;
let loadingRequest: number | undefined;
let pendingSkip: {navigation: number; origin: Element | null} | undefined;
let research: ReturnType<typeof createResearchRoutes> | undefined;
let loadingResearch: Promise<ReturnType<typeof createResearchRoutes>> | undefined;

function loadResearch() {
  loadingResearch ??= import('./features/research/routes.ts')
    .then(({createResearchRoutes}) => research = createResearchRoutes(root, go))
    .catch(error => { loadingResearch = undefined; throw error; });
  return loadingResearch;
}

function go(hash: string) {
  if (location.hash !== hash) {
    if (location.protocol === 'file:') location.hash = hash;
    else history.pushState(null, '', hash);
  }
  route(true);
}

function route(focus: boolean) {
  const target = resolveRoute(location.hash);
  const key = JSON.stringify(target);
  if (key === requestedKey) return;
  requestedKey = key;
  const navigation = ++request;
  // Skip requests belong to one navigation, never an outgoing or superseded view.
  pendingSkip = undefined;
  loadingRequest = undefined;
  root.querySelector('[data-route-status]')?.remove();
  if (target.page === 'town') {
    research?.leave();
    if (!root.querySelector('.town')) {
      root.innerHTML = townPage() + appFooter();
      mountTown(root, go);
    }
    showTownSection(root, target.section, focus);
    mountedRequest = navigation;
    return;
  }

  const researchRoute = target;
  function open(controller: ReturnType<typeof createResearchRoutes>) {
    if (navigation !== request) return;
    // Check the intent before rendering: the outgoing DOM may be replaced.
    const skip = pendingSkip?.navigation === navigation &&
      pendingSkip.origin === document.activeElement;
    pendingSkip = undefined;
    loadingRequest = undefined;
    if (root.querySelector('.town')) leaveTown();
    controller.open(researchRoute, focus && !skip);
    mountedRequest = navigation;
    if (skip) root.querySelector<HTMLElement>('#workspace')?.focus();
  }

  if (research) { open(research); return; }
  loadingRequest = navigation;
  const status = document.createElement('p');
  status.dataset.routeStatus = '';
  status.setAttribute('role', 'status');
  status.textContent = 'Loading research view…';
  root.append(status);
  void loadResearch().then(open).catch(() => {
    if (navigation !== request) return;
    pendingSkip = undefined;
    loadingRequest = undefined;
    requestedKey = '';
    status.setAttribute('role', 'alert');
    status.textContent = 'The research view could not load. Select it again to retry.';
    if (!root.querySelector('.town')) {
      const back = document.createElement('a');
      back.href = '#town';
      back.dataset.route = '';
      back.textContent = 'Return to Living Town';
      status.append(' ', back);
    }
  });
}

root.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLAnchorElement>('a[data-route]');
  if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
    event.preventDefault();
    go(link.hash);
  }
});
const skipLink = document.querySelector('.skip');
skipLink?.addEventListener('click', event => {
  event.preventDefault();
  const workspace = root.querySelector<HTMLElement>('#workspace');
  if (mountedRequest === request && workspace) {
    pendingSkip = undefined;
    workspace.focus();
  } else if (loadingRequest === request) {
    pendingSkip = {navigation: request, origin: document.activeElement};
  }
});
// A later user focus decision cancels the one-shot pending skip; returning
// to the link without activating it again must not revive the old request.
document.addEventListener('focusin', event => {
  if (pendingSkip && event.target !== pendingSkip.origin) pendingSkip = undefined;
});
document.addEventListener('focusout', event => {
  if (pendingSkip && event.target === pendingSkip.origin) pendingSkip = undefined;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Tab' || event.key === 'Escape') pendingSkip = undefined;
}, true);
document.addEventListener('pointerdown', event => {
  if (pendingSkip && (!(event.target instanceof Node) || !skipLink?.contains(event.target))) pendingSkip = undefined;
}, true);
window.addEventListener('blur', () => { pendingSkip = undefined; });
window.addEventListener('hashchange', () => route(true));
window.addEventListener('popstate', () => route(true));
route(false);
