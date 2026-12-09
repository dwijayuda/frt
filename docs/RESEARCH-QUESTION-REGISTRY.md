# FRT research question registry

Version 0.2-draft · 9 December 2026 · editorial research index (not a new formal release)

Accepted reference: [acfabe12870058e8914c284a50d1da6953d6300e](https://github.com/dwijayuda/frt/commit/acfabe12870058e8914c284a50d1da6953d6300e). Active SR5 candidate: [77248345cbd1742fc215997c6cddb3897cd2a4f8](https://github.com/dwijayuda/frt/commit/77248345cbd1742fc215997c6cddb3897cd2a4f8); not accepted. [Reassessment branch](https://github.com/dwijayuda/frt/tree/b99b77c4af75a55e0bf6162ca62804aea1d89274).

## Reading rules

This documentation-only candidate retains all 107 original question IDs. See [source audit](RESEARCH-QUESTION-REGISTRY-AUDIT.md) for declaration-level checks, corrections and added question families. The audit is authoritative where it conflicts with this imported initial index; acceptance requires substantive review of assumptions, not name matching alone.

Formal = conditional theorem; Counterexample = verified possibility/nonimplication; Protocol = guarantee of a designed system; Analytical = argument or finite checks, not a Lean theorem for the stated target; Candidate = unaccepted SR5; Open = target not established. Evidence IDs are external comparators or construct evidence, not direct empirical validation of FRT. The declarations below are source-local identifiers paired with module paths, not claimed fully qualified Lean names. Related declarations in open/analytical entries are not proofs of those targets. The source-local identifiers in the imported index have now been cross-matched against pinned source. Source-located links below distinguish modules and candidate commits. The audit checks source existence, not full proof semantics or every implicit assumption.

**Scope:** 107 original question families plus 16 extension entries (123 total), 21 evidence categories. Representative mapping, not an exhaustive inventory of all declarations or every possible human relationship question. No fresh Lean build, external peer review, independent full-text literature audit or human data collection. VR source links are pinned to the separate research snapshot b99b77c4af75a55e0bf6162ca62804aea1d89274. Evidence links inherited from the initial registry may still refer to main or external sources. IDs are new editorial identifiers; they do not supersede FRT theorem IDs.

## Status summary — original 107 entries

| Status | Questions |
|---|---:|
| Formal | 41 |
| Counterexample | 24 |
| Protocol | 12 |
| Analytical | 10 |
| Candidate | 3 |
| Open | 17 |

## Questions

For 16 additional question families (including trust, loneliness, power, nonromantic relationships, digital contexts and a missing formal invariance result), see [extension X01–X16](RESEARCH-QUESTION-REGISTRY-EXTENSION.md). The total candidate index is 123 question families, including 15 newly open questions and one formal result; the status table above describes the original 107 rows only.

### Knowledge

#### K01 — Can mutual attraction exist without either person knowing?

**Status:** Counterexample · **Research IDs:** T03

- **Result:** Mutual attraction does not entail either person's knowledge.
- **Lean module(s):** Examples/Epistemic
- **Declaration(s):** mutual_attraction_without_knowledge; attraction_not_identifiable
- **Assumptions:** Admissible histories and equal-record information cells.
- **Counterexample / witness:** Actual mutual world shares each person's record with a unilateral alternative.
- **Evidence:** E1 (see evidence index).
- **Next obligation:** Operationalize attraction and observer records; distinguish uncertainty from false belief.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Examples/Epistemic:mutual_attraction_without_knowledge`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L29) · [`Examples/Epistemic:attraction_not_identifiable`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L68)
- **Sources:** [Epistemic.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K02 — Does mutual knowledge entail common knowledge?

**Status:** Counterexample · **Research IDs:** T03; F02

- **Result:** Common entails mutual, not conversely.
- **Lean module(s):** Epistemic/Knowledge; Examples/Modal; Examples/Epistemic
- **Declaration(s):** common_implies_mutual; mutual_knowledge_can_fail_at_second_level; mutual_without_common
- **Assumptions:** Ideal equivalence semantics, admissible actual world.
- **Counterexample / witness:** Two-agent reachability reaches a world where the fact fails.
- **Evidence:** E1 (see evidence index).
- **Next obligation:** Bounded cognition and imperfect higher-order beliefs.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Epistemic/Knowledge:common_implies_mutual`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L58) · [`Examples/Modal:mutual_knowledge_can_fail_at_second_level`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Modal.lean#L19) · [`Examples/Epistemic:mutual_without_common`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L53)
- **Sources:** [Knowledge.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean) · [Modal.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Modal.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K03 — When can hidden properties be recovered perfectly from records?

**Status:** Formal · **Research IDs:** T02

- **Result:** Exact identification iff the target is constant on every observation fiber.
- **Lean module(s):** Theorems/Identifiability
- **Declaration(s):** identifiable_iff_fiberConstant; totalDecoder_of_fiberConstant; no_image_decoder
- **Assumptions:** Fixed model domain; target and record functions; correctness throughout domain. Image decoder uses classical choice; total decoder also requires a fallback target value.
- **Counterexample / witness:** Equal records, opposite target values forbid a decoder.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Empirically delimit admissible worlds and observable features.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Theorems/Identifiability:identifiable_iff_fiberConstant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Theorems/Identifiability.lean#L14) · [`Theorems/Identifiability:totalDecoder_of_fiberConstant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Theorems/Identifiability.lean#L25) · [`Theorems/Identifiability:no_image_decoder`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Theorems/Identifiability.lean#L36)
- **Sources:** [Identifiability.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Theorems/Identifiability.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K04 — When is knowledge truthful and closed under implication?

**Status:** Formal · **Research IDs:** T01

- **Result:** Factivity and introspection follow in ideal information cells.
- **Lean module(s):** Epistemic/Knowledge
- **Declaration(s):** sameRecord_equivalence; knows_factive; knows_distribution; knows_positive; knows_negative
- **Assumptions:** Actual admissibility, equality of records, ideal knowledge definition.
- **Counterexample / witness:** Inadmissible actual worlds can make factivity inapplicable.
- **Evidence:** E1 (see evidence index).
- **Next obligation:** Model fallible beliefs and nonideal cognition separately.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Epistemic/Knowledge:sameRecord_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L19) · [`Epistemic/Knowledge:knows_factive`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L27) · [`Epistemic/Knowledge:knows_distribution`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L34) · [`Epistemic/Knowledge:knows_positive`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L38) · [`Epistemic/Knowledge:knows_negative`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L42)
- **Sources:** [Knowledge.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K05 — Can knowledge be lost over time?

**Status:** Formal · **Research IDs:** T04

- **Result:** Persistence requires refinement, invariant target and fixed domain.
- **Lean module(s):** Epistemic/Change; Examples/Evidence
- **Declaration(s):** knowledge_persists; forgetting_loses_knowledge; changing_fact_loses_knowledge; expanding_admissibility_loses_knowledge
- **Assumptions:** Later records refine earlier ones; same target/domain.
- **Counterexample / witness:** Drop any condition to obtain a loss of knowledge.
- **Evidence:** E1 (see evidence index).
- **Next obligation:** Model actual memory and evolving targets.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Epistemic/Change:knowledge_persists`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean#L11) · [`Examples/Evidence:forgetting_loses_knowledge`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L39) · [`Examples/Evidence:changing_fact_loses_knowledge`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L46) · [`Examples/Evidence:expanding_admissibility_loses_knowledge`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L56)
- **Sources:** [Change.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean) · [Evidence.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K06 — Does a disclosure guarantee knowledge?

**Status:** Formal · **Research IDs:** T05

- **Result:** Truthful delivery under all compatible histories can establish knowledge; mere assertion cannot.
- **Lean module(s):** Epistemic/Change; Examples/Evidence
- **Declaration(s):** appendSignal_preserves_knowledge; knowledge_from_truthful_delivery; assertion_without_truth; selective_disclosure
- **Assumptions:** Retained records and stipulated truthfulness.
- **Counterexample / witness:** Constant false assertion; asymmetric delivery.
- **Evidence:** E1 (see evidence index).
- **Next obligation:** Calibrated credibility, selective reporting, memory.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Epistemic/Change:appendSignal_preserves_knowledge`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean#L22) · [`Epistemic/Change:knowledge_from_truthful_delivery`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean#L27) · [`Examples/Evidence:selective_disclosure`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L20) · [`Examples/Evidence:assertion_without_truth`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L31)
- **Sources:** [Change.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean) · [Evidence.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K07 — Can a finite model check epistemic claims exactly?

**Status:** Formal · **Research IDs:** F01; F02

- **Result:** Executable evaluation is sound and complete for supported fragment.
- **Lean module(s):** Finite/Knowledge; Finite/Formula
- **Declaration(s):** checkKnowledge_iff; Formula.evaluate_iff
- **Assumptions:** Complete enumerations and decidability.
- **Counterexample / witness:** Iterated mutual knowledge can fail.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Scalable checking and common-knowledge fragment integration.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Finite/Formula:evaluate_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Formula.lean#L51) · [`Finite/Knowledge:checkKnowledge_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Knowledge.lean#L21)
- **Sources:** [Knowledge.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Knowledge.lean) · [Formula.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Formula.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K08 — Can empty or inconsistent evidence justify a decision?

**Status:** Protocol · **Research IDs:** CO03; CI07

- **Result:** Reject empty compatible cells; support requires nonempty unanimity.
- **Lean module(s):** Research/CheckedInterface; Research/CompatibleClaims
- **Declaration(s):** empty_cell_inconsistent; inconsistent_history_no_proposal; supported_iff_nonempty_unanimous; opposed_candidates_force_ambiguity
- **Assumptions:** Specified consistency rules and candidate set.
- **Counterexample / witness:** Opposite surviving candidates force ambiguity.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Test real record inconsistency and missing data.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/CheckedInterface:empty_cell_inconsistent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CheckedInterface.lean#L67) · [`Research/CheckedInterface:inconsistent_history_no_proposal`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CheckedInterface.lean#L82) · [`Research/CompatibleClaims:supported_iff_nonempty_unanimous`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CompatibleClaims.lean#L27) · [`Research/CompatibleClaims:opposed_candidates_force_ambiguity`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CompatibleClaims.lean#L45)
- **Sources:** [CheckedInterface.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CheckedInterface.lean) · [CompatibleClaims.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CompatibleClaims.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K09 — Does identical public behavior establish identical attraction?

**Status:** Counterexample · **Research IDs:** CI01

- **Result:** No: matched factors can yield identical adaptive records despite opposed attraction.
- **Lean module(s):** Research/Communication
- **Declaration(s):** adaptive_trace_eq; opposed_attraction_same_adaptive_evidence; evolving_rivals_same_evidence
- **Assumptions:** Common deterministic observation-based policy; stipulated dynamics.
- **Counterexample / witness:** Opposed attraction, friendliness, availability and comfort.
- **Evidence:** E2 (see evidence index).
- **Next obligation:** Measure candidate mechanisms using consented distinguishing designs.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Communication:adaptive_trace_eq`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L80) · [`Research/Communication:opposed_attraction_same_adaptive_evidence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L101) · [`Research/Communication:evolving_rivals_same_evidence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L129)
- **Sources:** [Communication.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K10 — Do repeated copies of a message add independent evidence?

**Status:** Formal · **Research IDs:** CI02; CI05

- **Result:** Exact copies add no world distinctions; source lineage matters.
- **Lean module(s):** Research/Communication; Research/CommunicationProvenance
- **Declaration(s):** mirrored_observations_same_partition; posterior_add_copy; conflicting_copies_are_flagged; same_bits_different_update
- **Assumptions:** Trusted lineage, specified likelihood and record mapping.
- **Counterexample / witness:** Same bits yield 3:1 versus 9:1 mass under different source assumptions.
- **Evidence:** E1 (see evidence index).
- **Next obligation:** Validate source lineage, correlated measurement and rumor models.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Communication:mirrored_observations_same_partition`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L151) · [`Research/CommunicationProvenance:posterior_add_copy`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L61) · [`Research/CommunicationProvenance:conflicting_copies_are_flagged`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L69) · [`Research/CommunicationProvenance:same_bits_different_update`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L76)
- **Sources:** [Communication.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean) · [CommunicationProvenance.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K11 — Can a conversation link reveal hidden or future messages?

**Status:** Protocol · **Research IDs:** CI04

- **Result:** Only earlier visible endpoints enter authorized annotated view.
- **Lean module(s):** Research/ConversationGraph
- **Declaration(s):** mem_observedLinks_iff; hidden_parent_excludes; no_observed_cycle; replay_edge_before_cursor
- **Assumptions:** Chronological annotations, explicit audiences.
- **Counterexample / witness:** Hidden parent excludes edge.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Correspondence and privacy audit for actual clients.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/ConversationGraph:mem_observedLinks_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L24) · [`Research/ConversationGraph:hidden_parent_excludes`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L37) · [`Research/ConversationGraph:no_observed_cycle`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L56) · [`Research/ConversationGraph:replay_edge_before_cursor`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L66)
- **Sources:** [ConversationGraph.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K12 — Does an unobserved person change an impression without contact?

**Status:** Formal · **Research IDs:** AW01–AW04

- **Result:** Fixed unseen contact trace preserves modeled memory; filtering must precede capping.
- **Lean module(s):** Research/AutonomousTown
- **Declaration(s):** noContactPreservesMemory; localDecisionInvariant; replayPreservesUnseen; retainFor_exact; capBeforeFilterHidesVisible
- **Assumptions:** Fixed contact trace, specified memory and feed rules.
- **Counterexample / witness:** Hidden event displaces visible event if cap applied first.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Endogenous encounter information; general renderer correspondence.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/AutonomousTown:noContactPreservesMemory`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L12) · [`Research/AutonomousTown:localDecisionInvariant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L21) · [`Research/AutonomousTown:replayPreservesUnseen`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L41) · [`Research/AutonomousTown:retainFor_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L64) · [`Research/AutonomousTown:capBeforeFilterHidesVisible`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L76)
- **Sources:** [AutonomousTown.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K13 — Does matching all forced traces imply matching adaptive public-policy laws?

**Status:** Formal · **Research IDs:** V02-T01–T04

- **Result:** Public-policy factorization preserves equality; reverse requires coverage; mixing can erase conditional differences.
- **Lean module(s):** Stochastic/Controlled; Examples/Adaptive
- **Declaration(s):** adaptive_equivalence; fixed_equivalence_of_cover; schedule_factor; adaptive_event_equivalence; conditional_distinction_can_disappear_after_mixing
- **Assumptions:** Finite normalized common scales and shared prefix-only policies; positive path coverage for converse.
- **Counterexample / witness:** Excluded action or private seed-aware policy distinguishes otherwise equal laws.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Bridge actual voluntary decentralized policies and joint histories.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Examples/Adaptive:conditional_distinction_can_disappear_after_mixing`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L95) · [`Stochastic/Controlled:adaptive_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L178) · [`Stochastic/Controlled:fixed_equivalence_of_cover`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L185) · [`Stochastic/Controlled:schedule_factor`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L249) · [`Stochastic/Controlled:adaptive_event_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L279)
- **Sources:** [Controlled.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean) · [Adaptive.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K14 — Can observational equivalence hold for every finite horizon?

**Status:** Formal · **Research IDs:** AH01

- **Result:** Paired backward-function closure and equal output certify all-word equality in the declared system.
- **Lean module(s):** Stochastic/AllHorizon
- **Declaration(s):** forced_eq_of_closed
- **Assumptions:** Paired relation includes the constant-one functions, is closed under every joint backward action/record update, and agrees under initial weighted outputs; shared positive scale is required to read the forced weights as probabilities.
- **Counterexample / witness:** A finite distinguishing word refutes closure certificate equivalence.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Verify general certificate correspondence; distinguish actual policies.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Stochastic/AllHorizon:forced_eq_of_closed`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/AllHorizon.lean#L9)
- **Sources:** [AllHorizon.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/AllHorizon.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K15 — Can all-horizon witnesses and optimal tests be computed exactly?

**Status:** Analytical · **Research IDs:** AH02–AH04

- **Result:** Exact rational span certificates and finite-horizon public-policy tests implemented and tested.
- **Lean module(s):** —
- **Declaration(s):** No Lean correspondence for Python span/TV algorithms
- **Assumptions:** Declared finite controlled matrices and common public policies.
- **Counterexample / witness:** Synthetic anchor distinguishes rival mechanisms.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Lean-verify algorithm or certificate checker and runtime semantics.
- **Verification:** Analysis and/or synthetic checks; not a Lean verification claim
- **Sources:** [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md) · [all_horizon.py](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/simulations/all_horizon.py)

### Preference

#### P01 — Are attraction, choice and commitment logically equivalent?

**Status:** Counterexample · **Research IDs:** T06

- **Result:** All eight combinations of binary fields possible; interaction can reverse preference.
- **Lean module(s):** Examples/Dynamics
- **Declaration(s):** attraction_choice_commitment_free; interaction_reverses_preference
- **Assumptions:** Independent fields in model; stipulated deterministic action.
- **Counterexample / witness:** Attraction without choice/commitment and vice versa.
- **Evidence:** E3; E4 (see evidence index).
- **Next obligation:** Estimate relationships among constructs rather than assume independence.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Examples/Dynamics:interaction_reverses_preference`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L18) · [`Examples/Dynamics:attraction_choice_commitment_free`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L31)
- **Sources:** [Dynamics.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P02 — Does choosing differently reveal genuine preference reversal?

**Status:** Formal · **Research IDs:** RD01; RD07

- **Result:** Strict best reversal over mutually feasible choices forces reversal; ordinary choice does not.
- **Lean module(s):** Research/Preference; Research/Integration
- **Declaration(s):** choice_reversal_reveals_strict_reversal; tied_choices_do_not_reveal_change; menu_changes_do_not_reveal_change; fixed_ranking_matches_trace
- **Assumptions:** Strict maximization, comparable menus, stable alternatives.
- **Counterexample / witness:** Ties or hidden menus generate same trace with fixed ranking.
- **Evidence:** E2 (see evidence index).
- **Next obligation:** Validate menus, strictness and stable measurement.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Integration:fixed_ranking_matches_trace`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L58) · [`Research/Preference:choice_reversal_reveals_strict_reversal`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L19) · [`Research/Preference:tied_choices_do_not_reveal_change`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L36) · [`Research/Preference:menu_changes_do_not_reveal_change`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L42)
- **Sources:** [Preference.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean) · [Integration.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P03 — Must preferences be complete or scalar?

**Status:** Counterexample · **Research IDs:** RD07; MA03

- **Result:** Partial orders and noncompensatory rankings are coherent.
- **Lean module(s):** Research/Integration; Research/Multidimensional
- **Declaration(s):** distinct_incomparable; opposing_bundles_incomparable; lex_secondary_cannot_compensate
- **Assumptions:** Specified preference relation or lexicographic ordering.
- **Counterexample / witness:** Two opposing bundles incomparable; no secondary amount offsets primary loss.
- **Evidence:** E5 (see evidence index).
- **Next obligation:** Elicit heterogeneous priorities and incomplete orders.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Integration:distinct_incomparable`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L17) · [`Research/Multidimensional:opposing_bundles_incomparable`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L61) · [`Research/Multidimensional:lex_secondary_cannot_compensate`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L95)
- **Sources:** [Integration.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean) · [Multidimensional.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P04 — Can a commitment be endorsed now but rejected later?

**Status:** Formal · **Research IDs:** RD02

- **Result:** Temporal endorsement can reverse; robust endorsement requires all admissible evaluators.
- **Lean module(s):** Research/Preference
- **Declaration(s):** endorsement_can_reverse; robust_endorsement_refines; incompatible_evaluators_no_robust_endorsement
- **Assumptions:** Nonempty evaluator set; stated refinement.
- **Counterexample / witness:** Two incompatible evaluators defeat robust endorsement.
- **Evidence:** E3; E5 (see evidence index).
- **Next obligation:** Model transformative choice and noncoercive commitments.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Preference:endorsement_can_reverse`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L62) · [`Research/Preference:robust_endorsement_refines`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L75) · [`Research/Preference:incompatible_evaluators_no_robust_endorsement`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L82)
- **Sources:** [Preference.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P05 — Does interaction discover compatibility or create it?

**Status:** Counterexample · **Research IDs:** T08; V02-T03

- **Result:** Fixed discovery and change can produce the same evidence; some anchors separate.
- **Lean module(s):** Examples/Dynamics; Examples/Adaptive
- **Declaration(s):** mechanisms_agree_under_reference; mechanisms_not_interventionally_equivalent; transformation_shift_adaptively_equivalent; direct_anchor_separates
- **Assumptions:** Restricted binary mechanisms, common public policy and measurement assumptions.
- **Counterexample / witness:** Fixed latent bit versus action-dependent transformation/reporting.
- **Evidence:** E2; E5 (see evidence index).
- **Next obligation:** Specify realistic rival mechanisms and independently anchored measurements.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Examples/Adaptive:transformation_shift_adaptively_equivalent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L53) · [`Examples/Adaptive:direct_anchor_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L119) · [`Examples/Dynamics:mechanisms_agree_under_reference`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L63) · [`Examples/Dynamics:mechanisms_not_interventionally_equivalent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L72)
- **Sources:** [Dynamics.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean) · [Adaptive.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P06 — Can order of encounters change outcomes?

**Status:** Formal · **Research IDs:** T07

- **Result:** Pairwise commutation ensures order invariance; otherwise order can matter.
- **Lean module(s):** Dynamics/Path; Examples/Dynamics
- **Declaration(s):** order_independent; same_actions_different_outcomes
- **Assumptions:** Deterministic total functions, pairwise commuting actions for positive result.
- **Counterexample / witness:** Set-true and toggle in opposite orders.
- **Evidence:** E5 (see evidence index).
- **Next obligation:** Compare realistic order effects and selection.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Dynamics/Path:order_independent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/Path.lean#L10) · [`Examples/Dynamics:same_actions_different_outcomes`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L12)
- **Sources:** [Path.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/Path.lean) · [Dynamics.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P07 — Can belief change explain apparent value change?

**Status:** Counterexample · **Research IDs:** CO02; PT02

- **Result:** Identical finite choices can arise from changing belief or changing evaluator; known-consequence anchor can distinguish toy rivals.
- **Lean module(s):** Research/Evaluators; Research/EvaluatorDynamics
- **Declaration(s):** every_choice_has_fixed_evaluator; every_choice_has_fixed_belief; mechanisms_choice_equivalent; anchor_distinguishes
- **Assumptions:** Binary evaluator/orientation and stipulated choice/update.
- **Counterexample / witness:** Fixed evaluator changing orientation versus changing evaluator fixed orientation.
- **Evidence:** E2; E5 (see evidence index).
- **Next obligation:** Independent belief/valuation measurements and common task.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/EvaluatorDynamics:mechanisms_choice_equivalent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean#L58) · [`Research/EvaluatorDynamics:anchor_distinguishes`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean#L82) · [`Research/Evaluators:every_choice_has_fixed_evaluator`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Evaluators.lean#L83) · [`Research/Evaluators:every_choice_has_fixed_belief`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Evaluators.lean#L87)
- **Sources:** [Evaluators.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Evaluators.lean) · [EvaluatorDynamics.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P08 — Can imperfect recall mimic preference transformation?

**Status:** Counterexample · **Research IDs:** MA04

- **Result:** Equal ordinary paths; stipulated guarantee separates when replacement mass positive.
- **Lean module(s):** Research/Recall
- **Declaration(s):** recall_choice_path_eq; guaranteed_delivery_separates
- **Assumptions:** One-bit recall model, positive totals, fixed task.
- **Counterexample / witness:** Recall vs changing evaluator under ordinary signals.
- **Evidence:** E5 (see evidence index).
- **Next obligation:** Test competing memory models and guarantee comprehension.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Recall:recall_choice_path_eq`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Recall.lean#L29) · [`Research/Recall:guaranteed_delivery_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Recall.lean#L39)
- **Sources:** [Recall.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Recall.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P09 — Can multidimensional attributes distinguish belief and preference?

**Status:** Formal · **Research IDs:** MA01–MA02

- **Result:** Equal effective coefficients preserve choices; anchored comparisons bound normalized weights.
- **Lean module(s):** Research/Multidimensional
- **Declaration(s):** best_iff_of_coefficients; strict_reversal_with_anchor_split; mem_candidates_iff; candidates_no_gaps; candidates_refine
- **Assumptions:** Separable coefficients, known consequences, stable weak maximization and integer grid.
- **Counterexample / witness:** Weight change vs delivery gain change; ties leave interval.
- **Evidence:** E2; E5 (see evidence index).
- **Next obligation:** Nonseparable attributes, measurement invariance, real elicitation.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Multidimensional:best_iff_of_coefficients`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L28) · [`Research/Multidimensional:strict_reversal_with_anchor_split`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L109) · [`Research/Multidimensional:mem_candidates_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L146) · [`Research/Multidimensional:candidates_no_gaps`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L151) · [`Research/Multidimensional:candidates_refine`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L165)
- **Sources:** [Multidimensional.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P10 — When do repeated anchored comparisons require genuine change?

**Status:** Formal · **Research IDs:** MA05

- **Result:** Sharp signed-change interval; zero feasible exactly when interval includes zero.
- **Lean module(s):** Research/Multidimensional
- **Declaration(s):** signed_change_iff; candidate_change_iff; bounded_drift_iff
- **Assumptions:** Nonempty integer intervals, common scale, bounded additive drift.
- **Counterexample / witness:** Disjoint score intervals can admit zero change under drift.
- **Evidence:** E5; E6 (see evidence index).
- **Next obligation:** Estimate justified drift budgets and participant-specific anchors.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Multidimensional:signed_change_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L174) · [`Research/Multidimensional:candidate_change_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L191) · [`Research/Multidimensional:bounded_drift_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L218)
- **Sources:** [Multidimensional.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P11 — Can probabilistic Bayesian learning be order invariant while evaluator formation is not?

**Status:** Formal · **Research IDs:** PP01–PP03

- **Result:** Restricted evidence updates commute; formation can show exact order effects and observational equivalence.
- **Lean module(s):** Research/ProbabilisticPreference
- **Declaration(s):** evidence_permutation; formation_swap_gain; formation_swap_suffix_gain; report_trace_equivalence; order_same_belief; order_different_evaluator
- **Assumptions:** Specified positive evidence masses and formation kernel.
- **Counterexample / witness:** Swapped evidence produces same belief but different evaluator.
- **Evidence:** E5 (see evidence index).
- **Next obligation:** Compare richer Bayesian learners and nonstationary reports.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/ProbabilisticPreference:evidence_permutation`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L61) · [`Research/ProbabilisticPreference:formation_swap_gain`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L105) · [`Research/ProbabilisticPreference:formation_swap_suffix_gain`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L139) · [`Research/ProbabilisticPreference:report_trace_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L217) · [`Research/ProbabilisticPreference:order_same_belief`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L233) · [`Research/ProbabilisticPreference:order_different_evaluator`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L236)
- **Sources:** [ProbabilisticPreference.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P12 — Can retention be identified from two lag measurements?

**Status:** Formal · **Research IDs:** PP05

- **Result:** Two lag gaps identify retention under nonzero stable gain assumptions.
- **Lean module(s):** Research/LagIdentification
- **Declaration(s):** reported_swap_gap; retention_identified_from_two_lags; copy_ratio_of_retention
- **Assumptions:** Restricted geometric retention, nonzero gap, stationary calibration.
- **Counterexample / witness:** Fair or drifting reporting defeats inference.
- **Evidence:** E6 (see evidence index).
- **Next obligation:** Validate channel stability and practical precision.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/LagIdentification:reported_swap_gap`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LagIdentification.lean#L8) · [`Research/LagIdentification:retention_identified_from_two_lags`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LagIdentification.lean#L33) · [`Research/LagIdentification:copy_ratio_of_retention`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LagIdentification.lean#L47)
- **Sources:** [LagIdentification.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LagIdentification.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P13 — Can heterogeneous rates be detected from lag moments?

**Status:** Formal · **Research IDs:** HR01; HM01

- **Result:** Positive mixtures have strictly positive moment determinant iff contributing rates differ.
- **Lean module(s):** Research/Heterogeneous; Research/MixtureMoments
- **Declaration(s):** moment_gap; distinct_rates_strict; determinant_eq_dispersion; strict_iff_heterogeneous; log_convex
- **Assumptions:** Finite nonnegative amplitudes and retention numerators.
- **Counterexample / witness:** Homogeneous rates give zero; heterogeneous positive rates give strict gap.
- **Evidence:** E6 (see evidence index).
- **Next obligation:** Sampling uncertainty, correlated/nonstationary channels.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Heterogeneous:moment_gap`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean#L12) · [`Research/Heterogeneous:distinct_rates_strict`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean#L19) · [`Research/MixtureMoments:determinant_eq_dispersion`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean#L58) · [`Research/MixtureMoments:log_convex`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean#L88) · [`Research/MixtureMoments:strict_iff_heterogeneous`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean#L140)
- **Sources:** [Heterogeneous.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean) · [MixtureMoments.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P14 — Can partners' evaluations evolve reciprocally without converging?

**Status:** Formal · **Research IDs:** HR03

- **Result:** Restricted reciprocal updates normalize; full-copy can cycle; specified strict contraction reduces disagreement.
- **Lean module(s):** Research/Reciprocal
- **Declaration(s):** reciprocal_total; refusal_A; refusal_B; full_copy_two_cycle; strict_disagreement_contraction
- **Assumptions:** Finite reciprocal stochastic kernel, specified participation.
- **Counterexample / witness:** Full-copy swaps and two-cycle.
- **Evidence:** E3; E7 (see evidence index).
- **Next obligation:** Heterogeneous time-varying networks and empirical calibration.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Reciprocal:reciprocal_total`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L30) · [`Research/Reciprocal:refusal_A`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L46) · [`Research/Reciprocal:refusal_B`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L50) · [`Research/Reciprocal:full_copy_two_cycle`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L88) · [`Research/Reciprocal:strict_disagreement_contraction`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L95)
- **Sources:** [Reciprocal.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P15 — Does selecting mutually agreeable encounters bias observed responses?

**Status:** Formal · **Research IDs:** HR04

- **Result:** Selected transcripts can differ from latent population; selection is explicit.
- **Lean module(s):** Research/LocalStochastic
- **Declaration(s):** localMove_norm; selection_accepts_only_agreement; selection_transcript_masses
- **Assumptions:** Finite local move/selection model.
- **Counterexample / witness:** Only agreeing pairs enter accepted transcript.
- **Evidence:** E2; E8 (see evidence index).
- **Next obligation:** Identification under endogenous participation and missing outcomes.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/LocalStochastic:localMove_norm`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L50) · [`Research/LocalStochastic:selection_accepts_only_agreement`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L83) · [`Research/LocalStochastic:selection_transcript_masses`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L88)
- **Sources:** [LocalStochastic.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P16 — Can fair or shifting measurement hide actual transformation?

**Status:** Formal · **Research IDs:** T11–T13

- **Result:** Fair noise loses distinctions; complemented calibration and shifting reporting can match transformations.
- **Lean module(s):** Dynamics/NoisyTrace; Examples/NoisyDiscovery
- **Declaration(s):** traceWeight_eq_of_fair; noisy_schedule_agreement_iff; complemented_trace_swap_eq; reporting_shift_matches_transformation
- **Assumptions:** Finite binary channel; stipulated shared or shifted weights.
- **Counterexample / witness:** Latent complement and swapped channel; fixed latent with shifting reports.
- **Evidence:** E6 (see evidence index).
- **Next obligation:** Independent calibration and robust model comparison.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Dynamics/NoisyTrace:traceWeight_eq_of_fair`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean#L61) · [`Dynamics/NoisyTrace:complemented_trace_swap_eq`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean#L133) · [`Examples/NoisyDiscovery:noisy_schedule_agreement_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/NoisyDiscovery.lean#L53) · [`Examples/NoisyDiscovery:reporting_shift_matches_transformation`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/NoisyDiscovery.lean#L105)
- **Sources:** [NoisyTrace.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean) · [NoisyDiscovery.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/NoisyDiscovery.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P17 — Does a known non-fair reporting channel identify latent trace mixtures?

**Status:** Formal · **Research IDs:** V02-T05

- **Result:** Known non-fair conditionally independent channel is injective at fixed finite length.
- **Lean module(s):** Stochastic/TraceMixture
- **Declaration(s):** reportMixture_injective; fair_one_bit_ambiguity
- **Assumptions:** Shared known channel, equal denominator, conditional independence.
- **Counterexample / witness:** Fair channel maps opposing bits to same reports.
- **Evidence:** E6 (see evidence index).
- **Next obligation:** Extend to dependent errors and uncertain calibration.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Stochastic/TraceMixture:reportMixture_injective`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/TraceMixture.lean#L60) · [`Stochastic/TraceMixture:fair_one_bit_ambiguity`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/TraceMixture.lean#L92)
- **Sources:** [TraceMixture.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/TraceMixture.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P18 — How much real preference change is compatible with measurement error?

**Status:** Formal · **Research IDs:** V02-T06–T08; CO01

- **Result:** Sharp finite prevalence sets under specified aggregate error/missingness; contrast can require change.
- **Lean module(s):** Measurement/Partial; Measurement/Missing
- **Declaration(s):** identified_nested; identified_prevalence_iff; latent_change_needed; prevalence_interval; positive_contrast_iff
- **Assumptions:** Counts within population (reported positives ≤ respondents ≤ cohort), supplied error/missingness budgets; equal positive scales for probability contrasts; separate drift restrictions for latent_change_needed. The two prevalence_interval declarations are in different modules.
- **Counterexample / witness:** Contradictory records yield empty set; large error admits stability.
- **Evidence:** E6 (see evidence index).
- **Next obligation:** Calibrate error and missingness; sampling intervals.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Measurement/Missing:prevalence_interval`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Missing.lean#L24) · [`Measurement/Missing:positive_contrast_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Missing.lean#L59) · [`Measurement/Partial:identified_nested`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L16) · [`Measurement/Partial:identified_prevalence_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L72) · [`Measurement/Partial:prevalence_interval`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L92) · [`Measurement/Partial:latent_change_needed`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L179)
- **Sources:** [Partial.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean) · [Missing.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Missing.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P19 — How many people changed if only aggregate counts are known?

**Status:** Formal · **Research IDs:** PT01

- **Result:** Sharp endpoints abs(p−q) to min(p+q,2n−p−q), parity restriction.
- **Lean module(s):** Measurement/Paired
- **Declaration(s):** changes_iff_overlap; change_bounds; lower_attainable; upper_attainable; minimum_change_attainable
- **Assumptions:** Same finite cohort, binary states, known marginal counts p,q ≤ n; sharp interval endpoints require valid marginals; attainable mismatch counts additionally satisfy parity.
- **Counterexample / witness:** 100 people, 50 to 60: 10 to 90 changes (even).
- **Evidence:** E6 (see evidence index).
- **Next obligation:** Linked measurement errors, individual records and causal attribution.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Measurement/Paired:changes_iff_overlap`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L15) · [`Measurement/Paired:change_bounds`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L32) · [`Measurement/Paired:lower_attainable`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L43) · [`Measurement/Paired:upper_attainable`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L54) · [`Measurement/Paired:minimum_change_attainable`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L81)
- **Sources:** [Paired.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P20 — How does weak calibration affect identification?

**Status:** Formal · **Research IDs:** PT04; HR02

- **Result:** Small channel gain amplifies ambiguity; drift can mimic a changed retention parameter.
- **Lean module(s):** Measurement/Calibration; Research/Heterogeneous
- **Declaration(s):** exact_report_distance; calibrated_ambiguity; ambiguity_with_drift; drift_retention_bounds; drifting_channel_counterexample
- **Assumptions:** Binary affine channel, specified drift budgets and nonzero reference gain.
- **Counterexample / witness:** Zero gain gives no inversion; drifting channel counterexample.
- **Evidence:** E6 (see evidence index).
- **Next obligation:** Uncertainty from finite calibration samples and transfer.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Measurement/Calibration:exact_report_distance`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean#L51) · [`Measurement/Calibration:calibrated_ambiguity`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean#L63) · [`Measurement/Calibration:ambiguity_with_drift`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean#L75) · [`Research/Heterogeneous:drift_retention_bounds`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean#L41) · [`Research/Heterogeneous:drifting_channel_counterexample`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean#L55)
- **Sources:** [Calibration.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean) · [Heterogeneous.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P21 — Can exact finite-grid statistical procedures recover parameters with stated coverage?

**Status:** Analytical · **Research IDs:** PP04; HR05

- **Result:** Analytic coverage arguments and independently tested exact finite-grid inference procedures.
- **Lean module(s):** —
- **Declaration(s):** No Lean proof of statistical coverage
- **Assumptions:** Finite model family and declared data law/grid.
- **Counterexample / witness:** Grid misspecification or nonstationary measurement can invalidate guarantees.
- **Evidence:** E6 (see evidence index).
- **Next obligation:** Formalize coverage; empirical calibration and out-of-grid checks.
- **Verification:** Analysis and/or synthetic checks; not a Lean verification claim
- **Sources:** [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md) · [GRID-INFERENCE.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/GRID-INFERENCE.md) · [DYADIC-INFERENCE.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/DYADIC-INFERENCE.md)

### Decision

#### D01 — Does compatibility in every possible world guarantee a common feasible plan?

**Status:** Counterexample · **Research IDs:** RD03; UP01

- **Result:** Worldwise feasibility is weaker than one observation-based policy.
- **Lean module(s):** Research/Counterfactual; Research/Policy
- **Declaration(s):** robust_compatibility_implies_each; possible_in_each_not_robust; uniform_implies_worldwise; cell_conflict_blocks_uniform
- **Assumptions:** Admissible worlds, shared information cells, target and feasibility.
- **Counterexample / witness:** Different hidden worlds require incompatible actions.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** General decentralized policy and stochastic viability.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Counterfactual:robust_compatibility_implies_each`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L15) · [`Research/Counterfactual:possible_in_each_not_robust`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L23) · [`Research/Policy:uniform_implies_worldwise`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L64) · [`Research/Policy:cell_conflict_blocks_uniform`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L73)
- **Sources:** [Counterfactual.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean) · [Policy.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### D02 — Can one know what would have happened with a different partner or timing?

**Status:** Counterexample · **Research IDs:** RD03

- **Result:** Identical factual histories can have opposite counterfactual outcomes.
- **Lean module(s):** Research/Counterfactual
- **Declaration(s):** counterfactual_not_identified; failed_actual_can_have_acceptable_alternative; failed_actual_can_have_no_acceptable_alternative
- **Assumptions:** Declared alternative structural models and actions.
- **Counterexample / witness:** Failed actual outcome with and without acceptable alternative.
- **Evidence:** E8 (see evidence index).
- **Next obligation:** Specify counterfactual targets and ethically permissible data.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Counterfactual:counterfactual_not_identified`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L39) · [`Research/Counterfactual:failed_actual_can_have_acceptable_alternative`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L49) · [`Research/Counterfactual:failed_actual_can_have_no_acceptable_alternative`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L54)
- **Sources:** [Counterfactual.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### D03 — Can better information restore a feasible voluntary policy?

**Status:** Formal · **Research IDs:** UP01–UP04

- **Result:** Refining cells can preserve or enable uniform policy.
- **Lean module(s):** Research/Policy
- **Declaration(s):** uniform_iff_cellwise; uniform_survives_observation_refinement; coarse_has_no_uniform; fine_has_uniform
- **Assumptions:** Nonempty admissible cells and unchanged feasible task.
- **Counterexample / witness:** Coarse observation fails; fine observation succeeds.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Cost of information, privacy, refusal and endogenous observations.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Policy:uniform_iff_cellwise`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L33) · [`Research/Policy:uniform_survives_observation_refinement`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L87) · [`Research/Policy:coarse_has_no_uniform`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L209) · [`Research/Policy:fine_has_uniform`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L217)
- **Sources:** [Policy.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### D04 — Can independent people coordinate without shared private information?

**Status:** Counterexample · **Research IDs:** PT03

- **Result:** Worldwise task success does not entail decentralized local policies.
- **Lean module(s):** Research/Decentralized
- **Declaration(s):** local_implies_worldwise; local_conflict_A; local_conflict_B; private_only_impossible; both_informed_possible
- **Assumptions:** Each policy uses only its own observed task facts.
- **Counterexample / witness:** Each must match other's hidden bit; one-way insufficient.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** General decentralized planning with voluntary communication.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Decentralized:local_implies_worldwise`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L16) · [`Research/Decentralized:local_conflict_A`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L24) · [`Research/Decentralized:local_conflict_B`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L36) · [`Research/Decentralized:private_only_impossible`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L57) · [`Research/Decentralized:both_informed_possible`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L75)
- **Sources:** [Decentralized.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### D05 — Can a model synthesize an exact feasible policy?

**Status:** Formal · **Research IDs:** US01–US03

- **Result:** Finite one-step synthesis is sound and complete for specified task.
- **Lean module(s):** Research/Synthesis
- **Declaration(s):** selectFirst_sound; selectFirst_complete; synthesizeCell_sound; synthesizeCell_complete; canSynthesize_iff_uniform
- **Assumptions:** Complete finite action/world enumerations and decidability.
- **Counterexample / witness:** Coarse cell fails; fine cell works; empty/incomplete enumeration fails.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Practical scalability and richer objectives.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Synthesis:selectFirst_sound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L10) · [`Research/Synthesis:selectFirst_complete`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L24) · [`Research/Synthesis:synthesizeCell_sound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L80) · [`Research/Synthesis:synthesizeCell_complete`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L90) · [`Research/Synthesis:canSynthesize_iff_uniform`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L111)
- **Sources:** [Synthesis.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### D06 — Can finite-horizon actions be synthesized under observation uncertainty?

**Status:** Formal · **Research IDs:** FH01–FH04

- **Result:** Exact-horizon synthesis equivalent to robust policy within declared class.
- **Lean module(s):** Research/Horizon
- **Declaration(s):** cellPolicy_sound; canCellHorizon_complete; horizonPolicy_sound; canHorizon_iff_robustPolicy
- **Assumptions:** Finite complete model, fixed horizon and permitted actions. Completeness requires full action enumeration; cell-completeness additionally requires a nonempty input cell; guarantees apply only to the declared transition and control class.
- **Counterexample / witness:** Ask then choose based on information; blind policy fails.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Infinite horizons, partial observability and local policies.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Horizon:cellPolicy_sound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L113) · [`Research/Horizon:canCellHorizon_complete`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L139) · [`Research/Horizon:horizonPolicy_sound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L193) · [`Research/Horizon:canHorizon_iff_robustPolicy`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L209)
- **Sources:** [Horizon.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### D07 — Can a plan stop early and recheck consent?

**Status:** Protocol · **Research IDs:** BS01–BS04

- **Result:** Bounded stopping synthesis; execution aborts on newly revoked guard.
- **Lean module(s):** Research/Stopping
- **Declaration(s):** withinCellPolicy_sound; canCellWithin_complete; canWithin_iff_robustStopping; execute_rechecks_guard; revoke_at_execution_aborts
- **Assumptions:** Finite model, declared stopping budget, current guard. Completeness requires full action enumeration; cell-completeness additionally requires a nonempty input cell; guarantees apply only to the declared transition and control class.
- **Counterexample / witness:** Previously viable plan revoked at execution.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Asynchronous recheck and safety/liveness.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Stopping:withinCellPolicy_sound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L52) · [`Research/Stopping:canCellWithin_complete`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L82) · [`Research/Stopping:canWithin_iff_robustStopping`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L185) · [`Research/Stopping:execute_rechecks_guard`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L241) · [`Research/Stopping:revoke_at_execution_aborts`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L249)
- **Sources:** [Stopping.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### D08 — Can a plan remain robust to exogenous authorization changes?

**Status:** Formal · **Research IDs:** CH01–CH04

- **Result:** Robust control synthesis for enumerated exogenous histories.
- **Lean module(s):** Research/ControlGame
- **Declaration(s):** applyControls_world_unchanged; controlCellPolicy_sound; canControlCell_complete; canControlWithin_iff_robustControl; blocked_world_prevents_cell_success
- **Assumptions:** Finite control alternatives and model domain. Completeness requires full action enumeration; cell-completeness additionally requires a nonempty input cell; guarantees apply only to the declared transition and control class.
- **Counterexample / witness:** Withdrawal makes success unavailable.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Endogenous and decentralized control.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/ControlGame:applyControls_world_unchanged`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L16) · [`Research/ControlGame:controlCellPolicy_sound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L135) · [`Research/ControlGame:canControlCell_complete`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L170) · [`Research/ControlGame:canControlWithin_iff_robustControl`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L236) · [`Research/ControlGame:blocked_world_prevents_cell_success`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L277)
- **Sources:** [ControlGame.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### D09 — Does a stable relationship state imply a desired outcome?

**Status:** Counterexample · **Research IDs:** UD; RD04

- **Result:** Stability not equivalent to success; rank descent implies fixed point.
- **Lean module(s):** Research/Viability; Research/Stability
- **Declaration(s):** stable_blocked_state_not_goal; eventually_fixed_within; toggle_has_no_fixed_point
- **Assumptions:** Natural-rank strict descent on nonfixed transitions.
- **Counterexample / witness:** Stable blocked state; toggle cycle.
- **Evidence:** E7 (see evidence index).
- **Next obligation:** Stochastic/time-varying stability and wellbeing measures.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Stability:eventually_fixed_within`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L20) · [`Research/Stability:toggle_has_no_fixed_point`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L41) · [`Research/Viability:stable_blocked_state_not_goal`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L121)
- **Sources:** [Viability.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean) · [Stability.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### D10 — Can networks converge to agreement yet be wrong?

**Status:** Counterexample · **Research IDs:** RD05

- **Result:** Common ancestor in copying network implies consensus, not truth.
- **Lean module(s):** Research/Stability
- **Declaration(s):** networkAt_eq_follow; common_source_consensus; consensus_can_be_wrong; isolated_network_disagrees
- **Assumptions:** Synchronous directed single-source copying.
- **Counterexample / witness:** Wrong common source; isolated disagreement.
- **Evidence:** E7 (see evidence index).
- **Next obligation:** General network influence, diversity and epistemic quality.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Stability:networkAt_eq_follow`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L58) · [`Research/Stability:common_source_consensus`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L68) · [`Research/Stability:consensus_can_be_wrong`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L76) · [`Research/Stability:isolated_network_disagrees`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L84)
- **Sources:** [Stability.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

### Autonomy

#### A01 — Can previous consent authorize a later different interaction?

**Status:** Protocol · **Research IDs:** RD06; RD09

- **Result:** Scoped permission remains denied without matching fresh grant.
- **Lean module(s):** Research/Consent; Research/Integration
- **Declaration(s):** revoke_blocks; exit_blocks; rejoin_requires_fresh_grant; other_scope_does_not_restore; denial_persists_over_history
- **Assumptions:** Explicit voluntary grants, scoped ledger and correct owner.
- **Counterexample / witness:** Unrelated scope grants or rejoin cannot restore permission.
- **Evidence:** E9 (see evidence index).
- **Next obligation:** Authentication, coercion detection and real enforcement are separate.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Consent:revoke_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L56) · [`Research/Consent:exit_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L64) · [`Research/Consent:rejoin_requires_fresh_grant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L72) · [`Research/Consent:other_scope_does_not_restore`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L85) · [`Research/Integration:denial_persists_over_history`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L148)
- **Sources:** [Consent.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean) · [Integration.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### A02 — Can preference or commitment override missing permission?

**Status:** Protocol · **Research IDs:** UD; CI03

- **Result:** Joint action requires current permission and willingness; commitment not a grant.
- **Lean module(s):** Research/Unified; Research/Viability; Research/Communication
- **Declaration(s):** allowed_iff; attempt_blocked; refusal_blocks; commitment_does_not_follow_preference; changed_preference_does_not_restore_grant; meeting_and_commitment_do_not_extend_scope
- **Assumptions:** Trusted footprint, explicit guard, normative protocol.
- **Counterexample / witness:** Changed preference or meeting cannot extend permission.
- **Evidence:** E9 (see evidence index).
- **Next obligation:** Scope ownership and event boundary integration.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Communication:meeting_and_commitment_do_not_extend_scope`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L174) · [`Research/Unified:allowed_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L57) · [`Research/Unified:attempt_blocked`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L78) · [`Research/Unified:refusal_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L96) · [`Research/Viability:commitment_does_not_follow_preference`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L111) · [`Research/Viability:changed_preference_does_not_restore_grant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L114)
- **Sources:** [Unified.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean) · [Viability.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean) · [Communication.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### A03 — Can refusal change an individual without executing a joint act?

**Status:** Protocol · **Research IDs:** ED04

- **Result:** Blocked joint effect can coexist with separate local transformation.
- **Lean module(s):** Research/EndogenousDynamics
- **Declaration(s):** refusal_joint_invariant; refusal_can_transform_local
- **Assumptions:** Specified local and joint state transition split.
- **Counterexample / witness:** Refusal leaves joint state unchanged but affects local state.
- **Evidence:** E9 (see evidence index).
- **Next obligation:** Model local reactions without covert reintroduction of joint act.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/EndogenousDynamics:refusal_joint_invariant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L72) · [`Research/EndogenousDynamics:refusal_can_transform_local`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L75)
- **Sources:** [EndogenousDynamics.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### A04 — Can an old relationship episode be resurrected by stale events?

**Status:** Protocol · **Research IDs:** ED05

- **Result:** Closed IDs stay stale; renewed episodes need new approval.
- **Lean module(s):** Research/RelationshipEpisodes
- **Declaration(s):** unilateral_close; history_closed_monotone; old_id_stays_stale; renewed_requires_fresh; stale_guarded_events
- **Assumptions:** Fresh episode keys and specified ledger/guard.
- **Counterexample / witness:** Replay old grants against a fresh episode.
- **Evidence:** E3; E9 (see evidence index).
- **Next obligation:** SR5 multi-slot composition and authenticated catalog.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/RelationshipEpisodes:unilateral_close`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L73) · [`Research/RelationshipEpisodes:history_closed_monotone`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L110) · [`Research/RelationshipEpisodes:old_id_stays_stale`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L119) · [`Research/RelationshipEpisodes:renewed_requires_fresh`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L134) · [`Research/RelationshipEpisodes:stale_guarded_events`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L195)
- **Sources:** [RelationshipEpisodes.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### A05 — Does ending a relationship require resources to physically leave?

**Status:** Protocol · **Research IDs:** PE01–PE02

- **Result:** Episode closure and physical relocation are different; constrained moves have sharp finite bounds.
- **Lean module(s):** Research/PersistenceExit
- **Declaration(s):** sharp_additions; live_episode_closes_without_resources
- **Assumptions:** Specified unilateral closure and separate resource/intent model.
- **Counterexample / witness:** Closure with insufficient relocation resources.
- **Evidence:** E10 (see evidence index).
- **Next obligation:** Physical safety, housing access and coercive constraints; no legal claim.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/PersistenceExit:sharp_additions`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean#L45) · [`Research/PersistenceExit:live_episode_closes_without_resources`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean#L91)
- **Sources:** [PersistenceExit.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### A06 — Can a controller erase the impact of a person's choices while preserving observed history?

**Status:** Counterexample · **Research IDs:** AG01–AG05

- **Result:** Dormant redirection can preserve actual audit while removing counterfactual agency.
- **Lean module(s):** Research/AgencyIntervention
- **Declaration(s):** performed_allowed; replay_eq_iff_no_overrides; redirect_preserves_actual_replay; redirect_performed_independent_of_proposal; redirect_erases_policy_variation
- **Assumptions:** Specified proposal/performed replay and controller protocol.
- **Counterexample / witness:** Actual replay unchanged under redirection despite policy variation.
- **Evidence:** E9 (see evidence index).
- **Next obligation:** Independent opportunity tests; identify control without coercion.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/AgencyIntervention:performed_allowed`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L36) · [`Research/AgencyIntervention:replay_eq_iff_no_overrides`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L79) · [`Research/AgencyIntervention:redirect_preserves_actual_replay`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L159) · [`Research/AgencyIntervention:redirect_performed_independent_of_proposal`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L172) · [`Research/AgencyIntervention:redirect_erases_policy_variation`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L183)
- **Sources:** [AgencyIntervention.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### A07 — Can support, role or authority be inferred from social involvement?

**Status:** Protocol · **Research IDs:** SR1

- **Result:** Stakeholder, participant, controller, institution, initiator and observer roles differ.
- **Lean module(s):** Research/SocialRoles
- **Declaration(s):** allowed_exact; omitted_blocks; excess_blocks; grant_irrelevant_outside_list; controller_denial_blocks; institution_denial_blocks
- **Assumptions:** Trusted role catalog and independently derived footprint.
- **Counterexample / witness:** Pure stakeholder disapproval cannot veto; true controller denial blocks.
- **Evidence:** E9; E11 (see evidence index).
- **Next obligation:** Verify real boundaries and institutional jurisdiction.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/SocialRoles:allowed_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L172) · [`Research/SocialRoles:omitted_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L183) · [`Research/SocialRoles:excess_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L191) · [`Research/SocialRoles:grant_irrelevant_outside_list`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L220) · [`Research/SocialRoles:controller_denial_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L285) · [`Research/SocialRoles:institution_denial_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L301)
- **Sources:** [SocialRoles.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### A08 — Can a role edit undo personal revocation?

**Status:** Protocol · **Research IDs:** SR1

- **Result:** Role edit does not restore scoped personal consent.
- **Lean module(s):** Research/SocialRoles
- **Declaration(s):** authenticated_revoke; wrong_owner_control; revoke_then_roleUpdate; revoke_blocks_current
- **Assumptions:** Authenticated control and typed role update.
- **Counterexample / witness:** Wrong owner rejected; edit after revoke cannot restore.
- **Evidence:** E9 (see evidence index).
- **Next obligation:** Dynamic institution authority and concurrency.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/SocialRoles:authenticated_revoke`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L372) · [`Research/SocialRoles:wrong_owner_control`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L377) · [`Research/SocialRoles:revoke_then_roleUpdate`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L390) · [`Research/SocialRoles:revoke_blocks_current`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L402)
- **Sources:** [SocialRoles.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

### Social systems

#### S01 — Do friendships and group memberships collapse into one relation?

**Status:** Formal · **Research IDs:** SR1; EN03

- **Result:** Typed ties and membership are distinct; partition invariants under specified transitions.
- **Lean module(s):** Research/SocialRoles; Research/NetworkOpportunity
- **Declaration(s):** tie_edit_preserves_members; membership_edit_preserves_ties; layer_partition_history; no_cross_opportunity_history
- **Assumptions:** Multiplex layers and restricted network updates.
- **Counterexample / witness:** Tie edit changes no memberships; partition blocks cross opportunities.
- **Evidence:** E11 (see evidence index).
- **Next obligation:** Hyperedges, changing group structure, empirical exposure.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/NetworkOpportunity:no_cross_opportunity_history`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/NetworkOpportunity.lean#L58) · [`Research/SocialRoles:layer_partition_history`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L47) · [`Research/SocialRoles:tie_edit_preserves_members`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L70) · [`Research/SocialRoles:membership_edit_preserves_ties`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L74)
- **Sources:** [SocialRoles.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean) · [NetworkOpportunity.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/NetworkOpportunity.lean) · [32](https://github.com/dwijayuda/frt/pull/32)

#### S02 — Can two individually available activities compete for one resource?

**Status:** Formal · **Research IDs:** SR2; FC02

- **Result:** Individual feasibility does not imply joint feasibility.
- **Lean module(s):** Research/ResourceAllocation; Research/ProjectCapabilities
- **Declaration(s):** joint_fits_each; one_credit_not_two; credit_individual_not_joint; two_tasks_require_two_credits
- **Assumptions:** Finite indivisible tasks, stock and declared costs.
- **Counterexample / witness:** One credit for two individually feasible tasks.
- **Evidence:** E12 (see evidence index).
- **Next obligation:** General multi-resource dynamic allocation and fairness.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/ProjectCapabilities:two_tasks_require_two_credits`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L80) · [`Research/ResourceAllocation:joint_fits_each`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L83) · [`Research/ResourceAllocation:one_credit_not_two`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L403) · [`Research/ResourceAllocation:credit_individual_not_joint`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L419)
- **Sources:** [ResourceAllocation.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean) · [ProjectCapabilities.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean) · [33](https://github.com/dwijayuda/frt/pull/33)

#### S03 — Can queue order determine who gets an opportunity?

**Status:** Counterexample · **Research IDs:** SR2; CI06

- **Result:** Same feasible edges may produce different allocations under different submitted orders.
- **Lean module(s):** Research/ResourceAllocation; Research/VoluntaryScheduling
- **Declaration(s):** same_edges_different_order; runEvents_balanced; order_can_change_throughput
- **Assumptions:** Serialized guarded requests, shared capacity.
- **Counterexample / witness:** Two authorized requests and one credit.
- **Evidence:** E12 (see evidence index).
- **Next obligation:** Endogenous queueing, allocation policy comparisons.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/ResourceAllocation:same_edges_different_order`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L411) · [`Research/ResourceAllocation:runEvents_balanced`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L483) · [`Research/VoluntaryScheduling:order_can_change_throughput`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean#L124)
- **Sources:** [ResourceAllocation.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean) · [VoluntaryScheduling.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean) · [33](https://github.com/dwijayuda/frt/pull/33)

#### S04 — Can a system allocate resources while preserving permissions and stock?

**Status:** Protocol · **Research IDs:** SR2

- **Result:** Guarded allocation preserves declared balance and authorization frames.
- **Lean module(s):** Research/ResourceAllocation
- **Declaration(s):** allowed_kernel; blocked_stutters; attempt_balanced; attempt_auth_unchanged; runEvents_balanced; used_bound
- **Assumptions:** Trusted input, serialized admission, explicit flows.
- **Counterexample / witness:** Unauthorized controller flow rejected; abstention stutters.
- **Evidence:** E12 (see evidence index).
- **Next obligation:** Distributed execution and actual material delivery.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/ResourceAllocation:allowed_kernel`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L253) · [`Research/ResourceAllocation:blocked_stutters`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L302) · [`Research/ResourceAllocation:attempt_balanced`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L306) · [`Research/ResourceAllocation:attempt_auth_unchanged`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L315) · [`Research/ResourceAllocation:runEvents_balanced`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L483) · [`Research/ResourceAllocation:used_bound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L510)
- **Sources:** [ResourceAllocation.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean) · [33](https://github.com/dwijayuda/frt/pull/33)

#### S05 — Do perceived opportunities equal actual opportunities?

**Status:** Formal · **Research IDs:** SR2

- **Result:** Reports are distinct from stock and permission; erasing reports preserves material results for fixed submissions.
- **Lean module(s):** Research/AvailabilityHistory
- **Declaration(s):** initial_unknown; forged_rejected; future_rejected; older_rejected; deliver_core; run_material_projection
- **Assumptions:** Trusted source, freshness checks, identical submitted sequence.
- **Counterexample / witness:** False/outdated record leaves underlying stock untouched.
- **Evidence:** E2; E12 (see evidence index).
- **Next obligation:** Endogenous responses to new reports; behavior may change.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/AvailabilityHistory:initial_unknown`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L54) · [`Research/AvailabilityHistory:deliver_core`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L93) · [`Research/AvailabilityHistory:forged_rejected`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L122) · [`Research/AvailabilityHistory:future_rejected`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L129) · [`Research/AvailabilityHistory:older_rejected`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L137) · [`Research/AvailabilityHistory:run_material_projection`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L231)
- **Sources:** [AvailabilityHistory.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean) · [33](https://github.com/dwijayuda/frt/pull/33)

#### S06 — Does social conformity reveal private endorsement?

**Status:** Counterexample · **Research IDs:** SR3

- **Result:** Opposite endorsement can yield identical public compliance.
- **Lean module(s):** Research/SocialNorms
- **Declaration(s):** same_compliance_opposite_endorsement; opposite_private_same_view; endorse_hidden
- **Assumptions:** Specified private and record layers.
- **Counterexample / witness:** Same visible compliance, opposite private attitudes.
- **Evidence:** E13 (see evidence index).
- **Next obligation:** Measurement of norms, sanctions and private endorsement.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/SocialNorms:same_compliance_opposite_endorsement`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L167) · [`Research/SocialNorms:endorse_hidden`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L194) · [`Research/SocialNorms:opposite_private_same_view`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L401)
- **Sources:** [SocialNorms.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean) · [35](https://github.com/dwijayuda/frt/pull/35)

#### S07 — Can approval or reputation substitute for personal permission?

**Status:** Protocol · **Research IDs:** SR3

- **Result:** No: report/endorsement cannot grant permission within protocol.
- **Lean module(s):** Research/SocialNorms
- **Declaration(s):** approval_cannot_grant; report_allowed_unchanged; private_allowed_unchanged; revoke_independent
- **Assumptions:** Explicit scoped grants and separated normative records.
- **Counterexample / witness:** Positive approval leaves required denial unchanged.
- **Evidence:** E9; E13 (see evidence index).
- **Next obligation:** Real pressure and coercion require separate empirical treatment.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/SocialNorms:approval_cannot_grant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L278) · [`Research/SocialNorms:report_allowed_unchanged`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L284) · [`Research/SocialNorms:private_allowed_unchanged`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L290) · [`Research/SocialNorms:revoke_independent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L316)
- **Sources:** [SocialNorms.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean) · [35](https://github.com/dwijayuda/frt/pull/35)

#### S08 — Do distinct sources necessarily provide independent evidence?

**Status:** Counterexample · **Research IDs:** SR3

- **Result:** Distinct lineages may be correlated; marginal agreement does not establish joint law.
- **Lean module(s):** Research/SocialNorms
- **Declaration(s):** reconciled_duplicate; unrelated_topic_ignored; distinct_not_independent; equal_marginals_different_joint
- **Assumptions:** Typed report provenance and finite joint examples.
- **Counterexample / witness:** Equal fair marginals, correlated vs anticorrelated pair.
- **Evidence:** E6; E13 (see evidence index).
- **Next obligation:** Calibrate dependence and reporting mechanisms.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/SocialNorms:reconciled_duplicate`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L108) · [`Research/SocialNorms:unrelated_topic_ignored`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L113) · [`Research/SocialNorms:distinct_not_independent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L133) · [`Research/SocialNorms:equal_marginals_different_joint`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L140)
- **Sources:** [SocialNorms.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean) · [35](https://github.com/dwijayuda/frt/pull/35)

#### S09 — Can popularity be interpreted as intrinsic desirability?

**Status:** Counterexample · **Research IDs:** EN01–EN02

- **Result:** Exposure-feedback rivals have opposite response ranks but equal observed masses.
- **Lean module(s):** Research/PopularityDynamics
- **Declaration(s):** reversed_response_rank; equal_observed_mass; adaptive_trace_equivalence; common_exposure_separates
- **Assumptions:** Restricted urn and common public policies.
- **Counterexample / witness:** High exposure versus high response; common exposure separates.
- **Evidence:** E2; E8 (see evidence index).
- **Next obligation:** Separate visibility, choice, eligibility and selection in data.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/PopularityDynamics:reversed_response_rank`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L56) · [`Research/PopularityDynamics:equal_observed_mass`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L61) · [`Research/PopularityDynamics:adaptive_trace_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L75) · [`Research/PopularityDynamics:common_exposure_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L85)
- **Sources:** [PopularityDynamics.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### S10 — Can aggregate relationship shares identify preference differences?

**Status:** Counterexample · **Research IDs:** RM01

- **Result:** Same aggregate shares may conceal opposite conditional contrasts.
- **Lean module(s):** Research/MarketIdentification
- **Declaration(s):** share_comparison; witness_same_observation; witness_contrasts; no_sign_decoder
- **Assumptions:** Finite declared share model and valid witnesses.
- **Counterexample / witness:** Equal aggregate observations, opposite contrast sign.
- **Evidence:** E2; E8 (see evidence index).
- **Next obligation:** Sharp bounds with measured exposure and subgroup composition.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/MarketIdentification:share_comparison`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L27) · [`Research/MarketIdentification:witness_same_observation`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L42) · [`Research/MarketIdentification:witness_contrasts`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L46) · [`Research/MarketIdentification:no_sign_decoder`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L54)
- **Sources:** [MarketIdentification.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### S11 — Can matching patterns distinguish opportunity from willingness?

**Status:** Formal · **Research IDs:** RM02–RM03; DA03

- **Result:** Willingness identified set can be bounded; equal feasible edges preserve assignment predicates.
- **Lean module(s):** Research/ReciprocalSelection; Research/RelationalMeasurement
- **Declaration(s):** right_count_iff; censored_right_count_iff; opportunity_preference_edge_equivalence; partial_assignment_equivalence
- **Assumptions:** Finite counts, specified censoring budget, common capacity and abstention.
- **Counterexample / witness:** Opportunity-restricted and willingness-restricted worlds match same edges.
- **Evidence:** E2; E8 (see evidence index).
- **Next obligation:** Observed opportunities, censoring and behavioral choice.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/ReciprocalSelection:right_count_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L19) · [`Research/ReciprocalSelection:censored_right_count_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L39) · [`Research/ReciprocalSelection:opportunity_preference_edge_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L74) · [`Research/RelationalMeasurement:partial_assignment_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L109)
- **Sources:** [ReciprocalSelection.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean) · [RelationalMeasurement.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### S12 — Can directional preferences be recovered from dyadic net scores?

**Status:** Formal · **Research IDs:** RM04; AM01; DA01–DA02

- **Result:** Sharp overlap/interval bounds; net plus total can identify counts; additive actor/target gauges create ambiguity.
- **Lean module(s):** Research/RelationalMeasurement
- **Declaration(s):** interval_right_count_iff; overlap_count_iff; net_and_total_injective; additive_iff_rectangles; actor_gauge; rectangle_error_bound
- **Assumptions:** Declared finite count and rectangle model.
- **Counterexample / witness:** Same net different overlap; actor gauge shifts without changing totals.
- **Evidence:** E2; E6 (see evidence index).
- **Next obligation:** Sparse noisy measurement and empirical model fit.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/RelationalMeasurement:interval_right_count_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L9) · [`Research/RelationalMeasurement:overlap_count_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L48) · [`Research/RelationalMeasurement:net_and_total_injective`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L63) · [`Research/RelationalMeasurement:additive_iff_rectangles`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L75) · [`Research/RelationalMeasurement:actor_gauge`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L93) · [`Research/RelationalMeasurement:rectangle_error_bound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L101)
- **Sources:** [RelationalMeasurement.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### S13 — Can influence be separated from choosing similar people?

**Status:** Counterexample · **Research IDs:** ED01; SR4-01

- **Result:** Influence, selection and shared context may be observationally equivalent; specific regimes separate restricted rivals.
- **Lean module(s):** Research/EndogenousDynamics; Research/Coevolution
- **Declaration(s):** ordinary_all_horizons; withholding_contact_separates; ordinary_trace_equal; withholding_separates; context_separates
- **Assumptions:** Specified binary/star mechanisms and allowed regime/channel.
- **Counterexample / witness:** Ordinary law matches; withholding and context-off distinguish.
- **Evidence:** E11; E14 (see evidence index).
- **Next obligation:** Voluntary regime design, interference, realistic model family.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Coevolution:ordinary_trace_equal`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L78) · [`Research/Coevolution:withholding_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L96) · [`Research/Coevolution:context_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L102) · [`Research/EndogenousDynamics:ordinary_all_horizons`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L17) · [`Research/EndogenousDynamics:withholding_contact_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L23)
- **Sources:** [EndogenousDynamics.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean) · [Coevolution.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean) · [36](https://github.com/dwijayuda/frt/pull/36)

#### S14 — Does a person's assignment define their actual social exposure?

**Status:** Counterexample · **Research IDs:** SR4-02

- **Result:** Own assignment not sufficient for network exposure; zero-mass conditional target undefined.
- **Lean module(s):** Research/Coevolution
- **Declaration(s):** own_assignment_not_exposure; zero_mass_undefined; mem_identified_iff
- **Assumptions:** Explicit exposure map and compatible finite models.
- **Counterexample / witness:** Same own assignment, distinct neighbor exposure.
- **Evidence:** E14 (see evidence index).
- **Next obligation:** Network positivity, missing network data and ethical intervention.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Coevolution:own_assignment_not_exposure`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L111) · [`Research/Coevolution:mem_identified_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L173) · [`Research/Coevolution:zero_mass_undefined`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L191)
- **Sources:** [Coevolution.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean) · [36](https://github.com/dwijayuda/frt/pull/36)

#### S15 — Do pairwise or marginal observations suffice for joint policy inference?

**Status:** Counterexample · **Research IDs:** SR4-03

- **Result:** Equal marginal laws or pointwise feasible actions need not yield joint law or local policy.
- **Lean module(s):** Research/Coevolution
- **Declaration(s):** initial_mass_mismatch; equal_local_opposite_joint; hidden_bit_no_local_policy; pointwise_not_uniform
- **Assumptions:** Finite seed model; actual information structure.
- **Counterexample / witness:** Correlated vs anticorrelated outcomes; hidden-bit policy unavailable.
- **Evidence:** E14 (see evidence index).
- **Next obligation:** General decentralized stochastic lifting.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Coevolution:initial_mass_mismatch`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L204) · [`Research/Coevolution:equal_local_opposite_joint`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L215) · [`Research/Coevolution:hidden_bit_no_local_policy`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L221) · [`Research/Coevolution:pointwise_not_uniform`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L226)
- **Sources:** [Coevolution.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean) · [36](https://github.com/dwijayuda/frt/pull/36)

#### S16 — When can an observation-dependent joint stochastic model be projected safely?

**Status:** Formal · **Research IDs:** SR4-03

- **Result:** Matched joint seed pushforward and compatible policy preserve full trace law in restricted class.
- **Lean module(s):** Research/Coevolution
- **Declaration(s):** trace_projection; seed_law_projection; seed_denominator; controlled_target_not_identified
- **Assumptions:** Positive common seed scales; joint successor/record compatibility; common accessible policy.
- **Counterexample / witness:** Equal support with different mass fails.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Arbitrary kernels and bidirectional decentralized refinement.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/Coevolution:trace_projection`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L244) · [`Research/Coevolution:seed_law_projection`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L265) · [`Research/Coevolution:seed_denominator`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L285) · [`Research/Coevolution:controlled_target_not_identified`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L297)
- **Sources:** [Coevolution.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean) · [36](https://github.com/dwijayuda/frt/pull/36)

#### S17 — Can causal effect bounds survive endogenous exposure?

**Status:** Formal · **Research IDs:** ED02–ED03

- **Result:** Sharp finite-cohort bounds and time-varying envelope under specified restrictions.
- **Lean module(s):** Research/EndogenousDynamics
- **Declaration(s):** effect_count_iff; robust_envelope
- **Assumptions:** Declared binary causal model and envelope premises.
- **Counterexample / witness:** Unobserved counterfactuals can change effect without changing facts.
- **Evidence:** E14 (see evidence index).
- **Next obligation:** Interference, selection, uncertainty and external validity.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/EndogenousDynamics:effect_count_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L29) · [`Research/EndogenousDynamics:robust_envelope`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L51)
- **Sources:** [EndogenousDynamics.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

### Growth

#### G01 — Can independent goals each be possible but jointly impossible?

**Status:** Formal · **Research IDs:** FC01–FC02

- **Result:** Joint attainability characterized by finite bundle property; individual reachability insufficient.
- **Lean module(s):** Research/ProjectCapabilities
- **Declaration(s):** bundle_on; all_goals_joint_iff; two_tasks_require_two_credits
- **Assumptions:** Finite covered agents, declared goal predicates and histories.
- **Counterexample / witness:** One-window scarcity; expanded schedule feasible.
- **Evidence:** E12; E15 (see evidence index).
- **Next obligation:** Multiple beneficiaries and resource/time interactions.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/ProjectCapabilities:bundle_on`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L27) · [`Research/ProjectCapabilities:all_goals_joint_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L49) · [`Research/ProjectCapabilities:two_tasks_require_two_credits`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L80)
- **Sources:** [ProjectCapabilities.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### G02 — Can practicing a relationship skill transfer to another context?

**Status:** Formal · **Research IDs:** LT01–LT03

- **Result:** Conditional transfer under stable interpretation; execution still requires permission.
- **Lean module(s):** Research/PracticeTransfer
- **Declaration(s):** train_lookup; rehearsal_agreement; transfer_under_stable_interpretation; response_permitted; denied_response
- **Assumptions:** Specified lookup/feedback and stable cue semantics.
- **Counterexample / witness:** Cue shortcut and incompatible meaning pooling cause negative transfer.
- **Evidence:** E15 (see evidence index).
- **Next obligation:** Test real learning and transfer, not simulated performance.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/PracticeTransfer:train_lookup`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L47) · [`Research/PracticeTransfer:response_permitted`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L62) · [`Research/PracticeTransfer:denied_response`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L68) · [`Research/PracticeTransfer:rehearsal_agreement`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L85) · [`Research/PracticeTransfer:transfer_under_stable_interpretation`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L109)
- **Sources:** [PracticeTransfer.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### G03 — Can capabilities persist beyond relationship exit?

**Status:** Formal · **Research IDs:** PC01–PC06

- **Result:** Portable skills can preserve preparation routes while permissions change separately.
- **Lean module(s):** Research/PortableCapability
- **Declaration(s):** canPrepare_iff; canPrepare_alternative_methods; runnable_after_exit_iff; runnable_after_revoke_iff; runnable_of_more_skills; canPrepare_permitted_routes
- **Assumptions:** Finite catalog, known cost, explicit permission and preparation.
- **Counterexample / witness:** Skills retained but scope withdrawn; alternative method available.
- **Evidence:** E15 (see evidence index).
- **Next obligation:** Real skill transfer, resource portability and multiple projects.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/PortableCapability:canPrepare_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L68) · [`Research/PortableCapability:canPrepare_alternative_methods`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L120) · [`Research/PortableCapability:runnable_after_exit_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L175) · [`Research/PortableCapability:runnable_after_revoke_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L197) · [`Research/PortableCapability:runnable_of_more_skills`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L225) · [`Research/PortableCapability:canPrepare_permitted_routes`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L266)
- **Sources:** [PortableCapability.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### G04 — Does providing help guarantee the recipient's independent achievement?

**Status:** Candidate · **Research IDs:** SR5

- **Result:** Candidate separates delivery, duty and achievement; no automatic growth.
- **Lean module(s):** Research/LifecycleMaterial
- **Declaration(s):** support_not_achievement; duty_not_achievement
- **Assumptions:** Proposed SR2 material ledger; own project submission, effort and separate permission.
- **Counterexample / witness:** Support delivered without project completion.
- **Evidence:** E15 (see evidence index).
- **Next obligation:** Finish exact-head Lean, material parity and multi-slot gates.
- **Verification:** SR5 draft; failed exact-head CI; not accepted
- **Source-located declarations:** [`Research/LifecycleMaterial:support_not_achievement`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L154) · [`Research/LifecycleMaterial:duty_not_achievement`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L162)
- **Sources:** [LifecycleMaterial.lean](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean) · [FRT-SR5-REPORT.md](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/docs/FRT-SR5-REPORT.md)

#### G05 — Can relationship exit coexist with independent duties and other roles?

**Status:** Candidate · **Research IDs:** SR5

- **Result:** Proposed independent role/duty and episode state; closure should not erase unrelated duties.
- **Lean module(s):** Research/Lifecycle
- **Declaration(s):** left_closes; right_closes; episode_frame; role_episode_frame; role_step_commutes (candidate)
- **Assumptions:** Authenticated current live episode, trusted fixed catalog and jurisdiction; role and episode writes are separate; commutation is only the declared edit/step result, not arbitrary overlapping material operations.
- **Counterexample / witness:** Closed episode with independently authorized childcare duty.
- **Evidence:** E10; E15 (see evidence index).
- **Next obligation:** Unknown slot, overlapping roles, disjoint writes, exclusivity and embedding.
- **Verification:** SR5 draft; failed exact-head CI; not accepted
- **Source-located declarations:** [`Research/Lifecycle:left_closes`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L49) · [`Research/Lifecycle:right_closes`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L55) · [`Research/Lifecycle:episode_frame`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L168) · [`Research/Lifecycle:role_episode_frame`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L190) · [`Research/Lifecycle:role_step_commutes`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L472)
- **Sources:** [Lifecycle.lean](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean) · [FRT-SR5-REPORT.md](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/docs/FRT-SR5-REPORT.md)

#### G06 — Can stale scope controls ever reauthorize a new episode?

**Status:** Candidate · **Research IDs:** SR5

- **Result:** Fresh-auth/history invariants proposed across slot and incarnation.
- **Lean module(s):** Research/Lifecycle
- **Declaration(s):** fresh_auth_clear; history_clear; history_old_episode_inert; history_old_control_inert (candidate)
- **Assumptions:** Initially valid future-clear state, serialized inputs, trusted identity.
- **Counterexample / witness:** Old control targets stale key after renewal.
- **Evidence:** E9 (see evidence index).
- **Next obligation:** Finish exact-head audit, history oracle, withdrawal order and catalog check.
- **Verification:** SR5 draft; failed exact-head CI; not accepted
- **Source-located declarations:** [`Research/Lifecycle:fresh_auth_clear`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L314) · [`Research/Lifecycle:history_clear`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L438) · [`Research/Lifecycle:history_old_episode_inert`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L446) · [`Research/Lifecycle:history_old_control_inert`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L454)
- **Sources:** [Lifecycle.lean](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean) · [FRT-SR5-REPORT.md](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/docs/FRT-SR5-REPORT.md)

### Love and ethics

#### L01 — Does costly helping establish genuine concern?

**Status:** Counterexample · **Research IDs:** CF01–CF03

- **Result:** Same costly choices can reflect concern or private return; stipulated exclusion separates.
- **Lean module(s):** Research/ConcernIdentification
- **Declaration(s):** within_scoreBounds; same_ordinary_responses; zero_private_return_separates
- **Assumptions:** Known menus, weak threshold choices and credible gain intervention.
- **Counterexample / witness:** Direct concern 2 vs private reward 2.
- **Evidence:** E16 (see evidence index).
- **Next obligation:** Measure private reward and beliefs; independent ethically valid contrast.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/ConcernIdentification:within_scoreBounds`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L36) · [`Research/ConcernIdentification:same_ordinary_responses`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L93) · [`Research/ConcernIdentification:zero_private_return_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L101)
- **Sources:** [ConcernIdentification.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### L02 — Can concern be bounded without knowing every motive?

**Status:** Formal · **Research IDs:** CF02

- **Result:** Sharp integer interval for response to benefit under bounded nuisance drift.
- **Lean module(s):** Research/ConcernIdentification
- **Declaration(s):** responseBounds_exact
- **Assumptions:** Stable score boxes, additive contrast, credible gain and drift budget.
- **Counterexample / witness:** Positive response ceases necessary when drift reaches gap.
- **Evidence:** E16 (see evidence index).
- **Next obligation:** Validate bounds; no sincerity score or moral diagnosis.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/ConcernIdentification:responseBounds_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L72)
- **Sources:** [ConcernIdentification.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### L03 — Can error in reported choices undermine motive inference?

**Status:** Formal · **Research IDs:** CF04–CF05

- **Result:** Exact response sets under pooled label-flip and drift budget.
- **Lean module(s):** Research/ConcernRecordError
- **Declaration(s):** repair_at_violations; Repair.violations_le; scoreCells_exact; responsesWithErrors_exact; feasibleWithErrors_zero_iff
- **Assumptions:** Finite binary labels and declared error budget.
- **Counterexample / witness:** Zero errors recovers CF02; contradictory labels require repairs.
- **Evidence:** E6; E16 (see evidence index).
- **Next obligation:** Empirically quantify errors and alternative motive models.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/ConcernRecordError:repair_at_violations`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L30) · [`Research/ConcernRecordError:Repair.violations_le`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L40) · [`Research/ConcernRecordError:scoreCells_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L90) · [`Research/ConcernRecordError:responsesWithErrors_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L131) · [`Research/ConcernRecordError:feasibleWithErrors_zero_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L163)
- **Sources:** [ConcernRecordError.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### L04 — Can multiple consistent moral perspectives conflict collectively?

**Status:** Formal · **Research IDs:** PA01–PA02

- **Result:** Acyclic priorities admit strict transitive extension; nonempty finite menu has undominated retained options.
- **Lean module(s):** Research/PluralAgency
- **Declaration(s):** preservesAll_iff_no_cycle; retained_exists; retained_iff_no_incoming
- **Assumptions:** Declared qualitative edges, eligible menu, no forced scalarization.
- **Counterexample / witness:** Three priorities form cycle without direct reversal.
- **Evidence:** E17 (see evidence index).
- **Next obligation:** Plural normative sources, empirical reasons, deliberation not prescription.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/PluralAgency:preservesAll_iff_no_cycle`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L53) · [`Research/PluralAgency:retained_exists`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L102) · [`Research/PluralAgency:retained_iff_no_incoming`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L111)
- **Sources:** [PluralAgency.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### L05 — Can complete factual knowledge resolve all accounts of love?

**Status:** Counterexample · **Research IDs:** PA03

- **Result:** Cross-account knowledge requires every nonempty considered interpretation to agree.
- **Lean module(s):** Research/PluralAgency
- **Declaration(s):** robust_knowledge_iff
- **Assumptions:** Independent factual histories and fixed interpretations.
- **Counterexample / witness:** Same fully known act counts as love under one account but not another.
- **Evidence:** E17 (see evidence index).
- **Next obligation:** SR6 refine candidate accounts without declaring universal definition.
- **Verification:** Accepted baseline; registry/source evidence; no fresh compile
- **Source-located declarations:** [`Research/PluralAgency:robust_knowledge_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L134)
- **Sources:** [PluralAgency.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

### Voluntary regimes

#### V01 — Does forced-action equivalence imply voluntary-interaction equivalence?

**Status:** Analytical · **Research IDs:** Reassessment II C8; VR1

- **Result:** No; public opportunity factorization needs compatible private participation mechanism.
- **Lean module(s):** Stochastic/Controlled; Research/LocalStochastic
- **Declaration(s):** Related: adaptive_equivalence; localMove_norm (not VR1 theorem)
- **Assumptions:** Shared policy over public prefix, normalized joint transitions and explicitly modeled private uptake.
- **Counterexample / witness:** Private-information participation distinguishes forced-equivalent systems.
- **Evidence:** E14; E18 (see evidence index).
- **Next obligation:** Formal bridge from forced labels to actual permitted offer/uptake.
- **Verification:** Analysis and/or synthetic checks; not a Lean verification claim
- **Source-located declarations:** [`Research/LocalStochastic:localMove_norm`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L50) · [`Stochastic/Controlled:adaptive_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L178)
- **Sources:** [Controlled.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean) · [LocalStochastic.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean) · [FRT-SCIENTIFIC-REASSESSMENT-III.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-REASSESSMENT-III.md) · [FRT-VRI-III-EXACT-CHECKS.js](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-VRI-III-EXACT-CHECKS.js)

#### V02 — Can randomized invitations identify effects of actual interaction?

**Status:** Analytical · **Research IDs:** Reassessment II C9; VR2

- **Result:** Not generally. For one-shot potential accepters, sharp offer-effect bounds follow from observable uptake and outcomes.
- **Lean module(s):** —
- **Declaration(s):** No VR2 Lean declaration
- **Assumptions:** Randomization, consistency, both arms positive, one-sided offer, positive uptake, observed outcomes even for decliners; no exclusion.
- **Counterexample / witness:** Two latent populations match offer data and differ in full-population contact contrast.
- **Evidence:** E18 (see evidence index).
- **Next obligation:** Separate invitation, actual contact, direct effects and consented outcome data.
- **Verification:** Analysis and/or synthetic checks; not a Lean verification claim
- **Sources:** [FRT-SCIENTIFIC-REASSESSMENT-III.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-REASSESSMENT-III.md) · [FRT-VRI-III-EXACT-CHECKS.js](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-VRI-III-EXACT-CHECKS.js)

#### V03 — Can a shared authorization prefix tighten principal-stratum bounds?

**Status:** Analytical · **Research IDs:** VR3

- **Result:** Overlap constrained by shared eligibility mass; sharp saturated-model conditional effect bounds at smallest positive overlap.
- **Lean module(s):** —
- **Declaration(s):** No VR3 Lean declaration
- **Assumptions:** Common eligibility E, uptake masses p0,p1, outcome success masses, unrestricted coupling; defined positive overlap. If the lower overlap bound is zero, the conditional estimand can be undefined; positive-overlap limits must not be presented as an attained minimum.
- **Counterexample / witness:** s ≥ max(0,p0+p1−m); undefined effect possible at s=0.
- **Evidence:** E18 (see evidence index).
- **Next obligation:** Prove prefix eligibility from actual scopes; determine sharpness under full protocol.
- **Verification:** Analysis and/or synthetic checks; not a Lean verification claim
- **Sources:** [FRT-SCIENTIFIC-REASSESSMENT-III.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-REASSESSMENT-III.md) · [FRT-VRI-III-EXACT-CHECKS.js](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-VRI-III-EXACT-CHECKS.js)

#### V04 — Can a full response-tree model yield sharp identified sets?

**Status:** Analytical · **Research IDs:** VR4

- **Result:** Finite compatible type mixtures give linear bounds and primal/dual certificates; ratio targets need positive denominator.
- **Lean module(s):** —
- **Declaration(s):** No VR4 Lean declaration
- **Assumptions:** Complete admissible response trees, common mixture independent of randomized regime; explicit local policy and resource constraints.
- **Counterexample / witness:** Pairwise traces may fail global extension; empty polytope indicates model contradiction.
- **Evidence:** E18; E19 (see evidence index).
- **Next obligation:** Certified generation from actual protocol and exact rational checker.
- **Verification:** Analysis and/or synthetic checks; not a Lean verification claim
- **Sources:** [FRT-SCIENTIFIC-REASSESSMENT-III.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-REASSESSMENT-III.md) · [FRT-VRI-III-EXACT-CHECKS.js](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-VRI-III-EXACT-CHECKS.js)

#### V05 — Can a third regime identify overlap between two voluntary allocation regimes?

**Status:** Analytical · **Research IDs:** VR5

- **Result:** Restricted triangle parity constrains joint allocation successes and can identify overlap and sharpen effect sign.
- **Lean module(s):** —
- **Declaration(s):** No VR5 Lean declaration
- **Assumptions:** Shared local strategy, unchanged prefix eligibility and exact-one allocation receipt rule; unrestricted outcome labels as specified.
- **Counterexample / witness:** Three-regime cut patterns disallow odd parity.
- **Evidence:** E18; E19 (see evidence index).
- **Next obligation:** Formalize actual scope/local-policy adapter and test altered allocation rules.
- **Verification:** Analysis and/or synthetic checks; not a Lean verification claim
- **Sources:** [FRT-SCIENTIFIC-REASSESSMENT-IV.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-REASSESSMENT-IV.md) · [FRT-VRI-IV-EXACT-CHECKS.js](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-VRI-IV-EXACT-CHECKS.js)

#### V06 — Are all pairwise compatible receipts jointly realizable?

**Status:** Analytical · **Research IDs:** VR6

- **Result:** Strict hierarchy: ordinary overlap, prefix, pairwise clique and full response-tree constraints can differ.
- **Lean module(s):** —
- **Declaration(s):** No VR6 Lean declaration
- **Assumptions:** Specified balanced receipt marginals, shared strategies and restricted triangle protocol.
- **Counterexample / witness:** Pairwise compatible receipt distributions cannot always lift to global response trees.
- **Evidence:** E19 (see evidence index).
- **Next obligation:** Derive general certified separation from actual event graphs.
- **Verification:** Analysis and/or synthetic checks; not a Lean verification claim
- **Sources:** [FRT-SCIENTIFIC-REASSESSMENT-IV.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-REASSESSMENT-IV.md) · [FRT-VRI-IV-EXACT-CHECKS.js](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-VRI-IV-EXACT-CHECKS.js)

#### V07 — How sensitive are sharp conclusions to changing local strategies across regimes?

**Status:** Analytical · **Research IDs:** VR7

- **Result:** A bounded shared-policy defect yields sharp relaxed overlap and effect bounds in saturated triangle example.
- **Lean module(s):** —
- **Declaration(s):** No VR7 Lean declaration
- **Assumptions:** Fixed eligibility and receipt protocol, bounded parity defect, unrestricted coupling.
- **Counterexample / witness:** Example positive sign lost at defect budget 0.10; not human threshold.
- **Evidence:** E19 (see evidence index).
- **Next obligation:** Calibrate/justify defect restrictions; extend closure and grant history constraints.
- **Verification:** Analysis and/or synthetic checks; not a Lean verification claim
- **Sources:** [FRT-SCIENTIFIC-REASSESSMENT-IV.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-REASSESSMENT-IV.md) · [FRT-VRI-IV-EXACT-CHECKS.js](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-VRI-IV-EXACT-CHECKS.js)

#### V08 — Can global response trees be decomposed into local bags?

**Status:** Analytical · **Research IDs:** VR8

- **Result:** Tree running-intersection gluing preserves feasible bag laws and bag-local targets with full separator marginals.
- **Lean module(s):** —
- **Declaration(s):** No VR8 Lean declaration
- **Assumptions:** Finite tree bags, all global constraints covered, matching full separators, arbitrary dependence allowed.
- **Counterexample / witness:** Coarse observable separator or loop can defeat local consistency.
- **Evidence:** E19 (see evidence index).
- **Next obligation:** Certified decomposition and complexity for actual FRT protocols.
- **Verification:** Analysis and/or synthetic checks; not a Lean verification claim
- **Sources:** [FRT-SCIENTIFIC-REASSESSMENT-IV.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-REASSESSMENT-IV.md) · [FRT-VRI-IV-EXACT-CHECKS.js](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-VRI-IV-EXACT-CHECKS.js)

### Open research

#### O01 — What causes a particular person to fall in love?

**Status:** Open · **Research IDs:** SR6; ER

- **Result:** No validated generative or person-specific causal model.
- **Lean module(s):** Research/Communication; Research/EvaluatorDynamics
- **Declaration(s):** Related: opposed_attraction_same_adaptive_evidence; mechanisms_choice_equivalent
- **Assumptions:** Requires defined construct, population, mechanism and credible measurement.
- **Counterexample / witness:** Same behavior can come from opposed latent attraction.
- **Evidence:** E2; E3; E5 (see evidence index).
- **Next obligation:** Rival model comparisons, preregistration and ethically obtained longitudinal data.
- **Verification:** Not established; related declarations do not prove target
- **Source-located declarations:** [`Research/Communication:opposed_attraction_same_adaptive_evidence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L101) · [`Research/EvaluatorDynamics:mechanisms_choice_equivalent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean#L58)
- **Sources:** [Communication.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean) · [EvaluatorDynamics.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O02 — Does continued effort improve the chance of voluntary relationship formation?

**Status:** Open · **Research IDs:** SR5-C; SR6; ER

- **Result:** No general optimal effort policy or causal effect established.
- **Lean module(s):** Research/Stopping; Research/PortableCapability
- **Declaration(s):** Related: revoke_at_execution_aborts; canPrepare_permitted_routes
- **Assumptions:** Separate effort, opportunity, personal development, current consent and outcomes.
- **Counterexample / witness:** Effort may be infeasible, unwanted or affect only self.
- **Evidence:** E3; E15 (see evidence index).
- **Next obligation:** Ethically bounded effort models; never equate refusal with optimization obstacle.
- **Verification:** Not established; related declarations do not prove target
- **Source-located declarations:** [`Research/PortableCapability:canPrepare_permitted_routes`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L266) · [`Research/Stopping:revoke_at_execution_aborts`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L249)
- **Sources:** [Stopping.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean) · [PortableCapability.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O03 — Can two people intentionally become more compatible over time?

**Status:** Open · **Research IDs:** SR5; SR6; ER

- **Result:** Possible in toy models; human causal conditions unknown.
- **Lean module(s):** Research/ProjectCapabilities; Research/Multidimensional
- **Declaration(s):** Related: all_goals_joint_iff; bounded_drift_iff
- **Assumptions:** Independent goals, valid measures and voluntary participation.
- **Counterexample / witness:** Individual capability growth need not yield joint attainability.
- **Evidence:** E5; E15 (see evidence index).
- **Next obligation:** Competing development mechanisms and longitudinal evidence.
- **Verification:** Not established; related declarations do not prove target
- **Source-located declarations:** [`Research/Multidimensional:bounded_drift_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L218) · [`Research/ProjectCapabilities:all_goals_joint_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L49)
- **Sources:** [ProjectCapabilities.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean) · [Multidimensional.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O04 — What predicts long-term satisfaction, commitment and separation?

**Status:** Open · **Research IDs:** SR5; ER

- **Result:** No validated human forecast; protocol and evaluator results are not predictors.
- **Lean module(s):** Research/Preference; Research/RelationshipEpisodes
- **Declaration(s):** Related: endorsement_can_reverse; unilateral_close
- **Assumptions:** Population, time, heterogeneity, contextual stress and missingness.
- **Counterexample / witness:** Stable episode can coexist with changed endorsement.
- **Evidence:** E3; E7 (see evidence index).
- **Next obligation:** Compare existing VSA/investment and predictive baselines.
- **Verification:** Not established; related declarations do not prove target
- **Source-located declarations:** [`Research/Preference:endorsement_can_reverse`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L62) · [`Research/RelationshipEpisodes:unilateral_close`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L73)
- **Sources:** [Preference.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean) · [RelationshipEpisodes.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O05 — How do family, religious institutions and cultural norms causally affect relationships?

**Status:** Open · **Research IDs:** SR3–SR7; ER

- **Result:** Typed models separate channels, but actual effects not established.
- **Lean module(s):** Research/SocialRoles; Research/SocialNorms
- **Declaration(s):** Related: allowed_exact; same_compliance_opposite_endorsement
- **Assumptions:** Population-specific institutions, norms, exposure, authority and context.
- **Counterexample / witness:** Conformity without endorsement; stakeholder without authority.
- **Evidence:** E11; E13; E20 (see evidence index).
- **Next obligation:** Cross-cultural measurement invariance and credible causal designs.
- **Verification:** Not established; related declarations do not prove target
- **Source-located declarations:** [`Research/SocialNorms:same_compliance_opposite_endorsement`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L167) · [`Research/SocialRoles:allowed_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L172)
- **Sources:** [SocialRoles.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean) · [SocialNorms.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O06 — Can hypergamy, assortative mating or alternative-partner choice be explained causally?

**Status:** Open · **Research IDs:** SR2–SR4; ER

- **Result:** Aggregate match patterns alone do not identify preferences; no universal gender-specific rule.
- **Lean module(s):** Research/MarketIdentification; Research/ReciprocalSelection
- **Declaration(s):** Related: no_sign_decoder; opportunity_preference_edge_equivalence
- **Assumptions:** Exposure, availability, selection, preferences and relevant population.
- **Counterexample / witness:** Opposite conditional preferences yield same aggregate shares.
- **Evidence:** E2; E8; E20 (see evidence index).
- **Next obligation:** Benchmark selection/exposure models, context-specific measures.
- **Verification:** Not established; related declarations do not prove target
- **Source-located declarations:** [`Research/MarketIdentification:no_sign_decoder`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L54) · [`Research/ReciprocalSelection:opportunity_preference_edge_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L74)
- **Sources:** [MarketIdentification.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean) · [ReciprocalSelection.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O07 — What is genuine love, and can it be measured universally?

**Status:** Open · **Research IDs:** SR6

- **Result:** Restricted concern parameters and plural interpretations, no universal metric.
- **Lean module(s):** Research/ConcernIdentification; Research/PluralAgency
- **Declaration(s):** Related: responseBounds_exact; robust_knowledge_iff
- **Assumptions:** Declared accounts, separate motives, actions, benefit and consent.
- **Counterexample / witness:** Concern and reputation return observationally equivalent.
- **Evidence:** E16; E17 (see evidence index).
- **Next obligation:** Clarify normative vs descriptive constructs and alternative accounts.
- **Verification:** Not established; related declarations do not prove target
- **Source-located declarations:** [`Research/ConcernIdentification:responseBounds_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L72) · [`Research/PluralAgency:robust_knowledge_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L134)
- **Sources:** [ConcernIdentification.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean) · [PluralAgency.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O08 — Can forgiveness or repair be distinguished from reconciliation and obligation?

**Status:** Open · **Research IDs:** SR6

- **Result:** No comprehensive verified repair or forgiveness theory.
- **Lean module(s):** Research/RelationshipEpisodes; Research/PluralAgency
- **Declaration(s):** Related: guarded_close_without_contact; retained_exists
- **Assumptions:** Distinct normative perspectives, current scope, duties and harm.
- **Counterexample / witness:** Forgiveness need not imply reauthorization or reconciliation.
- **Evidence:** E3; E17 (see evidence index).
- **Next obligation:** Formalize competing repair practices and independently authorized options.
- **Verification:** Not established; related declarations do not prove target
- **Source-located declarations:** [`Research/PluralAgency:retained_exists`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L102) · [`Research/RelationshipEpisodes:guarded_close_without_contact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L183)
- **Sources:** [RelationshipEpisodes.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean) · [PluralAgency.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O09 — What constitutes flourishing and moral development through relationships?

**Status:** Open · **Research IDs:** SR6; ER

- **Result:** Capability and normative primitives exist, but no general wellbeing model.
- **Lean module(s):** Research/PortableCapability; Research/PluralAgency
- **Declaration(s):** Related: runnable_of_more_skills; robust_knowledge_iff
- **Assumptions:** Plural goals and independent agency; no imposed scalar.
- **Counterexample / witness:** Skill increase does not imply flourishing under every interpretation.
- **Evidence:** E15; E17 (see evidence index).
- **Next obligation:** Plural account comparison and meaningful human outcome measures.
- **Verification:** Not established; related declarations do not prove target
- **Source-located declarations:** [`Research/PluralAgency:robust_knowledge_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L134) · [`Research/PortableCapability:runnable_of_more_skills`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L225)
- **Sources:** [PortableCapability.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean) · [PluralAgency.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O10 — How do people recover and maintain networks after separation?

**Status:** Open · **Research IDs:** SR5; ER

- **Result:** No validated recovery mechanism or prescribed stages.
- **Lean module(s):** Research/PersistenceExit; Research/Lifecycle
- **Declaration(s):** Related accepted: live_episode_closes_without_resources; candidate lifecycle separate
- **Assumptions:** Separate affect, ties, housing, duties, safety and time.
- **Counterexample / witness:** Closure can occur while housing or social obligations remain.
- **Evidence:** E10; E15 (see evidence index).
- **Next obligation:** Complete SR5 then longitudinal diverse population studies.
- **Verification:** Not established; related declarations do not prove target
- **Source-located declarations:** [`Research/PersistenceExit:live_episode_closes_without_resources`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean#L91)
- **Sources:** [PersistenceExit.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean) · [Lifecycle.lean](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O11 — Can all existing formal mechanisms compose without losing guarantees?

**Status:** Open · **Research IDs:** SR5-C; SR7a

- **Result:** Only restricted projection/embedding results established, not whole-theory composition.
- **Lean module(s):** Research/Coevolution; Research/Unified
- **Declaration(s):** Related: trace_projection; seed_law_projection; allowed_iff
- **Assumptions:** Compatible initialization, shared writes, joint observations, local policies and joint distributions.
- **Counterexample / witness:** Shared credit, correlated noise, hidden-bit policy and stale permission countermodels.
- **Evidence:** E0; E19 (see evidence index).
- **Next obligation:** Actual embeddings and forward/backward lifting; prove invariant preservation.
- **Verification:** Not established; related declarations do not prove target
- **Source-located declarations:** [`Research/Coevolution:trace_projection`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L244) · [`Research/Coevolution:seed_law_projection`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L265) · [`Research/Unified:allowed_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L57)
- **Sources:** [Coevolution.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean) · [Unified.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O12 — Does the playable Town faithfully implement all FRT mathematics?

**Status:** Open · **Research IDs:** SR7b

- **Result:** Restricted runtime parity and replay, not full semantic correspondence.
- **Lean module(s):** Research/AutonomousTown; Research/LivingWorld
- **Declaration(s):** Related: retainFor_exact; spend_conserves; refusal_blocks_formation
- **Assumptions:** Versioned fixtures and model semantics; synthetic coefficients.
- **Counterexample / witness:** Matching finite traces do not prove all runtime behavior.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Formal reference event schema, cross-language correspondence, renderer invariance.
- **Verification:** Not established; related declarations do not prove target
- **Source-located declarations:** [`Research/AutonomousTown:retainFor_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L64) · [`Research/LivingWorld:spend_conserves`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LivingWorld.lean#L9) · [`Research/LivingWorld:refusal_blocks_formation`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LivingWorld.lean#L39)
- **Sources:** [AutonomousTown.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean) · [LivingWorld.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LivingWorld.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O13 — Can a FRT mechanism be falsified and outperform existing explanations?

**Status:** Open · **Research IDs:** SR7c; ER

- **Result:** No validated comparative performance yet.
- **Lean module(s):** —
- **Declaration(s):** No theorem establishing empirical superiority
- **Assumptions:** Prespecified models/estimands, independent data, uncertainty and baseline comparison.
- **Counterexample / witness:** Different mechanisms may be observationally equivalent.
- **Evidence:** E2; E7; E14 (see evidence index).
- **Next obligation:** Synthetic recovery and preregistered external evaluation.
- **Verification:** Not established; related declarations do not prove target
- **Sources:** [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O14 — Can empirical validation generalize across cultures and relationship types?

**Status:** Open · **Research IDs:** SR7c; ER

- **Result:** No established population transfer.
- **Lean module(s):** —
- **Declaration(s):** No empirical generalization theorem
- **Assumptions:** Sampling, measurement invariance, nonromantic ties and consented data.
- **Counterexample / witness:** Convenience samples and context-specific effects may not transport.
- **Evidence:** E20 (see evidence index).
- **Next obligation:** Ethics/data governance and independent replication.
- **Verification:** Not established; related declarations do not prove target
- **Sources:** [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O15 — Can actual consent, coercion, or identity be inferred reliably from records?

**Status:** Open · **Research IDs:** SR5-C; SR7; ER

- **Result:** Current protocol assumes authenticated voluntary grants; does not determine real consent or coercion.
- **Lean module(s):** Research/Consent; Research/SocialRoles
- **Declaration(s):** Related: revoke_blocks; unauthenticated_blocks
- **Assumptions:** Trusted identity, scope, actual willingness and safety.
- **Counterexample / witness:** Coerced or forged input can satisfy an incorrectly trusted boundary.
- **Evidence:** E9 (see evidence index).
- **Next obligation:** Audit trusted boundaries; do not build a real-person consent classifier.
- **Verification:** Not established; related declarations do not prove target
- **Source-located declarations:** [`Research/Consent:revoke_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L56) · [`Research/SocialRoles:unauthenticated_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L213)
- **Sources:** [Consent.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean) · [SocialRoles.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O16 — Can global stochastic decentralized planning handle arbitrary networks and resources?

**Status:** Open · **Research IDs:** SR7a

- **Result:** Restricted finite cases only; general compositional synthesis unresolved.
- **Lean module(s):** Research/Decentralized; Research/Coevolution
- **Declaration(s):** Related: local_conflict_A; hidden_bit_no_local_policy; seed_law_projection
- **Assumptions:** Local information, stochastic laws, joint capacity, policy admissibility and nonempty domains.
- **Counterexample / witness:** Worldwise feasible plans fail local implementation; one stock shared.
- **Evidence:** E0; E14; E19 (see evidence index).
- **Next obligation:** General policy lifting, dynamic positivity and counterexamples.
- **Verification:** Not established; related declarations do not prove target
- **Source-located declarations:** [`Research/Coevolution:hidden_bit_no_local_policy`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L221) · [`Research/Coevolution:seed_law_projection`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L265) · [`Research/Decentralized:local_conflict_A`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L24)
- **Sources:** [Decentralized.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean) · [Coevolution.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O17 — Which FRT results are genuinely original mathematical contributions?

**Status:** Open · **Research IDs:** SR5-C; SR7c

- **Result:** Many foundations are known mathematics; VR candidates require theorem-specific comparison.
- **Lean module(s):** —
- **Declaration(s):** No theorem proves novelty
- **Assumptions:** Primary literature, exact theorem statements and independent external review.
- **Counterexample / witness:** Known cut polytope, Fréchet, principal strata and junction-tree methods explain several candidates.
- **Evidence:** E18; E19 (see evidence index).
- **Next obligation:** Full-text novelty audit, proof-producing adapters, independent reviewers.
- **Verification:** Not established; related declarations do not prove target
- **Sources:** [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

## Evidence index

These summaries are drawn from FRT's recorded literature reviews. External sources were not re-read or independently full-text audited for this registry.

### E0 — Formal or engineering only

No human evidence needed for logical claim; empirical relevance untested.

**Limits:** No human validation of FRT.

Sources: [https://github.com/dwijayuda/frt/blob/main/docs/THEOREMS.md](https://github.com/dwijayuda/frt/blob/main/docs/THEOREMS.md)

### E1 — Dynamic epistemic logic and information

Formal prior art, ideal information cells and disclosure; not psychological evidence.

**Limits:** Do not equate ideal knowledge with human cognition.

Sources: [https://plato.stanford.edu/entries/dynamic-epistemic/](https://plato.stanford.edu/entries/dynamic-epistemic/)

### E2 — Eastwick & Finkel (2008); mate preferences

Speed-dating study: declared ideals did not predict elicited desire in the studied event; contextual construct evidence.

**Limits:** Not evidence for FRT binary mechanisms or universal partner choice.

Sources: [https://pubmed.ncbi.nlm.nih.gov/18211175/](https://pubmed.ncbi.nlm.nih.gov/18211175/)

### E3 — Le & Agnew (2003); Finkel et al. (2017)

52-study meta-analysis (60 samples, 11,582 participants) links commitment with satisfaction, investment and alternatives; review of close relationships.

**Limits:** Associations and review; no FRT causal coefficients.

Sources: [https://doi.org/10.1111/1475-6811.00035](https://doi.org/10.1111/1475-6811.00035) · [https://doi.org/10.1146/annurev-psych-010416-044038](https://doi.org/10.1146/annurev-psych-010416-044038)

### E4 — Aron & Aron (1996)

Self-expansion theoretical review; motivates changing self and attraction/relationship distinctions.

**Limits:** Theoretical comparator, no direct FRT validation.

Sources: [https://doi.org/10.1111/j.1475-6811.1996.tb00103.x](https://doi.org/10.1111/j.1475-6811.1996.tb00103.x)

### E5 — Paul (2014); Lu (2019); self-expansion

Transformative experience and restricted belief/preference identification prior art; supports comparing rival mechanisms.

**Limits:** Theoretical/measurement comparators, not evidence for specific FRT transitions.

Sources: [https://academic.oup.com/book/7934/1000](https://academic.oup.com/book/7934/1000) · [https://doi.org/10.1257/aer.20171534](https://doi.org/10.1257/aer.20171534) · [https://doi.org/10.1111/spc3.70082](https://doi.org/10.1111/spc3.70082)

### E6 — Sprangers & Schwartz (1999); measurement and calibration

Response shift, changing scales and constructs motivate explicit measurement mechanisms; statistical prior art in FRT research notes.

**Limits:** Actual FRT error budgets and stationarity not validated.

Sources: [https://doi.org/10.1016/S0277-9536(99)00045-3](https://doi.org/10.1016/S0277-9536(99)00045-3) · [https://github.com/dwijayuda/frt/blob/main/research/PAIRED-TRANSFORMATION.md](https://github.com/dwijayuda/frt/blob/main/research/PAIRED-TRANSFORMATION.md)

### E7 — McNulty et al. (2021); Joel et al. (2020)

10 longitudinal marriage studies, 1,104 couples, VSA/context; 43 longitudinal datasets, 11,196 couples, limited prediction of change in quality.

**Limits:** Observational and predictive comparators, not universal or FRT model validation.

Sources: [https://doi.org/10.1073/pnas.2101402118](https://doi.org/10.1073/pnas.2101402118) · [https://doi.org/10.1073/pnas.1917036117](https://doi.org/10.1073/pnas.1917036117)

### E8 — Selection and causal counterfactuals

Reciprocal choice and endogenous selection are methodological concerns; Pearl causal inference is prior art.

**Limits:** Does not identify individual preferences or effects in FRT.

Sources: [https://escholarship.org/uc/item/5wk4j60p](https://escholarship.org/uc/item/5wk4j60p) · [https://github.com/dwijayuda/frt/blob/main/research/RELATED-WORK-MATRIX.md](https://github.com/dwijayuda/frt/blob/main/research/RELATED-WORK-MATRIX.md)

### E9 — Autonomy and consent

Ryan & Deci theoretical/empirical review; consent protocols are normative design, not evidence of consent.

**Limits:** Data authorization analogy is not interpersonal consent; actual coercion/identity not determined.

Sources: [https://pubmed.ncbi.nlm.nih.gov/11392867/](https://pubmed.ncbi.nlm.nih.gov/11392867/) · [https://doi.org/10.1145/3490754](https://doi.org/10.1145/3490754)

### E10 — Postseparation networks and persistence

Terhell et al.: 40 men and 64 women followed across 12 years; postseparation network changes motivate independent ties.

**Limits:** Context-specific associations; not validation of physical relocation or recovery.

Sources: [https://research.vu.nl/en/publications/network-contact-changes-in-early-and-later-postseparation-years/](https://research.vu.nl/en/publications/network-contact-changes-in-early-and-later-postseparation-years/)

### E11 — Multiplex networks and network coevolution

Kivelä et al. review; Snijders et al. stochastic actor-based models; Shalizi & Thomas confounding prior art.

**Limits:** Mathematical/statistical comparators; no FRT-specific social model calibration.

Sources: [https://doi.org/10.1093/comnet/cnu016](https://doi.org/10.1093/comnet/cnu016) · [https://research.rug.nl/en/publications/introduction-to-stochastic-actor-based-models-for-network-dynamic/](https://research.rug.nl/en/publications/introduction-to-stochastic-actor-based-models-for-network-dynamic/) · [https://doi.org/10.1177/0049124111404820](https://doi.org/10.1177/0049124111404820)

### E12 — Resource constraints and joint task feasibility

FRT's scheduling/allocation and project capability research, finite synthetic examples; no matched human evidence identified.

**Limits:** Do not interpret accounting invariants as fairness or welfare findings.

Sources: [https://github.com/dwijayuda/frt/blob/main/research/PROJECT-CAPABILITIES.md](https://github.com/dwijayuda/frt/blob/main/research/PROJECT-CAPABILITIES.md) · [https://github.com/dwijayuda/frt/pull/33](https://github.com/dwijayuda/frt/pull/33)

### E13 — Bicchieri (2017); norms and expectations

Theory and measurement approaches separate empirical/normative expectations and endorsement.

**Limits:** No universal conformity rule or validated FRT norm mechanism.

Sources: [https://academic.oup.com/book/6479/chapter-abstract/150352420](https://academic.oup.com/book/6479/chapter-abstract/150352420)

### E14 — Manski (1993); Shalizi & Thomas (2011); Aronow & Samii (2017)

Reflection problem, homophily-contagion confounding, exposure mapping under interference; close mathematical/design comparators.

**Limits:** Prior art sharply limits novelty; empirical FRT mechanism unvalidated.

Sources: [https://doi.org/10.2307/2298123](https://doi.org/10.2307/2298123) · [https://doi.org/10.1177/0049124111404820](https://doi.org/10.1177/0049124111404820) · [https://isps.yale.edu/resource/estimating-average-causal-effects-under-general-interference-with-application-to-a-social](https://isps.yale.edu/resource/estimating-average-causal-effects-under-general-interference-with-application-to-a-social)

### E15 — Feeney & Collins (2015); Koestner et al.

Support in adversity/opportunity theory; autonomy support and goal progress study motivates separating support and achievement.

**Limits:** No universal effect of help or simulated skills; no FRT causal calibration.

Sources: [https://doi.org/10.1177/1088868314544222](https://doi.org/10.1177/1088868314544222) · [https://pubmed.ncbi.nlm.nih.gov/22930370/](https://pubmed.ncbi.nlm.nih.gov/22930370/)

### E16 — Costly helping and giving motives

FRT concern note compares warm-glow and revealed-preference traditions; synthetic thresholds and sensitivity checks.

**Limits:** No evidence that a person's sincere love is identified by the proposed score.

Sources: [https://github.com/dwijayuda/frt/blob/main/research/LOVE-AGENCY.md](https://github.com/dwijayuda/frt/blob/main/research/LOVE-AGENCY.md)

### E17 — Plural accounts of love and moral agency

Philosophical comparison of concern, union, valuing and emotion; FRT companion includes Lang interpretation.

**Limits:** Philosophical/theological arguments are not empirical evidence or universal ethical authority.

Sources: [https://plato.stanford.edu/entries/love/](https://plato.stanford.edu/entries/love/) · [https://github.com/dwijayuda/frt/blob/main/paper/love-agency-purpose.md](https://github.com/dwijayuda/frt/blob/main/paper/love-agency-purpose.md) · [https://github.com/dwijayuda/frt/blob/main/paper/love-agency-in-practice.md](https://github.com/dwijayuda/frt/blob/main/paper/love-agency-in-practice.md)

### E18 — Principal stratification and imperfect compliance

Balke & Pearl (1997); Frangakis & Rubin (2002); Long & Hudgens (2013), methods for response types and stratified bounds.

**Limits:** Known methods; no empirical evidence for specific voluntary relational regimes.

Sources: [https://doi.org/10.1080/01621459.1997.10474074](https://doi.org/10.1080/01621459.1997.10474074) · [https://doi.org/10.1111/j.0006-341X.2002.00021.x](https://doi.org/10.1111/j.0006-341X.2002.00021.x) · [https://doi.org/10.1111/biom.12103](https://doi.org/10.1111/biom.12103)

### E19 — Response trees, marginal consistency and cut polytopes

Duarte et al. (2024); Vorob'ev (1962); Wainwright & Jordan (2008); contextuality/cycle constraints prior art.

**Limits:** VR5–VR8 are analytical specializations; novelty and certified adapter remain open.

Sources: [https://doi.org/10.1080/01621459.2023.2216909](https://doi.org/10.1080/01621459.2023.2216909) · [https://doi.org/10.1137/1107014](https://doi.org/10.1137/1107014) · [https://www.cs.berkeley.edu/~wainwrig/Papers/WaiJor08_FTML.pdf](https://www.cs.berkeley.edu/~wainwrig/Papers/WaiJor08_FTML.pdf) · [https://arxiv.org/abs/1102.0264](https://arxiv.org/abs/1102.0264)

### E20 — Henrich et al. (2010); Walter et al. (2020); cross-cultural dataset (2025)

WEIRD sampling critique; mate preferences across 45 countries (14,399 participants); dataset 117,293 respondents across 175 countries.

**Limits:** Cross-sectional self-report and sampling/invariance limits; no data analyzed by this registry.

Sources: [https://doi.org/10.1017/S0140525X0999152X](https://doi.org/10.1017/S0140525X0999152X) · [https://doi.org/10.1177/0956797620904154](https://doi.org/10.1177/0956797620904154) · [https://doi.org/10.1038/s41597-025-05365-2](https://doi.org/10.1038/s41597-025-05365-2)

## Research obligations by stage

### SR0–SR4 — Foundations, roles, resources, norms and coevolution

**State:** Accepted reference. **Gate:** Use accepted exact SHA; no change. [Source](https://github.com/dwijayuda/frt/pull/36).

### SR5 — Lifecycle, duties, support, growth

**State:** Active candidate. **Gate:** Exact-head CI, scoped history, unknown slots, exclusivity, material parity, original embedding and independent review. [Source](https://github.com/dwijayuda/frt/pull/38).

### SR5-C — Scientific consolidation and novelty audit

**State:** Planned, not active. **Gate:** Inventory actual ports, assumptions, vacuity and reproducible countermodels. [Source](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md).

### SR6 — Love, competing reasons and moral agency

**State:** Planned. **Gate:** Rival concern mechanisms, plural accounts, autonomous refusal. [Source](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md).

### SR7a — Compositional mathematical semantics

**State:** Planned. **Gate:** Initialization, joint laws, shared writes, local policies, forward/back lifting. [Source](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md).

### SR7b — Executable correspondence

**State:** Planned. **Gate:** Versioned event semantics, replay, privacy, reference parity and renderer invariance. [Source](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md).

### SR7c — Scientific evaluation

**State:** Planned. **Gate:** Prior-art and model comparisons, falsifiability, synthetic recovery, ethical preregistration. [Source](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md).

### ER — Empirical research

**State:** Planned; separate authorization. **Gate:** Ethics approval, measurement, sampling, independent data, replication. [Source](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md).

### VR1–VR8 — Voluntary-regime identification

**State:** Research-only analytical candidates. **Gate:** Prove actual protocol adapter, global compatibility, sharpness and theorem-specific novelty. [Source](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-REASSESSMENT-IV.md).
