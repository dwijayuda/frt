import { agents } from './domain.ts';
import type { Action, AgentId, Card, Event, Perspective } from './domain.ts';
import { branch, current, divergence, FRAME_LIMIT, suggested } from './runtime.ts';
import type { Session } from './runtime.ts';
import { available, inspect, project } from './models.ts';
import { journey, label, lessons } from './scenarios.ts';

import {escape, icon} from './shared/markup.ts';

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
