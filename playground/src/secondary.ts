import {actionWeight, exactLaw, marginalPositive, mechanisms, replay} from './engine/dyad';
import type {DyadConfig, Policy} from './engine/dyad';
import {actorName, activeRules, sandboxReplay} from './engine/sandbox';
import type {SandboxAction,SandboxConfig,SandboxCommand} from './engine/sandbox';
import {lessons,theoremLink,sourceRoot} from './lessons';
import {avatar,checkbox,lawTable} from './learn';
import {bit,escapeHtml,icon,pct,segmented} from './ui';

export type SandboxView = {config:SandboxConfig; commands:SandboxCommand[]; index:number; selected:number; privateView:boolean; playing:boolean};
export type LabView = {flip:number; horizon:number; anchor:boolean; policy:Policy; seed:number; samples:number; batch:boolean; sweep:boolean};

const title = (tag: string, heading: string, subtitle: string, glyph: string) =>
  `<div class="lesson-intro"><span class="topic">${icon(glyph,15)} ${tag}</span><h1>${heading}</h1><p>${subtitle}</p></div>`;

export function sandboxView(s: SandboxView) {
  const state = sandboxReplay(s.config,s.commands.slice(0,s.index));
  const selected = state.actors[Math.min(s.selected,state.actors.length-1)];
  const positions = state.actors.map((actor,i) => {
    const angle = i * Math.PI * 2 / state.actors.length - Math.PI / 2;
    return {actor, x:250+ Math.cos(angle)*145, y:160+Math.sin(angle)*110};
  });
  const edges = state.messages.slice(-12).map(m => {
    const a=positions[m.sender], b=positions[m.receiver];
    return a&&b ? `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#8f72da" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#edge-tip)"/>` : '';
  }).join('');
  const actions: SandboxAction[] = ['share','reflect','wait','refuse','exit'];
  return `<main class="page-main" id="main-content" tabindex="-1">${title('Multi-agent sandbox','Set the rules. See what follows.','Build a small fictional network and compare public events with one agent’s private record.','sandbox')}
  <div class="page-board"><section class="card pad"><div class="card-head"><h2>Activity network</h2><div class="action-row"><button class="button secondary" data-field="resize" data-value="1" ${state.actors.length>=6?'disabled':''}>Add agent</button><button class="button secondary" data-field="resize" data-value="-1" ${state.actors.length<=2?'disabled':''}>Remove last agent</button></div></div>
  <div class="network"><svg viewBox="0 0 500 320" role="img" aria-label="Agent network. Connections indicate previous directed signals; positions are decorative.">
  <defs><marker id="edge-tip" markerWidth="10" markerHeight="7" refX="21" refY="3.5" orient="auto"><path d="M0 0l9 3.5L0 7z" fill="#8f72da"/></marker></defs>${edges}
  ${positions.map(({actor,x,y})=>`<g class="node ${actor.id===selected.id?'selected':''}" transform="translate(${x} ${y})" opacity="${actor.active?1:.48}"><circle r="29"/><circle class="node-inner" r="23"/><text class="token" y="5">${actorName(actor.id)[0]}</text><text y="49">${actorName(actor.id)}${actor.active?'':' (left)'}</text></g>`).join('')}</svg></div>
  ${segmented(state.actors.map(a=>[String(a.id),actorName(a.id)]),String(selected.id),'agent','Inspect an agent')}
  <div class="legends"><span>Dashed edges are directed signals.</span><span>Screen position has no effect on interactions.</span></div>
  <div class="action-row"><button class="button secondary" data-action="sandbox-back" ${s.index===0?'disabled':''}>Back</button><button class="button secondary" data-action="sandbox-next" ${s.index>=s.commands.length?'disabled':''}>Forward</button>
  <button class="button secondary" data-action="sandbox-round">Autonomous round</button><button class="button primary" data-action="sandbox-play">${s.playing?'Pause':'Run rounds'}</button><button class="button secondary" data-action="sandbox-reset">Reset network</button></div>
  <details><summary>History · step ${s.index} / ${s.commands.length}</summary><ol>${state.log.slice(-24).map(line=>`<li>${line}</li>`).join('')}</ol></details></section>
  <aside class="stack"><section class="card pad"><div class="head-label">${avatar((selected.id%2) as 0|1,43)}<div><h2>${actorName(selected.id)}</h2><p>${selected.active?'Active agent':'Left the network'}</p></div></div>
  ${checkbox('Inspect this agent’s private record','privateView',s.privateView)}
  ${s.privateView ? `<p><strong>Prefers:</strong> ${selected.prefersPair?'a shared activity':'an individual activity'}</p>
    <p><strong>Last received:</strong> ${state.messages.filter(m=>m.receiver===selected.id).at(-1)?.content===undefined?'No signal':bit(state.messages.filter(m=>m.receiver===selected.id).at(-1)!.content)}</p>` : '<p>Public view shows participation and actions. Private activity rankings and delivered content are hidden.</p>'}
  <label>Interaction rule <select data-input="sandbox-rule" ${selected.active?'':'disabled'}>${activeRules.map(rule=>`<option ${selected.rule===rule?'selected':''}>${rule}</option>`).join('')}</select></label>
  <div class="action-row">${actions.map(a=>`<button class="button secondary" data-field="sandbox-action" data-value="${a}" ${selected.active?'':'disabled'}>${a[0].toUpperCase()+a.slice(1)}</button>`).join('')}</div></section>
  <section class="card pad"><h2>Scenario settings</h2><div class="input-row"><label>Seed<input type="number" min="0" max="4294967295" data-input="sandbox-seed" value="${s.config.seed}"></label><label>Reliability / 10<input type="number" min="0" max="10" data-input="sandbox-reliability" value="${s.config.reliability}"></label></div>
  <button class="button secondary" data-action="export-sandbox">${icon('download',16)} Export network replay</button><details><summary>Replay exported network</summary><label>Network replay JSON<textarea id="screen-import" spellcheck="false"></textarea></label><button class="button primary" data-action="import-sandbox">Load network replay</button></details>
  <p class="muted">Exploratory agent behavior. Reflect flips a binary activity ranking by stipulation.</p></section></aside></div></main>`;
}

export function laboratoryData(s: LabView) {
  const laws = mechanisms.map(k => exactLaw(k,s.horizon,s.flip,s.policy,s.anchor));
  const config:DyadConfig = {version:1,flip:s.flip,policy:s.policy,seed:s.seed,anchor:s.anchor};
  const sampled = mechanisms.map(k => {
    let positive=0;
    for(let i=0;i<s.samples;i++){
      const run = replay({...config,seed:(s.seed+i)>>>0},Array(s.horizon).fill('policy'));
      if(run[k].public.at(-1)?.report) positive++;
    }
    return positive;
  });
  const sweep = [0,1,3,5].map(flip=>({
    flip, final:mechanisms.map(k=>{const l=exactLaw(k,s.horizon,flip,s.policy,s.anchor);return pct(marginalPositive(l),l.total);}),
  }));
  return {laws,sampled,sweep};
}

export function laboratoryView(s: LabView) {
  const {laws,sampled,sweep} = laboratoryData(s);
  return `<main class="page-main" id="main-content" tabindex="-1">${title('Experiment laboratory','One report. Several explanations.','Enumerate the exact law or draw a seeded batch. Compare the same event under competing mechanisms.','laboratory')}
    <div class="page-board"><section class="card pad"><h2>Final report is positive</h2>
    ${mechanisms.map((k,i)=>{const n=marginalPositive(laws[i]), ratio=pct(n,laws[i].total);return `<div class="chart-row"><strong>${k}</strong><span class="bar"><i style="width:${ratio}"></i></span><span>${ratio}</span></div><small class="muted">${n}/${laws[i].total} exact weight${s.batch?` · batch: ${sampled[i]}/${s.samples}`:''}</small>`;}).join('')}
    <details><summary>Full transformation and reporting-shift laws</summary>${lawTable(laws[1],laws[2])}</details>
    ${s.sweep?`<div class="table-scroll"><table><thead><tr><th>Flip weight</th><th>Discovery</th><th>Transformation</th><th>Reporting shift</th></tr></thead><tbody>${sweep.map(r=>`<tr><th>${r.flip} / 10</th>${r.final.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:''}</section>
    <section class="card pad"><h2>Experiment controls</h2><div class="input-row">
    <label>Horizon<input type="number" min="1" max="4" data-input="lab-horizon" value="${s.horizon}"></label><label>Flip weight / 10<input type="number" min="0" max="10" data-input="lab-flip" value="${s.flip}"></label>
    <label>Seed<input type="number" min="0" max="4294967295" data-input="lab-seed" value="${s.seed}"></label><label>Batch size<input type="number" min="1" max="500" data-input="lab-samples" value="${s.samples}"></label>
    <label>Policy<select data-input="lab-policy"><option value="feedback" ${s.policy==='feedback'?'selected':''}>Public feedback</option><option value="positive" ${s.policy==='positive'?'selected':''}>Fixed action</option></select></label></div>
    ${checkbox('Direct state anchor','lab-anchor',s.anchor)}
    <p class="muted">The feedback rule weights repeating the last ordinary report ${actionWeight('feedback',[],false)} to 1. The anchor is ignored by the action rule.</p>
    <div class="action-row"><button class="button primary" data-action="lab-batch">Run seeded batch</button><button class="button secondary" data-action="lab-sweep">Sweep flip weights</button></div>
    <button class="button secondary" data-action="export-lab">${icon('download',16)} Export configuration and results</button></section></div></main>`;
}

export function theoryView(selected: string, lens: string, answer: string | null) {
  const node = lessons.find(l=>l.id===selected) ?? lessons[0];
  const passage = lens==='formal' ? `<span class="theorem-label">${node.theorem}</span><code>${escapeHtml(node.declaration)}</code>
    <p>Machine-checked theorem. Browser behavior checked against selected executable fixtures. Empirical validation pending.</p>`
    : lens==='scientific' ? `<p>${node.assumption}</p>` : `<p>${node.takeaway}</p>`;
  return `<main class="page-main" id="main-content" tabindex="-1">${title('Theory atlas','Follow an idea to its proof.','Choose a concept to connect the interactive model with its mathematical assumptions and source.','theory')}
    <div class="page-board"><section class="card pad"><h2>Concepts</h2>
    <div class="node-atlas" role="group" aria-label="Concept atlas">${lessons.map(l=>`<button type="button" data-field="theory-node" data-value="${l.id}" aria-pressed="${node.id===l.id}">${icon(l.icon)} ${l.topic}</button>`).join('')}</div>
    <p class="muted">Possible worlds support knowledge claims. Identifiability compares worlds with the same observation. Adaptive policies and partial identification extend these comparisons to interventions and bounds.</p>
    </section><section class="card pad"><h2>${node.topic}</h2>${segmented([['intuitive','Intuitive'],['scientific','Scientific'],['formal','Formal']],lens,'theory-lens','Theory explanation')}${passage}
    <a href="#learn/${node.id}">Play the lesson</a><a href="${theoremLink(node)}" target="_blank" rel="noopener noreferrer">Read baseline Lean source</a><a href="${sourceRoot}/docs/THEOREMS.md" target="_blank" rel="noopener noreferrer">Theorem registry</a>
    </section>
    <section class="card pad full"><h2>Try it in a new setting</h2><p>Two weather sensors publish the same light under two different weather conditions. From the light alone, can an observer always distinguish the conditions?</p>
    ${segmented([['yes','Yes'],['no','No']],answer??'','self-check','Weather sensor self-check')}
    ${answer?`<p class="result-strip" role="status">${answer==='no'?'Correct. The light has the same value in both conditions.':'Try comparing the two conditions that produce the same light.'}</p>`:''}
    <p class="muted">This check stays in this tab. There is no result collection or transmission.</p></section></div></main>`;
}
