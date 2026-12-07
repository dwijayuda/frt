import {pathToFileURL} from 'node:url';
import {guardedEpisodeStep, idleLedger} from '../src/town-episodes.ts';

// Synthetic policies see only this slot's own alternatives and request, without the episode ledger.
const profiles = {
  'recipient-gain': {direct: 2, publicCredit: 0, privateReturn: 0},
  'public-credit': {direct: 0, publicCredit: 2, privateReturn: 0},
  'private-return': {direct: 0, publicCredit: 0, privateReturn: 2},
};

function chooseAudioTask({practiceOpen, request}, policy) {
  if (request?.permitsDelivery) {
    const visibleReturn = request.publicCredit ? policy.publicCredit : 0;
    const score = request.benefit * (policy.direct + visibleReturn + policy.privateReturn);
    if (score > request.cost) return 'help with print access';
  }
  return practiceOpen ? 'practice audio repair' : 'rest';
}

const fullRequest = {permitsDelivery: true, benefit: 1, cost: 1, publicCredit: true};

/** Headless countermodels using the actual romance ledger and a separate library delivery scope. */
export function runLibrary({policy, publicCredit = true, postClosureAccess = true}) {
  if (!Object.hasOwn(profiles, policy)) throw Error('Unknown library study policy');
  const events = [
    {kind: 'propose', id: 1},
    {kind: 'approve', id: 1, side: 'left'},
    {kind: 'approve', id: 1, side: 'right'},
    {kind: 'form', id: 1},
  ];
  let episode = events.reduce((s, event) => guardedEpisodeStep(s, event, true, true), idleLedger());
  const trace = [];
  const record = (audioTask, printTask) => trace.push({
    relationship: episode.phase,
    closedThrough: episode.closedThrough,
    audioTask,
    printTask,
  });

  // Delivery is allowed through the library only when Print has asked for it.
  const request = {...fullRequest, publicCredit};
  const decide = (practiceOpen, visibleRequest) => {
    const audioTask = chooseAudioTask({practiceOpen, request: visibleRequest}, profiles[policy]);
    record(audioTask, audioTask === 'help with print access' ? 'receive requested help' : 'prepare print materials');
  };
  decide(true, request);
  decide(true, {...request, permitsDelivery: false});

  // Print closes the episode and delivery remains withdrawn. A stale formation attempt changes nothing.
  episode = guardedEpisodeStep(episode, {kind: 'close', id: 1}, false, false);
  episode = guardedEpisodeStep(episode, {kind: 'form', id: 1}, false, false);
  decide(postClosureAccess, {...request, permitsDelivery: false});
  return trace;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const outcomes = Object.keys(profiles).map(policy => ({
    policy,
    ordinary: runLibrary({policy}),
    withoutCredit: runLibrary({policy, publicCredit: false}),
  }));
  const closedWithoutPractice = runLibrary({policy: 'recipient-gain', postClosureAccess: false}).at(-1);
  console.log(JSON.stringify({outcomes, closedWithoutPractice}, null, 2));
}
