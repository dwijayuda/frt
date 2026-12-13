import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-500.css';
import '@fontsource/dm-sans/latin-600.css';
import '@fontsource/dm-sans/latin-700.css';
import '@fontsource/instrument-serif/latin-400.css';
import '../../../src/style.css';
import { resolveRoute } from '../../../src/app-routing.ts';
import { createResearchRoutes } from '../../../src/features/research/routes.ts';

const root = document.querySelector<HTMLElement>('#app')!;
const offline = location.protocol === 'blob:';
const controller = createResearchRoutes(root, go, offline ? '' : '../evidence/index.html');

function route(focus = true) {
  const target = resolveRoute(location.hash || '#lab');
  controller.open(target.page === 'town' ? { page: 'lab' } : target, focus);
}

function go(hash: string) {
  if (resolveRoute(hash).page === 'town') {
    if (offline) window.close();
    else location.href = '../index.html#research';
    return;
  }
  if (location.hash !== hash) location.hash = hash;
}

root.addEventListener('click', event => {
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[data-route]') : undefined;
  if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
    event.preventDefault();
    go(link.hash);
  }
});
document.querySelector('.skip')?.addEventListener('click', event => {
  event.preventDefault();
  root.querySelector<HTMLElement>('#workspace')?.focus();
});
window.addEventListener('hashchange', () => route());
window.addEventListener('pagehide', event => { if (!event.persisted) controller.leave(); });
route(false);
