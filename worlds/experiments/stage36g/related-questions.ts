import { catalog, lessonFor, searchAtlas, sourceLinks } from '../../src/features/research/atlas/catalog.ts';
import { createPractice } from '../../src/features/research/atlas/ui.ts';
import { journeyId } from '../../src/features/research/atlas/lt6-model.ts';
import { calendarAt } from '../../src/town-calendar.ts';
import { escape as esc } from '../../src/shared/markup.ts';
import type { RecordRow } from '../town-presenter/projection.ts';
import '../../src/features/research/atlas/style.css';

export type QuestionContext = Readonly<{
  date: string;
  row?: Pick<RecordRow, 'kind' | 'text' | 'date'>;
  project?: boolean;
  location?: string;
  practice?: { id: number; name: string };
}>;

const situations = {
  meeting: ['PHE:D01', 'What does each person know?', 'A first meeting establishes an encounter. It leaves each person’s private feelings uncertain.'],
  friendship: ['PHE:A01', 'What can people do together?', 'A friendship can continue without a date. A shared task still requires permission.'],
  arrival: ['RQ:S11', 'What could change who arrives?', 'Timing and travel affect which paths are reachable. Being elsewhere leaves willingness uncertain.'],
  message: ['PHE:D02', 'What can the sender tell?', 'An available receipt can establish delivery. Silence alone leaves the reason open.'],
  residence: ['PHE:F05', 'Is leaving an episode the same as moving?', 'Ending an episode and relocating involve separate choices and constraints.'],
  agreement: ['PHE:I02', 'What does this agreement establish?', 'Read the disclosed terms and recorded action. An ambiguous cue leaves the actual breach uncertain.'],
  repair: ['PHE:G21', 'What can repair change?', 'Acknowledgment, later reliability, private forgiveness, and permission for contact can change independently.'],
  separation: ['PHE:J01', 'What is possible after an ending?', 'Residents may choose time alone or an available offer of support. Recovery has no fixed schedule here.'],
  project: ['RQ:G01', 'What remains after shared practice?', 'Editing and layout can remain independently available after permission for the shared lesson closes.'],
  care: ['RQ:L01', 'What does an offer of help establish?', 'An offer can be declined. In the practice example, only delivered help costs credit.'],
  place: ['PHE:K01', 'Does an opening lead to contact?', 'A listing, actual arrival, capacity, and permission for fresh contact are distinct.'],
} as const;

function situation({ row, project, location }: QuestionContext) {
  if (project) return situations.project;
  const kind = row?.kind;
  if (!kind) return location ? situations.place : undefined;
  if (kind === 'meeting') return situations.meeting;
  if (kind === 'friendship' || kind === 'activity') return situations.friendship;
  if (kind === 'arrival' || kind === 'departure' || kind === 'life-journey-arrival') return situations.arrival;
  if (kind === 'message' || kind === 'receipt') return situations.message;
  if (kind === 'family-residence' || kind === 'life-relocation') return situations.residence;
  if (/^(agreement-(repair|acknowledg|apolog)|repair)/.test(kind)) return situations.repair;
  if (kind.startsWith('agreement-')) return situations.agreement;
  if (kind === 'separation') return situations.separation;
  if (['life-shared-practice', 'life-portable-skill', 'life-independent-project'].includes(kind)) return situations.project;
  if (kind === 'life-elder-care' || kind === 'life-unmet-care' || kind === 'support') return situations.care;
  if (kind === 'life-market' || kind === 'life-long-distance-visit') return situations.place;
}

export function createRelatedQuestions(root: HTMLElement, restore: () => void) {
  const dialog = document.createElement('dialog');
  dialog.className = 'town-sheet town-notes';
  dialog.setAttribute('aria-labelledby', 'town-notes-title');
  dialog.innerHTML = `<div class="meeting-heading"><h2 id="town-notes-title">Related questions</h2>
    <button type="button" class="return-to-record" autofocus>Back to town</button></div>
    <p class="notes-date"></p><div class="notes-content"></div>`;
  root.append(dialog);
  const title = dialog.querySelector('h2')!;
  const date = dialog.querySelector('.notes-date')!;
  const content = dialog.querySelector<HTMLElement>('.notes-content')!;
  const back = dialog.querySelector<HTMLButtonElement>('.return-to-record')!;
  let context: QuestionContext | undefined;
  let atlas: ReturnType<typeof createPractice> | undefined;

  function close(returnFocus = true) {
    if (!dialog.open) return;
    dialog.close();
    context = undefined;
    date.textContent = '';
    title.textContent = 'Related questions';
    content.replaceChildren();
    if (returnFocus) restore();
  }

  function showPractice() {
    const template = document.createElement('template');
    template.innerHTML = atlas!.render();
    const main = template.content.querySelector('main')!;
    if (title.textContent !== 'Resident practice') {
      title.textContent = 'Practice example · ' + (main.querySelector('h1')?.textContent ?? '');
    }
    for (const link of main.querySelectorAll('a[data-route]')) {
      const item = link.parentElement;
      if (item?.tagName === 'P') item.remove();
      else link.remove();
    }
    main.querySelector('.page-heading')?.remove();
    content.replaceChildren(...main.childNodes);
  }

  function openExample(id: string) {
    const lesson = lessonFor(id);
    if (!lesson || !context) return;
    atlas ??= createPractice(true);
    atlas.open(lesson);
    title.textContent = 'Practice example';
    date.textContent = 'This example has its own fictional records. Town remains at ' + context.date + '.';
    showPractice();
    back.focus();
  }

  function search(value: string) {
    const results = content.querySelector<HTMLElement>('.notes-results')!;
    const matches = value.trim() ? searchAtlas({ query: value, namespace: 'all', topic: '', availability: 'all' }) : [];
    results.innerHTML = value.trim() ? '<p role="status">' + matches.length + ' matches' +
      (matches.length > 20 ? '. Showing the first 20. Refine your search to narrow the list.' : '.') + '</p><ul>' +
      matches.slice(0, 20).map(row => '<li><details><summary>' + esc(row.title) + ' · ' + esc(row.id) +
        '</summary><p>' + esc(row.status || 'Source status unspecified') + '</p><p>' +
        esc(row.scope || row.summary || 'See the source record for scope.') + '</p>' +
        '<p><a href="' + sourceLinks[row.source] + '">Pinned source</a></p>' +
        (lessonFor(row.id) ? '<button type="button" data-example="' + esc(row.id) +
          '">Open mapped practice example</button>' : '<p>Reference entry.</p>') + '</details></li>').join('') + '</ul>' :
      '<p>' + catalog.length + ' reference entries. Search by name, topic, or identifier.</p>';
  }

  back.addEventListener('click', () => close());
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  content.addEventListener('input', event => {
    const input = event.target;
    if (input instanceof HTMLInputElement && input.type === 'search') search(input.value);
  });
  content.addEventListener('click', event => {
    const button = (event.target as HTMLElement).closest('button');
    if (button?.dataset.example) openExample(button.dataset.example);
    else if (button?.dataset.atlas && atlas) {
      const key = button.dataset.focus;
      atlas.command(button.dataset.atlas);
      showPractice();
      const focus = key ? [...content.querySelectorAll<HTMLElement>('[data-focus]')].find(node => node.dataset.focus === key) : undefined;
      (focus && !focus.matches(':disabled') ? focus : content.querySelector<HTMLElement>('[data-lt6-focus], [data-lt6-time]') ?? back).focus();
    }
  });
  content.addEventListener('change', event => {
    const field = event.target;
    if (!(field instanceof HTMLSelectElement) || !field.dataset.atlasSelect || !atlas) return;
    atlas.select(field.dataset.atlasSelect, field.value);
    const id = field.id;
    showPractice();
    content.querySelector<HTMLElement>('#' + CSS.escape(id))?.focus();
  });
  content.addEventListener('submit', event => {
    if (!(event.target instanceof HTMLFormElement) || event.target.id !== 'lt6-import' || !atlas) return;
    event.preventDefault();
    atlas.importRecord(String(new FormData(event.target).get('record') ?? ''));
    showPractice();
    (content.querySelector<HTMLElement>('[data-lt6-focus]') ?? back).focus();
  });

  return {
    close,
    open(next: QuestionContext, practice = false) {
      context = next;
      if (practice && next.practice) {
        atlas ??= createPractice(true);
        atlas.open(journeyId, next.practice.id);
        title.textContent = 'Resident practice';
        const start = calendarAt(1).date;
        const day = new Date(Date.UTC(start.year, start.month - 1, start.day));
        date.textContent = 'Practice starts ' + new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(day) +
          ' on its own timeline. Your town stays at ' + next.date + '.';
        showPractice();
      } else {
        title.textContent = 'Related questions';
        date.textContent = next.row ? 'Recorded here · ' + next.row.date : [next.location ?? 'Town', next.date].join(' · ');
        const suggestion = situation(next);
        content.innerHTML = (next.row ? '<p>' + esc(next.row.text) + '</p>' : '') +
          (next.location ? '<details><summary>How to observe the town</summary>' +
            '<p>Follow a resident to see their public location. Use Next moment to advance one slot and read the new event records. A first-meeting record tells you who met and where.</p></details>' : '') +
          (suggestion ? '<details><summary>What can we tell?</summary><h3>' + esc(suggestion[1]) + '</h3><p>' +
          esc(suggestion[2]) + '</p><button type="button" data-example="' + suggestion[0] + '">Try a practice example</button></details>' : '') +
          '<details><summary>Search reference notes</summary><label for="notes-query">Search questions</label>' +
          '<input id="notes-query" type="search" maxlength="160"><div class="notes-results"></div></details>';
        search('');
      }
      dialog.showModal();
    },
  };
}
