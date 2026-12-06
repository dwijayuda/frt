export const sourceRevision = '7b9c051aa292669bb703bc940b2569d579ed6b81';
export const sourceRoot = `https://github.com/dwijayuda/frt/blob/${sourceRevision}`;

export type Lesson = {
  id: string; name: string; title: string; intro: string; topic: string; icon: string;
  choices: readonly [string, string]; answer: number; explanation: string; takeaway: string;
  theorem: string; declaration: string; source: string; assumption: string; fixture: string;
};

export const lessons: readonly Lesson[] = [
  {
    id: 'reciprocity', name: 'Private feelings', title: 'Can both people like each other without knowing it?',
    intro: 'Mira and Jules each know how they feel. Their feelings toward each other are private.',
    topic: 'Possible worlds', icon: 'heart',
    choices: ['Yes, they can both be unsure', 'No, they would both know'], answer: 0,
    explanation: 'In the starting world they both like each other. From either agent’s perspective, there is still a possible world where the other person does not feel the same.',
    takeaway: 'Something can be true in the actual world while an agent has too little information to know it.',
    theorem: 'T01–T03', declaration: 'mutual_attraction_without_knowledge', source: 'FRT/Examples/Epistemic.lean',
    assumption: 'Each agent observes their own attraction only. All four fictional worlds are admissible.',
    fixture: 'worlds',
  },
  {
    id: 'same-signal', name: 'Same signal, different world', title: 'Can a message tell two different stories?',
    intro: 'Jules receives exactly the same message in two worlds. Mira’s private feeling differs.',
    topic: 'Identifiability', icon: 'layers',
    choices: ['One message can identify the feeling', 'The feeling cannot be identified'], answer: 1,
    explanation: 'Both worlds produce the same message. A decoder given only that message must give the same answer in both worlds, so it cannot always be right.',
    takeaway: 'Equal observations can leave different underlying states possible.',
    theorem: 'T02', declaration: 'identifiable_iff_fiberConstant', source: 'FRT/Theorems/Identifiability.lean',
    assumption: 'The recorded message is the same in both worlds. No additional information is supplied to Jules.',
    fixture: 'decoder',
  },
  {
    id: 'mechanisms', name: 'Discovery or change', title: 'Did the interaction reveal something, or change it?',
    intro: 'Run the same activities through three fictional mechanisms and compare what each one reports.',
    topic: 'Competing mechanisms', icon: 'split',
    choices: ['Ordinary reports always tell them apart', 'Different mechanisms can agree'], answer: 1,
    explanation: 'The transformation and reporting-shift mechanisms can have identical ordinary report laws. A separate state observation can distinguish them in this example.',
    takeaway: 'A change in a report can come from a changed state or a changed way of reporting.',
    theorem: 'T08 · T11–T13 · V02-T03', declaration: 'transformation_shift_adaptively_equivalent', source: 'FRT/Examples/Adaptive.lean',
    assumption: 'Each mechanism uses the same public policy and sized binary reporting channel. The optional anchor directly reads the toy state.',
    fixture: 'weights',
  },
  {
    id: 'feedback', name: 'More interaction', title: 'Can better questions break a tie?',
    intro: 'Compare full transcript distributions under a fixed action and a rule that responds to earlier reports.',
    topic: 'Adaptive policies', icon: 'loop',
    choices: ['A public rule can always separate them', 'Some ties survive public feedback'], answer: 1,
    explanation: 'A common policy multiplies each possible transcript by the same action weight in both models. Matching fixed-action laws remain matched when feedback uses the same public information.',
    takeaway: 'A different policy or hidden observation can change the problem; a shared public rule does not break this equivalence.',
    theorem: 'V02-T01–T03', declaration: 'adaptive_equivalence', source: 'FRT/Stochastic/Controlled.lean',
    assumption: 'The policy reads only the public prefix. The seed-aware comparison explicitly changes that information.',
    fixture: 'feedback',
  },
  {
    id: 'bounds', name: 'Knowing a range', title: 'What can you conclude from an imperfect report?',
    intro: 'Move the observed count and error budget to see which true population counts remain possible.',
    topic: 'Partial identification', icon: 'range',
    choices: ['There can be a whole range of answers', 'There must be one exact answer'], answer: 0,
    explanation: 'At a fixed error budget, the smallest and largest possible counts have explicit witness tables. If the reported count exceeds the population total, no table fits.',
    takeaway: 'A sharp population range is not an individual prediction or a confidence interval.',
    theorem: 'V02-T06–T08', declaration: 'prevalence_interval', source: 'FRT/Measurement/Partial.lean',
    assumption: 'Ten units, an aggregate error cap and no individual labels. Drift controls exhibit an outer restriction rather than the sharp prevalence interval.',
    fixture: 'bounds',
  },
  {
    id: 'order', name: 'Order of events', title: 'Can the same actions lead somewhere different?',
    intro: 'Apply Set and Toggle to the same starting state. Then replay them in the opposite order.',
    topic: 'Path dependence', icon: 'path',
    choices: ['Yes, action order can matter', 'No, the same actions give the same result'], answer: 0,
    explanation: 'Set followed by Toggle ends off. Toggle followed by Set ends on. The actions do not commute.',
    takeaway: 'Comparing endpoints requires the sequence of interactions, not just a count of them.',
    theorem: 'T07', declaration: 'same_actions_different_outcomes', source: 'FRT/Examples/Dynamics.lean',
    assumption: 'Set makes the binary state true and Toggle reverses it. Both orders start false.',
    fixture: 'order',
  },
  {
    id: 'preferences', name: 'Changing preferences', title: 'Does a different choice mean a different preference?',
    intro: 'Compare a changed ranking with a changed menu. Either can produce a different visible choice.',
    topic: 'Preference change', icon: 'arrows',
    choices: ['Yes, a different choice proves reversal', 'No, the available alternatives matter'], answer: 1,
    explanation: 'A fixed ranking can yield a different choice if only one alternative is available. Under the strict-best rule with both alternatives always available, choosing opposite alternatives establishes reversal.',
    takeaway: 'Read choices together with what was available and the assumed selection rule.',
    theorem: 'T06 · P03-T01–T02', declaration: 'interaction_reverses_preference', source: 'FRT/Examples/Dynamics.lean',
    assumption: 'Two alternatives and a strict comparison in the reversal case. No numerical utility or psychological inference.',
    fixture: 'preference',
  },
];

export function theoremLink(lesson: Lesson) {
  return `${sourceRoot}/${lesson.source}`;
}
