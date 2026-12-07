import {pathToFileURL} from 'node:url';
import {changedRequest, coached, differentCue, localClarification, oldAudio, oldPrint,
  practiceResponse, practiceRules, unfamiliar} from '../src/practice-transfer.ts';

const pooled = [...coached, localClarification];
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
    practiceRules.map(rule => practiceResponse(rule, lessons, encounter, allowed)),
  ]);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const [label, responses] of transferCases()) {
    console.log(label + ',' + responses.map(response => response ?? 'none').join('|'));
  }
}
