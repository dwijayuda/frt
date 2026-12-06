import {attractionFrame, beliefExample, cell, everyone, hasDecoder, identicalFrame, knows, mutual, nestedFrame} from './engine/epistemic';
import type {Agent, Evidence, Frame} from './engine/epistemic';
import {actionWeight, dyadDefault, equalLaws, exactLaw, mechanisms, replay, marginalPositive, seedAwareCounterexample} from './engine/dyad';
import type {Choice, DyadConfig, Policy} from './engine/dyad';
import {bounds, pathHistory} from './engine/finite';
import type {PathAction} from './engine/finite';
import {lessons, theoremLink} from './lessons';
import type {Lesson} from './lessons';
import {bit, icon, pct, segmented} from './ui';

export type WorldStep = {world: number; evidence: Evidence};
export type Session = {
  viewer: Agent; stage: 0 | 1; prediction: number | null; revealed: boolean; lens: string;
  worlds: WorldStep[]; choices: Choice[]; order: PathAction[]; cursor: number; observeTruth: boolean;
  config: DyadConfig; q: number; budget: number; mode: string; comparison: string; speed: number;
};

export const fresh = (): Session => ({
  viewer: 0, stage: 0, prediction: null, revealed: false, lens: 'intuitive',
  worlds: [{world: 0, evidence: 'private'}], choices: [], order: [], cursor: 0, observeTruth: false,
  config: {...dyadDefault}, q: 6, budget: 1, mode: 'change', comparison: 'public', speed: 800,
});

export const moment = (s: Session) => s.worlds[Math.min(s.cursor, s.worlds.length - 1)];
export function maximum(id: string, s: Session) {
  if (id === 'reciprocity' || id === 'same-signal') return s.worlds.length - 1;
  if (id === 'mechanisms' || id === 'feedback') return s.choices.length;
  return s.order.length;
}

export function avatar(person: Agent, size = 48) {
  const eyes = person === 0 ? '<circle cx="25" cy="30" r="1.15"/><circle cx="37" cy="30" r="1.15"/>' :
    '<circle cx="26" cy="30" r="1.15"/><circle cx="38" cy="30" r="1.15"/>';
  const hair = person === 0
    ? '<path d="M20 30c-6-1-7-11-3-17 3-4 8-7 14-6 9-3 17 4 17 12 0 6-3 11-7 14V21c-9 2-15-3-16-5 0 6-3 9-5 10z" fill="#3c266e"/>'
    : '<path d="M20 26c-7-3-5-13 1-17 4-3 9-3 13-2 9-1 15 6 14 13l-5 7-2-9c-7 3-13-1-15-3-1 6-4 7-6 8z" fill="#1b5144"/>';
  return `<svg class="avatar avatar-${person}" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="32" fill="${person === 0 ? '#e8ddff' : '#caefdf'}"/>
    <path d="M10 64V58c0-11 11-15 22-15s22 4 22 15v6" fill="${person === 0 ? '#7955e4' : '#28876a'}"/>
    <path d="M25 38h14v8c-4 5-10 5-14 0z" fill="${person === 0 ? '#d08c66' : '#916350'}"/>
    <rect x="19" y="13" width="25" height="29" rx="12" fill="${person === 0 ? '#eaa980' : '#aa765f'}"/>
    ${hair}<g fill="#282139">${eyes}</g><path d="M28 35q4 3 8 0" fill="none" stroke="#49272d" stroke-width="1.2" stroke-linecap="round"/>
  </svg>`;
}

export const names = ['Mira', 'Jules'] as const;
const checkbox = (label: string, key: string, active: boolean) =>
  `<label class="switch"><input type="checkbox" data-input="${key}" ${active ? 'checked' : ''}><span>${label}</span></label>`;
export {checkbox};

function cellFrame(id: string, s: Session): Frame {
  if (s.mode === 'nested') return nestedFrame;
  return id === 'same-signal' ? identicalFrame : attractionFrame(moment(s).evidence);
}

function diagram(id: string, s: Session, frame: Frame) {
  const world = Math.min(moment(s).world, frame.worlds.length - 1);
  const a = frame.worlds[world];
  const v = s.viewer;
  const ownRecord = id === 'same-signal' || s.mode === 'nested'
    ? (id === 'same-signal' ? 'One message received' : 'Only the matching record is known')
    : moment(s).evidence === 'forgotten' ? 'No retained record'
    : moment(s).evidence === 'disclosed' ? 'Both feelings are disclosed'
    : `${names[v]} ${a[v] ? 'likes' : 'does not like'} ${names[1 - v]}`;
  return `<div class="agent-scene">
    <span class="scene-label">${icon(s.observeTruth ? 'eye' : 'lock', 14)} ${s.observeTruth ? 'Observer view' : 'Agent view'}</span>
    <svg class="connection" viewBox="0 0 500 106" aria-hidden="true"><path d="M0 53h500" stroke="#a5a8c2" stroke-width="1.8" stroke-dasharray="4 6"/></svg>
    <div class="scene-agents">${([0, 1] as const).map(i =>
    `<div class="scene-agent ${i === v ? 'viewed' : ''}">${avatar(i, 76)}<strong>${names[i]}</strong><span>${i === v ? 'Selected agent' : 'Other agent'}</span></div>`).join('')}
      <span class="scene-lock" aria-hidden="true">${icon(s.observeTruth ? 'eye' : id === 'same-signal' ? 'layers' : 'lock', 19)}</span>
    </div>
    <div class="signal-note"><i></i><span>${ownRecord}</span>${s.observeTruth ? `<span class="observer-result">Actual feelings: ${a.map(x => x ? 'likes' : 'does not like').join(' / ')}</span>` : ''}</div>
  </div>`;
}

function possibleWorlds(id: string, s: Session, frame: Frame) {
  const actual = Math.min(moment(s).world, frame.worlds.length - 1);
  const candidates = cell(frame, s.viewer, actual);
  return `<div class="worlds-header"><div><h3>Possible worlds</h3><p>Worlds consistent with ${names[s.viewer]}’s information.</p></div>
    <span class="count-label">${candidates.length} of ${frame.worlds.length} possible</span></div>
    <div class="world-grid" style="--world-count:${frame.worlds.length}">${frame.worlds.map(([a,b], i) => {
    const visible = candidates.includes(i);
    const subtitle = s.mode === 'nested' ? (i === 2 ? 'Signal absent' : 'Signal present')
      : id === 'same-signal' ? (a ? 'Mira likes Jules' : 'Mira does not like Jules')
      : a && b ? 'Both like each other' : a ? 'Only Mira likes Jules' : b ? 'Only Jules likes Mira' : 'Neither likes the other';
    return `<button type="button" class="world-card ${visible ? 'possible' : 'excluded'}" data-field="world" data-value="${i}" ${s.observeTruth ? `aria-pressed="${i === actual}"` : ''}>
      <span class="world-top"><span class="mini-tokens"><i></i><i></i></span><span class="world-id">W${i+1}</span></span>
      <strong>${subtitle}</strong><span class="world-status">${visible ? icon('check', 13) : icon('minus', 13)}${s.observeTruth && i === actual ? 'Actual · ' : ''}${visible ? 'Possible' : 'Excluded'}</span></button>`;
  }).join('')}</div>`;
}

export function timeline(id: string, s: Session, playing: boolean) {
  const max = maximum(id, s);
  return `<div class="timeline"><div class="timeline-tools" aria-label="Timeline controls">
    <button class="icon-button" aria-label="Previous step" data-action="back" ${!s.cursor ? 'disabled' : ''}>${icon('back', 17)}</button>
    <button class="icon-button" aria-label="Next step" data-action="next" ${s.cursor >= max ? 'disabled' : ''}>${icon('next', 17)}</button>
    <button class="icon-button" aria-label="${playing ? 'Pause replay' : 'Replay history'}" data-action="play" ${!max ? 'disabled' : ''}>${icon(playing ? 'pause' : 'play', 16)}</button>
    <button class="icon-button" aria-label="Reset lesson" data-action="reset">${icon('reset', 17)}</button>
    <span class="step-count">Step ${s.cursor} / ${max}</span></div>
    ${max ? `<label class="speed">Replay speed <select data-input="speed"><option value="1200" ${s.speed === 1200 ? 'selected' : ''}>Slow</option><option value="800" ${s.speed === 800 ? 'selected' : ''}>Normal</option><option value="400" ${s.speed === 400 ? 'selected' : ''}>Fast</option></select></label>`
      : checkbox('Show actual world', 'observeTruth', s.observeTruth)}</div>`;
}

export function worldLab(id: string, s: Session, playing: boolean) {
  const frame = cellFrame(id,s);
  const current = Math.min(moment(s).world, frame.worlds.length - 1);
  const fact = (w: number) => mutual(frame.worlds[w]);
  const decoder = id === 'same-signal' && s.revealed
    ? `<p class="result-strip">Decoder from the message alone: <strong>${hasDecoder(frame,s.viewer,w => frame.worlds[w][0]) ? 'available' : 'impossible'}</strong></p>`
    : s.mode === 'nested'
    ? `<p class="result-strip">Everyone knows: <strong>${everyone(frame,current,fact) ? 'yes' : 'no'}</strong> · Everyone knows that everyone knows: <strong>${everyone(frame,current,w => everyone(frame,w,fact)) ? 'yes' : 'no'}</strong></p>`
    : s.mode === 'belief'
    ? `<p class="result-strip">The stipulated belief considers W1 only. It is ${beliefExample(current).trueAtActual ? 'true here' : 'false here'}.</p>`
    : s.revealed ? `<p class="result-strip">${names[s.viewer]} ${knows(frame,s.viewer,current,fact) ? 'knows mutual attraction' : 'cannot infer mutual attraction'} from this record.</p>` : '';
  return `<section class="card lab-card" aria-label="Agent interaction"><div class="card-head">
    <div class="head-label"><div class="icon-tile">${icon('eye',19)}</div><div><h2>Perspective</h2><p>See the interaction as one agent.</p></div></div>
    ${segmented([['0','Mira'], ['1','Jules']],String(s.viewer),'viewer','Choose a perspective')}</div>
    <div class="world-lab">${diagram(id,s,frame)}${possibleWorlds(id,s,frame)}${decoder}
    ${s.revealed && id === 'reciprocity' ? `<div class="assumption-tools"><span>Change the model</span>
      ${segmented([['private','Private'],['disclosed','Share feelings'],['forgotten','Forget']],moment(s).evidence,'evidence','Observation rule')}
      <select aria-label="Epistemic example" data-input="mode"><option value="change">Reciprocity</option><option value="nested" ${s.mode === 'nested' ? 'selected' : ''}>Nested knowledge</option><option value="belief" ${s.mode === 'belief' ? 'selected' : ''}>False belief</option></select></div>` : ''}
    </div>${timeline(id,s,playing)}</section>`;
}

export function dyadLab(id: string, s: Session, playing: boolean) {
  const run = replay(s.config,s.choices.slice(0,s.cursor));
  const allowedRound = s.cursor < 80;
  return `<section class="card lab-card"><div class="card-head"><div class="head-label"><div class="icon-tile">${icon('split')}</div><div>
    <h2>${id === 'feedback' ? 'Adaptive interaction' : 'Three possible mechanisms'}</h2><p>Same setup, three ways to produce a report.</p></div></div>
    ${checkbox('Reveal toy states', 'observeTruth',s.observeTruth)}</div>
    <div class="dyad-content">
    <div class="mechanism-grid">${mechanisms.map((name,i) => {
    const row = run[name];
    return `<div class="mechanism-card mechanism-${i}"><span class="tiny-agents">${avatar(0,34)}${avatar(1,34)}</span><h3>${name}</h3>
      <p>${['The state stays fixed.','The action sets the state.','The state stays fixed, but reporting changes.'][i]}</p>
      <div class="reports" aria-label="Ordinary report history">${row.public.length ? row.public.slice(-7).map(r => `<span class="report ${r.report ? 'positive' : ''}">${bit(r.report)}${r.anchor === undefined ? '' : ` · anchor ${Number(r.anchor)}`}</span>`).join('') : '<span class="muted">Waiting for an activity</span>'}</div>
      ${s.observeTruth ? `<small>Toy state: ${bit(row.state)}</small>` : ''}</div>`;
  }).join('')}</div>
    <div class="input-row settings"><label>Seed<input data-input="seed" type="number" min="0" max="4294967295" value="${s.config.seed}"></label>
    <label>Flip weight / 10<input data-input="flip" type="number" min="0" max="10" value="${s.config.flip}"></label>
    <label>Policy<select data-input="policy"><option value="feedback" ${s.config.policy === 'feedback' ? 'selected' : ''}>Public feedback</option><option value="positive" ${s.config.policy === 'positive' ? 'selected' : ''}>Fixed action</option></select></label>
    ${checkbox('Direct state anchor','anchor',s.config.anchor)}</div>
    <div class="action-row"><button class="button primary" data-field="dyad" data-value="true" ${allowedRound ? '' : 'disabled'}>Try a new activity</button>
    <button class="button secondary" data-field="dyad" data-value="false" ${allowedRound ? '' : 'disabled'}>Stay with familiar</button>
    <button class="button secondary" data-field="dyad" data-value="policy" ${allowedRound ? '' : 'disabled'}>Run policy</button></div>
    ${s.config.anchor ? '<p class="muted">The anchor is a direct readout of the simulated bit. It is an extra observation capability in this toy model.</p>' : ''}
    ${id === 'feedback' && s.revealed ? feedbackLaw(s) : ''}
    <details><summary>Interaction log</summary><p class="muted">${s.choices.slice(0,s.cursor).map((a,i)=>`${i+1}. ${a === 'policy' ? 'Policy' : a ? 'New activity' : 'Familiar activity'}`).join(' · ') || 'No interactions yet.'}</p><button class="button secondary" data-action="export-dyad">${icon('download',16)} Export replay</button></details><details><summary>Replay an export</summary><label>Mechanism replay JSON<textarea id="dyad-import" spellcheck="false"></textarea></label><button class="button primary" data-action="import-dyad">Load mechanism replay</button></details>
    </div>${timeline(id,s,playing)}</section>`;
}
function feedbackLaw(s: Session) {
  const left = exactLaw('transformation',2,s.config.flip,s.config.policy,s.config.anchor);
  const right = exactLaw('reporting shift',2,s.config.flip,s.config.policy,s.config.anchor);
  return `<div class="law-compare"><h3>Two-round comparison</h3>
    ${segmented([['public','Common public rule'], ['seed','Different access']],s.comparison,'comparison','Policy information')}
    ${s.comparison === 'seed'
      ? `<p>A separate counterexample gives a rule access to the hidden seed. It picks the action equal to that seed. The event “action positive and report positive” then has weights ${seedAwareCounterexample().join(' and ')}, over 2, in the seed and complement models.</p>`
      : `<p><strong>${equalLaws(left,right) ? 'Identical complete laws' : 'Different complete laws'}</strong> over ${new Set([...left.masses.keys(), ...right.masses.keys()]).size} supported transcripts. Positive final report: ${pct(marginalPositive(left),left.total)} vs ${pct(marginalPositive(right),right.total)}.</p>
        <details><summary>Inspect all transcript weights</summary>${lawTable(left,right)}</details>`}</div>`;
}

export function lawTable(left: ReturnType<typeof exactLaw>, right: ReturnType<typeof exactLaw>) {
  const keys = [...new Set([...left.masses.keys(), ...right.masses.keys()])].sort();
  return `<div class="table-scroll"><table><thead><tr><th>Action/report ${keys.some(k => k.split('/')[0]?.length === 3) ? '/anchor' : ''} bits by round</th><th>Transformation</th><th>Reporting shift</th></tr></thead><tbody>
  ${keys.map(k=>`<tr><td><code>${k || 'empty'}</code></td><td>${left.masses.get(k)??0n}/${left.total}</td><td>${right.masses.get(k)??0n}/${right.total}</td></tr>`).join('')}</tbody></table></div>`;
}

export function finiteLab(id: string, s: Session, playing: boolean) {
  if (id === 'bounds') {
    const b = bounds(s.q, s.budget);
    const drift = Math.max(0, s.q - s.budget);
    return `<section class="card lab-card"><div class="card-head"><div class="head-label"><div class="icon-tile">${icon('range')}</div><div><h2>Ten-unit population</h2><p>Evaluate all compatible binary tables.</p></div></div></div><div class="dyad-content">
      ${segmented([['change','Sharp prevalence set'], ['drift','Drift restriction']],s.mode === 'drift' ? 'drift' : 'change','mode','Choose a bound')}
      <div class="range-controls"><label>${s.mode === 'drift' ? 'Report gap numerator' : 'Reported positives'} <strong>${s.q}</strong><input type="range" min="0" max="11" value="${s.q}" data-input="q"></label>
      <label>${s.mode === 'drift' ? 'Allowed drift numerator' : 'Maximum errors'} <strong>${s.budget}</strong><input type="range" min="0" max="10" value="${s.budget}" data-input="budget"></label></div>
      <div class="range-cells" aria-label="Candidate positive population counts">${Array.from({length:11},(_,i)=>`<span class="${(s.mode === 'drift' ? s.q <= 10 && i >= drift : b && i>=b.low && i<=b.high) ? 'in' : ''}">${i}</span>`).join('')}</div>
      <p class="result-strip">${s.q > 10 ? 'Inconsistent with ten units.' : s.mode === 'drift'
        ? `Outer restriction: latent gap at least ${drift} / 10 under the stated drift cap.`
        : `<strong>${b!.low}–${b!.high}</strong> true positives out of ten. ${b!.low===b!.high ? 'Exact identification.' : b!.low===0&&b!.high===10 ? 'Complete ambiguity.' : 'Partial identification.'}`}</p>
      <button class="button secondary" data-action="reset">Reset lesson</button></div></section>`;
  }
  const states = pathHistory(s.order);
  const on = states[s.cursor];
  const preference = id === 'preferences';
  const restricted = s.mode === 'menu';
  const preferenceText = restricted ? 'A ranks above B' : on ? 'B ranks above A' : 'A ranks above B';
  return `<section class="card lab-card"><div class="card-head"><div class="head-label"><div class="icon-tile">${icon(preference?'arrows':'path')}</div><div><h2>${preference?'Two alternatives':'State machine'}</h2><p>Start, apply an action, inspect the result.</p></div></div></div>
   <div class="dyad-content"><div class="state-display">${avatar(0,65)}<div><small>${preference ? 'Mira’s comparison' : 'Current state'}</small><h3>${preference ? preferenceText : on ? 'On' : 'Off'}</h3>${preference ? `<p>Observed choice: ${on ? 'B' : 'A'} · Available: ${restricted ? on ? 'B only' : 'A only' : 'A and B'}</p>` : ''}</div></div>
    ${preference ? segmented([['change','Change ranking'], ['menu','Change menu']],restricted ? 'menu' : 'change','mode','How choices change') : ''}
    <div class="action-row">${preference ? `<button class="button primary" data-field="order" data-value="toggle">${restricted ? 'Switch available option' : 'Reverse preference'}</button>`
      : '<button class="button primary" data-field="order" data-value="set">Set on</button><button class="button secondary" data-field="order" data-value="toggle">Toggle</button><button class="button secondary" data-action="reverse">Try reverse order</button>'}</div>
    <p class="muted">${s.order.slice(0,s.cursor).join(' → ') || 'No actions yet'}</p></div>${timeline(id,s,playing)}</section>`;
}

export function predictionCard(lesson: Lesson, s: Session) {
  const correct = s.prediction === lesson.answer;
  return `<aside class="prediction-stack"><section class="card prediction">
    <div class="prediction-top"><div class="icon-tile soft">${icon('spark',18)}</div><div><h2>${s.revealed ? 'Compare and explain' : 'Make a prediction'}</h2><p>${s.revealed ? 'What changed your mind?' : 'Choose before revealing the result.'}</p></div></div>
    ${!s.revealed ? `<fieldset><legend class="sr-only">Your prediction</legend>${lesson.choices.map((label,i) =>
      `<label class="radio-option ${s.prediction===i?'checked':''}"><input type="radio" name="prediction" data-input="prediction" value="${i}" ${s.prediction===i?'checked':''}><span>${label}</span></label>`).join('')}</fieldset>
      <button class="button primary wide" data-action="predict" ${s.prediction===null?'disabled':''}>Test my prediction</button>
      <button class="text-button skip" data-action="skip">Skip to explanation</button>`
      : `<div class="outcome" role="status"><strong>${s.prediction===null ? 'Result' : correct ? 'Your prediction matches the model' : 'The model gives a different result'}</strong><p>${lesson.explanation}</p></div>
      <button class="text-button skip" data-action="redo">Try the prediction again</button>`}</section>
    <section class="takeaway"><h3>${icon('help',18)} ${s.revealed ? 'What this shows' : 'How to explore'}</h3><p>${s.revealed ? lesson.takeaway :
    lesson.id==='reciprocity' ? 'Switch perspectives. Pay attention to which worlds stay possible for each agent.' :
    'Use the controls, watch what changes, then test your prediction.'}</p></section>
  </aside>`;
}

export function explanation(lesson: Lesson, s: Session) {
  const content = s.lens === 'formal'
    ? `<span class="theorem-label">${lesson.theorem}</span> <code>${lesson.declaration}</code>
      <p>Machine-checked Lean result. This browser lesson is tested against selected executable fixtures.</p>
      <a href="${theoremLink(lesson)}" target="_blank" rel="noopener noreferrer">Open the Lean source</a>`
    : s.lens === 'scientific' ? `<p>${lesson.assumption}</p><p>Empirical status: synthetic example.</p>`
    : `<p>${s.revealed ? lesson.takeaway : 'Make a prediction and use the controls to see what the model allows.'}</p>`;
  return `<section class="card theory-peek"><div class="head-label"><div class="icon-tile">${icon('code',17)}</div><div><h2>Inside the model</h2><p>Explore the same scenario at three levels.</p></div></div>
    ${segmented([['intuitive','Intuitive'], ['scientific','Scientific'], ['formal','Formal']],s.lens,'lens','Explanation level')}${content}</section>`;
}

export function learnRoute(lesson: Lesson, s: Session, done: ReadonlySet<string>, playing: boolean) {
  const index = lessons.indexOf(lesson);
  const id = lesson.id;
  const view = index < 2 ? worldLab(id,s,playing) : index < 4 ? dyadLab(id,s,playing) : finiteLab(id,s,playing);
  return `<div class="learn-layout">
    <aside class="course-rail"><div class="rail-overline">LEARNING ATLAS</div>
      <div class="rail-progress"><span>Lesson progress</span><strong>${done.size} / ${lessons.length}</strong></div>
      <progress value="${done.size}" max="${lessons.length}" aria-label="Lesson progress"></progress>
      <nav aria-label="Lessons">${lessons.map((l,i) => `<a class="lesson-link ${l===lesson?'current':''}" href="#learn/${l.id}" ${l===lesson?'aria-current="page"':''}>
        <span class="rail-icon">${icon(done.has(l.id) ? 'check' : l.icon,17)}</span>
        <span><small>Lesson ${i+1}</small><strong>${l.name}</strong></span></a>`).join('')}</nav>
      <a class="rail-guide" href="#theory">${icon('theory',17)} Explore the theory</a>
    </aside>
    <main id="main-content" class="learn-main" tabindex="-1">
      <div class="breadcrumb"><a href="#learn">Learn</a>${icon('next',13)}<span>Lesson ${index+1} of ${lessons.length}</span></div>
      <div class="lesson-intro"><span class="topic">${icon(lesson.icon,15)} ${lesson.topic}</span>
      <h1>${lesson.title}</h1><p>${lesson.intro}</p></div>
      <div class="lesson-board">${view}${predictionCard(lesson,s)}</div>
      ${explanation(lesson,s)}
      <div class="lesson-bottom">${index>0?`<a href="#learn/${lessons[index-1].id}">Previous lesson</a>`:'<span></span>'}
      ${index+1<lessons.length?`<a href="#learn/${lessons[index+1].id}">Next lesson: ${lessons[index+1].name}</a>`:'<a href="#laboratory">Continue in the Laboratory</a>'}</div>
    </main></div>`;
}
