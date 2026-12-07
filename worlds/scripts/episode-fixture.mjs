import {guardedEpisodeStep, idleLedger} from '../src/town-episodes.ts';

const bits = [false, true];
const phases = ['idle', 'proposed', 'active'];
const ledgers = closedThrough => [
  idleLedger(closedThrough),
  ...bits.flatMap(leftGrant => bits.map(rightGrant => ({
    closedThrough, phase:'proposed', leftGrant, rightGrant,
  }))),
  {...idleLedger(closedThrough), phase:'active'},
];
const events = id => [
  {kind:'propose', id}, {kind:'approve', id, side:'left'}, {kind:'approve', id, side:'right'},
  {kind:'form', id}, {kind:'close', id},
];
const rows = [];
for (let closed = 0; closed < 3; closed++) {
  for (const state of ledgers(closed)) {
    for (const leftActive of bits) {
      for (const rightActive of bits) {
        for (const leftContact of bits) {
          for (const rightContact of bits) {
            for (let id = 0; id < 5; id++) {
              for (const event of events(id)) {
                const next = guardedEpisodeStep(state, event, leftActive && leftContact, rightActive && rightContact);
                rows.push([next.closedThrough, phases.indexOf(next.phase), +next.leftGrant, +next.rightGrant].join(','));
              }
            }
          }
        }
      }
    }
  }
}
process.stdout.write(rows.join('\n') + '\n');
