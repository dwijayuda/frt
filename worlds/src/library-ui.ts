import './library.css';
import {
  advanceLibrary, libraryComparison, libraryRecord, startLibrary, workshopOrder, workshopTitle,
} from './library.ts';
import {coached, localClarification} from './practice-transfer.ts';
import type {Lesson, PracticeRule, Project} from './practice-transfer.ts';

let state = startLibrary();

const projects: Record<Project, string> = {audio: 'Audio restoration', print: 'Accessible print'};
const labels: Record<PracticeRule, string> = {
  recipient: 'Remembers the visitor',
  cue: 'Follows the noticeboard',
  credit: 'Uses the credited response',
  request: 'Learns the request card',
};
const visitors: Record<number, string> = {1: 'Rani', 2: 'Nia'};
const card = (request: number) => request === 3 ? 'Oak' : 'Pine';

export function libraryCommand(command: string) {
  const [kind, value] = command.split(':');
  switch (kind) {
    case 'visit': {
      const workshop = workshopOrder.find(id => id === value);
      if (workshop) state = advanceLibrary(state, {kind, workshop});
      break;
    }
    case 'ask':
    case 'compare':
    case 'practice':
    case 'restart':
      state = advanceLibrary(state, {kind});
      break;
    case 'offer':
      if (value === 'audio' || value === 'print') state = advanceLibrary(state, {kind, project: value});
      break;
    case 'remember':
      if (value === 'local' || value === 'shared') state = advanceLibrary(state, {kind, correction: value});
      break;
  }
}

function button(command: string, label: string, style = 'secondary', attributes = '') {
  return `<button type="button" class="${style}" data-library="${command}"
    data-focus="library-${command}"${attributes}>${label}</button>`;
}

function noteFor(lesson: Lesson, workshop: string) {
  return `<li><strong>${card(lesson.encounter.request)}</strong> ·
    ${lesson.confirmed ? projects[lesson.confirmed] : 'Awaiting clarification'}
    <span>${visitors[lesson.encounter.recipient]} · ${workshop}</span></li>`;
}

function notebook() {
  const correction = state.correction === 'local' ? 'Annex workshop' : 'All workshops';
  return `<details class="library-notes"><summary>Practice notes</summary>
    <ul>${coached.map(lesson => noteFor(lesson, 'Main workshop')).join('')}
    ${state.correction ? noteFor(localClarification, correction) : ''}</ul>
    <p>Each helper draws on a different part of these notes.</p>
    </details>`;
}

function actions() {
  const {invitedToAsk, clarified, action} = libraryRecord(state);
  const message = action?.kind === 'practice'
    ? 'You worked on your own audio recording.'
    : action?.permitted
      ? `${projects[action.project]} proposed.${clarified === null ? '' :
        clarified === action.project ? ' It matches the clarified request.' : ' The clarified request is different.'}`
      : action ? `${projects[action.project]} requires a current grant. The proposal was blocked.` : '';
  const correction = state.correction === 'shared'
    ? 'The clarification now applies to both workshops.'
    : state.correction ? 'The clarification stays in the annex.' : '';
  return `<section class="panel library-actions" aria-labelledby="library-actions">
    <h2 id="library-actions">Your choices</h2>
    ${button('ask', 'Ask what the card means', 'secondary', invitedToAsk
      ? ` aria-pressed="${state.heard}"` : ' disabled')}
    ${!invitedToAsk ? '<p>The visitor has closed the conversation for this round.</p>' : ''}
    ${clarified ? `<p class="library-feedback" role="status">The visitor clarified <strong>${projects[clarified]}</strong>.</p>` : ''}
    <div class="library-buttons">
      ${button('offer:audio', 'Propose audio restoration')}
      ${button('offer:print', 'Propose accessible print')}
      ${button('practice', 'Work independently', 'quiet')}
    </div>
    <p class="library-feedback" role="status"${message ? '' : ' hidden'}>${message}</p>
    ${state.workshop === 'annex' && clarified ? `<div class="library-correction">
      <h3>Where should this clarification apply?</h3>
      <div class="library-buttons">
        ${button('remember:local', 'Keep it in the annex', 'secondary',
          ` aria-pressed="${state.correction === 'local'}"`)}
        ${button('remember:shared', 'Use it in both workshops', 'secondary',
          ` aria-pressed="${state.correction === 'shared'}"`)}
      </div><p role="status" ${correction ? '' : 'hidden'}>${correction}
        Try returning to the main workshop.</p></div>` : ''}
    ${notebook()}
  </section>`;
}

function comparisons() {
  const rows = libraryComparison(state);
  const {clarified} = libraryRecord(state);
  return `<section class="panel library-comparison" aria-labelledby="library-comparison">
    <div class="library-comparison-top">
      <div><h2 id="library-comparison">Four possible helpers</h2>
      <p>Each helper uses the same practice notes and the current permission.</p></div>
      ${button('compare', rows.length ? 'Hide comparison' : 'Compare helpers', 'primary',
        ` aria-expanded="${state.compared}" aria-controls="library-results"`)}
    </div>
    <div id="library-results"${state.compared ? '' : ' hidden'}>
    ${rows.length ? `<div role="status" class="sr-only">Helper comparison ready.</div>
      <table><caption class="sr-only">Proposals from the four learning rules</caption>
      <thead><tr><th scope="col">Learning rule</th><th scope="col">Remembered response</th>
        <th scope="col">Proposal</th></tr></thead>
      <tbody>${rows.map(row => `<tr><th scope="row">${labels[row.rule]}</th>
        <td>${row.remembered ? projects[row.remembered] : 'No matching note'}</td>
        <td>${row.proposed ? projects[row.proposed] : row.remembered ? 'Blocked by scope' : 'No proposal'}
        ${clarified && row.proposed && row.proposed === clarified ? '<small>Matches request</small>' : ''}
        </td></tr>`).join('')}</tbody></table>` : ''}</div>
  </section>`;
}

export function libraryPage() {
  const {title, room, encounter, scope} = libraryRecord(state);
  return `<main id="workspace" class="workspace library-workspace" tabindex="-1">
    <header class="library-intro">
      <div><h1 tabindex="-1">Library After Hours</h1>
        <p>Help with an independent project and see what happens when a familiar request changes.</p></div>
      ${button('restart', 'Reset workshop', 'quiet')}
    </header>
    <div class="library-grid">
      <section class="library-cases" aria-labelledby="library-cases">
        <h2 id="library-cases">Workshop cases</h2>
        <div>${workshopOrder.map(id => button('visit:' + id, workshopTitle(id), 'secondary',
    ` aria-pressed="${state.workshop === id}"`)).join('')}</div>
      </section>
      <section class="library-scene" aria-labelledby="library-scene">
        <p>${room}</p><h2 id="library-scene">${title}</h2>
        <dl>
          <div><dt>Visitor</dt><dd>${visitors[encounter.recipient]}</dd></div>
          <div><dt>Request card</dt><dd>${card(encounter.request)}</dd></div>
          <div><dt>Noticeboard</dt><dd>${encounter.cue === 1 ? 'Green board' : 'Blue board'}</dd></div>
          <div><dt>Credit</dt><dd>${encounter.credited ? 'Offered' : 'Unavailable'}</dd></div>
        </dl>
        <ul class="library-scopes" aria-label="Current permission">
          <li>Audio · ${scope.includes('audio') ? 'Permitted' : 'Withdrawn'}</li>
          <li>Print · ${scope.includes('print') ? 'Permitted' : 'Withdrawn'}</li>
        </ul>
      </section>
      ${actions()}
      ${comparisons()}
    </div>
    <p class="library-reference">The comparison shows what each helper would propose. A proposal still needs an actual response from the visitor.
      <a href="https://github.com/dwijayuda/frt/blob/main/research/PRACTICE-TRANSFER.md">Research notes</a>.</p>
  </main>`;
}
