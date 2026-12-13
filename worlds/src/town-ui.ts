import {advanceTown, changeTownSchedule, createTown, defaults, MODEL, DAYS, direction, intervene, replayTown, EMOTIONAL_MODEL, SOCIAL_LIFE_MODEL, AUTONOMY_MODEL, AGREEMENT_MODEL, FAMILY_MODEL, GENERATIONS_MODEL,
  townFeed, townRecord, townLimit, traits, venues} from './town.ts';
import type {Agent, experiment, Policy, Town, Trait} from './town.ts';
import {CURATED_MODEL, CONNECTED_MODEL, CALENDAR_MODEL, isAuthoredModel, profileFor, CAST_ART_VERSION} from './town-cast.ts';
import {escape} from './shared/markup.ts';
import {policyLabel, townLayout} from './features/town/layout.ts';
import {renderTownActors} from './features/town/actors.ts';
import {branchCards, compareTownBranches, comparisonMarkup} from './features/town/branches.ts';
import type {BranchComparison} from './features/town/branches.ts';
import {districtLabels,districts,place,publicLocation,seatFor,travelView,ownGroupAttendance} from './town-geography.ts';
import {townObserverScene} from './town-scene-registry.ts';
import TownWorker from './town-worker.ts?worker&inline';
import {calendarClock,daylightAt} from './town-lighting.ts';
import {environmentalLight} from './town-environment-light.ts';
import {calendarAt,calendarTick,dateKey,parseDateKey} from './town-calendar.ts';
import HistoryWorker from './town-history-worker.ts?worker&inline';
import type {HistoryReply} from './town-history-worker.ts';
import {advanceChronicle,appendChronicle,captureIn,loadChronicle,inspectChronicle,forkChronicle,queryChronicle,recordChronicleChange} from './town-chronicle.ts';
import {occurrences} from './town-schedule.ts';
import {courseTrace} from './town-life-trace.ts';
import type {ArchiveQuery,Chronicle} from './town-chronicle.ts';
import './town.css';
import './town-art.css';
import './town-screens.css';
import {affectDimensions} from './town-affect.ts';
import {publicCue,cueLabels,relationshipEpisodes,ownState,ownAffect,ownSocialLife} from './town-lifecycle.ts';
import {actorArt, applyTownArt, portraitUrl, castArtVersionInstalled, latestInstalledCastArtVersion} from './town-art.ts';
import {riversideTask} from './riverside-staging.ts';
import {displayedActivity, isMapStyle, mapStyleLabels} from './town-presentation.ts';
import type {MapStyle} from './town-presentation.ts';
import {applyLocalScene,clearLocalScene,hasLocalScene,hasBundledScene,loadLocalScene,localSceneTitle} from './town-scene-ui.ts';
import {publicConnections, publicRelationship, townDirectory, townEntries, townDate} from './town-screens.ts';
import type {TownSection} from './app-routing.ts';

const openTown = (config?: Town['config'], model?: Town['model']) =>
  advanceTown(advanceTown(createTown(config, model)));
let world = openTown();
let chronicle:Chronicle|undefined;
let alternateChronicle:Chronicle|undefined;
let historicalPresent:Town|undefined;
let originalBranch:'active'|'alternate'|undefined;
let relationshipScope:'observer'|'resident'='observer';
let archiveKind='', archivePlace='', journalKind='';
let archiveBefore:string|undefined, archiveNext:string|undefined;
let archiveBack:(string|undefined)[]=[];
function resetArchivePage(){archiveBefore=archiveNext=undefined;archiveBack=[];}
function archiveMarkup(query:ArchiveQuery,empty:string){
  if(!chronicle)return '';
  const rows=queryChronicle(chronicle,{...query,before:archiveBefore,limit:41});
  const page=rows.slice(0,40);
  archiveNext=rows.length>40?page.at(-1)?.id:undefined;
  return townEntries(page.map(row=>row.event),empty,true)+`<div class="town-archive-nav"><button type="button" data-town="newer-archive" ${archiveBack.length?'':'disabled'}>Newer records</button><button type="button" data-town="older-archive" ${archiveNext?'':'disabled'}>Older records</button></div>`;
}
const advanceActive=()=>chronicle?advanceChronicle(world,chronicle):advanceTown(world);
function resetChronicle(){
  chronicle=world.model===CALENDAR_MODEL?loadChronicle(townRecord(world)).history:undefined;
  alternateChronicle=undefined;historicalPresent=undefined;originalBranch=undefined;relationshipScope='observer';archiveKind=archivePlace=journalKind='';resetArchivePage();
}
let alternate: Town | undefined;
let forkTick: number | undefined;
let branchResult: BranchComparison | undefined;
let selected: number | undefined = 0;
let research = false;
let following = false;
let residentView = false;
let section: TownSection = 'town';
let journal = false;
let counterpart: number | undefined;
let guide: 'pick' | 'step' | 'watch' | 'done' = 'pick';
let playing = true;
let speed = 1;
let mapStyle: MapStyle = 'riverside';
let lastDistrict: Exclude<MapStyle, 'diagram'> = 'riverside';
let mapZoom = false;
let locatePending = false;
let interval: number | undefined;
let experimentWorker: Worker | undefined;
let historyWorker: Worker | undefined;
let historyOperation:'run'|'load'|'compare'|undefined;
const number = new Intl.NumberFormat('en', {maximumFractionDigits: 1});
const palette = ['#eab683', '#f1ce74', '#9fcbb9', '#a4bce0', '#d7aad1', '#e3a492', '#c8c88e', '#8fc5ca'];
const by = <T extends HTMLElement = HTMLElement>(target: HTMLElement, selector: string) => target.querySelector<T>(selector)!;
const format = (n: number) => number.format(n);
export const townPage = () => townLayout(mapStyle);

function residents(root: HTMLElement) {
  by(root, '.town-cast').innerHTML = world.people.map((p, i) => {
    const art = actorArt(p.id,world.model,world.config.castArtVersion);
    const sprite = art.atlas&&art.activities ? `<span class="town-riverside-sprite" data-cast-design="${art.design}"
      style="--atlas:url('${art.atlas}');--activities:url('${art.activities}')" aria-hidden="true"></span>` : '';
    return `<button type="button" class="town-person" data-town-agent="${p.id}" data-cast-design="${art.design}" data-art-pending="${!art.atlas}" aria-pressed="false" aria-label="${escape(p.name)}"
      style="--skin:${palette[i % palette.length]};--tilt:${(i % 5 - 2) * 3}deg"><span class="town-face" aria-hidden="true"><i></i><b></b></span><img class="town-art-face" src="${portraitUrl(p.id,world.model,world.config.castArtVersion)}" alt="" aria-hidden="true">${sprite}<span class="town-event-cue" aria-hidden="true" hidden></span><span class="town-person-name">${escape(p.name)}</span></button>`;
  }).join('');
  by(root, '[data-town-resident]').innerHTML = '<option value="">Select a resident</option>' +
    world.people.map(p => '<option value="' + p.id + '">' + escape(p.name) + '</option>').join('');
  by(root, '[data-town-directory]').innerHTML = townDirectory(world);
  by(root, '[data-town-relation-resident]').innerHTML = by(root, '[data-town-resident]').innerHTML;
  by(root, '[data-town-research-resident]').innerHTML = by(root, '[data-town-resident]').innerHTML;
}

function placeResidents(root: HTMLElement, animate = false, previous?: Town) {
  if (section !== 'town') return;
  locatePending = renderTownActors(root, world, {mapStyle, mapZoom, selected, following, playing, speed, locatePending}, animate, previous);
}

function inspector(root: HTMLElement) {
  const panel = by(root, '.town-inspector');
  panel.hidden = selected === undefined;
  const details = by(root, '[data-town-inspect]');
  if (selected === undefined) {
    details.replaceChildren();
    by(root, '[data-town-name]').textContent = '';
    by(root, '[data-town-inspector-role]').textContent = '';
    by(root, '[data-town-follow-context]').textContent = '';
    by(root, '.town-inspector-portrait').removeAttribute('src');
    return;
  }
  const p = world.people[selected];
  const ties = Object.values(world.ties).filter(t => t.a === p.id || t.b === p.id);
  const friends = ties.filter(t => t.friendship >= 2).map(t => world.people[t.a === p.id ? t.b : t.a].name);
  const history = ties.flatMap(t => {
    const ended = t.episodes?.history.filter(episode => episode.endedAt !== undefined).length ??
      Number(t.phase === 'ended');
    const name = world.people[t.a === p.id ? t.b : t.a].name;
    return ended ? [ended === 1 ? name : name + ' (' + ended + ' past episodes)'] : [];
  });
  const follow = by(root, '[data-town=follow]');
  follow.hidden = residentView;
  follow.setAttribute('aria-pressed', String(following));
  follow.textContent = following ? 'Stop following' : 'Follow resident';
  const perspective = by(root, '[data-town=perspective]');
  perspective.setAttribute('aria-pressed', String(residentView));
  perspective.textContent = residentView ? 'Back to town view' : 'View as resident';
  by(root, '[data-town-name]').textContent = p.name + ', ' + p.age;
  const portrait = by<HTMLImageElement>(root, '.town-inspector-portrait');
  portrait.hidden = mapStyle === 'diagram';
  if (!portrait.hidden && portrait.getAttribute('src') !== portraitUrl(p.id,world.model,world.config.castArtVersion)) portrait.src = portraitUrl(p.id,world.model,world.config.castArtVersion);
  const known = Object.keys(p.observations).length;
  const state=ownState(world,p.id,residentView?'resident':research?'researcher':'observer',selected);
  const affect=ownAffect(world,p.id,residentView?'resident':research?'researcher':'observer',selected);
  const affectCard=affect?'<section class="town-own-state town-affect"><h3>Emotional Lives · synthetic</h3><p>Independent feelings can coexist. These are not clinical scores or consent.</p><dl>'+
    affectDimensions.map(key=>'<div><dt>'+key+'</dt><dd><meter min="0" max="10" value="'+affect.values[key]+'" aria-label="'+key+'">'+format(affect.values[key])+'</meter> '+format(affect.values[key])+'/10</dd></div>').join('')+
    '</dl><p>Support received: '+affect.supportReceived+' · Given: '+affect.supportGiven+'</p>'+
    (affect.lastSupport?'<p>Last support: '+(affect.lastSupport.role==='given'?'Given to ':'Received from ')+escape(world.people[affect.lastSupport.other].name)+' · Day '+(1+Math.floor((affect.lastSupport.tick-1)/4))+'</p>':'')+'</section>':'';
  const stateCard=state&&mapStyle!=='diagram'?'<section class="town-own-state"><h3>Current inner state</h3><p>Simulated mood: '+escape(state.mood)+'</p>'+
    '<p>'+ (state.recovery?'Recovery counter: '+state.recovery+' nightly steps remaining. This is a synthetic cooldown, not a measure of grief.':'No active recovery cooldown.')+'</p></section>':'';
  const date=(tick:number|undefined)=>tick===undefined?'Date unavailable':'Day '+(1+Math.floor((tick-1)/4))+' · '+DAYS[(tick-1)%4];
  const socialLife=ownSocialLife(world,p.id,residentView?'resident':research?'researcher':'observer',selected);
  const socialCard=socialLife?'<section class="town-own-state town-social-life"><h3>Social Lives · synthetic</h3><p>'+
    (socialLife.desiredContact?'Wanted social contact':'Did not seek contact this slot')+' · '+socialLife.contacts+' modeled interactions</p>'+
    (socialLife.chosenSolitude?'<p>Chose quiet personal time.</p>':'')+
    '<p>Unmet contact proxy: '+format(socialLife.contactGap)+'/10 · Chosen quiet slots: '+socialLife.solitudeSlots+'</p><p>Contact gap is not a loneliness diagnosis.</p><h4>Memories of separation</h4>'+
    (socialLife.losses.length?'<ul>'+socialLife.losses.slice(-8).reverse().map(m=>'<li><strong>'+escape(world.people[m.other].name)+'</strong> · episode '+m.episode+
      '<br>Closed '+date(m.closedAt)+' · longing '+format(m.longing)+' · relief '+format(m.relief)+
      (m.lastEncounter!==undefined?'<br>Last later encounter '+date(m.lastEncounter):'')+
      (m.renewedAt!==undefined?'<br>Later renewed '+date(m.renewedAt):'')+'</li>').join('')+'</ul>':'<p>No separation memories yet.</p>')+
    '<p>Memories do not imply permission or a desire to act.</p></section>':'';
  const cycles=mapStyle==='diagram'?'':relationshipEpisodes(world,p.id).map(t=>
    '<article class="town-cycle"><h4>'+escape(world.people[t.other].name)+'</h4>'+
    '<p>'+ (t.complete?t.episodes.length+' relationship episode'+(t.episodes.length===1?'':'s'):'Legacy record · incomplete history')+'</p>'+
    '<ol>'+t.episodes.map((episode,i)=>'<li><strong>'+ (i===0?'Relationship began':'Renewal '+i)+'</strong><span>'+date(episode.formedAt)+'</span>'+
    (episode.endedAt===undefined?'<span>Ongoing</span>':'<strong>Separation</strong><span>'+date(episode.endedAt)+'</span>')+'</li>').join('')+'</ol></article>').join('');
  const cycleCard=cycles?'<section class="town-cycle-panel"><h3>Relationship History</h3>'+cycles+'<p class="town-cycle-note">A new episode requires fresh mutual agreement. A past relationship is not permission to reconnect.</p></section>':'';
  const researchDetails = research ? `<p class="town-private">Synthetic private state</p>
    <p>${escape(p.rationale)} · ${policyLabel[p.policy]}</p>
    <p>Energy ${p.energy}/10 · Resources ${p.money} · Development motive ${format(p.growth * 10)}/10</p>
    <p>${traits.map(t => t + ' ' + format(p.quality[t])).join(' · ')}</p>
    <p>Directed interests: ${ties.map(t => [world.people[t.a === p.id ? t.b : t.a].name, direction(t, p.id).interest] as const)
    .filter(([, value]) => value > 0).map(([name, value]) => escape(name) + ' (' + value + ')').join(', ') || 'None'}</p>
    <p>Stale impressions: ${Object.entries(p.observations).filter(([id, impression]) => traits.some(t => impression.quality[t] !== world.people[Number(id)].quality[t])).length}</p>` : '';
  const memory = residentView ? Object.entries(p.observations).sort((a, b) => b[1].seen - a[1].seen).slice(0, 8) : [];
  const residentDetails = residentView ? `<p>${escape(p.rationale)}</p>
    <p>Energy ${p.energy}/10 · Resources ${p.money}</p>
    <h3>Last seen impressions</h3>
    ${memory.length ? '<ul class="town-impressions">' + memory.map(([id, impression]) =>
      '<li><strong>' + escape(world.people[Number(id)].name) + '</strong> · Day ' +
      (1 + Math.floor((impression.seen - 1) / 4)) + ' · ' + DAYS[(impression.seen - 1) % 4] + '<br>' +
      traits.map(t => t + ' ' + format(impression.quality[t])).join(' · ') + '</li>').join('') + '</ul>' :
      '<p>No encounters recorded yet.</p>'}` : '';
  const groupRows=world.geography?ownGroupAttendance(world.geography,p.id,residentView||research):[];
  const groupCard=groupRows.length?'<section class="town-group-card" aria-label="My group attendance"><h3>My groups</h3><p>Recorded participation in this simulation.</p><ul>'+groupRows.map(row=>'<li><strong>'+escape(row.site)+'</strong> · '+escape(row.kind)+'<br>'+row.attended+' attended'+(row.scheduled===undefined?'':' of '+row.scheduled+' scheduled sessions')+(row.lastAttended===undefined?'':' · Last: '+date(row.lastAttended))+'</li>').join('')+'</ul></section>':'';
  const profile=profileFor(world.model,p.id);
  const mapInspector=!!world.geography&&section==='town'&&mapStyle!=='diagram';
  const roleLabel=by(root,'[data-town-inspector-role]');
  const showRole=mapInspector||(residentView&&journal);
  roleLabel.hidden=!profile||!showRole;
  const roleText=profile&&showRole?profile.occupation+' · '+profile.pronouns:'';
  if(roleLabel.textContent!==roleText)roleLabel.textContent=roleText;
  const art = actorArt(p.id, world.model, world.config.castArtVersion);
  const task = world.geography ? seatFor(world.geography,p.id)?.task : mapStyle === 'riverside' ? riversideTask(p) : undefined;
  const trip=world.geography?travelView(world.geography,p.id,residentView||research):undefined;
  const travelCard=trip?'<section class="town-travel-card" aria-label="Travel progress"><h3>In transit</h3><progress aria-label="Travel progress" max="'+trip.total+'" value="'+(trip.total-trip.remaining)+'"></progress><p>'+trip.remaining+' of '+trip.total+' synthetic travel units remaining · '+trip.slotsRemaining+' simulation slot'+(trip.slotsRemaining===1?'':'s')+'</p>'+(trip.destination?'<p>Destination: '+escape(trip.destination)+'</p>':'')+'<p>'+ (trip.mode==='off-map'?'Off-map circulation':trip.mode==='stair-shortcut'?'Stair shortcut':'Mixed circulation')+' · '+(trip.stepFree?'Step-free in model':'Includes stairs')+'</p><small>Abstract itinerary, not a mapped walking route.</small></section>':'';
  const location=world.geography?townObserverScene(world.geography,p.id):undefined;
  const followContext=by(root,'[data-town-follow-context]');
  const context=following&&location&&location.kind!=='scene'?{
    travel:'Following · In transit. The map will resume at a public arrival.',
    private:'Following · Private context. The map will resume at a public arrival.',
    online:'Following · Online App. The map will resume at a public arrival.',
    'off-map':'Following · Off map. The map will resume at a public arrival.',
    unavailable:'Following · Location unavailable.',
  }[location.kind]:'';
  followContext.hidden=!context;
  if(followContext.textContent!==context)followContext.textContent=context;
  const taskAtlas = task ? art.activities : art.atlas;
  const taskArt = taskAtlas && (task || (profile && mapStyle !== 'diagram'))
    ? `<span class="town-activity-art" data-task="${task ?? 'idle'}" aria-hidden="true"
      style="--activity-atlas:url('${taskAtlas}')"></span>` : '';
  const activity = `<div class="town-current-activity"><h3 ${mapStyle === 'diagram' ? 'hidden' : ''}>Current Activity</h3>
    <div class="town-activity-body">${taskArt}<p><strong>${escape(displayedActivity(p,residentView||research))}</strong> · ${escape(world.geography?publicLocation(world.geography,p.id,residentView||research):venues[p.venue])}${world.geography&&['Studying','Working'].includes(p.activity)?'<small class="town-seat-status">'+(seatFor(world.geography,p.id)?' · Seat reserved':p.id===6?' · Personal mobility seating':' · Standing task')+'</small>':''}</p></div></div>`;
  if (residentView && journal) {
    details.innerHTML = activity;
    return;
  }
  details.innerHTML = `${activity}
    ${travelCard}
    ${profile?(mapInspector?'':
      `<section class="town-authored-profile"><h3>Resident profile</h3><p>${escape(profile.occupation)} · ${escape(profile.pronouns)}</p><p>${escape(profile.education)}</p><p>Authored aspiration: ${escape(profile.goal)}</p>${art.atlas?'':'<p>Illustration pending · identity token</p>'}</section>`):''}
    <p>${p.partner === null ? 'Living independently' : 'Together with ' + escape(world.people[p.partner].name)}</p>
    <p>${research || residentView ? known + ' acquaintances · ' : ''}Friends: ${friends.map(escape).join(', ') || 'None yet'}</p>
    ${history.length ? '<p>Past relationships: ' + history.map(escape).join(', ') + '</p>' : ''}${researchDetails}${residentDetails}${groupCard}${stateCard}${affectCard}${socialCard}${mapInspector?'':cycleCard}`;
}

function observedFeed(root: HTMLElement) {
  const view = residentView ? 'resident' : research ? 'researcher' : 'observer';
  const relevant = townFeed(world, view, residentView || following ? selected : undefined);
  const feed = by(root, '.town-feed');
  feed.hidden = (residentView && journal) || (section === 'town' && !!world.geography && mapStyle !== 'diagram');
  by(root, '[data-town-feed-heading]').textContent = residentView ? 'Known events' : 'Around town';
  by(root, '[data-town-feed]').innerHTML = feed.hidden ? '' : relevant.slice(-5).reverse().map(e =>
    `<li><span>${world.model===CALENDAR_MODEL?calendarClock(e.tick):'Day '+(1+Math.floor((e.tick-1)/4))}</span>${e.private && research ? '<small>Private</small> ' : ''}${escape(e.text)}</li>`).join('') ||
    '<li>No events for this view yet.</li>';
  // The town-wide visual timeline is deliberately public even in researcher mode.
  // The resident view clears it rather than leaving private or stale content in the DOM.
  const timeline = by(root, '.town-art-timeline');
  timeline.hidden = mapStyle === 'diagram' || residentView;
  const timelineScope=by(root,'[data-town-timeline-scope]');
  const scopeText=following&&selected!==undefined?'Public events for '+world.people[selected].name:'Town-wide public events';
  if(timelineScope.textContent!==scopeText)timelineScope.textContent=scopeText;
  by(root, '[data-town-art-timeline]').innerHTML = timeline.hidden ? '' :
    townFeed(world, 'observer', following ? selected : undefined).slice(-5).map(e =>
      `<li><span>${world.model===CALENDAR_MODEL?calendarClock(e.tick):'Day '+(1+Math.floor((e.tick-1)/4))+' · '+DAYS[(e.tick-1)%4]}</span><p>${escape(e.text)}</p></li>`).join('') ||
    '<li><p>No public events for this view yet.</p></li>';
  const discovery = [...relevant].reverse().find(e => ['updated', 'refusal', 'mutual', 'formation', 'separation', 'growth', 'conflict', 'repair'].includes(e.kind));
  const card = by(root, '[data-town-discovery]');
  card.hidden = section !== 'town' || residentView || !discovery;
  const explanations: Record<string, string> = {
    updated: 'A quality can change before anyone observes it. Compare actual traits with recorded impressions.',
    growth: 'Development changes actual qualities. Someone’s impression can stay the same until they meet again.',
    mutual: 'Both people can be interested without either knowing that the interest is mutual.',
    refusal: 'One person’s interest cannot supply the other person’s agreement.',
    formation: 'A meeting creates an opportunity. A relationship forms only when both choose it.',
    separation: 'Past investment does not make present participation mandatory.',
    conflict: 'A disagreement is an event, not a diagnosis of either person’s emotions.',
    repair: 'Making time to reconnect can help repair an existing relationship. It does not erase past conflict.',
  };
  const theory = discovery?.kind === 'formation' || discovery?.kind === 'separation' || discovery?.kind === 'refusal' ? 'CI06' : discovery?.kind === 'mutual' ? 'T03' : 'AW01';
  card.innerHTML = !card.hidden && discovery ? `<h2>What this shows</h2><p>${explanations[discovery.kind]}</p><a href="#theory/${theory}" data-route>Explore the formal models</a>` : '';
}

const distribution = (counts: number[]) => {
  const sum = counts.reduce((a, b) => a + b, 0);
  return sum ? counts[0] + ' below · ' + counts[1] + ' equal · ' + counts[2] + ' above (n=' + sum + ')' : 'No observations';
};

function residentMetrics(world: Town, p: Agent) {
  const venue = p.venue;
  const observed = p.exposure[venue];
  const ties = Object.values(world.ties).filter(t => t.a === p.id || t.b === p.id);
  const reciprocal = ties.filter(t => t.fromA.interest >= 2 && t.fromB.interest >= 2).length;
  const degree = ties.filter(t => t.friendship >= 2).length;
  const comparable = world.people.filter(q => q.exposure[venue] > 0 || q.id === p.id);
  const percentile = 100 * comparable.filter(q => q.attention[venue] < p.attention[venue]).length / comparable.length;
  return `<p>${venues[venue]} · incoming attempts ${p.attention[venue]} · eligible encounters ${observed}.
    ${observed ? format(100 * p.attention[venue] / observed) + ' attempts per 100 encounters.' : ''}
    Strictly ahead of ${format(percentile)}% of ${comparable.length} exposed residents for incoming attempts at this venue.
    ${reciprocal} reciprocal interests · friendship degree ${degree}.</p>`;
}

function metrics(root: HTMLElement) {
  const panel = by(root, '[data-town-metrics]');
  if (!research) { panel.textContent = 'Enable researcher view to compare synthetic pursuits and opportunities.'; return; }
  const course = section === 'research' && selected !== undefined && world.life ?
    courseTrace(world.life, selected) : undefined;
  const lifeTrace = course ? '<h4>Generations analyst trace</h4><p>Remembered proposal · ' +
    escape(course.proposed ?? 'none') + ' · Current shared action · ' + escape(course.result ?? 'unavailable') +
    ' · Independent editing and layout · ' + (course.independent ? 'available' : 'unrecorded') + '</p>' : '';
  panel.innerHTML = lifeTrace + (selected === undefined ? '' : residentMetrics(world, world.people[selected])) + '<p>Directed comparisons by trait. “Above” means the other resident has a higher trait value. The exposure column describes eligible matched encounters; formation counts both directions.</p>' +
    '<table><thead><tr><th>Trait</th><th>Exposure</th><th>Pursuit</th><th>Formation</th></tr></thead><tbody>' +
    traits.map(t => '<tr><th scope="row">' + t + '</th><td>' + distribution(world.exposure[t]) + '</td><td>' +
      distribution(world.pursuit[t]) + '</td><td>' + distribution(world.formation[t]) + '</td></tr>').join('') + '</tbody></table>';
}

function updateScheduleEditor(root:HTMLElement){
  const editor=by<HTMLDetailsElement>(root,'[data-town-appointment-editor]');
  const agenda=world.agenda;
  editor.hidden=!agenda||!research||section!=='research'||selected===undefined;
  const choice=by<HTMLSelectElement>(root,'[data-town-schedule-choice]');
  if(editor.hidden||!agenda||selected===undefined){
    choice.replaceChildren();editor.open=false;
    by(root,'[data-town-schedule-note]').textContent='';
    by(root,'[data-town-schedule-status]').textContent='';
    return;
  }
  const previous=choice.value;
  const limit=townLimit(world.model);
  const activePlan=agenda.active[selected]?.plan.id;
  const available=world.tick>=limit?[]:agenda.plans[selected].flatMap(plan=>{
    if(activePlan===plan.id)return [];
    const [next]=occurrences(plan,world.tick+1,Math.min(limit,Math.max(plan.start,world.tick+(plan.every??1))));
    return next?[next]:[];
  });
  choice.innerHTML=available.map(item=>`<option value="${escape(item.plan.id)}">${escape(item.plan.activity)} · ${calendarClock(item.start)}</option>`).join('');
  if(available.some(item=>item.plan.id===previous))choice.value=previous;
  const date=by<HTMLInputElement>(root,'[data-town-schedule-date]');
  date.min=dateKey(calendarAt(world.tick).date);
  date.max=dateKey(calendarAt(limit).date);
  if(!date.value||date.value<date.min)date.value=date.min;
  by(root,'[data-town-schedule-note]').textContent=available.length?
    'Changes apply to future occurrences. Rescheduling a recurring activity moves its next date and keeps its cadence.':
    'No editable activities for this resident.';
  for(const input of editor.querySelectorAll<HTMLInputElement|HTMLSelectElement|HTMLButtonElement>('input, select, button')){
    input.disabled=!!historicalPresent||!!historyWorker||!available.length;
  }
}

const hints = {
  pick: ['Meet someone', 'Pick any face. You can watch the town through one resident’s day.', 'Find a resident'],
  step: ['See what changes', 'Advance one moment to see where they go. A new meeting gives them new information.', 'Advance one moment'],
  watch: ['Watch it unfold', 'Meetings create opportunities. Both people still decide for themselves what happens next.', 'Keep watching'],
  done: ['Try an experiment', 'Give your resident a new opportunity, then compare what follows in two versions of the same town.', 'Open research desk'],
};

function updateScreen(root: HTMLElement) {
  archiveNext=undefined;
  for (const screen of root.querySelectorAll<HTMLElement>('[data-town-screen]')) {
    screen.hidden = screen.dataset.townScreen !== section;
  }
  for (const link of root.querySelectorAll<HTMLElement>('[data-town-nav]')) {
    if (link.dataset.townNav === section) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  const placePanel = (selector: string, anchor: string) => {
    const panel = by(root, selector), slot = by(root, anchor);
    if (slot.nextElementSibling !== panel) slot.after(panel);
  };
  const inspectorSlot = section === 'research' ? 'research' : section === 'residents' ? 'residents' : 'town';
  placePanel('.town-inspector', `[data-town-inspector-slot="${inspectorSlot}"]`);
  placePanel('.town-feed', `[data-town-feed-slot="${residentView ? 'residents' : 'town'}"]`);
  by(root, '.town-perspective-nav').hidden = !residentView;
  by(root, '.town-journal').hidden = !residentView || !journal;
  by(root, '[data-town-directory]').hidden = residentView;
  by(root, '[data-town-no-resident]').hidden = selected !== undefined;
  by(root, '[data-town=overview]').setAttribute('aria-pressed', String(!journal));
  by(root, '[data-town=journal]').setAttribute('aria-pressed', String(journal));
  if (section === 'residents') {
    for (const button of root.querySelectorAll<HTMLElement>('[data-town-pick]')) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.townPick) === selected));
    }
  }
  by(root,'[data-town-journal-filter-control]').hidden=!chronicle;
  by<HTMLSelectElement>(root,'[data-town-journal-filter]').value=journalKind;
  const journalOwner=residentView&&journal&&selected!==undefined?world.people[selected]:undefined;
  by(root,'[data-town-journal-context]').hidden=!journalOwner;
  const ownerLabel=journalOwner?journalOwner.name+'’s known events':'';
  const cutoffLabel=journalOwner?'Through '+(chronicle?calendarClock(world.tick):townDate(world.tick)):'';
  const ownerNode=by(root,'[data-town-journal-owner]'),cutoffNode=by(root,'[data-town-journal-cutoff]');
  if(ownerNode.textContent!==ownerLabel)ownerNode.textContent=ownerLabel;
  if(cutoffNode.textContent!==cutoffLabel)cutoffNode.textContent=cutoffLabel;
  by(root, '[data-town-journal]').innerHTML = residentView && journal && selected !== undefined
    ? chronicle?archiveMarkup({view:'resident',resident:selected,until:world.tick,kind:journalKind||undefined},'No matching known events have been recorded yet.'):townEntries([...townFeed(world, 'resident', selected)].reverse(),'No known events have been recorded yet.') : '';
  if (section === 'events') {
    by(root,'[data-town-event-filter-control]').hidden=!chronicle;
    by<HTMLSelectElement>(root,'[data-town-event-filter]').value=archiveKind;
    by(root,'[data-town-place-filter-control]').hidden=!chronicle;
    by<HTMLSelectElement>(root,'[data-town-place-filter]').value=archivePlace;
    by(root, '[data-town-event-log]').innerHTML =
      chronicle?archiveMarkup({view:'observer',until:world.tick,kind:archiveKind||undefined,placeId:archivePlace||undefined},'No matching public events have been recorded yet.'):townEntries([...townFeed(world, 'observer')].reverse(),'No public events have been recorded yet.');
  }
  if (section === 'relationships') {
    by<HTMLSelectElement>(root, '[data-town-relation-resident]').value = selected === undefined ? '' : String(selected);
    by(root,'[data-town-relationship-scope-control]').hidden=!chronicle;
    by<HTMLSelectElement>(root,'[data-town-relationship-scope]').value=relationshipScope;
    const choices = selected === undefined ? [] : publicConnections(world, selected,chronicle,relationshipScope);
    if (counterpart === undefined || !choices.includes(counterpart)){if(counterpart!==choices[0])resetArchivePage();counterpart = choices[0];}
    const picker = by<HTMLSelectElement>(root, '[data-town-counterpart]');
    const choicesMarkup = choices.map(id => `<option value="${id}">${escape(world.people[id].name)}</option>`).join('');
    if (picker.innerHTML !== choicesMarkup) picker.innerHTML = choicesMarkup;
    picker.disabled = choices.length === 0;
    if (counterpart !== undefined) picker.value = String(counterpart);
    by(root, '[data-town-relationship]').innerHTML = selected !== undefined && counterpart !== undefined
      ? publicRelationship(world,selected,counterpart,chronicle,relationshipScope,chronicle?archiveMarkup({view:relationshipScope,resident:relationshipScope==='resident'?selected:undefined,person:selected,counterpart,until:world.tick},'No authorized moments have been recorded for this pair.'):undefined) : '<p>Choose a resident with a recorded connection.</p>';
  } else {
    // Never leave a prior resident's directional records in a hidden screen.
    const pairPaper=by(root,'[data-town-relationship]');
    if(pairPaper.childNodes.length)pairPaper.replaceChildren();
    by(root,'[data-town-counterpart]').replaceChildren();
  }
}

/** Presentation-only time-tool disclosure. Never collapse while a return/fork/cancel action is required. */
function syncTimeTools(root:HTMLElement){
  const disclosure=by<HTMLDetailsElement>(root,'[data-town-time-disclosure]');
  const summary=by(root,'[data-town-time-summary]');
  const history=by<HTMLDetailsElement>(root,'[data-town-history-drawer]');
  const available=world.model===CALENDAR_MODEL||!!chronicle;
  const compact=window.matchMedia('(max-width:850px)').matches;
  const mode=compact?'compact':'wide';
  const locked=!!historicalPresent||historyOperation==='run';
  const changed=disclosure.dataset.townCompact!==mode;
  if(available&&(disclosure.hidden||changed)){
    // Preserve focus and user input during breakpoint changes.
    disclosure.open=!compact||disclosure.contains(document.activeElement);
  }
  disclosure.dataset.townCompact=mode;
  disclosure.hidden=!available;
  if(locked)disclosure.open=true;
  if(historicalPresent)history.open=true;
  if(locked)summary.setAttribute('aria-disabled','true');
  else summary.removeAttribute('aria-disabled');
  const historySummary=by(root,'[data-town-history-drawer]>summary');
  if(historicalPresent)historySummary.setAttribute('aria-disabled','true');
  else historySummary.removeAttribute('aria-disabled');
}

function refresh(root: HTMLElement, animate = false, previous?:Town) {
  root.classList.toggle('town-resident-view', residentView);
  root.classList.toggle('town-connected-layout',!!world.geography);
  root.dataset.activeTownScreen = section;
  const [lesson, hint, action] = hints[guide];
  by(root, '[data-town-lesson]').textContent = lesson;
  by(root, '[data-town-hint]').textContent = hint;
  by(root, '[data-town=guide]').textContent = action;
  const slot = Math.max(0, world.tick - 1);
  by(root, '[data-town-clock]').textContent = world.model===CALENDAR_MODEL?calendarClock(world.tick):'Day ' + (1 + Math.floor(slot / 4)) + ' · ' + DAYS[slot % 4];
  const playbackMode=historicalPresent?'history':historyWorker?'busy':playing?'live':'paused';
  root.dataset.townPlayback=playbackMode;
  const playbackStatus=by(root, '[data-town-running]');
  const playbackText=historicalPresent?'Inspecting history':historyOperation==='load'?'Loading replay':historyOperation==='compare'?'Comparing branches':historyWorker ? 'Advancing calendar' : playing ? 'Live simulation' : 'Paused';
  if(playbackStatus.textContent!==playbackText)playbackStatus.textContent=playbackText;
  const branchLabel=by(root,'[data-town-branch-label]');
  branchLabel.hidden=!originalBranch;
  const branchText=originalBranch==='alternate'?'Alternate trajectory':originalBranch==='active'?'Original trajectory':'';
  if(branchLabel.textContent!==branchText)branchLabel.textContent=branchText;
  by(root,'[data-town-history-notice]').hidden=!historicalPresent;
  const calendarForm=by(root,'[data-town-calendar-run]');
  calendarForm.hidden=world.model!==CALENDAR_MODEL||!!historicalPresent;
  const historyDrawer=by<HTMLDetailsElement>(root,'[data-town-history-drawer]');
  historyDrawer.hidden=!chronicle;
  syncTimeTools(root);
  const historyDate=by<HTMLInputElement>(root,'[data-town-history-date]');
  historyDate.min=dateKey(calendarAt(0).date);
  historyDate.max=dateKey(calendarAt(historicalPresent?.tick??world.tick).date);
  if(!historyDate.value||historyDate.value>historyDate.max)historyDate.value=historyDate.max;
  historyDate.disabled=!!historyWorker;
  by<HTMLButtonElement>(root,'[data-town-history-controls] button[type=submit]').disabled=!!historyWorker;
  by(root,'[data-town=return-present]').hidden=!historicalPresent;
  by(root,'[data-town=fork-history]').hidden=!historicalPresent;
  const swapHistory=by<HTMLButtonElement>(root,'[data-town=swap-history]');
  swapHistory.hidden=!chronicle||!alternateChronicle||!!historicalPresent;
  swapHistory.textContent=originalBranch==='alternate'?'Switch to original present':'Switch to alternate branch';
  for(const button of root.querySelectorAll<HTMLButtonElement>('[data-town=pause],[data-town=step],[data-town=restart],[data-town=guide],[data-town=fork],[data-town=swap],[data-town=compare]'))button.disabled=!!historicalPresent;
  const date=by<HTMLInputElement>(root,'[data-town-target-date]');
  if(world.model===CALENDAR_MODEL){
    const nextMorning=calendarAt(world.tick).dayIndex*4+5;
    date.min=dateKey(calendarAt(world.tick).date);
    date.max=dateKey(calendarAt(townLimit(world.model)).date);
    const phase=by<HTMLSelectElement>(root,'[data-town-target-phase]');
    if(!date.value||date.value<date.min||date.value>date.max){
      date.value=dateKey(calendarAt(Math.min(nextMorning,townLimit(world.model))).date);
      phase.value=String(nextMorning>townLimit(world.model)?3:0);
    }
    date.disabled=!!historyWorker||world.tick>=townLimit(world.model);
    phase.disabled=date.disabled;
    by<HTMLButtonElement>(root,'[data-town-calendar-advance]').disabled=date.disabled;
  }
  by(root,'[data-town=cancel-calendar]').hidden=historyOperation!=='run';
  by(root,'[data-town=cancel-import]').hidden=historyOperation!=='load';
  by(root,'[data-town=cancel-comparison]').hidden=historyOperation!=='compare';
  updateScheduleEditor(root);
  by(root,'[data-town-model]').textContent=world.model;
  by(root, '[data-town-population]').textContent = world.people.length + ' residents';
  const pending=isAuthoredModel(world.model)?world.people.filter(p=>!actorArt(p.id,world.model,world.config.castArtVersion).atlas).length:0;
  by(root,'[data-town-cast-label]').hidden=!!world.geography&&!pending;
  by(root,'[data-town-population]').hidden=!!world.geography;
  by(root,'[data-town-cast-label]').textContent = isAuthoredModel(world.model)
    ? pending ? 'Curated cast preview · ' + pending + ' illustrations pending' : 'Curated residents'
    : 'Legacy experiment · placeholder appearances';
  by(root, '[data-town=pause]').textContent = playing ? 'Pause' : 'Play';
  by<HTMLSelectElement>(root, '[data-town-speed]').value = String(speed);
  by<HTMLSelectElement>(root, '[data-town-resident]').value = selected === undefined ? '' : String(selected);
  by<HTMLSelectElement>(root, '[data-town-research-resident]').value = selected === undefined ? '' : String(selected);
  by<HTMLInputElement>(root, '[data-town-research]').checked = research;
  by(root, '[data-town=swap]').hidden = !alternate;
  by(root, '[data-town=compare]').hidden = !alternate;
  const forkPanel = by(root, '[data-town-fork]');
  const forkMarkup = section === 'research' ? branchCards(world, alternate, originalBranch, historicalPresent, forkTick) : '';
  if (forkPanel.innerHTML !== forkMarkup) forkPanel.innerHTML = forkMarkup;
  const pairPanel = by(root, '[data-town-pair]');
  const pairMarkup = section !== 'research' || historicalPresent || !alternate ? '' : branchResult
    ? comparisonMarkup(branchResult, originalBranch === 'active')
    : historyOperation === 'compare' ? '' : '<p>No comparison run for these trajectories yet.</p>';
  if (pairPanel.innerHTML !== pairMarkup) pairPanel.innerHTML = pairMarkup;
  if(world.geography&&following&&selected!==undefined&&mapStyle!=='diagram'){
    const location=townObserverScene(world.geography,selected);
    if(location.kind==='scene')mapStyle=lastDistrict=location.scene.id;
  }
  applyTownArt(root, mapStyle, venues);
  by(root,'.town-scene-tools').hidden = mapStyle === 'diagram';
  const campus=mapStyle==='campus'&&!!world.geography;
  applyLocalScene(root,mapStyle==='riverside'||campus,campus?'campus':'riverside',!!world.geography);
  const bundled=campus?hasBundledScene('campus',true):mapStyle==='riverside'&&hasBundledScene('riverside',!!world.geography)&&!hasLocalScene();
  const map=by(root,'.town-map');
  const lightDistrict=campus?'campus':'riverside';
  const existingLight=map.querySelector<SVGElement>('.town-environment-light');
  if(world.model===CALENDAR_MODEL&&bundled){
    map.dataset.townLight=daylightAt(world.tick);
    if(existingLight?.dataset.lightDistrict!==lightDistrict){
      existingLight?.remove();
      map.insertAdjacentHTML('beforeend',environmentalLight(lightDistrict));
    }
  }else{delete map.dataset.townLight;existingLight?.remove();}
  by(root, '.town-map-viewport').classList.toggle('town-zoomed', bundled && mapZoom);
  const zoom = by<HTMLButtonElement>(root, '[data-town=zoom]');
  zoom.hidden = !bundled;
  zoom.setAttribute('aria-pressed', String(mapZoom));
  zoom.textContent = mapZoom ? 'Fit map' : 'Zoom map';
  const locate=by<HTMLButtonElement>(root,'[data-town=locate]');
  const locationStatus=by(root,'[data-town-locate-status]');
  const person=selected===undefined?undefined:world.people[selected];
  const location=world.geography&&person?townObserverScene(world.geography,person.id):undefined;
  const district=location?.kind==='scene'?location.scene.id:undefined;
  locate.hidden=!world.geography||mapStyle==='diagram';
  locate.disabled=!person||!district||person.venue>=5||!hasBundledScene(district,true)||(district==='riverside'&&hasLocalScene());
  const reason=!person?'Choose a resident first.':!district?(location?.kind==='travel'?'Resident is travelling.':'Resident is in an off-map context.'):district==='riverside'&&hasLocalScene()?'Clear local calibration to locate residents.':!hasBundledScene(district,true)?'District panorama unavailable.':'';
  const message=!locate.hidden&&locate.disabled?reason:'';
  locationStatus.hidden=!message;
  if(locationStatus.textContent!==message)locationStatus.textContent=message;
  if(locate.disabled)locatePending=false;
  if(mapStyle === 'riverside' && hasLocalScene()){
    by(root,'[data-town-map-name]').textContent=localSceneTitle()+' · local calibration';
    by(root,'[data-town-art-notice]').textContent='Local painted scene with resident portraits and the current replay.';
  }else if(bundled){
    by(root,'[data-town-art-notice]').textContent=isAuthoredModel(world.model)?'Riverside · curated cast preview. '+(world.people.length-pending)+' illustrated residents; '+pending+' pending illustrations.':'Riverside · legacy placeholder appearances repeat across residents.';
  }else by(root,'[data-town-art-notice]').textContent=mapStyle==='riverside'?'Illustrated preview · install the Riverside visual pack for the panoramic scene.':'Illustrated district preview · resident portraits and venue illustrations.';
  const summary=by(root,'[data-town-connected-summary]');summary.hidden=!world.geography;
  if(world.geography){
    const picker=by<HTMLSelectElement>(root,'[data-town-map-style-picker]');
    picker.options[0].textContent='Riverside';picker.options[1].textContent='Hill Campus';
    const resolved=world.people.map(p=>townObserverScene(world.geography!,p.id));
    const counts=districts.map(id=>districtLabels[id]+' '+resolved.filter(loc=>loc.kind==='scene'&&loc.scene.id===id).length);
    summary.textContent=counts.join(' · ')+' · Travelling '+resolved.filter(loc=>loc.kind==='travel').length;
    by(root,'[data-town-art-notice]').textContent=summary.textContent+' · District paths connect beyond the maps.';
  }else{const picker=by<HTMLSelectElement>(root,'[data-town-map-style-picker]');picker.options[0].textContent=mapStyleLabels.riverside;picker.options[1].textContent=mapStyleLabels.campus;}
  by<HTMLSelectElement>(root, '[data-town-map-style-picker]').value = lastDistrict;
  by(root, '[data-town-district-picker]').hidden = mapStyle === 'diagram';
  by(root, '[data-town=return-district]').hidden = mapStyle !== 'diagram';
  updateScreen(root);
  placeResidents(root, animate,previous);
  inspector(root);
  observedFeed(root);
  metrics(root);
}

export function showTownSection(app: HTMLElement, next: TownSection, focus: boolean) {
  const root = by(app, '.town');
  if (next !== 'residents') { residentView = false; journal = false; }
  if (next !== 'research') research = false;
  if(section!==next){resetArchivePage();relationshipScope='observer';}
  section = next;
  refresh(root);
  if (focus) {
    window.scrollTo(0, 0);
    by(root, next === 'town' ? 'h1' : `[data-town-screen="${next}"] [data-town-screen-title]`).focus({preventScroll: true});
  }
}

export function stopTown() {
  window.clearInterval(interval);
  interval = undefined;
}

export function leaveTown() {
  stopTown();
  stopExperiment();
  stopHistory();
  clearLocalScene();
  section = 'town';
  residentView = research = journal = false;
}

function stopExperiment() {
  experimentWorker?.terminate();
  experimentWorker = undefined;
}

function stopHistory(){
  historyWorker?.terminate();
  historyWorker=undefined;historyOperation=undefined;
}

export function mountTown(root: HTMLElement, navigate: (hash: string) => void) {
  stopTown();
  const target = by(root, '.town');
  let latestImport:File|undefined;
  const status = (message: string) => { by(target, '[data-town-status]').textContent = message; };
  const calendarStatus=(message:string)=>{by(target,'[data-town-calendar-status]').textContent=message;};
  const cancelHistory=()=>{
    if(!historyWorker)return;
    const operation=historyOperation;
    stopHistory();
    if(operation==='load')status('Import cancelled. World unchanged.');
    else if(operation==='compare')status('Comparison cancelled.');
    else calendarStatus('Advance cancelled. World unchanged.');
  };
  const run = () => {
    stopTown();
    if (playing&&!historicalPresent) interval = window.setInterval(() => {
      const previous=world;
      if (world.tick >= townLimit(world.model)) { playing = false; stopTown(); status('Replay limit reached. Restart to continue.'); }
      else world = advanceActive();
      refresh(target, playing,previous);
    }, (world.geography?2400:1500) / speed);
  };
  const stepOnce = () => {
    if (!historicalPresent&&world.tick < townLimit(world.model)) world = advanceActive();
    playing = false;
    run();
    if (guide === 'step') guide = 'watch';
  };
  const select = (id?: number) => {
    if (id !== selected){counterpart=undefined;resetArchivePage();by(target,'[data-town-schedule-status]').textContent='';}
    selected = id;
    locatePending=false;
    following = false;
    if (id !== undefined && guide === 'pick') guide = 'step';
  };
  residents(target);
  refresh(target);
  run();
  const mapElement=by(target,'.town-map');
  const resize = new ResizeObserver(entries => {
    if (!target.isConnected){resize.disconnect();return;}
    syncTimeTools(target);
    if(entries.some(entry=>entry.target===mapElement))placeResidents(target);
  });
  resize.observe(mapElement);
  resize.observe(target);
  target.onclick = event => {
    if((event.target as Element).closest('summary[aria-disabled="true"]')){event.preventDefault();return;}
    const btn = (event.target as Element).closest<HTMLButtonElement>('button');
    if (!btn) return;
    const action = btn.dataset.town;
    const previous = world;
    if(action==='cancel-calendar'||action==='cancel-import'||action==='cancel-comparison'){
      cancelHistory();refresh(target);
      if(action==='cancel-comparison')by(target,'[data-town=compare]').focus();
      return;
    }
    if(action==='older-archive'&&archiveNext||action==='newer-archive'&&archiveBack.length){
      if(action==='older-archive'){archiveBack.push(archiveBefore);archiveBefore=archiveNext;}
      else archiveBefore=archiveBack.pop();
      const container=btn.closest<HTMLElement>('[data-town-event-log],[data-town-journal],[data-town-relationship]');
      playing=false;run();refresh(target);
      const nextButton=container?.querySelector<HTMLButtonElement>(`[data-town="${action}"]:enabled`)??
        container?.querySelector<HTMLButtonElement>('[data-town$="-archive"]:enabled');
      nextButton?.focus({preventScroll:true});
      return;
    }
    if((action==='return-present'||action==='fork-history')&&historicalPresent&&chronicle){
      const feedback=by(target,'[data-town-history-status]');
      if(action==='return-present'){
        world=historicalPresent;
        feedback.textContent='Returned to the present.';
      }else{
        if(originalBranch!=='alternate'){
          alternate=historicalPresent;alternateChronicle=chronicle;originalBranch='alternate';
        }
        forkTick=world.tick;chronicle=forkChronicle(chronicle,world.tick);
        branchResult=undefined;
        feedback.textContent='Created an alternate branch. You can switch to the original present.';
      }
      historicalPresent=undefined;resetArchivePage();refresh(target);
      by(target,action==='fork-history'?'[data-town=swap-history]':'[data-town-history-controls] button[type=submit]').focus({preventScroll:true});
      return;
    }
    if(historicalPresent&&action&&['pause','step','guide','restart','emotional-start','social-life-start','curated-start','connected-start','calendar-start','legacy-start','fork','swap','compare','export'].includes(action)){status('Return to the present or explicitly branch first.');return;}
    if(historyWorker&&action&&['pause','step','guide','restart','emotional-start','social-life-start','curated-start','connected-start','calendar-start','legacy-start','fork','swap','swap-history','compare'].includes(action))cancelHistory();
    if (btn.dataset.townAgent !== undefined) select(Number(btn.dataset.townAgent));
    else if (btn.dataset.townPick !== undefined) select(Number(btn.dataset.townPick));
    else if (action === 'overview' || action === 'journal') {
      journal = action === 'journal';resetArchivePage();
      refresh(target);
      if (journal) by(target, '#town-journal-title').focus({preventScroll: true});
      return;
    } else if (action === 'diagram') {
      mapStyle = 'diagram';
      navigate('#town');
      return;
    } else if (action === 'return-district') {
      mapStyle = lastDistrict;
    } else if(action==='locate'){
      if(!world.geography||selected===undefined)return;
      const location=townObserverScene(world.geography,selected);
      if(location.kind!=='scene')return;
      const district=location.scene.id;
      if(!hasBundledScene(district,true)||(district==='riverside'&&hasLocalScene()))return;
      mapStyle=lastDistrict=district;
      mapZoom=true;
      locatePending=true;
    } else if(action==='zoom'){
      locatePending=false;
      mapZoom = !mapZoom;
      if (!mapZoom) by(target,'.town-map-viewport').scrollLeft = 0;
    }else if(action==='load-plate'){
      const image=by<HTMLInputElement>(target,'[data-town-plate]').files?.[0];
      const layout=by<HTMLInputElement>(target,'[data-town-layout]').files?.[0];
      const message=by(target,'[data-town-plate-status]');
      if(!image||!layout){message.textContent='Choose both the landscape image and layout JSON.';return;}
      message.textContent='Validating local artwork…';
      void loadLocalScene(image,layout).then(ok=>{
        if(!ok||!target.isConnected)return;
        mapStyle=lastDistrict='riverside';message.textContent='Local painted scene loaded.';
        refresh(target);
      }).catch(error=>{if(target.isConnected)message.textContent=error instanceof Error?error.message:'Could not load artwork.';});
      return;
    }else if(action==='clear-plate'){
      clearLocalScene();
      by(target,'[data-town-plate-status]').textContent='Local painted scene cleared.';
      by<HTMLInputElement>(target,'[data-town-plate]').value='';
      by<HTMLInputElement>(target,'[data-town-layout]').value='';
    }
    else if (action === 'pause') { playing = !playing; if(playing)resetArchivePage();run(); }
    else if (action === 'step') stepOnce();
    else if (action === 'guide') {
      if (guide === 'pick') {
        if (selected !== undefined) guide = 'step';
        by<HTMLSelectElement>(target, '[data-town-resident]').focus();
      }
      else if (guide === 'step') stepOnce();
      else if (guide === 'watch') { guide = 'done'; playing = true; run(); }
      else { navigate('#town/research'); return; }
    } else if (action === 'restart' || action === 'emotional-start' || action === 'social-life-start' || action === 'curated-start' || action === 'connected-start' || action === 'calendar-start' || action === 'legacy-start') {
      calendarStatus('');by(target,'[data-town-history-status]').textContent='';
      guide = selected === undefined ? 'pick' : 'step';
      const {castArtVersion: _oldArtVersion,...legacyConfig}=world.config;
      const nextConfig=(action==='curated-start'||action==='connected-start'||action==='calendar-start')?{...defaults,seed:world.config.seed,...(latestInstalledCastArtVersion()===CAST_ART_VERSION?{}:{castArtVersion:latestInstalledCastArtVersion()})}:action==='restart'?world.config:action==='social-life-start'?{...legacyConfig,lifeChoices:by<HTMLInputElement>(target,'[data-town-life-choices]').checked}:legacyConfig;
      world = openTown(nextConfig, action==='emotional-start'?EMOTIONAL_MODEL:action==='social-life-start'?SOCIAL_LIFE_MODEL:action==='connected-start'?CONNECTED_MODEL:action==='calendar-start'?CALENDAR_MODEL:action==='curated-start'?CURATED_MODEL:action==='legacy-start'?MODEL:world.model);
      alternate=undefined;forkTick=undefined;branchResult=undefined;playing=action==='restart';resetChronicle();
      stopExperiment();
      by(target, '[data-town-results]').innerHTML = '';
      selected=selected!==undefined&&selected<world.people.length?selected:undefined; counterpart=undefined;
      residents(target);
      status(action==='calendar-start'?'Started calendar preview.':action==='connected-start'?'Started connected districts preview.':action==='curated-start'?'Started curated resident preview.':'Replaying from the same seed.'); run();
    } else if (action === 'close') {
      selected = undefined; following = false; residentView = false;
      refresh(target);
      by(target, section === 'town' ? '[data-town-resident]' : `[data-town-screen="${section}"] [data-town-screen-title]`).focus();
      return;
    } else if (action === 'follow') { following = !following; }
    else if (action === 'perspective') {
      residentView = !residentView;
      journal = false;
      if (residentView) {
        research = false; stopExperiment();
        navigate('#town/residents');
        refresh(target);
        by(target, '#town-residents-title').focus();
      } else navigate('#town');
      return;
    }
    else if (action === 'fork') {
      if(!chronicle||originalBranch!=='alternate'){
        forkTick=world.tick;
        alternate=world;alternateChronicle=chronicle?forkChronicle(chronicle,world.tick):undefined;
        originalBranch='alternate';
        branchResult=undefined;
        status('Forked from the current state. Interventions affect the active branch.');
      }else{
        status('The alternate trajectory is already active.');
      }
      playing=false;run();
    } else if ((action === 'swap'||action==='swap-history') && alternate && !historicalPresent) {
      [world, alternate] = [alternate, world]; [chronicle,alternateChronicle]=[alternateChronicle,chronicle];
      if(originalBranch)originalBranch=originalBranch==='active'?'alternate':'active';
      if(chronicle){playing=false;run();}
      branchResult=undefined;
      resetArchivePage();status('Switched branches.');
      by(target,'[data-town-history-status]').textContent=originalBranch==='active'?'Viewing the original trajectory.':'Viewing the alternate trajectory.';
    } else if (action === 'compare' && alternate) {
      branchResult=undefined;
      if(chronicle){
        const worker=new HistoryWorker();
        historyWorker=worker;historyOperation='compare';playing=false;run();
        status('Comparing the two trajectories…');
        const cancelButton=by(target,'[data-town=cancel-comparison]');
        const finish=(message:string,result?:BranchComparison)=>{
          if(historyWorker!==worker)return;
          stopHistory();
          if(!target.isConnected)return;
          const restoreFocus=document.activeElement===cancelButton;
          branchResult=result;
          status(message);refresh(target);
          if(restoreFocus)btn.focus();
        };
        worker.onerror=()=>finish('Could not compare branches.');
        worker.onmessage=({data}:MessageEvent<HistoryReply>)=>{
          if(data.kind==='comparison')finish('Comparison complete.',data.result);
          else if(data.kind==='error')finish(data.message);
        };
        worker.postMessage({kind:'compare',branches:[world,alternate]});refresh(target);
        if(document.activeElement===btn)cancelButton.focus();
        return;
      }
      branchResult=compareTownBranches([world, alternate]);
      status('Comparison complete.');
    } else if (action === 'export') {
      const url = URL.createObjectURL(new Blob([townRecord(world)], {type:'application/json'}));
      const anchor = document.createElement('a');
      anchor.href = url; anchor.download = 'frt-town.json'; anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } else return;
    const advanced=world.tick===previous.tick+1&&(action==='step'||action==='guide');
    refresh(target,advanced,advanced?previous:undefined);
  };
  target.onchange = async event => {
    const control = event.target as HTMLInputElement;
    if ('townSpeed' in control.dataset) { speed = Number(control.value); run(); }
    else if ('townMapStylePicker' in control.dataset) {
      if (!isMapStyle(control.value) || control.value === 'diagram') return;
      mapStyle = lastDistrict = control.value;
      locatePending=false;
      if(world.geography)following=false;
    }
    else if ('townResearch' in control.dataset) research = control.checked;
    else if ('townResident' in control.dataset || 'townRelationResident' in control.dataset || 'townResearchResident' in control.dataset)
      select(control.value === '' ? undefined : Number(control.value));
    else if ('townCounterpart' in control.dataset){counterpart = Number(control.value);resetArchivePage();}
    else if('townEventFilter' in control.dataset){archiveKind=control.value;resetArchivePage();}
    else if('townPlaceFilter' in control.dataset){archivePlace=control.value;resetArchivePage();}
    else if('townJournalFilter' in control.dataset){journalKind=control.value;resetArchivePage();}
    else if ('townRelationshipScope' in control.dataset){relationshipScope=control.value==='resident'?'resident':'observer';counterpart=undefined;resetArchivePage();}
    else if ('townImport' in control.dataset && control.files?.[0]) {
      if(historicalPresent){status('Return to the present or explicitly branch first.');control.value='';return;}
      const file=latestImport=control.files[0];
      control.value='';
      cancelHistory();
      playing=false;run();
      const start=world;
      const commitImport=(imported:Town,loadedHistory?:Chronicle)=>{
        if(isAuthoredModel(imported.model)&&!castArtVersionInstalled(imported.config.castArtVersion)) throw Error('This replay requires a curated artwork version not installed in this build');
        if(imported.config.population>40)throw Error('This map supports up to 40 residents');
        world=imported;chronicle=loadedHistory;alternateChronicle=undefined;originalBranch=undefined;relationshipScope='observer';archiveKind=archivePlace=journalKind='';resetArchivePage();
        selected=undefined;following=false;residentView=false;guide='pick';alternate=undefined;forkTick=undefined;branchResult=undefined;
        stopExperiment();
        calendarStatus('');
        by(target,'[data-town-history-status]').textContent='';
        by(target,'[data-town-schedule-status]').textContent='';
        by(target,'[data-town-results]').innerHTML='';
        playing=false;run();residents(target);status('Replayed the imported town.');
      };
      try {
        if(file.size>65_536)throw Error('Town record too large');
        const source=await file.text();
        if(latestImport!==file||!target.isConnected||world!==start||historyWorker||historicalPresent)return;
        const model=JSON.parse(source)?.model;
        if(model===AUTONOMY_MODEL||model===AGREEMENT_MODEL||model===FAMILY_MODEL||model===GENERATIONS_MODEL)throw Error('Open this replay in the Canvas game.');
        if(model===CALENDAR_MODEL){
          const worker=new HistoryWorker(),pending:Chronicle={events:[],checkpoints:[]};
          historyWorker=worker;historyOperation='load';
          status('Reconstructing calendar and archive…');
          const finish=(message?:string)=>{
            if(historyWorker!==worker)return;
            stopHistory();
            if(target.isConnected){if(message)status(message);refresh(target);}
          };
          worker.onerror=()=>finish('Calendar import failed. World unchanged.');
          worker.onmessage=({data}:MessageEvent<HistoryReply>)=>{
            if(historyWorker!==worker)return;
            if(!target.isConnected||world!==start){stopHistory();return;}
            if(data.kind==='progress')return;
            if(data.kind==='transfer'){status('Restoring recorded history…');return;}
            if(data.kind==='chunk'){pending.events.push(...data.history.events);pending.checkpoints.push(...data.history.checkpoints);worker.postMessage({kind:'ack'});return;}
            if(data.kind==='error'){finish(data.message);return;}
            if(data.kind!=='done')return;
            try{commitImport(data.world,pending);finish();}catch(error){finish(error instanceof Error?error.message:'Could not import town');}
          };
          worker.postMessage({kind:'load',source});
        }else commitImport(replayTown(source));
      }catch(error){if(latestImport===file)status(error instanceof Error?error.message:'Could not import town');}
    } else return;
    refresh(target);
  };
  target.onsubmit = event => {
    if (!(event.target instanceof HTMLFormElement)) return;
    event.preventDefault();
    event.stopPropagation();
    const form = event.target;
    const data = new FormData(form);
    if('townHistoryControls' in form.dataset){
      if(!chronicle||historyWorker)return;
      try{
        const phase=Number(data.get('phase'));
        if(!Number.isInteger(phase)||phase<0||phase>3)throw Error('Choose a supported daypart.');
        const tick=calendarTick(parseDateKey(String(data.get('date'))),phase);
        const present=historicalPresent??world;
        if(tick>present.tick)throw Error('Choose a date within the recorded history.');
        const past=inspectChronicle(present,chronicle,tick);
        playing=false;run();resetArchivePage();historicalPresent=present;world=past;
        by(target,'[data-town-history-status]').textContent='Historical view · '+calendarClock(tick)+' · Present: '+calendarClock(present.tick);
        refresh(target);
      }catch(error){by(target,'[data-town-history-status]').textContent=error instanceof Error?error.message:'Historical inspection failed.';}
    } else if ('townCalendarRun' in form.dataset) {
      if(world.model!==CALENDAR_MODEL||historyWorker||historicalPresent||!chronicle)return;
      try{
        const phase=Number(data.get('phase'));
        if(!Number.isInteger(phase)||phase<0||phase>3)throw Error('Choose a supported daypart.');
        const tick=calendarTick(parseDateKey(String(data.get('date'))),phase);
        if(tick<=world.tick||tick>townLimit(world.model))throw Error('Choose a later supported date.');
        const event=String(data.get('event')??'');
        if(event&&!['birthday','meeting','formation','separation'].includes(event))throw Error('Choose a supported public event.');
        playing=false;run();
        const start=world,worker=new HistoryWorker(),pending:Chronicle={events:[],checkpoints:[]};
        historyWorker=worker;historyOperation='run';
        calendarStatus('Advancing to '+calendarClock(tick)+'…');
        const failed=(message:string)=>{
          if(historyWorker!==worker)return;
          stopHistory();
          if(target.isConnected){calendarStatus(message);refresh(target);}
        };
        worker.onerror=()=>failed('Calendar advance failed. World unchanged.');
        worker.onmessage=({data}:MessageEvent<HistoryReply>)=>{
          if(historyWorker!==worker)return;
          if(!target.isConnected||world!==start){stopHistory();return;}
          if(data.kind==='progress'){calendarStatus('Simulating '+calendarClock(data.tick)+'…');return;}
          if(data.kind==='transfer'){calendarStatus('Preparing recorded history…');return;}
          if(data.kind==='chunk'){pending.events.push(...data.history.events);pending.checkpoints.push(...data.history.checkpoints);worker.postMessage({kind:'ack'});return;}
          if(data.kind==='error'){failed(data.message);return;}
          if(data.kind!=='done')return;
          if(data.world.tick<=start.tick||data.world.tick>tick||(!event||!data.matched)&&data.world.tick!==tick||data.world.model!==start.model){failed('Invalid calendar result. World unchanged.');return;}
          try{if(!chronicle)throw Error('Missing active chronicle');appendChronicle(chronicle,pending,start.tick,data.world.tick);}catch(error){failed(error instanceof Error?error.message:'Archive update failed.');return;}
          stopHistory();resetArchivePage();world=data.world;
          calendarStatus(data.matched?'Stopped after a public '+event+' · '+calendarClock(world.tick)+'.':'Reached '+calendarClock(world.tick)+'.'+(event?' No matching public event.':''));
          refresh(target);
        };
        worker.postMessage({kind:'run',world:start,target:{tick,...(event?{event:{kind:event,view:'observer'}}:{})}});
        refresh(target);
      }catch(error){stopHistory();calendarStatus(error instanceof Error?error.message:'Calendar advance failed.');refresh(target);}
    } else if ('townSchedule' in form.dataset) {
      if(!research||section!=='research'||!chronicle||historicalPresent||historyWorker||selected===undefined)return;
      const feedback=by(target,'[data-town-schedule-status]');
      try {
        const action=(event.submitter as HTMLButtonElement|null)?.value;
        if(action!=='reschedule'&&action!=='cancel')return;
        const start=action==='cancel'?null:calendarTick(parseDateKey(String(data.get('date'))),Number(data.get('phase')));
        world=changeTownSchedule(world,{at:world.tick,resident:selected,id:String(data.get('activity')),start},captureIn(chronicle));
        recordChronicleChange(chronicle,world);
        branchResult=undefined;
        playing=false;run();resetArchivePage();
        feedback.textContent=action==='cancel'?'Future occurrences cancelled.':'Rescheduled for '+calendarClock(start!)+'.';
        refresh(target);
      }catch(error){feedback.textContent=error instanceof Error?error.message:'Could not revise the schedule.';}
    } else if ('townInfluence' in form.dataset) {
      if(historicalPresent){status('Return to the present or explicitly branch first.');return;}
      cancelHistory();
      if (selected === undefined) { status('Select a resident first.'); return; }
      const base = {at: world.tick, agent: selected};
      const action = (event.submitter as HTMLButtonElement | null)?.value;
      const venue = data.get('venue');
      try {
        world = action === 'opportunity' ? intervene(world, {...base, kind: 'opportunity', venue: venue ? Number(venue) : null}) :
          intervene(world, {...base, kind: action === 'set' ? 'set' : 'encourage', trait: data.get('trait') as Trait});
        if(chronicle)recordChronicleChange(chronicle,world);
        branchResult=undefined;
        status('Intervention recorded at slot ' + world.tick + '.');
        refresh(target);
      } catch (error) { status(error instanceof Error ? error.message : 'Could not apply intervention'); }
    } else if ('townExperiment' in form.dataset) {
      const seeds = Array.from({length: 8}, (_, i) => (world.config.seed + i) >>> 0);
      const rival = {policy: data.get('policy') as Policy, access: data.get('access') === 'grouped' ? 'grouped' as const : 'open' as const,
        adaptation: data.has('adaptation')};
      const horizon = 48;
      const referenceConfig = {...world.config};
      const model = world.model;
      experimentWorker?.terminate();
      const worker = new TownWorker();
      experimentWorker = worker;
      status('Running eight paired seeds…');
      worker.onerror = () => {
        worker.terminate();
        if (!target.isConnected || experimentWorker !== worker) return;
        experimentWorker = undefined;
        status('The experiment could not complete.');
      };
      worker.onmessage = ({data: results}: MessageEvent<ReturnType<typeof experiment>>) => {
        worker.terminate();
        if (!target.isConnected || experimentWorker !== worker) return;
        experimentWorker = undefined;
        status('Eight paired runs complete.');
        const blob = new Blob([JSON.stringify({model, reference: referenceConfig, rival, horizon, results}, null, 2)], {type: 'application/json'});
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'frt-town-experiment.json';
        link.textContent = 'Download experiment inputs and results';
        link.addEventListener('click', () => window.setTimeout(() => URL.revokeObjectURL(link.href), 1000), {once: true});
        by(target, '[data-town-results]').innerHTML = `<p><strong>${policyLabel[referenceConfig.policy]} vs. ${policyLabel[rival.policy]}</strong> · ${horizon} slots · ${model}</p>
        <p>Reference access: ${referenceConfig.access}, adaptation ${referenceConfig.adaptation ? 'on' : 'off'}.
        Rival access: ${rival.access}, adaptation ${rival.adaptation ? 'on' : 'off'}. Counts are conditional on this model.</p>
        <table><thead><tr><th>Seed</th><th>Formed<br>Ref / Rival</th><th>Ended<br>Ref / Rival</th><th>Upward status pursuit<br>Ref / Rival</th></tr></thead><tbody>
        ${results.map(({seed, reference, alternate}) => '<tr><th scope="row">' + seed + '</th><td>' + reference.formations + ' / ' + alternate.formations +
          '</td><td>' + reference.separations + ' / ' + alternate.separations + '</td><td>' + distribution(reference.pursuit.status) + '<br>' +
          distribution(alternate.pursuit.status) + '</td></tr>').join('')}</tbody></table>`;
        by(target, '[data-town-results]').append(link);
      };
      worker.postMessage({config: referenceConfig, rival, seeds, horizon, model});
    }
  };
}
