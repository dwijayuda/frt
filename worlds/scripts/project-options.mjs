import {pathToFileURL} from 'node:url';
import {consumeOffers} from '../../playground/release-models.mjs';

const reportOrder = ['00', '10', '01', '11'];
const learnerChoices = [[], [0], [1], [0, 1]];
const mentor = 2;

/** Enumerate voluntary requests for two independent projects over declared windows. */
export function projectOptions(windows) {
  let possible = new Set(['00']);
  for (const [window, {credit, audioAuthorized}] of windows.entries()) {
    const next = new Set();
    for (const requests of learnerChoices) {
      const offers = requests.map(resident => [resident, mentor, window]);
      const granted = (actor, left) => actor !== mentor || left !== 0 || audioAuthorized;
      const {accepted} = consumeOffers(offers, [1, 1, credit], [true, true, true], granted);
      const completed = new Set(accepted.map(([resident]) => resident));
      for (const old of possible) {
        const practiced = resident => old[resident] === '1' || completed.has(resident);
        next.add([0, 1].map(resident => practiced(resident) ? '1' : '0').join(''));
      }
    }
    possible = next;
  }
  return reportOrder.filter(profile => possible.has(profile));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const cases = [
    ['one-window', [{credit: 1, audioAuthorized: true}]],
    ['two-credits', [{credit: 2, audioAuthorized: true}]],
    ['later-window', [{credit: 1, audioAuthorized: true}, {credit: 1, audioAuthorized: true}]],
    ['scope-withdrawn', [{credit: 2, audioAuthorized: false}]],
  ];
  for (const [label, windows] of cases) {
    console.log(label + ',' + projectOptions(windows).join('|'));
  }
}
