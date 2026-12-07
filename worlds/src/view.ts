import { agents } from './domain.ts';
import type { Action, AgentId, Card, Event, Perspective } from './domain.ts';
import { branch, current, divergence, FRAME_LIMIT, suggested } from './runtime.ts';
import type { Session } from './runtime.ts';
import { available, inspect, project } from './models.ts';
import { journey, label, lessons } from './scenarios.ts';

const marks: Record<string, string> = {
  home: '<path d="m3 11 9-8 9 8M5 10v10h14V10m-9 10v-6h4v6"/>',
  signal: '<path d="M3 12h3l3-7 4 14 3-7h5"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3 19v-2c0-2 2-4 6-4s6 2 6 4v2M16 5a3 3 0 0 1 0 6m2 3c2 0 3 2 3 4"/>',
  chat: '<path d="M4 5h16v11H10l-4 3v-3H4zm4 5h8m-8 3h5"/>',
  history: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
  layers: '<path d="m3 9 9-5 9 5-9 5zm1 4 8 5 8-5m-16 4 8 5 8-5"/>',
  tune: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="currentColor"/><circle cx="15" cy="17" r="2" fill="currentColor"/>',
  network: '<path d="m7 6 10 2m-10 0 5 10m5-8-4 8"/><circle cx="6" cy="6" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="12" cy="19" r="2"/>',
  book: '<path d="M3 5h6c2 0 3 1 3 2v13c0-2-1-3-3-3H3zm18 0h-6c-2 0-3 1-3 2v13c0-2 1-3 3-3h6z"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="M6 5v14m12-14L7 12l11 7z"/>',
  next: '<path d="M18 5v14M6 5l11 7-11 7z"/>',
  play: '<path d="m8 5 11 7-11 7z"/>',
  pause: '<path d="M9 5v14m6-14v14"/>',
  reset: '<path d="M5 8a8 8 0 1 1-1 7M5 3v6h6"/>',
  compare: '<path d="M3 6h7v12H3zm11 0h7v12h-7z"/>',
  flask: '<path d="M9 3h6m-5 0v7l-5 10h14l-5-10V3m-6 12h8"/>',
  eye: '<path d="M3 12s3-5 9-5 9 5 9 5-3 5-9 5-9-5-9-5Z"/><circle cx="12" cy="12" r="2"/>',
  square: '<rect x="7" y="7" width="10" height="10" rx="1"/>',
  circle: '<circle cx="12" cy="12" r="5"/>',
  diamond: '<path d="m12 5 7 7-7 7-7-7z"/>',
  triangle: '<path d="m12 6 6 11H6z"/>',
  cross: '<path d="M12 6v12M6 12h12"/>',
  branch: '<path d="M6 5v9a4 4 0 0 0 4 4h9m0 0-4-4m4 4-4 4M6 6h12m0 0-4-4m4 4-4 4"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  info: '<circle cx="12" cy="12" r="8"/><path d="M12 11v5m0-8v.1"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
};

export function icon(name: string, size = 18): string {
  return '<svg aria-hidden="true" focusable="false" width="' + size + '" height="' + size +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' +
    (marks[name] ?? marks.circle) + '</svg>';
}

export function escape(value: string): string {
  const replacements: Record<string, string> = {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'};
  return value.replace(/[&<>"']/g, c => replacements[c]);
}

const positions = [[25,54], [75,54], [51,20], [35,82], [67,82]];

function eventLine(event: Event, people: AgentId[], index: number, variant: string): string {
  if (!event.to) return '';
  const from = people.indexOf(event.from);
  const to = people.indexOf(event.to);
  if (from < 0 || to < 0 || from === to) return '';
  const [x1, y1] = positions[from], [x2, y2] = positions[to];
  const theta = Math.atan2(y2-y1, x2-x1);
  const dx = Math.cos(theta) * 10, dy = Math.sin(theta) * 15;
  const cx = (x1+x2)/2, cy = (y1+y2)/2 - (index % 2 ? 11 : 5);
  return '<path d="M' + (x1+dx) + ' ' + (y1+dy) + ' Q' + cx + ' ' + cy + ' ' + (x2-dx) + ' ' + (y2-dy) +
    '" class="trace trace-' + event.kind + '" marker-end="url(#arrow-' + variant + ')" />';
}

export function stage(card: Card, index: number, selected: AgentId, prefix = 'w'): string {
  const id = prefix + index;
  const count = card.people.length;
  return '<article class="world" aria-label="' + escape(card.title) + '">' +
    '<header class="world-title"><strong>' + escape(card.title) + '</strong><span>' + escape(card.left) + '</span></header>' +
    '<div class="arena ' + (card.events.length ? 'live' : '') + '">' +
    '<svg class="network-art" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
    '<defs><marker id="arrow-' + id + '" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0 5 2.5 0 5z" fill="#e6b575"/></marker></defs>' +
    '<ellipse class="orbit" cx="50" cy="50" rx="39" ry="41"/><ellipse class="orbit inner" cx="50" cy="50" rx="25" ry="29"/>' +
    '<path class="guide" d="M50 4v92M7 50h86"/>' +
    card.events.map((event, i) => eventLine(event, card.people, i, id)).join('') + '</svg>' +
    card.people.map((agent, n) => {
      const style = agents[agent];
      const [x, y] = positions[n];
      const inactive = card.inactive?.includes(agent);
      return '<button type="button" class="piece ' + style.tint + (inactive ? ' inactive' : '') +
        '" style="--x:' + x + '%;--y:' + (count < 3 ? 51 : y) + '%" data-agent="' + agent +
        '" data-focus="' + id + '-' + agent + '" aria-pressed="' + (agent === selected) + '">' +
        '<span class="token" aria-hidden="true">' + icon(style.symbol, 22) + '<b>' + style.mark +
        '</b></span><span>' + style.name + (inactive ? ' · left' : '') +
        '</span><span class="sr-only"> in ' + escape(card.title) + '</span></button>';
    }).join('') + '</div>' +
    '<div class="world-evidence"><span class="reading">' + escape(card.right) + '</span><p>' +
    escape(card.description) + '</p></div></article>';
}

export function sidebar(scene: Session['config']['scene']): string {
  return '<aside class="journey-list"><h2>Journey</h2><nav aria-label="Journey scenarios">' +
    journey.map(id => '<a data-route href="#journey/' + id + '"' + (scene === id ? ' aria-current="page"' : '') +
      '><span class="lesson-icon">' + icon(lessons[id].symbol, 17) + '</span><span>' + lessons[id].name +
      '</span>' + (scene === id ? icon('chevron', 13) : '') + '</a>').join('') +
    '</nav><a href="#theory" data-route class="side-theory">' + icon('book',16) + ' Theory index</a></aside>';
}

export function controls(s: Session, playing: boolean, speed: string): string {
  const max = branch(s).frames.length - 1;
  const buttons = [
    ['back','Rewind one step','back',s.cursor === 0],
    ['play',playing ? 'Pause' : 'Play',playing ? 'pause' : 'play',false],
    ['next','Step forward','next',s.cursor === max && !suggested(current(s)) || s.cursor >= FRAME_LIMIT],
    ['reset','Restart scenario','reset',false],
  ] as const;
  return '<div class="timeline"><div class="transport">' +
    buttons.map(([cmd, title, glyph, disabled]) => '<button type="button" data-cmd="' + cmd +
      '" data-focus="' + cmd + '" title="' + title + '" aria-label="' + title + '"' +
      (disabled ? ' disabled' : '') + '>' + icon(glyph,18) + '</button>').join('') +
    '</div><label class="scrub"><span>Timeline</span><input data-input="timeline" data-focus="timeline" type="range" min="0" max="' +
    max + '" value="' + s.cursor + '" aria-label="Timeline" ' + (max === 0 ? 'disabled' : '') +
    '></label><span class="steps">Step ' + s.cursor + ' / ' + max + '</span>' +
    '<label class="speed"><span class="sr-only">Playback speed</span><select data-input="speed" data-focus="speed" aria-label="Playback speed">' +
    ['0.5','1','2'].map(v => '<option value="' + v + '"' + (v === speed ? ' selected' : '') + '>' +
      (v === '0.5' ? '½' : v) + '×</option>').join('') + '</select></label></div>';
}

export function workspaceView(s: Session, view: Perspective, selected: AgentId, playing: boolean,
  speed: string, overview: boolean): string {
  const frame = current(s);
  const cards = project(frame, view);
  const first = divergence(s);
  return '<div class="worldboard"><div class="board-toolbar"><div class="perspectives" role="group" aria-label="Perspective">' +
    (['observer', ...cards[0].people, 'researcher'] as Perspective[]).map(id =>
      '<button type="button" data-view="' + id + '" data-focus="view-' + id + '" aria-pressed="' + (view === id) +
      '">' + (id === 'observer' ? 'Observer' : id === 'researcher' ? 'Researcher' : agents[id].name) + '</button>').join('') +
    '</div><span class="turn">' + icon('history',14) + ' Turn ' + s.cursor + '</span></div>' +
    '<div class="board-lanes ' + (cards.length === 1 ? 'single' : '') + '">' +
    cards.map((card,i) => stage(card,i,selected)).join('') + '</div>' +
    (cards.length === 2 ? '<div class="comparison-status" role="status">' + icon(first === undefined ? 'compare' : 'check',16) +
      '<span>' + (first === undefined ? (s.cursor ? 'Public histories match so far' : 'Start with a signal or observation') :
      'First public difference at turn ' + first) + '</span></div>' : '') +
    controls(s, playing, speed) + '</div>' +
    (overview ? '<div class="field-note">' + icon('info',15) + ' Position groups agents by role. Distance has no model meaning.</div>' : '');
}

export function interactionPanel(s: Session, view: Perspective, selected: AgentId, prediction: string): string {
  const frame = current(s);
  const expected = suggested(frame);
  const availableActions = available(frame.state).filter(a => !a.startsWith('leave-'));
  const lesson = lessons[s.config.scene];
  const detail = inspect(frame.state, selected, view);
  return '<aside class="action-stack"><div class="action-panel panel"><h2>' +
    (s.config.scene === 'signal' ? 'Run the experiment' : 'Take a turn') + '</h2><p>' +
    lesson.observation + '</p><div class="action-buttons">' +
    availableActions.map(action => '<button type="button" data-action="' + action +
      '" data-focus="act-' + action + '" class="' + (action === expected ? 'primary' : 'secondary') + '"' +
      (s.cursor >= FRAME_LIMIT ? ' disabled' : '') + '><span>' + label(action) + '</span>' +
      (action === expected ? icon('arrow',17) : icon(action === 'anchor' ? 'eye' : 'chevron',16)) + '</button>').join('') +
    '</div>' +
    (s.config.scene === 'signal' ? '<details class="prediction"' + (prediction ? ' open' : '') +
      '><summary>Make a prediction</summary><p>Can ordinary reports separate these two worlds?</p><div class="picks">' +
      ['Yes','No'].map((choice,i) => '<button type="button" data-predict="' + i + '" data-focus="predict-' + i +
        '" aria-pressed="' + (prediction === String(i)) + '">' + choice + '</button>').join('') +
      '</div>' + (prediction && frame.tick ? '<p role="status">' +
        (prediction === '1' ? 'Correct for these ordinary reports.' : 'Read the ordinary history again. The two records agree there.') +
        '</p>' : '') + '</details>' : '') +
    '</div><div class="inspector panel"><h2>Agent inspector</h2><div class="agent-heading"><span class="mini-piece ' +
    agents[selected].tint + '">' + icon(agents[selected].symbol,15) + '</span><strong>' + agents[selected].name +
    '</strong></div><ul>' + detail.map(text => '<li>' + escape(text) + '</li>').join('') + '</ul>' +
    (s.config.scene === 'circle' && available(frame.state).includes('leave-' + selected as Action) ?
      '<button type="button" class="secondary" data-action="leave-' + selected +
      '" data-focus="leave-' + selected + '">' + agents[selected].name + ' leaves</button>' : '') +
    '</div></aside>';
}

export function historyPanel(s: Session): string {
  const frame = current(s);
  const selected = branch(s);
  const details = selected.frames.slice(1, s.cursor + 1).slice(-8).reverse();
  return '<div class="event-panel panel"><header><div><h2>Public history</h2><span>' +
    (details.length ? 'Showing the latest recorded turns' : 'The first turn will appear here') + '</span></div>' +
    '<button type="button" class="quiet" data-cmd="export-public" data-focus="export-public">' +
    icon('download',16) + ' Export public record</button></header>' +
    (details.length ? '<ol>' + details.map(row => '<li><b>Turn ' + row.tick + '</b><span>' +
      row.events.map((list, i) => (row.events.length === 2 ? (i ? 'B · ' : 'A · ') : '') +
        (list.map(e => escape(e.text)).join(' ') || 'No event')).join('<br>') + '</span></li>').join('') + '</ol>' : '') +
    (frame.tick ? '<label class="branch-picker">Timeline <select data-input="branch" data-focus="branch">' +
      s.branches.map(b => '<option value="' + b.id + '"' + (b.id === s.active ? ' selected' : '') + '>Branch ' +
        b.id + '</option>').join('') + '</select></label>' : '') + '</div>';
}
