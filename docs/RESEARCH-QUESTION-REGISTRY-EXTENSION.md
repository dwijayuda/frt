# FRT research question registry — additional families X01–X16

## RC1 extension reconciliation

All 16 extension IDs are individually covered by the [123-question semantic review](rc1/QUESTION-REVIEW.md) and [structured crosswalk](rc1/question-review.json), with prior status, later evidence and scope qualifications retained. This original document is preserved as historical registry evidence. Do not interpret the later accepted stages as validating unrestricted, empirical or open questions.


Companion to the [question registry](RESEARCH-QUESTION-REGISTRY.md). All sixteen entries have individual source-level semantic reviews; new IDs are editorial. X01 is a source-located established result; X02–X16 are open targets, with related registry IDs only (not proofs). All counterexamples described as related are restricted to the linked models; proposed real-world illustrations are not findings. Evidence categories refer to the main registry; new literature gaps are deliberately left open.

## X01 — What conditions preserve strict preference when a weak relation changes?

**Status:** Formal

**Applicability review:** Exact theorem · [individual premise review](registry-audit/SEMANTIC-V-X.md).

- **Related research / declarations:** T06; [`FRT.strict_invariant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Core/Transition.lean#L43)
- **Answer / gap:** Pointwise equivalent weak relations induce the same strict comparison for every pair.
- **Assumptions or required design:** For all x,y, p x y iff q x y; Strict p x y is p x y and not p y x; no utility scale or completeness assumed.
- **Witness / limitation:** Matching observed choices alone does not imply pointwise equivalence; P01 separate reversal witness.
- **Evidence:** E0/E2; mathematical comparator, not validation.
- **Next research obligation:** Find weaker sufficient conditions if useful; no new proof required for given result.
- **Source:** [Exact source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Core/Transition.lean#L43)

## X02 — How does interpersonal trust form, calibrate and recover after betrayal?

**Status:** Open

**Applicability review:** Open target · [individual premise review](registry-audit/SEMANTIC-V-X.md).

- **Related research / declarations:** K06, K10, P11, O08
- **Answer / gap:** Trust calibration and repair dynamics remain unestablished.
- **Assumptions or required design:** Define reliability beliefs, reliance, vulnerability and actual trustworthiness separately; K06 truthful delivery and K10 lineage rely on specific record maps.
- **Witness / limitation:** Reassuring duplicate reports add no independent lineage; need-based reliance versus trust is a conceptual rival, not tested model.
- **Evidence:** E1/E7; fresh trust literature review needed.
- **Next research obligation:** Compare trust learning and strategic-report mechanisms, ethical longitudinal measures.

## X03 — When does jealousy or fear of losing a partner change behavior?

**Status:** Open

**Applicability review:** Open target · [individual premise review](registry-audit/SEMANTIC-V-X.md).

- **Related research / declarations:** P07, S06, S11
- **Answer / gap:** No identified jealousy mechanism or beneficial-response claim.
- **Assumptions or required design:** Define perceived rival, actual alternatives, affect and entitlement separately; P07/S11 ambiguity conditional on binary evaluation or edge model.
- **Witness / limitation:** Matching choice under different opportunity may mask differences, but affect is not a state in these theorems.
- **Evidence:** E7/E8; specific literature gap.
- **Next research obligation:** Model affect with rival interpretations and protect independent scope.

## X04 — How do loneliness, belonging and social isolation interact with relationships?

**Status:** Open

**Applicability review:** Open target · [individual premise review](registry-audit/SEMANTIC-V-X.md).

- **Related research / declarations:** S01, S15, O09
- **Answer / gap:** No causal or measurement theory linking network ties to loneliness/belonging or wellbeing.
- **Assumptions or required design:** Typed topology, accessible support, subjective isolation and chosen solitude distinct; S01 restricted partition invariance, S15 joint ambiguity.
- **Witness / limitation:** Tie-count example is conceptual illustration, not a proved loneliness result.
- **Evidence:** E11/E15; direct loneliness evidence not reviewed here.
- **Next research obligation:** Validate separate social and subjective measures across populations.

## X05 — How do friendship and family ties evolve independently of romantic ties?

**Status:** Open

**Applicability review:** Open target · [individual premise review](registry-audit/SEMANTIC-V-X.md).

- **Related research / declarations:** S01, G05, O05
- **Answer / gap:** Nonromantic longitudinal mechanisms are open; typed tie/membership edits and candidate episode frames give only structural separation.
- **Assumptions or required design:** Explicit role/layer types, permitted edits, life-course context and independent scopes; G05 SR5 candidate not accepted in this registry.
- **Witness / limitation:** Closing episode need not remove independent layer in candidate protocol; not evidence about family evolution.
- **Evidence:** E10/E11; limited construct comparators.
- **Next research obligation:** Compose nonromantic fixtures under approved stages and validate longitudinally.

## X06 — What distinguishes attraction, attachment, dependence, and practical persistence?

**Status:** Open

**Applicability review:** Open target · [individual premise review](registry-audit/SEMANTIC-V-X.md).

- **Related research / declarations:** P01, A05, O04
- **Answer / gap:** Attraction, attachment, dependence and physical persistence need distinct validated measures; no joint identification yet.
- **Assumptions or required design:** P01 report flags and A05 fixed-intent relocation model restricted; define actual attachment, housing/costs, alternatives and invariant measures.
- **Witness / limitation:** Continuing co-residence could reflect blocked relocation; no inference of attachment from that alone.
- **Evidence:** E7/E9/E10; attachment literature requires method audit.
- **Next research obligation:** Compare causal and measurement rivals with safety constraints.

## X07 — Can social power, dependency or coercion invalidate inferred voluntary choice?

**Status:** Open

**Applicability review:** Open target · [individual premise review](registry-audit/SEMANTIC-V-X.md).

- **Related research / declarations:** A02, A06, O15
- **Answer / gap:** Power and coercion may invalidate assumed voluntary choice; FRT guard and controller countermodel do not detect them.
- **Assumptions or required design:** Trusted scope and actual freedom to refuse, power/threats, alternatives, external identity and safety; A06 specified routing only.
- **Witness / limitation:** Same performed replay may mask alternative controller; not evidence of coercion in a person.
- **Evidence:** E9/E12; coercion and safety literature gap.
- **Next research obligation:** Safety-led governance, credible voluntary measures, no coercive interventions.

## X08 — How do digital platforms, algorithms and online identity shape acquaintance?

**Status:** Open

**Applicability review:** Open target · [individual premise review](registry-audit/SEMANTIC-V-X.md).

- **Related research / declarations:** K09, S09, S13
- **Answer / gap:** Digital platform exposure/identity and algorithmic effects unestablished.
- **Assumptions or required design:** Separate algorithmic exposure, identity, response, local choice and reporting; S09 fixed urn kernel, K09 fixed factors, S13 restricted mechanisms.
- **Witness / limitation:** Same popularity trace with different response ranks is a toy witness, not algorithm audit.
- **Evidence:** E11/E14; platform-specific evidence gap.
- **Next research obligation:** Compare platform-specific exposure models with privacy-preserving authorized data.

## X09 — Can repair of a relationship restore trust without restoring the relationship?

**Status:** Open

**Applicability review:** Open target · [individual premise review](registry-audit/SEMANTIC-V-X.md).

- **Related research / declarations:** A04, L04, O08
- **Answer / gap:** Trust repair independent of reconciliation is a conceptual distinction, not a theorem about repair effects.
- **Assumptions or required design:** Separate reparative act, trustworthiness, harm, current permission and episode; A04 close and L04 priorities restricted.
- **Witness / limitation:** Closed episode and separately permitted action may coexist in model, no owed contact or forgiveness.
- **Evidence:** E9/E17; repair-specific evidence not audited.
- **Next research obligation:** Model independent reparative action and plural reasons without mandating reconciliation.

## X10 — How does unequal resource access affect relationship dependence and bargaining?

**Status:** Open

**Applicability review:** Open target · [individual premise review](registry-audit/SEMANTIC-V-X.md).

- **Related research / declarations:** S02, S04, A05, O06
- **Answer / gap:** No general bargaining/welfare theorem for unequal resources or dependence.
- **Assumptions or required design:** Shared ownership/capacity, legitimate control, feasible safe exit, voluntary bargaining and alternative access; S02 one-credit and A05 relocation toy models.
- **Witness / limitation:** Individual feasibility may fail jointly, not a causal estimate of economic dependence.
- **Evidence:** E12/E8; bargaining-specific review needed.
- **Next research obligation:** Derive bargaining and resource alternatives with refusal and autonomy.

## X11 — How do life events and shocks change relationship trajectories?

**Status:** Open

**Applicability review:** Open target · [individual premise review](registry-audit/SEMANTIC-V-X.md).

- **Related research / declarations:** P06, S17, G03
- **Answer / gap:** No population-level causal model of life-event or stress shocks.
- **Assumptions or required design:** Timing, exogenous context, heterogeneity and resource changes; P06 deterministic commutation condition and S17 recurrence separate.
- **Witness / limitation:** Noncommuting toy actions differ by order; not a life-event prediction.
- **Evidence:** E7/E15; no FRT validation.
- **Next research obligation:** Specify competing stress/context pathways and longitudinal designs.

## X12 — How do language, misunderstanding and different local meanings affect connection?

**Status:** Open

**Applicability review:** Open target · [individual premise review](registry-audit/SEMANTIC-V-X.md).

- **Related research / declarations:** K06, K10, G02
- **Answer / gap:** No general language/pragmatics or cultural interpretation model.
- **Assumptions or required design:** Local meaning, context, truth, noise and privacy; K06 truthfulness and G02 request-address/feedback assumptions.
- **Witness / limitation:** Learned cue can fail under changed meaning in a model; no universal communication advice.
- **Evidence:** E1/E20; communication-specific empirical review needed.
- **Next research obligation:** Compare stable vs shifting interpretation with authorized observation.

## X13 — When does a relationship help or hinder independent identity and autonomy?

**Status:** Open

**Applicability review:** Open target · [individual premise review](registry-audit/SEMANTIC-V-X.md).

- **Related research / declarations:** P10, G03, G04, O09
- **Answer / gap:** Identity/autonomy changes and wellbeing from relationships remain unvalidated.
- **Assumptions or required design:** Agent-selected ends, comparable target weights, accessible routes, actual scopes; G03 finite preparation and G04 candidate ledger separation only.
- **Witness / limitation:** Delivered preparation not achievement; portable skill not guaranteed opportunity; no measured identity effect.
- **Evidence:** E9/E15; construct comparators only.
- **Next research obligation:** Define independent development/identity and rival welfare mechanisms.

## X14 — Can a model represent multiple simultaneous commitments without assuming exclusivity?

**Status:** Open

**Applicability review:** Open target · [individual premise review](registry-audit/SEMANTIC-V-X.md).

- **Related research / declarations:** A04, G05, G06, L04
- **Answer / gap:** General overlapping commitments without exclusivity not accepted; candidate slot/frame structure and plural priority graph address subclaims.
- **Assumptions or required design:** Complete valid catalog and initialization, distinct scopes, independent duties, shared stock, optional explicit exclusivity; G05/G06 candidates.
- **Witness / limitation:** Shared resources and overlap can break independent composition; no normative preference for one arrangement.
- **Evidence:** E17/E12; normative perspectives and synthetic evidence only.
- **Next research obligation:** Prove multi-slot overlap and optional exclusivity, withdrawal ordering and composition.

## X15 — How do privacy choices and selective disclosure change social learning?

**Status:** Open

**Applicability review:** Open target · [individual premise review](registry-audit/SEMANTIC-V-X.md).

- **Related research / declarations:** K05, K06, K11, A02
- **Answer / gap:** Endogenous privacy and learning tradeoffs remain unresolved despite scoped delivery and filter primitives.
- **Assumptions or required design:** Allowed record projection, trusted lineage, private inputs, revocable scope, retention and non-disclosure; K06 append, K11 chronology, A02 guard conditional.
- **Witness / limitation:** Truth delivered to one need not be known by other; privacy not mere missing data or failure.
- **Evidence:** E1/E9; no general evidence for disclosure benefits.
- **Next research obligation:** Analyze authorized observation policies with separate privacy and missingness.

## X16 — How do moral or religious commitments affect incompatible preferences and choices?

**Status:** Open

**Applicability review:** Open target · [individual premise review](registry-audit/SEMANTIC-V-X.md).

- **Related research / declarations:** L04, L05, O05, O07
- **Answer / gap:** No universal causal or normative answer about moral/religious commitments and choice; plural priorities and cross-account knowledge are formal structures.
- **Assumptions or required design:** Declared accounts, eligible menu, cited reasons, nonempty views, actual institutional authority separate from permission; L04 graph/L05 Cartesian interpretation assumptions.
- **Witness / limitation:** Same facts may leave disagreement; no moral ranking of people or theological conclusion.
- **Evidence:** E13/E17/E20; empirical and theological claims must remain separate.
- **Next research obligation:** Compare scoped perspectives and population measures; keep empirical and normative claims distinct.
