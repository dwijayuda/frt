import {pathToFileURL} from 'node:url';

const addresses = {
  recipient: e => e.recipient,
  cue: e => e.cue,
  credit: e => e.credited ? 0 : null,
  request: e => e.request,
};

/** Replay only admitted clarifications and recheck the specific response's permission. */
export function practiceResponse(rule, lessons, encounter, allowed) {
  const address = addresses[rule];
  const memory = new Map();
  for (const lesson of lessons) {
    const key = address(lesson.encounter);
    if (key !== null && lesson.confirmed !== null) memory.set(key, lesson.confirmed);
  }
  const project = memory.get(address(encounter));
  return project !== undefined && allowed(project) ? project : null;
}

const oldPrint = {recipient: 1, cue: 1, request: 4, credited: true};
const oldAudio = {...oldPrint, request: 3};
const unfamiliar = {...oldPrint, recipient: 2, credited: false};
const changedRequest = {...unfamiliar, request: 3};
const differentCue = {...changedRequest, recipient: 1, cue: 2};
const coached = [
  {encounter: oldAudio, confirmed: 'audio'},
  {encounter: oldPrint, confirmed: 'print'},
];
const pooled = [...coached, {encounter: changedRequest, confirmed: 'print'}];
const ignoreMissing = [...coached, {encounter: changedRequest, confirmed: null}];

export function transferCases() {
  const allGrants = () => true;
  const cases = [
    ['rehearsal', coached, oldPrint, allGrants],
    ['unfamiliar', coached, unfamiliar, allGrants],
    ['revised-request', coached, changedRequest, allGrants],
    ['familiar-new-cue', coached, differentCue, allGrants],
    ['scoped-withdrawal', coached, changedRequest, project => project !== 'audio'],
    ['missing-clarification', ignoreMissing, changedRequest, allGrants],
    ['conflicting-clarification', pooled, changedRequest, allGrants],
    ['old-convention-after-pooling', pooled, oldAudio, allGrants],
  ];
  return cases.map(([label, lessons, encounter, allowed]) => [
    label,
    Object.keys(addresses).map(rule => practiceResponse(rule, lessons, encounter, allowed)),
  ]);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const [label, responses] of transferCases()) {
    console.log(label + ',' + responses.map(response => response ?? 'none').join('|'));
  }
}
