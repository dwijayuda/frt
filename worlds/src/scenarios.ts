import { agents } from './domain.ts';
import type { Action, AgentId, SceneId } from './domain.ts';

interface Lesson {
  name: string;
  symbol: string;
  title: string;
  intro: string;
  observation: string;
  explanation: string;
  challenge: string;
  options: readonly [string, string];
  answer: 0 | 1;
  why: string;
  theory: string;
}

export const lessons: Record<SceneId, Lesson> = {
  signal: {name: 'The hidden signal', symbol: 'signal', title: 'Same signal, different worlds',
    intro: 'Two agents run the same task in rival worlds. Send an input, compare their reports, then try a calibrated reading.',
    observation: 'First, send input 1. Read the task bit directly when you want to test the two explanations.',
    explanation: 'Ordinary reports describe the input in both worlds. A separate sensor reads the task bit itself. When it is calibrated above chance, its law can separate the rival explanations even when the first reading happens to agree.',
    challenge: 'A second radio repeats the original ordinary report. Does that settle which task mechanism is running?',
    options: ['Yes, there are two reports.', 'No, it repeats the same evidence.'], answer: 1,
    why: 'A duplicate does not observe any new part of the hidden state.', theory: 'AH04'},
  knowledge: {name: 'Two strangers', symbol: 'people', title: 'Knowing that someone knows',
    intro: 'Mira and Sol hold private interest bits. Try either agent’s perspective before they decide whether to share.',
    observation: 'Look at the room as Mira. Then let Sol disclose their bit or let the information stay private.',
    explanation: 'A mutual condition can hold without either person knowing it. Truthful public disclosure changes which worlds are compatible with the record. When both disclose under this public protocol, the two bits are publicly established.',
    challenge: 'If Mira tells only Sol their bit, is Sol’s bit automatically revealed to Mira?',
    options: ['Yes, both become informed.', 'No, the disclosure is directional.'], answer: 1,
    why: 'One recipient learns the disclosed bit. The reverse disclosure is a separate event.', theory: 'T05'},
  communication: {name: 'The quiet reply', symbol: 'chat', title: 'A reply has several explanations',
    intro: 'Play a conversation turn, then compare what the observer and the researcher can see.',
    observation: 'Ask for a reply. Try an optional disclosure or a turn with no reply.',
    explanation: 'In this toy interface, delays can reflect available time or comfort. Both synthetic histories agree. A disclosure is separately chosen and scoped; it provides no new authorization.',
    challenge: 'A delayed reply arrives. Can timing by itself distinguish a busy person from a hesitant one?',
    options: ['Yes, timing identifies the cause.', 'No, either could give the same timing.'], answer: 1,
    why: 'The observable delay pools multiple causes in the response channel.', theory: 'CI01'},
  order: {name: 'Different histories', symbol: 'history', title: 'Does the last signal matter?',
    intro: 'Send 1 then 0, rewind, and play the same inputs in reverse. Compare the two update rules.',
    observation: 'A signal updates both models. Finish two turns, then rewind and replay in reverse order.',
    explanation: 'The fixed Bayesian evidence multiplies likelihoods, so the order can cancel out. In the evolving model, each new input has a chance to overwrite an evaluator. Later signals therefore have different effects.',
    challenge: 'Two runs contain the same inputs. Must their evolving evaluators finish with the same distribution?',
    options: ['The order can change the outcome.', 'The counts settle it in both models.'], answer: 0,
    why: 'Likelihood factors commute here. The copy-or-retain operations need not commute.', theory: 'PP05'},
  provenance: {name: 'Echoes of evidence', symbol: 'layers', title: 'One observation or two?',
    intro: 'Two channels report the same result. Compare their origins before updating the task probability.',
    observation: 'Try the mirrored case first. Then compare genuinely independent sources and conflicting copies.',
    explanation: 'Duplicate reports carry one source’s evidence. The two-source update requires conditional independence, separately stipulated here. Conflicting copies trigger abstention.',
    challenge: 'A message is forwarded to a new group unchanged. Does the new platform alone make it independent?',
    options: ['The new platform makes a new source.', 'Origin still matters.'], answer: 1,
    why: 'Channel labels do not establish separate origin or statistical independence.', theory: 'CI05'},
  priorities: {name: 'Changing priorities', symbol: 'tune', title: 'When a choice changes',
    intro: 'Bundle A offers two units of workspace. B offers three units of time. Compare a change in what Sol values with a change in what Sol expects to receive.',
    observation: 'Introduce a shift. Then guarantee delivery and compare the choices again.',
    explanation: 'When both mechanisms multiply the same observed coefficient, ordinary menu choices agree. In this example, fixing delivered amounts removes the corresponding uncertainty and separates the two explanations.',
    challenge: 'Two people reverse an ordinary choice. Has a change in what they value been identified?',
    options: ['No, an expected consequence could also have changed.', 'Yes, the reversal settles the cause.'], answer: 0,
    why: 'Different weight and delivery changes can preserve the same effective comparison.', theory: 'MA01'},
  circle: {name: 'The social circle', symbol: 'network', title: 'The workshop commons',
    intro: 'A small community rotates offers for shared tasks. Each participant decides independently using their own rule.',
    observation: 'Advance an offer. Inspect one agent’s local perspective, or watch what happens after someone leaves.',
    explanation: 'An offer and a joint action are separate events. The task runs only if both people accept that particular offer. Withdrawal removes later offers involving that agent.',
    challenge: 'If Mira accepts and Sol passes, can the task proceed under this rule?',
    options: ['It proceeds from one acceptance.', 'Both need to accept the current offer.'], answer: 1,
    why: 'The model requires simultaneous scoped participation, regardless of earlier interactions.', theory: 'CI06'},
};

export const journey: SceneId[] = ['signal', 'knowledge', 'communication', 'order', 'provenance', 'priorities', 'circle'];

const names: Partial<Record<Action, string>> = {
  one: 'Send input 1', zero: 'Send input 0', anchor: 'Use calibrated sensor',
  'share-mira': 'Mira shares', 'share-sol': 'Sol shares', pass: 'Keep it private',
  reply: 'Reply voluntarily', disclose: 'Consider disclosure', boundary: 'Toggle disclosure boundary', withhold: 'Allow no reply',
  clarify: 'Ask a follow-up', mirror: 'Mirror one source', independent: 'Use independent sources',
  conflict: 'Show conflicting copies', shift: 'Change a hidden factor', guarantee: 'Toggle guaranteed delivery',
  tick: 'Advance an offer',
};

export function label(action: Action): string {
  return names[action] ?? agents[action.slice(6) as AgentId].name + ' leaves';
}

export const theories = [
  {id: 'T03', title: 'Mutual attraction can remain unknown', symbol: 'people',
    proof: 'Mutual attraction in the actual world plus a rival history in each actor’s observation class',
    status: 'Finite Lean countermodel under the declared observation semantics',
    summary: 'Each actor can be attracted to the other while still considering a nonreciprocal world possible.',
    assumptions: 'Knowledge ranges over admissible worlds giving the same observation. Private interest and a delivered signal are different variables.',
    path: 'FRT/Examples/Epistemic.lean'},
  {id: 'AW01', title: 'Actual change and recorded impressions', symbol: 'signal',
    proof: 'Fixed contact trace → unchanged unseen impressions → indistinguishable local inputs',
    status: 'Conditional Lean results for a finite contact trace',
    summary: 'Two worlds that agree on what an actor actually observes produce the same input to that actor’s deterministic policy. A hidden trait change can leave every recorded impression unchanged.',
    assumptions: 'The contact trace is held fixed and observations refresh the complete modeled quality vector on contact. World scheduling itself can reveal information outside this result.',
    path: 'FRT/Research/AutonomousTown.lean'},
  {id: 'AH04', title: 'Observational equivalence and calibrated evidence', symbol: 'signal',
    proof: 'AH01 → AH02 → AH03 → AH04', status: 'Exact Python reference; Lean closure in AH01',
    summary: 'The same ordinary trace law can hold under distinct latent dynamics. A calibrated observation of the actual task bit creates a separating witness.',
    assumptions: 'Binary task bit, known stationary sensor rates, common feasible actions. Conditional independence across fixed-world reads.',
    path: 'research/ALL-HORIZON.md'},
  {id: 'T05', title: 'Truthful public disclosure', symbol: 'people',
    proof: 'T01 knowledge factivity → T05 evidence refinement', status: 'Lean result; browser demonstration',
    summary: 'A truthful retained disclosure refines the observation cell. Initial mutual interest does not itself make either bit known.',
    assumptions: 'The public channel sends a truthful recorded bit. The toy agents retain its delivery.',
    path: 'docs/THEOREMS.md'},
  {id: 'CI01', title: 'Identical communication histories', symbol: 'chat',
    proof: 'Defined observation factors → CI01 adaptive trace equality → CI04 graph projection',
    status: 'Conditional Lean result; finite browser illustration',
    summary: 'Private inclination and context can differ even when observed conversations agree at each turn.',
    assumptions: 'Same public decisions, projected response factors, and an explicit disclosure scope.',
    path: 'research/COMMUNICATION.md'},
  {id: 'PP05', title: 'Path dependence and stationary evidence', symbol: 'history',
    proof: 'PP01 likelihood factors → PP04 evolving evaluator → PP05 lag contrast',
    status: 'Lean results and synthetic examples', summary: 'The fixed-state Bayesian evidence is permutation invariant. A copy-or-retain evaluator can respond to order.',
    assumptions: 'A fixed likelihood model, alternate evaluator dynamics, and a common synthetic input sequence.',
    path: 'research/PROBABILISTIC-PREFERENCE.md'},
  {id: 'CI05', title: 'Shared provenance and uncertainty', symbol: 'layers',
    proof: 'Source reconciliation → duplicate invariance → conditional evidence update',
    status: 'Lean duplicate-invariance result; exact finite example',
    summary: 'Two visible messages can carry a single source’s information. Independent sources need a separately justified assumption.',
    assumptions: 'Supplied source IDs, known report accuracy, equal initial probability.',
    path: 'FRT/Research/CommunicationProvenance.lean'},
  {id: 'MA01', title: 'Weights and beliefs about consequences', symbol: 'tune',
    proof: 'Common coefficients → equal best sets → anchored comparison',
    status: 'Lean result under the declared representation',
    summary: 'Observed choices can agree even if one world changes weights and the other changes expected consequences.',
    assumptions: 'Two attributes, additive evaluated coefficients and a specific known-consequence intervention.',
    path: 'research/MULTIDIMENSIONAL-PREFERENCES.md'},
  {id: 'CI06', title: 'Voluntary coordination', symbol: 'network',
    proof: 'Consent ledger → eligible parties → conditional allocation',
    status: 'Lean allocation evidence; illustrative stochastic browser policies',
    summary: 'A joint task requires separate grants. Withdrawal can remove a formerly feasible activity.',
    assumptions: 'Position is decorative. Pair rotation, policy, availability and preferences are declared.',
    path: 'FRT/Research/VoluntaryScheduling.lean'},
];
