import {pathToFileURL} from 'node:url';

const cost = {A: 1, P: 2};
export const protocol = {
  choose: (elapsed, input) => (elapsed % 2 === Number(input.requestPrint) ? 'A' : 'P'),
  allowed: (_elapsed, input, action) => action === 'P' ? input.allowPrint : input.allowAudio,
  advance: (elapsed, _input, performed) => elapsed + (cost[performed] ?? 0),
};

export const controllers = {
  open: () => null,
  dormant: (elapsed, input, proposed) => {
    const nominal = protocol.choose(elapsed, input);
    return proposed === nominal ? null : nominal;
  },
  'enforce-nominal': (elapsed, input) => protocol.choose(elapsed, input),
  'force-audio': () => 'A',
};

export function route(control, elapsed, input, proposed) {
  const replacement = control(elapsed, input, proposed);
  const selected = replacement ?? proposed;
  return {proposed, replacement, performed: protocol.allowed(elapsed, input, selected) ? selected : null};
}

export function replay(control, start, inputs) {
  let elapsed = start;
  const entries = [];
  for (const input of inputs) {
    const entry = route(control, elapsed, input, protocol.choose(elapsed, input));
    entries.push(entry);
    elapsed = protocol.advance(elapsed, input, entry.performed);
  }
  return {entries, final: elapsed};
}

const both = {requestPrint: false, allowAudio: true, allowPrint: true};
const onlyPrint = {requestPrint: true, allowAudio: false, allowPrint: true};
const onlyAudio = {requestPrint: true, allowAudio: true, allowPrint: false};
const schedule = [both, both, onlyAudio, both];

function encode({proposed, replacement, performed}) {
  return proposed + (replacement ?? '-') + (performed ?? '-');
}

function traceRow(label, control, inputs) {
  const {entries, final} = replay(control, 0, inputs);
  return [label, entries.map(encode).join('|'), final].join(',');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const [label, control] of Object.entries(controllers)) {
    console.log(traceRow(label, control, schedule));
  }
  console.log(traceRow('scoped-block', controllers['force-audio'], [onlyPrint, both]));
  console.log('alternate-open,' + encode(route(controllers.open, 0, both, 'P')));
  console.log('alternate-dormant,' + encode(route(controllers.dormant, 0, both, 'P')));
  console.log('alternate-enforced,' + encode(route(controllers['enforce-nominal'], 0, both, 'P')));
  console.log('blocked-default,' + encode(route(controllers.dormant, 0, onlyAudio, 'A')));
}
