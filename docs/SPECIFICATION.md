# Mathematical specification

## Information and truth

Let A be any agent type, H a type of candidate complete histories, O an information-record type, and V ⊆ H the admissible histories. Time is the natural numbers. An information model gives a record o(i,t,h) ∈ O for agent i at t in history h. The modeler declares exactly what it contains. At a fixed time, equality of records gives an equivalence relation. Use tagged records when agents have different observation alphabets. Candidate histories can encode arbitrary past dependence, exogenous context or different initial conditions.

For a history predicate p, K(i,t,p,h) means p holds at every h′ ∈ V with o(i,t,h′) = o(i,t,h). At h ∈ V this is factive. The modal properties describe ideal closure under the given semantics. They do not model a person's reasoning capacity. Mutual knowledge quantifies over group members. Common knowledge quantifies over endpoints of finite chains of admissible worlds connected by group members' indistinguishability, including zero steps at admissible worlds. No belief update rule or probability measure is implicit.

A target f : H → Y is identified on a chosen population if it is constant on information fibers of that population. To use a subset, take H to be its subtype. The image-domain decoder avoids assigning a value at unreachable records. Equal records with different target values preclude any decoder, even one selected with full model knowledge. Model-relative identifiability, practical estimation, causal identification and discrimination between model classes are separate questions.

## Dynamics and alternatives

A trajectory has a state at each natural time, a simultaneous agent-action profile at each step, and an exogenous event at each step. An optional transition system constrains the initial state, profile feasibility and the next state. Each constraint can inspect the finite past as a chronological prefix. The transition is relational and can allow zero, one or multiple successors. In an epistemic model over trajectories, use the resulting admissibility predicate and separately specify what records reveal.

A state can comprise individual states X(i), preference relations P(i), directed relations R(i,j), a shared state and context E. Time and state can both index weak preference relations. Strict preference is one direction without the reverse. Reflexivity and transitivity are explicit assumptions when used. Choices are feasible actions or optional selections, with abstention representable separately. Reports, attraction, commitment, agreement and consent are distinct variables or predicates. None forces another throughout the model class.

For an explicitly declared compatibility projection C on latent states, a discovery model keeps C invariant on its allowed transitions while records may evolve. A transformation model permits some transition or admissible sequence changing C. To distinguish the mechanisms, fix the target and its observation mapping, the reference policy, and the intervention family. Same observed trajectories under one policy gives no guarantee of equivalence under another. Persistence of a latent construct, numerical fit, and a psychological claim of compatibility each require their own evidence.

## Repeated noisy reports

A finite open-loop policy supplies a list of actions conditional on the entry seed. The two mechanisms apply the same schedule and each emits one binary report per round. Conditional on the latent trace, report bits are independently emitted with a shared positive-total symmetric channel, with match and flip weights m and f. The probability of a report sequence is its product weight divided by (m + f) raised to the horizon. Quantify over policies in a declared permitted family. Compare report laws at a fixed seed and schedule. See the [identification note](../research/NOISY-IDENTIFICATION.md) for the exact characterization and calibration countermodel.

The executable [finite checker](../FRT/Finite/Formula.lean) covers Boolean atoms, negation, conjunction and arbitrarily nested individual or mutual knowledge with complete finite enumerations. Common knowledge in the semantics quantifies over paths of arbitrary finite length. The executable checker evaluates finite nesting, including depth-two countermodels.

## Claims

See [assumptions](ASSUMPTIONS.md), the [theorem registry](THEOREMS.md) and [research questions](../research/QUESTIONS.md).

## Finite preference and heterogeneous moment extension

The [mathematical continuation](../research/MULTIDIMENSIONAL-PREFERENCES.md) defines the observation interfaces, weak identified sets, unit and scale assumptions, exposure restrictions, and exact moment identity. Private belief, preference, observed behavior and authorization remain distinct state and observation components.

The [communication specification](../research/COMMUNICATION.md#implemented-slice) separates a private state, explicit round choices, the evidence channel and deterministic adaptive control. Trust, intimacy and multidimensional personal characteristics remain research constructs requiring independent measurement.

The integrated [acceptance record](RELEASE-ACCEPTANCE.md) specifies the audience, provenance, scheduling and abstention semantics. The [synthetic reasoning interface](REASONING-INTERFACE.md) states input and output contracts separately from the formal proof model.
