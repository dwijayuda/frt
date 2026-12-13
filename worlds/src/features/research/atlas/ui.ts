import {escape} from '../../../shared/markup.ts';
import {catalog, c01Sources, entryFor, lessonFor, searchAtlas, sourceLinks, topics} from './catalog.ts';
import type {AtlasEntry, AtlasFilter} from './catalog.ts';
import {agents, analyst, project, worlds} from './c01-model.ts';
import type {Agent, World, Perspective} from './c01-model.ts';
import {createInitiation,initiationInfo} from './lt2-ui.ts';
import {isInitiation,initiationIds} from './lt2-model.ts';
import {createCommitment,commitmentInfo} from './lt3-ui.ts';
import {isCommitment,commitmentIds} from './lt3-model.ts';

import {createGrowth,growthInfo} from './lt4-ui.ts';
import {isGrowth,growthIds} from './lt4-model.ts';

import {createPlaces,placeInfo} from './lt5-ui.ts';
import {placeLessonId} from './lt5-model.ts';
import {createJourneys} from './lt6-ui.ts';
import {journeyId} from './lt6-model.ts';

const storyInfo={...initiationInfo,...commitmentInfo,...growthInfo,...placeInfo};

const esc = escape;
const PAGE_SIZE = 20;
const yes = (value: boolean) => value ? 'Yes' : 'No';
const option = (value: string, label: string, selected: string) => '<option value="' + esc(value) + '"' +
  (selected === value ? ' selected' : '') + '>' + esc(label) + '</option>';
const link = (hash: string, label: string) => '<a data-route href="' + esc(hash) + '">' + esc(label) + '</a>';
const choose = (id: string, label: string, choices: string, selected: string) =>
  '<div class="atlas-field"><label for="atlas-' + id + '">' + esc(label) + '</label><select id="atlas-' + id + '" data-atlas-select="' + id +
  '" data-focus="atlas-' + id + '">' + choices + '</select></div>';
const button = (command: string, label: string, pressed?: boolean, disabled = false) =>
  '<button type="button" class="secondary" data-atlas="' + command + '" data-focus="atlas-' + command + '"' +
  (pressed === undefined ? '' : ' aria-pressed="' + pressed + '"') + (disabled ? ' disabled' : '') + '>' + esc(label) + '</button>';
const main = (title: string, intro: string, content: string, topic='Living Town · Relationship inquiry') =>
  '<main id="workspace" class="workspace standalone atlas-workspace" tabindex="-1"><div class="page-heading"><span class="topic">'+esc(topic)+'</span><h1 tabindex="-1">' +
  esc(title) + '</h1><p>' + esc(intro) + '</p></div>' + content + '</main>';
function availability(id:string){
  const lesson=lessonFor(id);
  return lesson==='c01'?'Exact finite lesson · C01':lesson?'Bounded fictional scenario · ' +storyInfo[lesson].title:'Research entry · no playable scenario';
}
const knowledge = (view: Perspective) => view.knowsMutual ? 'mutual' : view.knowsNotMutual ? 'not-mutual' : 'undetermined';
const knowledgeText = (view: Perspective) => view.knowsMutual ? 'Mutual attraction is established within this model.' :
  view.knowsNotMutual ? 'Non-mutual attraction is established within this model.' :
  'Mutual attraction is not established: compatible histories disagree.';
const cellTable = (view: Perspective) =>
  '<table class="atlas-cell"><caption>Possible histories consistent with ' + view.agent + '’s own observation. None is marked as actual.</caption>' +
  '<thead><tr><th scope="col">History</th><th scope="col">Alex attracted</th><th scope="col">Mira attracted</th></tr></thead><tbody>' +
  view.possible.map(w => '<tr><th scope="row">' + w.id + '</th><td>' + yes(w.bits.Alex) +
    '</td><td>' + yes(w.bits.Mira) + '</td></tr>').join('') + '</tbody></table>';

export function createPractice(embedded = false) {
  const initiation=createInitiation();
  const commitment=createCommitment();
  const growth=createGrowth();
  const places=createPlaces();
  const journeys=createJourneys(embedded);
  let detail = '';
  const returnLink = () => embedded ? '' : link('#atlas','Back to Relationship Atlas');
  let mode: 'resident' | 'analyst' = 'resident';
  let agent: Agent = 'Alex';
  let own = true;
  let world: World = 0;
  let prediction = '';
  let inspected = false;
  let transfer = '';

  function resetLesson() {
    mode = 'resident'; agent = 'Alex'; own = true; world = 0;
    prediction = transfer = ''; inspected = false;
  }
  function resetObservation() { prediction = transfer = ''; inspected = false; }
  function open(next?: string, actor?:number) {
    detail = next ?? '';
    if (detail === 'c01') resetLesson();
    else if(isInitiation(detail))initiation.open(detail);
    else if(isCommitment(detail))commitment.open(detail);
    else if(isGrowth(detail))growth.open(detail);
    else if(detail===placeLessonId)places.open();
    else if(detail===journeyId)journeys.open(actor);
  }
  function select(key: string, value: string) {
    if(detail===journeyId){journeys.select(key,value);return;}
    if (detail === 'c01') {
      if (mode === 'resident' && key === 'agent' && agents.some(a => a === value)) { agent = value as Agent; resetObservation(); }
      else if (mode === 'resident' && key === 'own' && (value === 'yes' || value === 'no')) { own = value === 'yes'; resetObservation(); }
      else if (mode === 'analyst' && key === 'world' && /^[012]$/.test(value)) { world = Number(value) as World; transfer = ''; }
    }
  }
  function command(value: string) {
    if(isInitiation(detail)){if(value.startsWith('lt2:'))initiation.command(value.slice(4));return;}
    if(isCommitment(detail)){if(value.startsWith('lt3:'))commitment.command(value.slice(4));return;}
    if(isGrowth(detail)){if(value.startsWith('lt4:'))growth.command(value.slice(4));return;}
    if(detail===placeLessonId){if(value.startsWith('lt5:'))places.command(value.slice(4));return;}
    if(detail===journeyId){if(value.startsWith('lt6:'))journeys.command(value.slice(4));return;}
    if (detail === 'c01') {
      if (value === 'reset' || value === 'resident') resetLesson();
      else if (value === 'analyst') { resetLesson(); mode = 'analyst'; }
      else if (mode === 'resident' && value === 'inspect') inspected = true;
      else if (mode === 'resident' && !inspected && ['predict:mutual','predict:not-mutual','predict:undetermined'].includes(value)) prediction = value.slice(8);
      else if ((inspected || mode === 'analyst') && (value === 'transfer:yes' || value === 'transfer:no')) transfer = value.slice(9);
    }
  }

  function lesson() {
    const view = mode === 'resident' ? project(agent,own) : undefined;
    const resident = view && '<section class="panel atlas-detail"><h2>1. Your own observation</h2><p>Select a fictional resident and the one bit available to that resident. No actual history is selected or inferred in this view.</p>' +
      '<div class="atlas-filters">' + choose('agent','Resident',agents.map(a=>option(a,a,agent)).join(''),agent) +
      choose('own','Own attraction',option('yes','Attracted',own?'yes':'no')+option('no','Not attracted',own?'yes':'no'),own?'yes':'no') + '</div>' +
      '<h3>2. Predict (optional)</h3><p>What does this record establish about mutual attraction?</p><div class="atlas-actions">' +
      button('predict:mutual','Mutual',prediction==='mutual',inspected) + button('predict:not-mutual','Not mutual',prediction==='not-mutual',inspected) +
      button('predict:undetermined','Undetermined',prediction==='undetermined',inspected) + '</div>' +
      button('inspect','Inspect compatible histories',undefined) +
      (inspected ? '<section class="atlas-result" aria-label="Observation result"><h3>3. Inspect and compare</h3>' +
        cellTable(view) + '<p role="status">' + (prediction ? (prediction===knowledge(view) ? 'Prediction matches the model. ' : 'Compare the compatible histories. ') : '') +
        knowledgeText(view) + '</p><p>These are possible valuations, not probabilities. The selected resident’s own bit is the same in every displayed history.</p></section>' : '') + '</section>';
    const truth = mode === 'analyst' ? analyst(world) : undefined;
    const analystPanel = truth && '<section class="panel atlas-detail" data-atlas-analyst><h2>Analyst view — fictional ground truth</h2><p>You explicitly select an actual history in this separate finite demonstration. This is not a resident’s knowledge.</p>' +
      choose('world','Actual history',worlds.map(w=>option(String(w),'History '+w,String(world))).join(''),String(world)) +
      '<p data-atlas-truth>Actual history ' + truth.h + ': Alex attracted — ' + yes(truth.bits.Alex) + '; Mira attracted — ' + yes(truth.bits.Mira) +
      '; mutual — ' + yes(truth.mutual) + '.</p>' + truth.views.map(v => '<section class="atlas-result"><h3>' + v.agent +
      '’s compatible histories</h3>' + cellTable(v) + '<p>' + knowledgeText(v) + '</p></section>').join('') + '</section>';
    const transferPanel = (inspected || mode==='analyst') ? '<section class="panel atlas-detail"><h2>4. Transfer question</h2>' +
      '<p>If Alex observes that Alex is not attracted, can mutual attraction be true in this three-history model?</p><div class="atlas-actions">' +
      button('transfer:yes','Yes',transfer==='yes') + button('transfer:no','No',transfer==='no') + '</div>' +
      (transfer ? '<p role="status">' + (transfer==='no'?'Correct. ':'Reconsider the own-attraction bit. ') +
      'Only history 2 is compatible with Alex’s false bit; mutual attraction is false there.</p>' : '') + '</section>' : '';
    return main('Hidden mutuality', 'C01 · Exact finite observation model. A relationship question can have multiple compatible answers.',
      '<p>' + returnLink() + '</p><section class="panel atlas-detail"><h2>Choose the information scope</h2>' +
      '<div class="atlas-actions">' + button('resident','Resident observation',mode==='resident') +
      button('analyst','Open analyst ground truth',mode==='analyst') + button('reset','Reset lesson') + '</div>' +
      '<p class="atlas-note">Changing scope resets the lesson. No Town resident, clock, relationship, replay or permission is modified.</p></section>' +
      (resident || analystPanel || '') + transferPanel +
      '<section class="panel atlas-detail"><h2>Why?</h2><p>In the stipulated T03 model there are exactly three admissible histories: (true,true), (true,false), (false,true). A person knows only their own bit. Knowledge of mutuality requires mutual attraction in every compatible history. The neither-attracted history is excluded by this particular example, not by a claim about human life.</p>' +
      '<p>No disclosure event, causal attraction mechanism, probability distribution or empirical claim is part of C01. This is a possibility witness, not a real-person inference tool. Inspect the pinned <a href="' + c01Sources.theorem +
      '">Lean theorem</a>, <a href="' + c01Sources.model + '">E1 model</a> and <a href="' + c01Sources.fixture +
      '">independent fixture</a>. New runtime qualification remains subject to the LT1 gate.</p></section>');
  }
  function render() {
    if (detail === 'c01') return lesson();
    if(isInitiation(detail))return main(initiationInfo[detail].title,initiationInfo[detail].intro,'<p>'+returnLink()+'</p>'+initiation.render());
    if(isCommitment(detail))return main(commitmentInfo[detail].title,commitmentInfo[detail].intro,'<p>'+returnLink()+'</p>'+commitment.render());
    if(isGrowth(detail))return main(growthInfo[detail].title,growthInfo[detail].intro,'<p>'+returnLink()+'</p>'+growth.render());
    if(detail===placeLessonId)return main(placeInfo[detail].title,placeInfo[detail].intro,'<p>'+returnLink()+'</p>'+places.render());
    if(detail===journeyId)return main('Life Journeys','Follow one resident’s daily life and keep a journal of what happens.','<p>'+link('#town','Return to Living Town')+' · '+returnLink()+'</p>'+journeys.render(),'Living Town');
    throw Error('Unknown practice example');
  }
  function importRecord(source:string){if(detail!==journeyId)throw Error('Open Life Journeys first');journeys.importRecord(source);}
  return {open,select,command,importRecord,render};
}

export function createAtlas() {
  const practice = createPractice();
  let detail = '';
  let filter: AtlasFilter = {query: '', namespace: 'all', topic: '', availability: 'all'};
  let listPage = 0;
  const isPractice = () => detail === 'c01' || isInitiation(detail) || isCommitment(detail) ||
    isGrowth(detail) || detail === placeLessonId || detail === journeyId;
  function open(next?: string) {
    detail = next ?? '';
    if (isPractice()) practice.open(detail);
  }
  function query(value: string) {
    filter = {...filter, query: value.slice(0,160)};
    listPage = 0;
  }
  function select(key: string, value: string) {
    if (isPractice()) { practice.select(key, value); return; }
    if (detail) return;
    if (key === 'namespace' && (value === 'all' || value === 'PHE' || value === 'RQ')) filter = {...filter, namespace:value};
    else if (key === 'topic' && (value === '' || topics.includes(value))) filter = {...filter, topic:value};
    else if (key === 'availability' && (value === 'all' || value === 'lesson' || value === 'research')) filter = {...filter, availability:value};
    else return;
    listPage = 0;
  }
  function command(value: string) {
    if (isPractice()) { practice.command(value); return; }
    if (detail) return;
    if (value === 'next' && (listPage+1)*PAGE_SIZE < searchAtlas(filter).length) listPage++;
    if (value === 'prev') listPage = Math.max(0, listPage-1);
    if (value === 'clear') { filter = {query:'', namespace:'all',topic:'',availability:'all'}; listPage = 0; }
  }
  function browse() {
    const found = searchAtlas(filter);
    const pages = Math.max(1,Math.ceil(found.length/PAGE_SIZE));
    const start = listPage*PAGE_SIZE;
    return main('Relationship Atlas', 'Choose a phenomenon or research question, or play a bounded relationship scenario. Exact source results and fictional gameplay are distinguished.',
      '<section class="panel atlas-detail"><h2>Playable relationship questions</h2><div class="lt2-story-list">' +
      '<a data-route href="#atlas/c01"><strong>Hidden mutuality</strong><span>Exact finite C01 lesson</span></a>' +
      [...initiationIds,...commitmentIds,...growthIds,placeLessonId].map(id=>'<a data-route href="#atlas/'+id+'"><strong>'+esc(storyInfo[id].title)+'</strong><span>'+esc(storyInfo[id].intro)+'</span></a>').join('') +
      '</div></section><section class="panel atlas-detail lt6-entry"><h2>Optional resident role</h2><p>Play one adult’s dated journey; the other residents keep their own policies.</p><a class="atlas-launch" data-route href="#atlas/life-journeys">Open Life Journeys</a></section><section class="panel atlas-filters" aria-label="Filter relationship questions"><label class="atlas-search" for="atlas-query">Search relationship questions' +
      '<input id="atlas-query" type="search" maxlength="160" data-atlas-input="query" data-focus="atlas-query" placeholder="Try attraction, commitment or heartbreak" value="' + esc(filter.query) + '"></label>' +
      choose('namespace','Registry',option('all','All entries',filter.namespace)+option('PHE','Phenomena',filter.namespace)+option('RQ','Research questions',filter.namespace),filter.namespace) +
      choose('topic','Topic',option('','All topics',filter.topic)+topics.map(t=>option(t,t,filter.topic)).join(''),filter.topic) +
      choose('availability','Availability',option('all','All statuses',filter.availability)+option('lesson','Has playable lesson',filter.availability)+option('research','Research only',filter.availability),filter.availability) +
      button('clear','Clear filters') + '</section><p class="atlas-count" role="status" data-atlas-count>' + found.length +
      ' matching entries · ' + catalog.length + ' catalog entries</p>' +
      '<p class="atlas-note">Source coverage and Living Town qualification are different. Search uses words, aliases and IDs, not a diagnosis or a generated scientific answer.</p>' +
      (found.length ? '<ul class="atlas-list">' + found.slice(start,start+PAGE_SIZE).map(entry =>
        '<li class="panel"><a class="atlas-entry" data-route href="#atlas/' + esc(entry.id) + '"><span class="atlas-meta">' + esc(entry.id) +
        ' · ' + esc(entry.topics.join(' / ')) + '</span><strong>' + esc(entry.title) + '</strong><span>' +
        esc(availability(entry.id)) + '</span></a></li>').join('') + '</ul>' :
        '<section class="panel"><h2>No matching entries</h2><p>Try a shorter term or a registry ID. An unmatched question is not evidence that a phenomenon is impossible.</p></section>') +
      '<nav class="atlas-actions" aria-label="Catalog pages">' + button('prev','Previous page',undefined,listPage===0) +
      '<span>Page ' + (listPage+1) + ' of ' + pages + '</span>' + button('next','Next page',undefined,listPage+1>=pages) +
      '</nav>');
  }

  function entryPage(entry: AtlasEntry) {
    const mapped=lessonFor(entry.id);
    const description = entry.summary || 'No operational definition or result text is populated in this source snapshot.';
    return main(entry.title, entry.id + ' · ' + entry.topics.join(' / '),
      '<p>' + link('#atlas','Back to Relationship Atlas') + '</p><article class="panel atlas-detail">' +
      '<h2>Source record</h2><p>' + esc(description) + '</p>' +
      (entry.aliases.length ? '<p><strong>Aliases:</strong> ' + esc(entry.aliases.join(', ')) + '</p>' : '') +
      '<p><strong>Source status:</strong> ' + esc(entry.status || 'Not asserted') + '</p>' +
      (entry.flags ? '<p><strong>Source mathematical/computational/interactive flags:</strong> ' + esc(entry.flags) +
      '. Y = asserted in source; dash = not asserted.</p>' : '') +
      '<h3>Scope or assumptions</h3><p>' + esc(entry.scope || 'No scope text supplied; inspect the source before making claims.') +
      '</p><p><a href="' + sourceLinks[entry.source] + '">Inspect pinned source registry</a></p></article>' +
      '<section class="panel atlas-detail"><h2>Living Town availability</h2><p>' + esc(availability(entry.id)) +
      '</p>' + (mapped==='c01' ? '<p>One restricted three-world epistemic lesson, not a prediction of human attraction. Both mapped records lead to the same C01 model.</p><p><a class="atlas-launch" data-route href="#atlas/c01">Open C01 · Hidden mutuality</a></p>' :
      mapped ? '<p>Related bounded fictional experiment, not full qualification of this source entry or an empirical prediction.</p><p><a class="atlas-launch" data-route href="#atlas/'+mapped+'">Open '+esc(storyInfo[mapped].title)+'</a></p>' :
      '<p>No qualified executable scenario is provided for this entry. A related source result is not automatic runtime correspondence.</p>') + '</section>');
  }

  function render() {
    if (!detail) return browse();
    if (isPractice()) return practice.render();
    const entry = entryFor(detail);
    return entry ? entryPage(entry) : main('Question not found','This identifier is not in the pinned catalog.',
      '<section class="panel"><p>No scenario is launched for an unknown identifier.</p><p>' + link('#atlas','Back to Relationship Atlas') + '</p></section>');
  }
  function importRecord(source: string) {
    if (detail !== journeyId) throw Error('Open Life Journeys first');
    practice.importRecord(source);
  }
  return {open,query,select,command,importRecord,render};
}
