import {pathToFileURL} from 'node:url';

const audio = ['editing', 'sound'];
const print = ['editing', 'layout'];
const recorder = ['recorder'];
const projects = [[audio, recorder], [print]];

const catalog = new Map([
  ['editing', 2], ['sound', 1], ['layout', 1], ['recorder', 2],
]);

function* methodSelections(projects, index = 0) {
  if (index === projects.length) {
    yield [];
    return;
  }
  for (const method of projects[index]) {
    for (const remaining of methodSelections(projects, index + 1)) {
      yield [method, ...remaining];
    }
  }
}

/** Return the least cost among method combinations with available training. */
export function minimumCost(projects, catalog, possessed, offered) {
  let best = Infinity;
  for (const methods of methodSelections(projects)) {
    let total = 0;
    const missing = new Set(methods.flat().filter(skill => !possessed.has(skill)));
    for (const skill of missing) {
      if (!catalog.has(skill) || !offered.has(skill)) {
        total = Infinity;
        break;
      }
      total += catalog.get(skill);
    }
    best = Math.min(best, total);
  }
  return best;
}

function permitted(route, active, granted) {
  return route.participants.length > 0
    && route.participants.every(person => active(person) && granted(person, route.scope));
}

export function runnable(route, active, granted, possessed) {
  return permitted(route, active, granted) && route.skills.every(skill => possessed.has(skill));
}

const routes = [
  {participants: ['learner', 'mentor'], scope: 'joint-audio', skills: []},
  {participants: ['learner'], scope: 'solo-audio', skills: audio},
  {participants: ['learner'], scope: 'solo-print', skills: print},
  {participants: ['learner', 'mentor'], scope: 'joint-print', skills: []},
];

const [teamAudio, soloAudio, soloPrint, teamPrint] = routes;
const laterProjects = [[teamAudio, soloAudio, {...soloAudio, skills: recorder}], [teamPrint, soloPrint]];

const offered = new Set(catalog.keys());
const trained = new Set([...audio, ...print]);
const empty = new Set();
const all = () => true;
const afterExit = participant => participant !== 'mentor';
const withdrawAudio = (participant, scope) => participant !== 'mentor' || scope !== 'joint-audio';
const learnerEndsCollaboration = (participant, scope) =>
  participant !== 'learner' || (scope !== 'joint-audio' && scope !== 'joint-print');

function budgetRow(label, projects, owned = empty, available = offered) {
  const minimum = minimumCost(projects, catalog, owned, available);
  return label + ',' + Array.from({length: 7}, (_, budget) => +(minimum <= budget)).join('');
}

function routeRow(label, active, granted, owned) {
  return label + ',' + routes.map(route => +runnable(route, active, granted, owned)).join('');
}

function laterMethods(granted) {
  return laterProjects.map(routes =>
    routes.filter(route => permitted(route, all, granted)).map(route => route.skills));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(budgetRow('audio', [[audio, recorder]]));
  console.log(budgetRow('print', [[print]]));
  console.log(budgetRow('both', projects));
  console.log(budgetRow('cheapest-first', [[recorder], [print]]));
  console.log(budgetRow('already-editing', projects, new Set(['editing'])));
  console.log(budgetRow('layout-unoffered', projects, empty, new Set(['editing', 'sound', 'recorder'])));
  console.log(budgetRow('empty-method-menu', [[]]));
  console.log(budgetRow('empty-project-list', []));
  console.log(routeRow('delegated-before', all, all, empty));
  console.log(routeRow('delegated-after', afterExit, all, empty));
  console.log(routeRow('practiced-after', afterExit, all, trained));
  console.log(routeRow('scoped-withdrawal', all, withdrawAudio, trained));
  console.log(routeRow('learner-ends-collaboration', all, learnerEndsCollaboration, trained));
  console.log(budgetRow('cost-with-continuing-grants', laterMethods(all)));
  console.log(budgetRow('cost-after-learner-closes', laterMethods(learnerEndsCollaboration)));
}
