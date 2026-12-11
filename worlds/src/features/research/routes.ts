import {defaultConfig} from '../../domain.ts';
import {createAtlas} from './atlas/ui.ts';
import './atlas/style.css';
import type {Action, AgentId, Config, Perspective, SceneId} from '../../domain.ts';
import {actions, branch, current, divergence, exportRecord, fork, FRAME_LIMIT, importExperiment, latentDivergence,
  position, replay, start, step, suggested, switchBranch} from '../../runtime.ts';
import type {Session} from '../../runtime.ts';
import {project} from '../../models.ts';
import {batchRecord, format, optimal, percent, readBatch, runBatch, seedRange, traceProbability, validateBatch} from '../../statistics.ts';
import type {BatchSettings} from '../../statistics.ts';
import {journey, lessons, theories} from '../../scenarios.ts';
import {historyPanel, interactionPanel, sidebar, stage, workspaceView} from '../../view.ts';

import {lifePage,lifeCommand,lifeSelect,lifeEdit,lifeImport} from '../../life-ui.ts';
import {storyPage,storyCommand} from '../../story-ui.ts';
import {socialPage,socialCommand} from '../../social-ui.ts';
import {libraryCommand, libraryPage} from '../../library-ui.ts';
import {escape, icon} from '../../shared/markup.ts';
import {appFooter, labLink} from '../../app-shell.ts';
import {researchMenu} from '../../app-routing.ts';
import type {ResearchPage, ResearchRoute} from '../../app-routing.ts';

export function createResearchRoutes(root: HTMLElement, go: (hash: string) => void, evidenceLink = labLink) {
  const repo = 'https://github.com/dwijayuda/frt';
  const sessions = new Map<SceneId, Session>();
  const atlas = createAtlas();
  let page: ResearchPage;
  let active = false;
  let activation = 0;
  let scene: SceneId = 'signal';
  let activeTheory = 'AH04';
  let search = '';
  let view: Perspective = 'observer';
  let selected: AgentId = 'mira';
  let prediction = '';
  let answer = '';
  let speed = '1';
  let timer: number | undefined;
  let routeKey = '';
  let toast = '';
  let parallelCalibration: Config['calibration'] = 50;
  let lab: BatchSettings = {calibration: 75, horizon: 4, enabled: true, seed: 73, count: 32};
  let batch: ReturnType<typeof runBatch> | undefined;

  function session(id = scene): Session {
    if (!sessions.has(id)) sessions.set(id, start({...defaultConfig, scene: id}));
    return sessions.get(id)!;
  }
  const save = (record: Session) => sessions.set(record.config.scene, record);
  const calibrationChoices = (value: number) =>
    [50,60,75,100].map(q => '<option value="' + q + '"' + (value === q ? ' selected' : '') + '>' + q + '%</option>').join('');

  function menu() {
    if(page==='atlas')return '<header class="story-header atlas-header"><a href="#town" data-route class="identity"><img src="'+import.meta.env.BASE_URL+'mark.svg" alt="" width="38" height="38"><span>FRT <strong>Worlds</strong></span></a><nav aria-label="Atlas navigation"><a href="#town/research" data-route>Living Town</a><a href="#atlas" data-route aria-current="page">Relationship Atlas</a><a href="#theory" data-route>Theory</a></nav></header>';
    if(page==='library')return '<header class="story-header library-navigation"><a href="#town" class="identity" data-route><img src="'+import.meta.env.BASE_URL+'mark.svg" alt="" width="38" height="38"><span>FRT <strong>Worlds</strong></span></a><nav aria-label="World navigation"><a href="#town" data-route>Living Town</a><a href="#town/research" data-route>Research Desk</a></nav></header>';
    if(page==='story'||page==='social')return '<header class="story-header"><a href="#town" data-route class="identity"><img src="'+import.meta.env.BASE_URL+'mark.svg" alt="" width="38" height="38"><span>FRT <strong>Worlds</strong></span></a><nav aria-label="Story navigation"><a href="#journey/signal" data-route>Explore models</a><a href="#living" data-route>Living World</a></nav></header>';
    return '<header class="site-header"><a href="#town" data-route class="identity"><img src="' +
      import.meta.env.BASE_URL + 'mark.svg" alt="" width="38" height="38"><span>FRT <strong>Worlds</strong>' +
      '</span></a><nav aria-label="Environments">' +
      researchMenu.map(([id,name,symbol]) => '<a href="#' + id + (id === 'journey' ? '/signal' : '') +
        '" data-route' + (id === page ? ' aria-current="page"' : '') + '>' + icon(symbol,16) + name + '</a>').join('') +
      '</nav><a class="source" href="' + repo + '" aria-label="FRT source repository">' +
      icon('book',16) + ' <span>Source</span></a></header>';
  }

  function header(title: string, intro: string, topic: string) {
    return '<div class="page-heading"><span class="topic">' + escape(topic) +
      '</span><h1 tabindex="-1">' + escape(title) + '</h1><p>' + escape(intro) + '</p></div>';
  }

  function challenge(s: Session) {
    const lesson = lessons[s.config.scene];
    if (s.cursor === 0 || (s.config.scene === 'signal' && !actions(s).includes('anchor'))) return '';
    return '<section class="challenge panel"><div class="section-icon">' + icon('book',18) +
      '</div><div><h2>What the world shows</h2><p>' + lesson.explanation + '</p><a data-route href="#theory/' +
      lesson.theory + '">Open the model ' + icon('arrow',14) + '</a><details' + (answer ? ' open' : '') +
      '><summary>Try a transfer challenge</summary><p>' + lesson.challenge + '</p><div class="picks">' +
      lesson.options.map((option,i) => '<button data-answer="' + i + '" data-focus="answer-' + i +
        '" type="button" aria-pressed="' + (answer === String(i)) + '">' + option + '</button>').join('') +
      '</div>' + (answer ? '<p role="status">' + (answer === String(lesson.answer) ? 'Correct. ' : 'Reconsider the observation channel. ') +
      lesson.why + '</p>' : '') + '</details></div></section>';
  }

  function sandboxSetup(config: Config) {
    return '<form id="sandbox-settings" class="setup panel"><h2>Workshop setup</h2>' +
      '<div class="field"><label for="workshop-population">People</label><select id="workshop-population" name="population"><option value="2"' + (config.population === 2 ? ' selected' : '') +
      '>2 agents</option><option value="3"' + (config.population === 3 ? ' selected' : '') +
      '>3 agents</option><option value="5"' + (config.population === 5 ? ' selected' : '') + '>5 agents</option></select></div>' +
      '<div class="field"><label for="workshop-policy">Local policy</label><select id="workshop-policy" name="policy">' +
      ([['steady','Choose preferred tasks'],['explore','Sometimes explore'],['reciprocal','Explore and sometimes adopt']] as const)
        .map(([v,name]) => '<option value="' + v + '"' + (v === config.policy ? ' selected' : '') + '>' + name + '</option>').join('') +
      '</select></div><label>Seed<input name="seed" type="number" min="0" max="4294967295" value="' +
      config.seed + '" required></label><button class="secondary" type="submit">Start new workshop</button>' +
      '<details><summary>How agents decide</summary><p>Offers rotate through eligible pairs. Each person samples availability and decides from their own preference. Exploration gives an extra independent chance to accept. In the reciprocal setting, a completed task can reinforce that activity as each agent’s own new preference. Neither person sees the other’s private preference.</p></details></form>';
  }

  function journeyPage() {
    const s = session();
    const lesson = lessons[scene];
    const isSandbox = page === 'sandbox';
    return '<div class="canvas-layout ' + (isSandbox ? 'sandbox-layout' : '') + '">' +
      (isSandbox ? '' : sidebar(scene)) + '<main id="workspace" class="workspace" tabindex="-1">' +
      header(lesson.title, lesson.intro, isSandbox ? 'Sandbox' : scene === 'signal' ? 'Observation and inference' : 'Journey') +
      (isSandbox ? sandboxSetup(s.config) : '') +
      '<div class="play-grid"><div class="play-main">' + workspaceView(s,view,selected,timer !== undefined,speed,true) +
      '</div>' + interactionPanel(s,view,selected,prediction) +
      '</div><div class="reflection">' + challenge(s) + historyPanel(s) + '</div></main></div>';
  }

  function parallelPage() {
    const s = session('signal');
    const script = actions(s);
    const counterpart = replay({...s.config, calibration: parallelCalibration}, script);
    const left = project(current(s), view);
    const right = project(current(counterpart), view);
    return '<main id="workspace" class="workspace standalone" tabindex="-1">' +
      header('Replay a different rule', 'Watch the two rival mechanisms, then replay the same action script and seed with a different sensor.', 'Parallel Worlds') +
      '<div class="plate-controls panel"><label>Replay sensor <select data-input="parallel-calibration" data-focus="parallel-calibration">' +
      calibrationChoices(parallelCalibration) + '</select></label><span>Reference sensor ' + s.config.calibration + '%</span>' +
      '<button type="button" class="secondary" data-cmd="fork" data-focus="fork">' + icon('branch',16) + ' Fork this timeline</button></div>' +
      '<div class="play-grid"><div class="play-main">' + workspaceView(s,view,selected,timer !== undefined,speed,true) +
      '</div>' + interactionPanel(s,view,selected,prediction) + '</div>' +
      '<section class="parallel-result panel"><h2>Same inputs with a ' + parallelCalibration + '% sensor</h2>' +
      '<p>Each pair reuses the same uniforms for its two rivals. First difference in reference: ' +
      (divergence(s) ?? 'none so far') + ' · Replay: ' + (divergence(counterpart) ?? 'none so far') + '</p>' +
      (view === 'researcher' ? '<p>First hidden separation in the reference: ' +
        (latentDivergence(s) ?? 'none so far') + '</p>' : '') +
      '<div class="compact-pair">' + right.map((card,i) => stage(card,i,selected,'alternate')).join('') + '</div>' +
      '<p>Latest reference reports: ' + left.map(c => escape(c.description)).join(' / ') + '</p></section>' +
      historyPanel(s) + '</main>';
  }

  function labPage() {
    const model = optimal(lab.horizon, lab.calibration, lab.enabled);
    const witness = traceProbability([['one',1],['anchor',0]], lab.calibration);
    return '<main id="workspace" class="workspace standalone lab-page" tabindex="-1">' +
      header('Research Laboratory', 'Test exactly what the chosen sensor and observation budget can distinguish, then reproduce a seeded experiment.', 'Research Lab') +
      '<p class="field-note"><a href="#library" data-route>Compare learning rules in Library After Hours</a></p>' +
      '<div class="lab-grid"><form id="lab-config" class="panel lab-controls"><h2>Experiment inputs</h2>' +
      '<label>Anchor calibration<select name="calibration">' + calibrationChoices(lab.calibration) + '</select></label>' +
      '<label>Horizon<input name="horizon" type="number" min="0" max="8" value="' + lab.horizon + '" required></label>' +
      '<label class="check-input"><input type="checkbox" name="enabled"' + (lab.enabled ? ' checked' : '') + '> Include calibrated readings</label>' +
      '<label>Starting seed<input name="seed" type="number" min="0" max="4294967295" value="' + lab.seed + '" required></label>' +
      '<label>Replicas<input name="count" type="number" min="1" max="128" value="' + lab.count + '" required></label>' +
      '<button type="submit" class="primary">Run experiment ' + icon('arrow',16) + '</button></form>' +
      '<section class="panel lab-output"><h2>Exact finite comparison</h2><div class="lab-metrics">' +
      '<div><span>Optimal total variation</span><strong>' + format(model.tv) + '</strong><small>' + percent(model.tv) + '</small></div>' +
      '<div><span>Minimum equal-prior error</span><strong>' + format(model.error) + '</strong><small>' +
      percent(model.error) + '</small></div></div><p>Ordinary alphabet: all-horizon equivalent. The certified reference uses an invariant span of rank one.</p>' +
      '<figure class="discrimination"><figcaption>Optimal total variation by horizon</figcaption><ol class="lab-discrimination">' +
      Array.from({length:lab.horizon+1}, (_,h) => {
        const tv = optimal(h,lab.calibration,lab.enabled).tv;
        return '<li><span>Turn ' + h + '</span><span class="track" aria-hidden="true"><i style="width:' +
          (Number(tv[0])/Number(tv[1])*100) + '%"></i></span><output>' + format(tv) + '</output></li>';
      }).join('') + '</ol></figure>' +
      '<p>' + (lab.enabled && lab.calibration > 50 ? 'Witness: input 1 reports 1, then the anchor reports 0. Trace probabilities A ' +
        format(witness[0]) + ', B ' + format(witness[1]) + '. A budget of two turns can probe this witness.' :
        'The selected observation channel has no distinguishing witness in this pair.') + '</p>' +
      '<details><summary>Reference certificate and reproduction</summary><p>The ordinary certificate uses one basis vector (1, 1, 1, 1). Each ordinary action and report maps it to 1/4 or 3/4 times itself. The initial difference row (1, 0, −1, 0) evaluates to zero on that span.</p>' +
      '<code>python -m simulations.transformation_anchor</code><p>The sampled pairing uses common uniforms. Its observed split count is separate from optimal marginal-law discrimination.</p></details>' +
      (batch ? '<div class="lab-batch" role="status"><strong>' + batch.separated + ' / ' + batch.total +
        '</strong><span> paired trajectories displayed a different observation</span></div>' : '') + '</section></div>' +
      '<div class="lab-grid bottom"><section class="panel"><h2>Calibration sweep</h2><table><thead><tr><th>Sensor</th><th>TV</th><th>Error</th></tr></thead><tbody>' +
      ([50,60,75,100] as const).map(q => {
        const r = optimal(lab.horizon,q,lab.enabled);
        return '<tr><th scope="row">' + q + '%</th><td>' + format(r.tv) + '</td><td>' + format(r.error) + '</td></tr>';
      }).join('') + '</tbody></table></section><section class="panel"><h2>Reproduce or explore</h2>' +
      '<p>Save the paired experiment inputs, load a compatible researcher record, or explore the evidence exercises in the hosted edition.</p>' +
      '<div class="lab-actions"><button type="button" class="secondary" data-cmd="export-research">Export experiment</button>' +
      (batch ? '<button type="button" class="secondary" data-cmd="export-batch">Export seeded batch</button>' : '') +
      '<label class="file-input">Import researcher experiment<input type="file" accept="application/json,.json" data-input="file"></label></div>' +
      (evidenceLink ? '<a class="plain-link" href="' + evidenceLink + '">Open the evidence laboratory ' + icon('arrow',16) +
      '</a>' : '') + '</section></div></main>';
  }

  function theoryPage() {
    const filtered = theories.filter(entry =>
      (entry.id + ' ' + entry.title + ' ' + entry.summary + ' ' + entry.proof).toLowerCase().includes(search.toLowerCase()));
    const selectedEntry = filtered.find(entry => entry.id === activeTheory) ?? filtered[0];
    return '<main id="workspace" class="workspace standalone" tabindex="-1">' +
      header('Theory atlas', 'Look up the assumptions, results and proof sources behind a playable world.', 'Theory') +
      '<div class="theory-grid"><section class="panel theory-map"><label for="search">Find a concept or theorem</label>' +
      '<input id="search" data-input="search" data-focus="search" type="search" value="' + escape(search) +
      '" placeholder="Search the atlas"><ul>' + filtered.map(t =>
        '<li><a href="#theory/' + t.id + '" data-route' + (t === selectedEntry ? ' aria-current="page"' : '') +
        '>' + icon(t.symbol,16) + '<strong>' + t.id + '</strong><span>' + t.title + '</span></a></li>').join('') + '</ul></section>' +
      (selectedEntry ? '<article class="panel theory-detail"><div class="section-icon">' + icon(selectedEntry.symbol,20) +
        '</div><h2>' + selectedEntry.title + '</h2><p class="status-note">' + selectedEntry.status +
        '</p><p>' + selectedEntry.summary + '</p><h3>Assumptions</h3><p>' + selectedEntry.assumptions +
        '</p><h3>Result dependencies</h3><p>' + selectedEntry.proof +
        '</p><p><a href="' + repo + '/blob/d17f5f1dab05d42df7f4b5c14ddc4f6e964ed778/' + selectedEntry.path +
        '">Inspect the research source ' + icon('arrow',15) + '</a></p><p>Human evaluation remains open.</p></article>' :
        '<article class="panel"><h2>No matching concept</h2><p>Try a theorem identifier such as AH04 or CI05.</p></article>') +
      '</div></main>';
  }

  function render() {
    const prior = document.activeElement as HTMLElement | null;
    const focus = prior?.dataset.focus;
    const caret = prior instanceof HTMLInputElement ? prior.selectionStart : null;
    if (!active) return;
    root.innerHTML = menu() + (page === 'atlas' ? atlas.render() : page === 'social' ? socialPage() : page === 'story' ? storyPage() : page === 'lab' ? labPage() : page === 'theory' ? theoryPage() :
      page === 'parallel' ? parallelPage() : page === 'living' ? lifePage() : page === 'library' ? libraryPage() : journeyPage()) +
      '<p class="toast" role="status"' + (toast ? '' : ' hidden') + '>' + escape(toast) + '</p>' + appFooter(evidenceLink);
    if (focus) {
      const active = [...root.querySelectorAll<HTMLElement>('[data-focus]')].find(el => el.dataset.focus === focus);
      active?.focus({preventScroll: true});
      if (active instanceof HTMLInputElement && caret !== null && active.type === 'search') active.setSelectionRange(caret, caret);
    }
  }

  function halt() {
    if (timer !== undefined) window.clearInterval(timer);
    timer = undefined;
  }

  function navigateFrame(delta: number) {
    const s = session();
    if (delta < 0 || s.cursor < branch(s).frames.length - 1) save(position(s,s.cursor + delta));
    else {
      const action = suggested(current(s));
      if (!action || s.cursor >= FRAME_LIMIT) { halt(); return; }
      save(step(s,action));
    }
  }

  function animate() {
    if (timer !== undefined) { halt(); return; }
    timer = window.setInterval(() => {
      try { navigateFrame(1); }
      catch (error) { halt(); toast = error instanceof Error ? error.message : 'The turn could not be played.'; }
      render();
    }, 900 / Number(speed));
  }

  function download(name: string, text: string) {
    const url = URL.createObjectURL(new Blob([text], {type: 'application/json'}));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = name;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function message(error: unknown) {
    toast = error instanceof Error ? error.message : 'This experiment could not be completed.';
    render();
  }

  function command(name: string) {
    if (page === 'lab' && (name === 'export-research' || name === 'export-batch')) {
      if (name === 'export-batch' && batch) {
        download('frt-batch.json', batchRecord(lab));
      } else {
        const script = Array.from({length: lab.horizon}, (_,i) => i === 0 || !lab.enabled ?
          'one' as const : 'anchor' as const);
        download('frt-experiment.json', exportRecord(replay({...defaultConfig, seed: lab.seed,
          calibration: lab.calibration}, script), 'researcher'));
      }
      return;
    }
    const s = session();
    if (name !== 'play') halt();
    if (name === 'play') animate();
    else if (name === 'back') navigateFrame(-1);
    else if (name === 'next') navigateFrame(1);
    else if (name === 'reset') { save(start(s.config)); prediction = answer = ''; }
    else if (name === 'fork') { save(fork(s)); toast = 'A new simulated branch starts at this turn.'; }
    else if (name === 'export-public') download('frt-public-history.json', exportRecord(s,'observer'));
  }

  root.addEventListener('click', event => {
    if (!active || !(event.target instanceof Element)) return;
    const btn = event.target.closest<HTMLButtonElement>('button');
    if (!btn) return;
    if (page === 'atlas') {
      if (btn.dataset.atlas) {
        try {
          toast='';atlas.command(btn.dataset.atlas);render();
          if(btn.dataset.atlas.startsWith('lt6:')&&!root.contains(document.activeElement)){
            const target=root.querySelector<HTMLElement>('[data-lt6-time]')??root.querySelector<HTMLElement>('h1');
            target?.setAttribute('tabindex','-1');target?.focus({preventScroll:true});
          }
        }catch(error){message(error);}
      }
      return;
    }
    if(page==='social'&&btn.dataset.social){try{const follow=socialCommand(btn.dataset.social);if(follow){go('#story');return;}render();if(!btn.dataset.social.startsWith('context:'))root.querySelector<HTMLElement>('[aria-label="Social choices"] h2')?.scrollIntoView({block:'nearest'});}catch(error){message(error);}return;}
    if(page==='story'&&btn.dataset.story){try{storyCommand(btn.dataset.story);render();const focus=root.querySelector<HTMLElement>('[data-story-focus]')??root.querySelector<HTMLElement>('h1');focus?.focus();if(btn.dataset.story==='next'||btn.dataset.story==='restart')window.scrollTo(0,0);}catch(error){message(error);}return;}
    if (page === 'library' && btn.dataset.library) {
      libraryCommand(btn.dataset.library);
      render();
      return;
    }
    if(page==='living' && btn.dataset.life){lifeCommand(btn.dataset.life);render();return;}
    if(page==='living' && btn.dataset.lifePick){lifeSelect('actor',btn.dataset.lifePick);render();return;}
    const {agent, action, cmd, answer: response, predict, view: perspective} = btn.dataset;
    if (!agent && !action && !cmd && response === undefined && predict === undefined && !perspective) return;
    toast = '';
    try {
      if (agent) selected = agent as AgentId;
      if (perspective) {
        view = perspective as Perspective;
        if (view !== 'observer' && view !== 'researcher') selected = view;
      }
      if (action) { halt(); save(step(session(), action as Action)); }
      if (cmd) command(cmd);
      if (response !== undefined) answer = response;
      if (predict !== undefined) prediction = predict;
      render();
    } catch (error) { message(error); }
  });

  root.addEventListener('input', event => {
    const input = event.target;
    if (!active || !(input instanceof HTMLInputElement)) return;
    if (page === 'atlas') { if (input.dataset.atlasInput === 'query') { atlas.query(input.value); render(); } return; }
    if (input.dataset.input === 'search') { search = input.value; render(); }
  });

  root.addEventListener('change', async event => {
    if (!active) return;
    const entered = activation;
    const control = event.target;
    if (page === 'atlas') { if (control instanceof HTMLSelectElement && control.dataset.atlasSelect) { atlas.select(control.dataset.atlasSelect, control.value); render(); } return; }
    if(page==='living'&&control instanceof HTMLInputElement&&control.dataset.lifeFile&&control.files?.length){
      try{const file=control.files[0];if(file.size>262144)throw Error('Living World files are limited to 256 KiB');const source=await file.text();if(entered!==activation)return;lifeImport(source);render();}catch(error){if(entered===activation)message(error);}return;
    }
    if (control instanceof HTMLInputElement && control.dataset.input === 'file' && control.files?.length) {
      try {
        const file = control.files[0];
        if (file.size > 65536) throw Error('Experiment files are limited to 64 KiB');
        const source = await file.text();
        if (entered !== activation) return;
        let description: unknown;
        try { description = JSON.parse(source); } catch { throw Error('The experiment must be a valid JSON document'); }
        const settings = readBatch(description);
        if (settings) {
          setBatch(settings);
          toast = 'Batch rerun from its recorded seeds and inputs.';
          render();
          return;
        }
        const imported = importExperiment(source);
        save(imported);
        go(imported.config.scene === 'circle' ? '#sandbox' : '#journey/' + imported.config.scene);
        toast = 'Experiment replayed from the recorded seed and inputs.';
        render();
      } catch (error) { if (entered === activation) message(error); }
      return;
    }
    if (control instanceof HTMLInputElement && control.dataset.input === 'timeline') {
      halt();
      save(position(session(), Number(control.value)));
      render();
      return;
    }
    if (!(control instanceof HTMLSelectElement)) return;
    if(page==='living' && control.dataset.lifeSelect){lifeSelect(control.dataset.lifeSelect,control.value);render();return;}
    switch (control.dataset.input) {
      case 'speed': {
        const playing = timer !== undefined;
        halt();
        speed = control.value;
        if (playing) animate();
        break;
      }
      case 'branch':
        halt();
        save(switchBranch(session(), Number(control.value)));
        break;
      case 'parallel-calibration':
        parallelCalibration = Number(control.value) as Config['calibration'];
        break;
      default: return;
    }
    render();
  });

  function setBatch(settings: BatchSettings) {
    batch = runBatch({...defaultConfig,calibration:settings.calibration},
      seedRange(settings),settings.horizon,settings.enabled);
    lab = settings;
  }

  root.addEventListener('submit', event => {
    if (!active || !(event.target instanceof HTMLFormElement)) return;
    event.preventDefault();
    const form = event.target;
    const data = new FormData(form);
    if(form.id==='life-editor'){lifeEdit(data);render();return;}
    if(form.id==='lt6-import'&&page==='atlas'){
      try{toast='';atlas.importRecord(String(data.get('record')??''));render();root.querySelector<HTMLElement>('h1')?.focus({preventScroll:true});}
      catch(error){message(error);}return;
    }
    try {
      if (form.id === 'sandbox-settings') {
        halt();
        save(start({...defaultConfig,scene:'circle', population:Number(data.get('population')) as 2|3|5,
          seed:Number(data.get('seed')), policy:data.get('policy') as Config['policy']}));
        selected = 'mira'; view = 'observer';
      }
      if (form.id === 'lab-config') {
        setBatch(validateBatch({calibration:Number(data.get('calibration')),
          horizon:Number(data.get('horizon')), seed:Number(data.get('seed')),
          count:Number(data.get('count')), enabled:data.has('enabled')}));
      }
      render();
    } catch (error) { message(error); }
  });
  return {
    open(target: ResearchRoute, focus: boolean) {
      const nextScene = target.page === 'sandbox' ? 'circle' : target.page === 'parallel' ? 'signal' :
        journey.find(id => id === target.detail) ?? 'signal';
      const theory = theories.some(entry => entry.id === target.detail) ? target.detail! : 'AH04';
      const key = JSON.stringify([target.page, nextScene, theory, target.page === 'atlas' ? target.detail : undefined]);
      if (active && key === routeKey) return;
      halt();
      active = true;
      activation++;
      routeKey = key;
      page = target.page;
      if (page === 'atlas') atlas.open(target.detail);
      scene = nextScene;
      activeTheory = theory;
      view = 'observer';
      selected = 'mira';
      prediction = answer = toast = '';
      render();
      if (focus) {
        window.scrollTo(0, 0);
        root.querySelector<HTMLElement>('h1')?.focus({preventScroll: true});
      }
    },
    leave() {
      halt();
      active = false;
      activation++;
    },
  };
}
