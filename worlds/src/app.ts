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
  root.querySelector('[data-route-status]')?.remove();
  if (target.page === 'town') {
    research?.leave();
    if (!root.querySelector('.town')) {
      root.innerHTML = townPage() + appFooter();
      mountTown(root, go);
    }
    showTownSection(root, target.section, focus);
    return;
  }

  const researchRoute = target;
  function open(controller: ReturnType<typeof createResearchRoutes>) {
    if (navigation !== request) return;
    if (root.querySelector('.town')) leaveTown();
    controller.open(researchRoute, focus);
  }

  if (research) { open(research); return; }
  const status = document.createElement('p');
  status.dataset.routeStatus = '';
  status.setAttribute('role', 'status');
  status.textContent = 'Loading research view…';
  root.append(status);
  void loadResearch().then(open).catch(() => {
    if (navigation !== request) return;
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
document.querySelector('.skip')?.addEventListener('click', event => {
  event.preventDefault();
  root.querySelector<HTMLElement>('#workspace')?.focus();
});
window.addEventListener('hashchange', () => route(true));
window.addEventListener('popstate', () => route(true));
route(false);
