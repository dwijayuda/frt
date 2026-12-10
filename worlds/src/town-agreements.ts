import { institutionPlaces, openAt, route, SLOT_BUDGET } from './town-geography.ts';
import type { Geography, Intent } from './town-geography.ts';

export const AGREEMENT_VERSION = 'town-agreement-ledger-v1';
export type Loyalty = 'chosen' | 'enforced';
type Terms = 'exclusive' | 'shared-time' | 'shared-funds';
type ProposalKind = 'agreement' | 'marriage' | 'ceremony' | 'reconciliation';
type Pair = readonly [number, number];
type Audience = 'public' | 'researcher' | readonly number[];
type RecordEvent = (kind: string, people: Pair, text: string, audience: Audience, site?: string) => void;

type Proposal = { version: number; from: number; kind: ProposalKind; terms?: Terms; until: number; assented: boolean };
type Issue = { id: number; actor: number; terms: Terms; disclosed: boolean; apology: boolean; forgiven: boolean; restored: boolean };
type Dossier = {
  people: Pair;
  revision: number;
  proposal?: Proposal;
  agreement?: Terms;
  married: boolean;
  separatedBy?: number;
  ceremony: boolean;
  issues: Issue[];
};

export type AgreementLedger = { pairs: Record<string, Dossier> };
export const agreementLedger = (): AgreementLedger => ({ pairs: {} });
const members = (pair: Dossier, actor: number) => pair.people.includes(actor);
const key = (a: number, b: number) => a < b ? `${a}:${b}` : `${b}:${a}`;
const civic = institutionPlaces.civic;
export const civicAppointment = 'Attending a civic appointment';
const conflictingActions: Record<Terms, string> = {
  exclusive: 'Accepted a conflicting romantic invitation while the exclusivity agreement was active.',
  'shared-time': 'Used time reserved for the shared project on another activity.',
  'shared-funds': 'Spent a unit reserved for the shared project on a private purchase.',
};
const termLabels: Record<Terms, string> = {
  exclusive: 'mutual exclusivity', 'shared-time': 'a shared time commitment', 'shared-funds': 'a shared project budget',
};

type Decision =
  | { type: 'propose'; kind: ProposalKind; terms?: Terms }
  | { type: 'assent' | 'refuse' | 'withdraw-assent'; version: number }
  | { type: 'exit' }
  | { type: 'attraction' | 'suspicion' }
  | { type: 'competing-action'; terms: Terms }
  | { type: 'disclose' | 'apologize' | 'forgive' | 'restore'; issue: number };

export function decideAgreement(ledger: AgreementLedger, tick: number, actor: number, other: number,
  decision: Decision, emit: RecordEvent, loyalty: Loyalty = 'chosen'): boolean {
  if (actor === other || ![actor, other].every(id => Number.isInteger(id) && id >= 0 && id < 32)) return false;
  const id = key(actor, other);
  const people: Pair = actor < other ? [actor, other] : [other, actor];
  const pair = ledger.pairs[id] ?? { people, revision: 0, married: false, ceremony: false, issues: [] };
  const privateEvent = (kind: string, text: string, audience: Audience = people) => emit(kind, [actor, other], text, audience);
  const proposal = pair.proposal;
  switch (decision.type) {
    case 'propose': {
      const { kind, terms } = decision;
      if (kind === 'agreement' && !terms || kind === 'marriage' && (pair.married) ||
          kind === 'ceremony' && (!pair.married || pair.ceremony) ||
          kind === 'reconciliation' && (pair.separatedBy !== undefined || !pair.agreement || !pair.issues.some(issue => issue.restored))) return false;
      pair.proposal = { version: ++pair.revision, kind, terms, from: actor, until: tick + 12, assented: false };
      ledger.pairs[id] = pair;
      privateEvent('agreement-proposal', kind === 'agreement' ? 'Proposed ' + termLabels[terms!] + '.' :
        kind === 'ceremony' ? 'Proposed an optional public ceremony and announcement.' : 'Proposed ' + kind + '.');
      return true;
    }
    case 'withdraw-assent':
      if (!proposal || proposal.version !== decision.version || proposal.until < tick) return false;
      if (actor !== proposal.from && !proposal.assented) return false;
      delete pair.proposal;
      privateEvent('agreement-withdrawal', 'Withdrew assent to the pending proposal.');
      return true;
    case 'refuse':
    case 'assent': {
      if (!proposal || proposal.version !== decision.version || proposal.until < tick || proposal.assented || proposal.from === actor) return false;
      if (decision.type === 'refuse') {
        delete pair.proposal;
        privateEvent('agreement-refusal', 'Declined the current proposal.');
        return true;
      }
      if (proposal.kind === 'marriage' || proposal.kind === 'ceremony') {
        proposal.assented = true;
        privateEvent('agreement-assent', 'Both participants assented to the current proposal. The civic appointment is pending.');
      } else {
        if (proposal.kind === 'agreement') pair.agreement = proposal.terms;
        delete pair.proposal;
        privateEvent('agreement-assent', proposal.kind === 'agreement' ? 'Both participants agreed to ' + termLabels[pair.agreement!] + '.' :
          'Both participants chose to reconcile. Romantic permission remains a separate decision.');
      }
      return true;
    }
    case 'exit':
      if (!pair.agreement && !proposal && (!pair.married)) return false;
      pair.agreement = undefined;
      delete pair.proposal;
      if (pair.married) pair.separatedBy = actor;
      privateEvent('agreement-exit', pair.separatedBy !== undefined ? 'Ended participation independently. A civil separation filing is available.' :
        'Ended participation independently.');
      return true;
    case 'attraction':
      privateEvent('agreement-attraction', 'Felt private attraction elsewhere.', [actor]);
      return true;
    case 'suspicion':
      privateEvent('agreement-suspicion', 'Suspected a breach from an ambiguous cue. The cue does not establish what happened.', [actor]);
      return true;
    case 'competing-action':
      if (pair.agreement !== decision.terms) return false;
      if (loyalty === 'enforced') {
        privateEvent('agreement-prevented', 'The comparison policy excluded this conflicting action.', 'researcher');
        return true;
      }
      pair.issues.push({ id: pair.issues.length + 1, actor, terms: pair.agreement,
        disclosed: false, apology: false, forgiven: false, restored: false });
      privateEvent('agreement-breach', conflictingActions[decision.terms], [actor]);
      return true;
    default: {
      const issue = pair.issues.find(value => value.id === decision.issue);
      if (!issue) return false;
      if (decision.type === 'disclose' && actor === issue.actor && !issue.disclosed) {
        issue.disclosed = true;
        privateEvent('agreement-disclosure', 'Disclosed a breach of ' + termLabels[issue.terms] + '.');
      } else if (decision.type === 'apologize' && actor === issue.actor && issue.disclosed && !issue.apology) {
        issue.apology = true;
        privateEvent('agreement-apology', 'Apologized for the disclosed breach.');
      } else if (decision.type === 'forgive' && actor !== issue.actor && issue.disclosed && !issue.forgiven) {
        issue.forgiven = true;
        privateEvent('agreement-forgiveness', 'Chose to forgive. Trust remains a separate decision.');
      } else if (decision.type === 'restore' && actor !== issue.actor && issue.forgiven && issue.apology && !issue.restored) {
        issue.restored = true;
        privateEvent('agreement-trust', 'Chose to restore trust for this issue.');
      } else return false;
      return true;
    }
  }
}

export function civicIntent(ledger: AgreementLedger, geography: Geography, id: number, tick: number, energy: number): Intent | undefined {
  const position = geography.positions[id];
  if (energy < 2 || !position.at || position.trip) return;
  const duration = route(position.at, civic.id, id === 6).duration;
  const arrival = tick + Math.floor(duration / SLOT_BUDGET);
  const pending = Object.values(ledger.pairs).some(pair => members(pair, id) &&
    (pair.separatedBy === id && pair.married || pair.proposal?.assented && pair.proposal.until >= arrival));
  if (pending && openAt(civic.id, arrival)) return { destination: civic.id, venue: civic.venue, activity: civicAppointment };
}

export function completeCivic(ledger: AgreementLedger, tick: number, attended: ReadonlySet<number>, emit: RecordEvent) {
  for (const pair of Object.values(ledger.pairs)) {
    const [a, b] = pair.people;
    if (pair.married && pair.separatedBy !== undefined && attended.has(pair.separatedBy)) {
      pair.married = false;
      const filer = pair.separatedBy;
      delete pair.separatedBy;
      pair.ceremony = false;
      emit('agreement-divorce', [filer, filer === a ? b : a], 'A participant filed civil dissolution independently at the civic counter.', pair.people, civic.id);
    }
    const proposal = pair.proposal;
    if (!proposal?.assented || proposal.until < tick || !attended.has(a) || !attended.has(b)) continue;
    if (proposal.kind === 'marriage') {
      if (Object.values(ledger.pairs).some(other => other.married && other.people.some(id => members(pair, id)))) {
        delete pair.proposal;
        emit('agreement-registration-declined', pair.people, 'The civic counter declined an incompatible registration.', pair.people, civic.id);
        continue;
      }
      pair.married = true;
      emit('agreement-marriage', pair.people, 'Both registered a civil marriage at the civic counter.', pair.people, civic.id);
    } else if (proposal.kind === 'ceremony' && pair.married && pair.separatedBy === undefined) {
      pair.ceremony = true;
      emit('agreement-ceremony', pair.people, 'Held a ceremony and chose to share the milestone.', 'public', civic.id);
    }
    delete pair.proposal;
  }
}

type ScenarioResident = { money: number; energy: number };
type Draw = (actor: number, other: number, channel: number) => number;

// A bounded set of authored starting situations. Each participant's response
// depends on their own draw and constraints, or on an addressed proposal.
export function agreementPolicy(ledger: AgreementLedger, tick: number, residents: ScenarioResident[],
  draw: Draw, emit: RecordEvent, loyalty: Loyalty, observation: 'partial' | 'perfect') {
  const act = (actor: number, other: number, decision: Decision) =>
    decideAgreement(ledger, tick, actor, other, decision, emit, loyalty);
  const propose = (actor: number, other: number, kind: ProposalKind, terms?: Terms) =>
    act(actor, other, { type: 'propose', kind, terms });
  const respond = (actor: number, other: number, willing: boolean) => {
    const proposal = ledger.pairs[key(actor, other)]?.proposal;
    if (proposal) act(actor, other, { type: willing ? 'assent' : 'refuse', version: proposal.version });
  };

  if (tick === 1) {
    propose(0, 2, 'marriage');
    propose(4, 6, 'marriage');
    propose(8, 10, 'agreement', 'shared-funds');
    propose(12, 14, 'agreement', 'exclusive');
    propose(16, 18, 'agreement', 'shared-time');
  }
  if (tick === 2) {
    respond(2, 0, draw(2, 0, 162) < .95);
    respond(6, 4, draw(6, 4, 162) < .95);
    respond(10, 8, draw(10, 8, 162) < .95);
    respond(14, 12, draw(14, 12, 162) < .8);
    respond(18, 16, false);
  }
  if (tick === 10 && ledger.pairs[key(0, 2)]?.married && draw(0, 2, 167) < .9) propose(0, 2, 'ceremony');
  if (tick === 11) respond(2, 0, draw(2, 0, 167) < .9);
  if (tick === 21 && draw(4, 6, 168) < .8) act(4, 6, { type: 'exit' });
  if (tick === 18) act(12, 14, { type: 'attraction' });

  for (const [actor, other] of [[8, 10], [12, 14]] as const) {
    const pair = ledger.pairs[key(actor, other)];
    if (!pair?.agreement) continue;
    if (tick === 5 && observation === 'partial') act(other, actor, { type: 'suspicion' });
    const resource = pair.agreement === 'shared-funds' ? residents[actor].money : residents[actor].energy;
    if ([6, 15, 26].includes(tick) && resource >= 2) {
      if (draw(actor, other, 163) < .8) {
        const terms = pair.agreement;
        if (act(actor, other, { type: 'competing-action', terms }) && loyalty === 'chosen') {
          if (terms === 'shared-funds') residents[actor].money--;
          if (terms === 'shared-time') residents[actor].energy--;
        }
      } else emit('agreement-kept', [actor, other], 'Chose to keep the agreement when another option was available.', [actor]);
    }
    const issue = pair.issues.at(-1);
    if (!issue) continue;
    const event = (type: 'disclose' | 'apologize' | 'forgive' | 'restore', resident: number, counterpart: number) =>
      act(resident, counterpart, { type, issue: issue.id });
    if ([7, 16, 27].includes(tick)) event('disclose', actor, other);
    if ([8, 17, 28].includes(tick)) event('apologize', actor, other);
    if ([9, 18, 29].includes(tick)) {
      if (draw(other, actor, 164) < .78) event('forgive', other, actor);
      else act(other, actor, { type: 'exit' });
    }
    if ([10, 19, 30].includes(tick)) event('restore', other, actor);
    if (tick === 11 && issue.restored) propose(other, actor, 'reconciliation');
    if (tick === 12 && pair.proposal?.kind === 'reconciliation') respond(actor, other, draw(actor, other, 165) < .8);
    if (tick === 20 && issue.restored) propose(other, actor, 'agreement', 'shared-time');
    if (tick === 21 && pair.proposal?.kind === 'agreement') respond(actor, other, draw(actor, other, 165) < .8);
  }
}
