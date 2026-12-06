# v0.2 controlled model and mechanism ontology

The [v0.1 specification](SPECIFICATION.md) allows arbitrary histories and nondeterministic admissibility. The optional controlled model is finite and probabilistic. It uses nonnegative integer weights with proved positive normalizers, so calculations are exact rational probabilities. No new package dependency or toolchain change is required.

## State, timing and information

Let X, A and O be nonduplicated finite indices for modeled state, complete action profiles and joint public records. A can represent constrained simultaneous choices of several agents. The existing [Snapshot](../FRT/Core/Transition.lean) supplies an interpretable mapping from X to individual states, typed preferences, directed relationships, shared state and context. State can also carry exogenous inputs or an encoded history up to a fixed horizon. The kernel is defined on this supplied state. An implementation that retains only a current summary assumes that summary is sufficient. The framework does not imply a Markov law for interpersonal observables.

At entry, draw x from the normalized initial weights. There is initially an empty modeled transcript. For a public prefix h, a common policy chooses a using weights depending on h or a declared projection of h. Exogenous interventions replace the action rule with a specified schedule, without conditioning on the probability that an action was chosen. Then the model draws next state y, generates record o and appends (a,o) to h. The joint next-state/report kernel admits transition × measurement construction. In this construction the measurement kernel may depend on the old state, action and new state in the same round.

Individual local records and the analyst-visible record are distinct projections of the declared public transcript; the projections need not expose the same components. `CausalPolicy.fromRecord` takes a projection explicitly. If a policy can use an independent private signal or hidden seed, the public factorization generally fails unless the signal is included in the observation law being compared. Policy randomization is fresh conditional on its declared information. It supplies no hidden-state-dependent common random seed. Action permissions at the public prefix are a separate predicate. `CausalPolicy.Respects` requires prohibited actions to have zero weight. Exogenous comparison and the proof do not supply ethical permission. If feasibility varies by model or hidden state, compare genuinely common rules, or include the feasibility signal or enforcement in the model. The seed-dependent counterexample shows the risk of hiding such enforcement inside a policy.

Each model has initial mass I>0 and joint step mass D>0. Each policy has action mass P>0. A trajectory at length n has denominator I(PD)^n. Equal raw weights represent equal probabilities for models with a common scale, as used in the Lean theorem. Equivalent rational encodings at different scales could be rescaled to compare them. The paper states the common-scale result actually checked.

## Mechanisms

| ID | Meaning | Variables that can change and discriminating evidence |
|---|---|---|
| D0 | Discovery of an invariant property | Hold target projection and dynamics invariant. Vary information, test whether an independently anchored state measure remains stable. |
| D1 | Learning an existing preference | Hold the person's criterion and alternatives fixed, change what an observer can infer about the ranking. Collect a prespecified stable criterion and opportunities to observe choice. |
| D2 | Preference transformation | Change which comparison a person endorses for held-fixed alternatives and criterion definition. Repeated anchor choices and report calibration can distinguish some models. |
| D3 | Individual-state transformation | Change a named individual component while observing that component with justified measurements. |
| D4 | Directed or shared relational transformation | Change a directed or shared property. Distinguish the dyad-level variable from two possibly differing perspectives. |
| D5 | Contextual change | Change opportunities, constraints or exogenous demands. Test context-matched comparisons and possible spillovers. |
| D6 | Reporting or measurement change | Change the channel from a fixed state or evaluation to expressed report, including calibration, selective disclosure and measurement drift. Use independent checks of the reporting process where defensible. |
| D7 | Construct reconceptualization | Change the intended content or dimension of an evaluation. Item interpretation and cognitive interviews can detect changes in meaning. A single common numerical scale then needs independent justification. |
| D8 | Hybrid co-evolution | Allow several components to change together and affect future actions. Explain which exclusions or additional measures make particular components distinguishable. |

Useful distinctions include evaluator i, evaluated object x, criterion c, evaluation v(i,x,c,t), relationship property R, measurement law M and expression o. A person's change in criterion belongs to their state or preference dynamics. An instrument's modified interpretation of the same criterion belongs to the measurement model. Reprioritization may arise at either layer. The data need independent leverage to tell them apart.

The runnable binary models specialize D0 (fixed discovery), D4 (action overwrite), D6 (fixed state with action-dependent reports), and a D8 illustration (persistent latent state with action-dependent creation and memory, combined with noisy reporting). The optional anchor reveals only the specified binary state in these examples. It illustrates a sufficient separation condition under a stipulated anchor, with no claim that a human relationship construct has such a channel.
